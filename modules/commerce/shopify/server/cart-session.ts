import { createHash } from "node:crypto";
import type { CartAction, CartBuyerInput, CartLineInput, CartSnapshot, CommerceCart, CommerceCartLine } from "../shared/types";
import type { createStorefrontCommerceService } from "../shared/storefront-service";

export class CartSessionError extends Error {
  constructor(message: string, readonly status = 400) { super(message); }
}
export type CustomerCartRecord = { customerId: string; cartId: string | null; merged: string[]; digest: string | null };
type Storefront = ReturnType<typeof createStorefrontCommerceService>;
type CustomerStore = {
  read(): Promise<CustomerCartRecord>;
  save(record: CustomerCartRecord): Promise<boolean>;
  readonly recoveryCartId?: string | null;
};
type SessionOptions = {
  storefront: Storefront;
  guestId: string | null;
  guestBuyer?: CartBuyerInput;
  saveGuest: (id: string | null) => void;
  customer?: { store: CustomerStore; buyer: CartBuyerInput };
};

const GUEST_RECEIPT_PREFIX = "_bdmr_guest_line_";
const CART_LINE_RECEIPT_PREFIX = "_bdmr_cart_line_";
const LEGACY_GUEST_RECEIPT_KEY = "_bdmr_guest_line";
const hash = (value: string) => createHash("sha256").update(value).digest("hex").slice(0, 32);
const isInternalAttribute = (key: string) => key === LEGACY_GUEST_RECEIPT_KEY || key.startsWith(GUEST_RECEIPT_PREFIX) || key.startsWith(CART_LINE_RECEIPT_PREFIX);

function receiptTokens(attributes: CommerceCartLine["attributes"]) {
  return attributes.flatMap(({ key, value }) => {
    if (key === LEGACY_GUEST_RECEIPT_KEY) return [value];
    if (key.startsWith(GUEST_RECEIPT_PREFIX)) return [key.slice(GUEST_RECEIPT_PREFIX.length)];
    if (key.startsWith(CART_LINE_RECEIPT_PREFIX)) return [key.slice(CART_LINE_RECEIPT_PREFIX.length)];
    return [];
  });
}

function publicAttributes(attributes: CommerceCartLine["attributes"]) {
  return attributes.filter(({ key }) => !isInternalAttribute(key));
}

function addReceipt(attributes: CommerceCartLine["attributes"], token: string, kind: "guest" | "line") {
  const key = `${kind === "guest" ? GUEST_RECEIPT_PREFIX : CART_LINE_RECEIPT_PREFIX}${token}`;
  return attributes.some((attribute) => attribute.key === key)
    ? attributes
    : [...attributes, { key, value: "1" }];
}

function mergeAttributes(target: CommerceCartLine["attributes"], source: CommerceCartLine["attributes"]) {
  const result = [...target];
  for (const attribute of source) {
    if (!result.some((existing) => existing.key === attribute.key && existing.value === attribute.value)) result.push(attribute);
  }
  return result;
}

function lineIdentity(line: CommerceCartLine | CartLineInput) {
  const attributes = (line.attributes ?? []).filter(({ key }) => !isInternalAttribute(key)).map(({ key, value }) => ({ key, value }))
    .sort((left, right) => left.key.localeCompare(right.key) || left.value.localeCompare(right.value));
  const merchandiseId = "merchandise" in line ? line.merchandise.id : line.merchandiseId;
  const sellingPlanId = "sellingPlanId" in line ? line.sellingPlanId ?? null : null;
  return JSON.stringify([merchandiseId, sellingPlanId, attributes]);
}

function buyerMatches(cart: CommerceCart, buyer: CartBuyerInput, customerId: string | null) {
  return cart.buyerIdentity.customer?.id === customerId &&
    cart.buyerIdentity.countryCode === (buyer.countryCode ?? null) &&
    cart.buyerIdentity.email === (buyer.email ?? null);
}

function availabilityMessage() {
  return "This product is currently unavailable at your location. Please update your location in Profile.";
}

