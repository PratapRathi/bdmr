"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { commerceApi } from "@/modules/commerce/shopify/client/api";
import type { CommerceProduct } from "@/modules/commerce/shopify/shared/types";
import { ProductSearchSuggestions } from "@/modules/search/ui/ProductSearchSuggestions";

const MIN_QUERY_LENGTH = 2;
const SEARCH_DEBOUNCE_MS = 250;
const SUGGESTION_LIMIT = 5;

export function HeaderProductSearch() {
  const router = useRouter();
  const rootId = useId();
  const desktopRootRef = useRef<HTMLDivElement>(null);
  const desktopInputRef = useRef<HTMLInputElement>(null);
  const mobileInputRef = useRef<HTMLInputElement>(null);
  const debounceRef = useRef<number | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const requestIdRef = useRef(0);
  const [query, setQuery] = useState("");
  const [products, setProducts] = useState<CommerceProduct[]>([]);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [desktopOpen, setDesktopOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  function stopPendingSearch() {
    requestIdRef.current += 1;
    if (debounceRef.current !== null) window.clearTimeout(debounceRef.current);
    debounceRef.current = null;
    abortRef.current?.abort();
    abortRef.current = null;
  }

  function updateQuery(value: string) {
    setQuery(value);
    setActiveIndex(-1);
    setProducts([]);
    setError(null);
    stopPendingSearch();

    const trimmedQuery = value.trim();
    if (trimmedQuery.length < MIN_QUERY_LENGTH) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    const requestId = requestIdRef.current;
    debounceRef.current = window.setTimeout(async () => {
      const controller = new AbortController();
      abortRef.current = controller;
      try {
        const result = await commerceApi.searchSuggestions(trimmedQuery, SUGGESTION_LIMIT, controller.signal);
        if (requestId === requestIdRef.current && !controller.signal.aborted) setProducts(result.nodes);
      } catch {
        if (requestId === requestIdRef.current && !controller.signal.aborted) {
          setError("Search is temporarily unavailable. Please try again.");
        }
      } finally {
        if (requestId === requestIdRef.current) {
          setIsLoading(false);
          abortRef.current = null;
        }
      }
    }, SEARCH_DEBOUNCE_MS);
  }

  useEffect(() => () => {
    if (debounceRef.current !== null) window.clearTimeout(debounceRef.current);
    abortRef.current?.abort();
  }, []);

  useEffect(() => {
    if (!desktopOpen) return;
    const closeOnOutsidePointer = (event: PointerEvent) => {
      if (event.target instanceof Node && !desktopRootRef.current?.contains(event.target)) {
        setDesktopOpen(false);
        setActiveIndex(-1);
      }
    };
    document.addEventListener("pointerdown", closeOnOutsidePointer);
    return () => document.removeEventListener("pointerdown", closeOnOutsidePointer);
  }, [desktopOpen]);

  useEffect(() => {
    if (mobileOpen) mobileInputRef.current?.focus();
  }, [mobileOpen]);

  function selectProduct(product: CommerceProduct) {
    setDesktopOpen(false);
    setMobileOpen(false);
    setActiveIndex(-1);
    router.push(`/products/${product.handle}`);
  }

  function selectFirstSuggestion() {
    const product = activeIndex >= 0 ? products[activeIndex] : products[0];
    if (product) selectProduct(product);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown" && products.length > 0) {
      event.preventDefault();
      setActiveIndex((current) => current < 0 ? 0 : (current + 1) % products.length);
    } else if (event.key === "ArrowUp" && products.length > 0) {
      event.preventDefault();
      setActiveIndex((current) => current < 0 ? products.length - 1 : (current + products.length - 1) % products.length);
    } else if (event.key === "Enter" && products.length > 0) {
      event.preventDefault();
      selectFirstSuggestion();
    } else if (event.key === "Escape") {
      setDesktopOpen(false);
      setMobileOpen(false);
      setActiveIndex(-1);
    }
  }

  function handleMobileOpenChange(open: boolean) {
    setMobileOpen(open);
    if (open) setDesktopOpen(false);
    setActiveIndex(-1);
  }

  const desktopListId = `header-product-search-${rootId}-desktop`;
  const mobileListId = `header-product-search-${rootId}-mobile`;

  return (
    <>
      <div ref={desktopRootRef} className="relative hidden h-10 min-w-40 max-w-64 flex-1 md:block lg:max-w-60">
        <div role="search" className="flex h-10 items-center gap-2 rounded-full bg-[#172633] px-4 text-white/50">
          <Search size={15} aria-hidden="true" />
          <Input
            ref={desktopInputRef}
            type="search"
            role="combobox"
            aria-label="Search products"
            aria-autocomplete="list"
            aria-expanded={desktopOpen && query.trim().length >= MIN_QUERY_LENGTH}
            aria-controls={desktopListId}
            aria-activedescendant={activeIndex >= 0 ? `${desktopListId}-option-${activeIndex}` : undefined}
            autoComplete="off"
            maxLength={120}
            value={query}
            onFocus={() => setDesktopOpen(true)}
            onChange={(event) => {
              setDesktopOpen(true);
              updateQuery(event.currentTarget.value);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Search for bats, kits, gear..."
            className="h-10 min-w-0 border-0 bg-transparent px-0 text-xs text-white placeholder:text-white/50 focus-visible:ring-0"
          />
          <button
            type="button"
            aria-label="Open selected product suggestion"
            disabled={products.length === 0}
            onClick={selectFirstSuggestion}
            className="grid size-7 shrink-0 place-items-center rounded-full text-white/60 transition hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Search size={15} aria-hidden="true" />
          </button>
        </div>
        {desktopOpen && (
          <div className="absolute right-0 top-12 z-60 w-[min(24rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-2xl">
            <ProductSearchSuggestions
              listId={desktopListId}
              query={query}
              products={products}
              activeIndex={activeIndex}
              isLoading={isLoading}
              error={error}
              onSelect={selectProduct}
              onHighlight={setActiveIndex}
              onRetry={() => updateQuery(query)}
            />
          </div>
        )}
      </div>

      <div className="md:hidden">
        <Dialog open={mobileOpen} onOpenChange={handleMobileOpenChange}>
          <DialogTrigger
            render={<button type="button" aria-label="Search products" className="inline-flex size-10 items-center justify-center rounded-full hover:bg-white/10" />}
          >
            <Search />
          </DialogTrigger>
          <DialogContent className="fixed inset-0 left-0 top-0 h-dvh w-full max-w-none translate-x-0 translate-y-0 gap-4 overflow-y-auto rounded-none bg-white p-4 pt-14 text-slate-950 sm:max-w-none">
            <DialogTitle className="sr-only">Search products</DialogTitle>
            <DialogDescription className="sr-only">Search the BDMR product catalog and choose a product suggestion.</DialogDescription>
            <div className="relative self-start">
              <div role="search" className="flex h-12 items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4">
                <Search size={18} className="shrink-0 text-slate-500" aria-hidden="true" />
                <Input
                  ref={mobileInputRef}
                  type="search"
                  role="combobox"
                  aria-label="Search products"
                  aria-autocomplete="list"
                  aria-expanded={query.trim().length >= MIN_QUERY_LENGTH}
                  aria-controls={mobileListId}
                  aria-activedescendant={activeIndex >= 0 ? `${mobileListId}-option-${activeIndex}` : undefined}
                  autoComplete="off"
                  maxLength={120}
                  value={query}
                  onChange={(event) => updateQuery(event.currentTarget.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Search for bats, kits, gear..."
                  className="h-12 border-0 bg-transparent px-0 text-base focus-visible:ring-0"
                />
                <button
                  type="button"
                  aria-label="Open selected product suggestion"
                  disabled={products.length === 0}
                  onClick={selectFirstSuggestion}
                  className="grid size-8 shrink-0 place-items-center rounded-full text-slate-600 hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Search size={17} aria-hidden="true" />
                </button>
              </div>
              <div className="absolute left-0 right-0 top-full z-10 mt-2 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
                <ProductSearchSuggestions
                  listId={mobileListId}
                  query={query}
                  products={products}
                  activeIndex={activeIndex}
                  isLoading={isLoading}
                  error={error}
                  onSelect={selectProduct}
                  onHighlight={setActiveIndex}
                  onRetry={() => updateQuery(query)}
                />
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </>
  );
}
