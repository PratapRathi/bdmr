import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import ts from "typescript";

// Run the real orchestration without Next's server runtime or a live shop.
const source = await readFile(new URL("./cart-session.ts", import.meta.url), "utf8");
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ES2022, target: ts.ScriptTarget.ES2022 } }).outputText;
const { runCartSession } = await import(`data:text/javascript;base64,${Buffer.from(compiled).toString("base64")}`);
const clone = (value) => structuredClone(value);
const money = { amount: "100", currencyCode: "INR" };
function line(id, variant = "v1", quantity = 1) {
  return { id, quantity, attributes: [], sellingPlanId: null, merchandise: { id: variant, title: "Standard", availableForSale: true, image: null, product: { id: "p1", handle: "bat", title: "Bat", featuredImage: null } }, cost: { amountPerQuantity: money, subtotalAmount: money, totalAmount: money } };
}
function cart(id, lines = [], customerId = null) {
  return { id, checkoutUrl: `https://shop.test/checkout/${id}`, buyerIdentity: { customer: customerId ? { id: customerId } : null, countryCode: customerId ? "IN" : null, email: customerId ? "buyer@example.test" : null }, totalQuantity: lines.reduce((sum, item) => sum + item.quantity, 0), cost: { subtotalAmount: money, totalAmount: money, totalTaxAmount: null }, lines, warnings: [] };
}
function fixture(initial = [], accountCart = null) {
  const carts = new Map(initial.map((item) => [item.id, clone(item)]));
  let cookie = null;
  let record = { customerId: "customer-a", cartId: accountCart, merged: [], digest: "0" };
  let serial = 0;
  let variantAvailable = true;
  const calls = [];
  const put = (value) => { value.totalQuantity = value.lines.reduce((sum, item) => sum + item.quantity, 0); carts.set(value.id, value); return clone(value); };
  const storefront = {
    async getCart(id) { calls.push(["read", id]); return clone(carts.get(id) ?? null); },
    async getVariantAvailability(id, countryCode) { calls.push(["availability", id, countryCode]); return { availableForSale: variantAvailable, id, title: "Standard", price: money, productTitle: "Bat" }; },
    async createEmptyCart(buyer) { calls.push(["create", buyer]); const value = cart(`new-${++serial}`, [], buyer?.customerAccessToken ? "customer-a" : null); value.buyerIdentity.countryCode = buyer?.countryCode ?? null; value.buyerIdentity.email = buyer?.email ?? null; return put(value); },
    async updateCartBuyer(id, buyer) { calls.push(["buyer", id, buyer]); const value = clone(carts.get(id)); value.buyerIdentity.countryCode = buyer.countryCode ?? null; value.buyerIdentity.email = buyer.email ?? null; if (buyer.customerAccessToken) value.buyerIdentity.customer = { id: "customer-a" }; return put(value); },
    async addCartLines(id, lines) {
      calls.push(["add", id, clone(lines)]);
      const value = clone(carts.get(id));
      for (const input of lines) value.lines.push({ ...line(`line-${++serial}`, input.merchandiseId, input.quantity), attributes: input.attributes ?? [], sellingPlanId: input.sellingPlanId ?? null });
      return put(value);
    },
    async updateCartLines(id, lines) { const value = clone(carts.get(id)); for (const input of lines) { const item = value.lines.find((candidate) => candidate.id === input.id); item.quantity = input.quantity; if (input.attributes) item.attributes = input.attributes; } return put(value); },
    async removeCartLines(id, ids) { const value = clone(carts.get(id)); value.lines = value.lines.filter((item) => !ids.includes(item.id)); return put(value); },
  };
  const store = {
    async read() { return clone(record); },
    async save(next) { if (next.digest !== record.digest) return false; record = { ...clone(next), digest: String(Number(record.digest) + 1) }; next.digest = record.digest; return true; },
  };
  const options = { storefront, guestId: null, guestBuyer: { countryCode: "IN" }, saveGuest(id) { cookie = id; } };
  const customer = { store, buyer: { customerAccessToken: "server-only-token", email: "buyer@example.test", countryCode: "IN" } };
  return { carts, calls, options, customer, store, storefront, setVariantAvailable(value) { variantAvailable = value; }, get cookie() { return cookie; }, get record() { return record; } };
}