async function coalesceDuplicateLines(
  cart: CommerceCart,
  storefront: Storefront,
  keepWarnings: (cart: CommerceCart) => CommerceCart,
) {
  const groups = new Map<string, {
    line: CommerceCartLine;
    quantity: number;
    attributes: CommerceCartLine["attributes"];
    receipts: Set<string>;
    removeIds: string[];
    changed: boolean;
  }>();

  for (const line of cart.lines) {
    const key = lineIdentity(line);
    const group = groups.get(key);
    if (!group) {
      groups.set(key, { line, quantity: line.quantity, attributes: [...line.attributes], receipts: new Set(receiptTokens(line.attributes)), removeIds: [], changed: false });
      continue;
    }

    const sourceReceipts = receiptTokens(line.attributes);
    const receiptsToAdd = sourceReceipts.length ? sourceReceipts : [hash(`cart-line:${line.id}`)];
    if (!receiptsToAdd.every((receipt) => group.receipts.has(receipt))) {
      group.quantity += line.quantity;
      group.changed = true;
    }
    group.attributes = mergeAttributes(group.attributes, line.attributes);
    if (!sourceReceipts.length) group.attributes = addReceipt(group.attributes, receiptsToAdd[0], "line");
    receiptsToAdd.forEach((receipt) => group.receipts.add(receipt));
    group.removeIds.push(line.id);
  }

  const updates = [...groups.values()].filter((group) => group.removeIds.length > 0 && (
    group.changed || JSON.stringify(group.attributes) !== JSON.stringify(group.line.attributes)
  )).map((group) => ({ id: group.line.id, quantity: group.quantity, attributes: group.attributes }));
  const removals = [...groups.values()].flatMap((group) => group.removeIds);

  for (let start = 0; start < updates.length; start += 250) {
    cart = keepWarnings(await storefront.updateCartLines(cart.id, updates.slice(start, start + 250)));
  }
  for (let start = 0; start < removals.length; start += 250) {
    const existingIds = new Set(cart.lines.map((line) => line.id));
    const lineIds = removals.slice(start, start + 250).filter((id) => existingIds.has(id));
    if (lineIds.length) cart = keepWarnings(await storefront.removeCartLines(cart.id, lineIds));
  }
  return cart;
}

async function mergeGuestCart(
  cart: CommerceCart,
  guest: CommerceCart,
  source: string,
  storefront: Storefront,
  keepWarnings: (cart: CommerceCart) => CommerceCart,
) {
  const imported = new Set(cart.lines.flatMap((line) => receiptTokens(line.attributes)));
  const existingByIdentity = new Map(cart.lines.map((line) => [lineIdentity(line), line]));
  const updates = new Map<string, { id: string; quantity: number; attributes: CommerceCartLine["attributes"] }>();
  const additions = new Map<string, CartLineInput>();

  for (const guestLine of guest.lines) {
    const receipt = hash(`${source}:${guestLine.id}`);
    if (imported.has(receipt)) continue;
    const marker = { key: `${GUEST_RECEIPT_PREFIX}${receipt}`, value: "1" };
    const identity = lineIdentity(guestLine);
    const existing = existingByIdentity.get(identity);
    if (existing) {
      const update = updates.get(existing.id) ?? { id: existing.id, quantity: existing.quantity, attributes: [...existing.attributes] };
      update.quantity += guestLine.quantity;
      update.attributes = mergeAttributes(update.attributes, publicAttributes(guestLine.attributes));
      update.attributes = mergeAttributes(update.attributes, [marker]);
      updates.set(existing.id, update);
    } else {
      const addition = additions.get(identity) ?? {
        merchandiseId: guestLine.merchandise.id,
        quantity: 0,
        attributes: publicAttributes(guestLine.attributes),
        sellingPlanId: guestLine.sellingPlanId,
      };
      addition.quantity += guestLine.quantity;
      addition.attributes = mergeAttributes(addition.attributes ?? [], [marker]);
      additions.set(identity, addition);
      imported.add(receipt);
      continue;
    }
    imported.add(receipt);
  }

  for (let start = 0; start < [...updates.values()].length; start += 250) {
    cart = keepWarnings(await storefront.updateCartLines(cart.id, [...updates.values()].slice(start, start + 250)));
  }
  for (let start = 0; start < [...additions.values()].length; start += 250) {
    cart = keepWarnings(await storefront.addCartLines(cart.id, [...additions.values()].slice(start, start + 250)));
  }
  return cart;
}