test("guest add, restore, quantity changes, removal and checkout keep the cart secret server-side", async () => {
  const f = fixture();
  const added = await runCartSession({ action: "add", variantId: "v1", quantity: 2 }, f.options);
  assert.equal(added.cart.totalQuantity, 2);
  assert.ok(f.cookie);
  assert.equal("id" in added.cart, false);
  assert.equal("checkoutUrl" in added.cart, false);
  assert.equal("buyerIdentity" in added.cart, false);
  f.options.guestId = f.cookie;
  assert.equal((await runCartSession({ action: "load" }, f.options)).cart.totalQuantity, 2);
  const lineId = added.cart.lines[0].id;
  assert.equal((await runCartSession({ action: "update", lineId, quantity: 3 }, f.options)).cart.totalQuantity, 3);
  const checked = await runCartSession({ action: "checkout" }, f.options);
  assert.match(checked.checkoutUrl, /^https:\/\/shop.test\/checkout\//);
  assert.ok(f.cookie, "checkout handoff does not clear an unpaid cart");
  assert.equal((await runCartSession({ action: "update", lineId, quantity: 0 }, f.options)).cart.totalQuantity, 0);
  await assert.rejects(runCartSession({ action: "checkout" }, f.options), /empty/);
});

test("guest carts use the configured storefront country when created and refreshed", async () => {
  const f = fixture();
  const options = { ...f.options, guestBuyer: { countryCode: "IN" } };
  await runCartSession({ action: "add", variantId: "v1", quantity: 1 }, options);
  assert.deepEqual(f.calls.find(([name]) => name === "create")[1], { countryCode: "IN" });

  const existing = fixture([cart("existing")]);
  await runCartSession({ action: "load" }, { ...existing.options, guestBuyer: { countryCode: "IN" }, guestId: "existing" });
  assert.deepEqual(existing.calls.find(([name]) => name === "buyer")[2], { countryCode: "IN" });
  assert.equal(existing.carts.get("existing").buyerIdentity.customer, null);
});

test("unavailable variants are rejected before a cart is created or changed", async () => {
  const f = fixture();
  f.setVariantAvailable(false);
  await assert.rejects(runCartSession({ action: "add", variantId: "v1", quantity: 1 }, f.options), /currently unavailable at your location/);
  assert.deepEqual(f.calls[0], ["availability", "v1", "IN"]);
  assert.equal(f.calls.some(([name]) => name === "create" || name === "add"), false);
});

test("expired guest carts recover silently and later adds use a fresh cart", async () => {
  const f = fixture(); f.options.guestId = "expired";
  const recovered = await runCartSession({ action: "load" }, f.options);
  assert.equal(recovered.cart, null);
  assert.deepEqual(recovered.notices, []);
  assert.equal(f.cookie, null);
  const result = await runCartSession({ action: "add", variantId: "v1", quantity: 1 }, f.options);
  assert.equal(result.cart.totalQuantity, 1);
  assert.deepEqual(result.notices, []);
});

test("expired account carts are replaced by an empty saved cart without a notice", async () => {
  const f = fixture([], "expired-account");
  const result = await runCartSession({ action: "load" }, { ...f.options, customer: f.customer });
  assert.equal(result.owner, "customer");
  assert.equal(result.cart.totalQuantity, 0);
  assert.deepEqual(result.notices, []);
  assert.notEqual(f.record.cartId, "expired-account");
  assert.equal(f.calls.filter(([name]) => name === "create").length, 1);
  const reloaded = await runCartSession({ action: "load" }, { ...f.options, customer: f.customer });
  assert.equal(reloaded.cart.totalQuantity, 0);
  assert.equal(f.calls.filter(([name]) => name === "create").length, 1);
});

test("network errors preserve the saved cart reference", async () => {
  const f = fixture([cart("saved", [line("saved-line")])]);
  f.options.guestId = "saved";
  f.options.saveGuest("saved");
  await runCartSession({ action: "load" }, f.options);
  const previousCookie = f.cookie;
  f.storefront.getCart = async () => { throw new Error("Network down"); };
  await assert.rejects(runCartSession({ action: "load" }, f.options), /Network/);
  assert.equal(f.cookie, previousCookie);
});

test("login copies the guest cart into an account-only cart, leaving old guest cookies harmless", async () => {
  const f = fixture([cart("guest", [line("g1", "v1", 2)])]);
  const result = await runCartSession({ action: "load" }, { ...f.options, guestId: "guest", customer: f.customer });
  assert.equal(result.owner, "customer"); assert.equal(result.cart.totalQuantity, 2);
  assert.notEqual(f.record.cartId, "guest"); assert.equal(f.cookie, null);
  const restored = await runCartSession({ action: "load" }, { ...f.options, customer: f.customer });
  assert.equal(restored.cart.totalQuantity, 2, "second device restores account cart without a guest cookie");
  await runCartSession({ action: "add", variantId: "private-item", quantity: 3 }, { ...f.options, customer: f.customer });
  const loggedOut = await runCartSession({ action: "load" }, { ...f.options, guestId: "guest" });
  assert.equal(loggedOut.cart.totalQuantity, 2, "stale guest cookie cannot see new account items");
});

test("guest/account merge retries after a lost response do not duplicate products", async () => {
  const f = fixture([cart("guest", [line("g1", "v1", 2)]), cart("account", [line("a1", "v2", 1)], "customer-a")], "account");
  const actualAdd = f.storefront.addCartLines; let failOnce = true;
  f.storefront.addCartLines = async (...args) => { const result = await actualAdd(...args); if (failOnce) { failOnce = false; throw new Error("Lost response"); } return result; };
  const options = { ...f.options, guestId: "guest", customer: f.customer };
  await assert.rejects(runCartSession({ action: "load" }, options), /Lost response/);
  const retry = await runCartSession({ action: "load" }, options);
  assert.equal(retry.cart.totalQuantity, 3);
  assert.equal(f.calls.filter(([name]) => name === "add").length, 1);
  assert.equal((await runCartSession({ action: "load" }, options)).cart.totalQuantity, 3);
});

test("matching account and guest variants merge into one line and sum quantities", async () => {
  const guestLine = line("g1", "v1", 1);
  guestLine.attributes = [{ key: "gift-note", value: "For Alex" }];
  const accountLine = line("a1", "v1", 1);
  accountLine.attributes = [{ key: "gift-note", value: "For Alex" }];
  const f = fixture([cart("guest", [guestLine]), cart("account", [accountLine], "customer-a")], "account");
  const options = { ...f.options, guestId: "guest", customer: f.customer };
  const result = await runCartSession({ action: "load" }, options);
  assert.equal(result.cart.totalQuantity, 2);
  assert.equal(result.cart.lines.length, 1);
  assert.equal(f.carts.get("account").lines[0].quantity, 2);
  assert.ok(f.carts.get("account").lines[0].attributes.some(({ key }) => key.startsWith("_bdmr_guest_line_")));
  assert.deepEqual(result.cart.lines[0].attributes, [{ key: "gift-note", value: "For Alex" }]);
  assert.equal((await runCartSession({ action: "load" }, options)).cart.totalQuantity, 2);
  assert.equal(f.carts.get("account").lines.length, 1);
});

test("merged quantities remain idempotent when Shopify applies an update but its response is lost", async () => {
  const f = fixture([cart("guest", [line("g1", "v1", 1)]), cart("account", [line("a1", "v1", 1)], "customer-a")], "account");
  const update = f.storefront.updateCartLines; let failOnce = true;
  f.storefront.updateCartLines = async (...args) => { const result = await update(...args); if (failOnce) { failOnce = false; throw new Error("Lost response"); } return result; };
  const options = { ...f.options, guestId: "guest", customer: f.customer };
  await assert.rejects(runCartSession({ action: "load" }, options), /Lost response/);
  const retry = await runCartSession({ action: "load" }, options);
  assert.equal(retry.cart.totalQuantity, 2);
  assert.equal(retry.cart.lines.length, 1);
  assert.equal(f.carts.get("account").lines[0].quantity, 2);
});

test("merge keeps lines separate when selling plans or customer attributes differ", async () => {
  const accountLine = line("a1", "v1");
  accountLine.sellingPlanId = "plan-a";
  accountLine.attributes = [{ key: "gift", value: "blue" }];
  const guestPlanLine = line("g1", "v1");
  guestPlanLine.sellingPlanId = "plan-b";
  guestPlanLine.attributes = [{ key: "gift", value: "blue" }];
  const guestAttributeLine = line("g2", "v1");
  guestAttributeLine.sellingPlanId = "plan-a";
  guestAttributeLine.attributes = [{ key: "gift", value: "red" }];
  const f = fixture([cart("guest", [guestPlanLine, guestAttributeLine]), cart("account", [accountLine], "customer-a")], "account");
  const result = await runCartSession({ action: "load" }, { ...f.options, guestId: "guest", customer: f.customer });
  assert.equal(result.cart.lines.length, 3);
  assert.equal(result.cart.totalQuantity, 3);
});

test("legacy duplicate account lines are consolidated on cart load", async () => {
  const f = fixture([cart("account", [line("a1", "v1", 1), line("a2", "v1", 2)], "customer-a")], "account");
  const result = await runCartSession({ action: "load" }, { ...f.options, customer: f.customer });
  assert.equal(result.cart.totalQuantity, 3);
  assert.equal(result.cart.lines.length, 1);
  assert.equal(f.carts.get("account").lines.length, 1);
  assert.equal((await runCartSession({ action: "load" }, { ...f.options, customer: f.customer })).cart.totalQuantity, 3);
});

test("compare-and-set retries preserve another device's winning cart", async () => {
  const f = fixture([cart("winner", [line("w", "v2", 2)], "customer-a"), cart("guest", [line("g")])]);
  const save = f.store.save; let first = true;
  f.store.save = async (record) => { if (first) { first = false; await save({ ...record, cartId: "winner" }); return false; } return save(record); };
  const result = await runCartSession({ action: "load" }, { ...f.options, guestId: "guest", customer: f.customer });
  assert.equal(f.record.cartId, "winner"); assert.equal(result.cart.totalQuantity, 3);
});

test("persistent compare-and-set conflicts fail without applying the user's add", async () => {
  const f = fixture(); f.store.save = async () => false;
  await assert.rejects(runCartSession({ action: "add", variantId: "v1", quantity: 1 }, { ...f.options, customer: f.customer }), /another device/);
  assert.equal(f.calls.some(([name]) => name === "add"), false);
});

test("account setup failures preserve the guest cart for recovery", async () => {
  const f = fixture([cart("guest", [line("g")])]);
  f.store.save = async () => { throw new Error("Metafield setup required"); };
  await assert.rejects(runCartSession({ action: "load" }, { ...f.options, guestId: "guest", customer: f.customer }), /setup required/);
  assert.equal(f.carts.get("guest").lines.length, 1);
  assert.equal(f.calls.some(([name]) => name === "add"), false);
});

test("logout/account switches cannot read or import a different customer's cart", async () => {
  const f = fixture([cart("other-account", [line("private")], "customer-b")]);
  const guest = await runCartSession({ action: "load" }, { ...f.options, guestId: "other-account" });
  assert.equal(guest.cart, null);
  const customer = await runCartSession({ action: "load" }, { ...f.options, guestId: "other-account", customer: f.customer });
  assert.equal(customer.cart.totalQuantity, 0);
  const legacy = await runCartSession({ action: "load", legacyCartId: "other-account" }, f.options);
  assert.equal(legacy.cart, null);
});

test("checkout refreshes buyer credentials before retrieving a fresh URL", async () => {
  const f = fixture([cart("account", [line("a")], "customer-a")], "account");
  const result = await runCartSession({ action: "checkout" }, { ...f.options, customer: f.customer });
  const buyerCall = f.calls.findIndex(([name]) => name === "buyer");
  assert.deepEqual(f.calls[buyerCall][2], f.customer.buyer);
  assert.equal(f.calls.at(-1)[0], "read"); assert.ok(result.checkoutUrl);
  assert.equal(JSON.stringify(result).includes("server-only-token"), false);
});

test("checkout delegates cart availability to Shopify checkout and line edits reject stale IDs", async () => {
  const item = line("a"); item.merchandise.availableForSale = false;
  const f = fixture([cart("guest", [item])]); const options = { ...f.options, guestId: "guest" };
  assert.ok((await runCartSession({ action: "checkout" }, options)).checkoutUrl);
  await assert.rejects(runCartSession({ action: "update", lineId: "foreign", quantity: 2 }, options), /no longer/);
});

test("Shopify cart warnings do not become false product availability errors", async () => {
  const f = fixture([cart("guest")]); const actualAdd = f.storefront.addCartLines;
  f.storefront.addCartLines = async (id, lines) => { const result = await actualAdd(id, lines.map((item) => ({ ...item, quantity: 1 }))); result.warnings = [{ code: "MERCHANDISE_NOT_ENOUGH_STOCK", message: "Only one is available" }]; return result; };
  const result = await runCartSession({ action: "add", variantId: "v1", quantity: 10 }, { ...f.options, guestId: "guest" });
  assert.equal(result.cart.totalQuantity, 1); assert.deepEqual(result.notices, []);
  assert.deepEqual(result.cart.warnings, [{ code: "MERCHANDISE_NOT_ENOUGH_STOCK", message: "Only one is available" }]);
});

test("guest merge confirmation is not shown as a cart notice", async () => {
  const f = fixture([cart("guest", [line("g1", "v1", 2)])]);
  const result = await runCartSession({ action: "load" }, { ...f.options, guestId: "guest", customer: f.customer });
  assert.equal(result.cart.totalQuantity, 2);
  assert.ok(!result.notices.some((notice) => notice.includes("guest items have been added")));
});