/** Cart IDs and buyer credentials never leave this server-side boundary. */
export async function runCartSession(input: CartAction, options: SessionOptions): Promise<CartSnapshot> {
  const { storefront, customer, guestBuyer, saveGuest } = options;
  const notices: string[] = [];
  const mutationWarnings: CommerceCart["warnings"] = [];
  const keepWarnings = (next: CommerceCart) => {
    mutationWarnings.push(...next.warnings);
    return next;
  };
  const countryCode = customer?.buyer.countryCode ?? guestBuyer?.countryCode ?? null;

  if (input.action === "add") {
    if (!countryCode) throw new CartSessionError(availabilityMessage(), 409);
    const variant = await storefront.getVariantAvailability(input.variantId, countryCode);
    if (!variant?.availableForSale) throw new CartSessionError(availabilityMessage(), 409);
  }

  let guest = options.guestId ? await storefront.getCart(options.guestId) : null;
  if (options.guestId && !guest) {
    saveGuest(null);
    notices.push("Your previous cart has expired or was checked out. Start a new cart to continue shopping.");
  }
  // Legacy local-storage carts are accepted only if they are still anonymous.
  if (!guest && input.action === "load" && input.legacyCartId) {
    const legacy = await storefront.getCart(input.legacyCartId);
    if (legacy && !legacy.buyerIdentity.customer) {
      guest = legacy;
      saveGuest(legacy.id);
    }
  }

  let cart: CommerceCart | null = guest;
  if (customer) {
    let resolved = false;
    // Read the customer pointer once per compare-and-set attempt, alongside both cart reads.
    for (let attempt = 0; attempt < 4; attempt++) {
      const record = await customer.store.read();
      if (guest?.buyerIdentity.customer && guest.buyerIdentity.customer.id !== record.customerId) {
        guest = null;
        saveGuest(null);
      }
      const recoveryId = customer.store.recoveryCartId ?? null;
      const [accountCart, recoveryCart] = await Promise.all([
        record.cartId ? storefront.getCart(record.cartId) : Promise.resolve(null),
        recoveryId && recoveryId !== guest?.id && recoveryId !== record.cartId ? storefront.getCart(recoveryId) : Promise.resolve(null),
      ]);
      cart = accountCart;
      if (!cart) {
        if (record.cartId) notices.push("Your saved cart has expired or was checked out. A new account cart is ready.");
        // Copy guest lines into an account-only cart. A stale guest cookie must never
        // become a capability for a customer cart, even after a lost response/logout.
        cart = await storefront.createEmptyCart(customer.buyer);
        record.cartId = cart.id;
        if (!await customer.store.save(record)) continue;
      }

      if (input.action === "checkout" || !buyerMatches(cart, customer.buyer, record.customerId)) {
        cart = keepWarnings(await storefront.updateCartBuyer(cart.id, customer.buyer));
      }
      cart = await coalesceDuplicateLines(cart, storefront, keepWarnings);

      const sources = [guest, recoveryCart].filter((source, index, all): source is CommerceCart =>
        Boolean(source) && source!.id !== cart!.id && all.findIndex((candidate) => candidate?.id === source!.id) === index,
      );
      let saveConflict = false;
      for (const sourceCart of sources) {
        if (sourceCart.buyerIdentity.customer && sourceCart.buyerIdentity.customer.id !== record.customerId) continue;
        const source = hash(sourceCart.id);
        if (!record.merged.includes(source)) {
          cart = await mergeGuestCart(cart, sourceCart, source, storefront, keepWarnings);
          record.merged.push(source);
          if (!await customer.store.save(record)) {
            saveConflict = true;
            break;
          }
        }
      }
      if (saveConflict) continue;
      saveGuest(null);
      resolved = true;
      break;
    }
    if (!resolved || !cart) throw new CartSessionError("Your cart changed on another device. Please try again.", 409);
  } else if (cart?.buyerIdentity.customer) {
    // Never expose a signed-in cart after logout, even if a previous transfer was interrupted.
    cart = null;
    saveGuest(null);
  } else if (cart && guestBuyer && !buyerMatches(cart, guestBuyer, null)) {
    cart = keepWarnings(await storefront.updateCartBuyer(cart.id, guestBuyer));
  }

  if (input.action === "add") {
    if (!cart) {
      cart = await storefront.createEmptyCart(guestBuyer);
      saveGuest(cart.id); // Save before adding: a stock failure must not orphan the cart.
    }
    cart = keepWarnings(await storefront.addCartLines(cart.id, [{ merchandiseId: input.variantId, quantity: input.quantity }]));
  } else if (input.action === "update" || input.action === "remove") {
    if (!cart?.lines.some((line) => line.id === input.lineId)) throw new CartSessionError("This item is no longer in your cart. Refresh your cart to continue.", 409);
    cart = input.action === "remove" || input.quantity === 0
      ? keepWarnings(await storefront.removeCartLines(cart.id, [input.lineId]))
      : keepWarnings(await storefront.updateCartLines(cart.id, [{ id: input.lineId, quantity: input.quantity }]));
  }
  let checkoutUrl: string | undefined;
  if (input.action === "checkout") {
    if (!cart?.lines.length) throw new CartSessionError("Your cart is empty. Add a product before checking out.", 409);
    // Read a fresh checkout URL after refreshing customer token and buyer identity.
    const fresh = await storefront.getCart(cart.id);
    if (!fresh?.lines.length) throw new CartSessionError("Your cart is no longer available. Please return to the cart and try again.", 409);
    cart = fresh;
    checkoutUrl = cart.checkoutUrl;
  }
  return {
    owner: customer ? "customer" : "guest",
    cart: cart ? { totalQuantity: cart.totalQuantity, cost: cart.cost, lines: cart.lines.map((line) => ({ ...line, attributes: publicAttributes(line.attributes) })), warnings: [...new Map([...mutationWarnings, ...cart.warnings].map((warning) => [`${warning.code}:${warning.target ?? ""}:${warning.message}`, warning])).values()] } : null,
    notices: [...new Set(notices)],
    ...(checkoutUrl ? { checkoutUrl } : {}),
  };
}
