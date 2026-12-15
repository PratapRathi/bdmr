"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { ClipboardList, LogIn, LogOut, UserRound } from "lucide-react";

type ProfileMenuProps = {
  isPending: boolean;
  isSessionUnknown: boolean;
  isSignedIn: boolean;
  name: string | null;
  email: string | null;
  error: string | null;
  onLogin: () => void;
  onLogout: () => Promise<void>;
  onRetrySession: () => Promise<void>;
};

export function ProfileMenu({ isPending, isSessionUnknown, isSignedIn, name, email, error, onLogin, onLogout, onRetrySession }: ProfileMenuProps) {
  const menuRef = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const menu = menuRef.current;
    if (!menu) return;

    const closeOnOutsidePointer = (event: PointerEvent) => {
      if (menu.open && event.target instanceof Node && !menu.contains(event.target)) menu.open = false;
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || !menu.open) return;
      menu.open = false;
      menu.querySelector("summary")?.focus();
    };

    document.addEventListener("pointerdown", closeOnOutsidePointer);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsidePointer);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, []);

  const closeMenu = () => {
    if (menuRef.current) menuRef.current.open = false;
  };

  return (
    <details className="group/profile relative" ref={menuRef}>
      <summary
        aria-label="Open profile menu"
        className="inline-flex size-10 cursor-pointer list-none items-center justify-center rounded-full hover:bg-white/10 [&::-webkit-details-marker]:hidden"
      >
        <UserRound size={20} />
      </summary>
      <div className="absolute right-0 top-12 z-50 w-64 rounded-xl border border-slate-200 bg-white p-3 text-slate-900 shadow-2xl">
        {isPending ? (
          <div className="px-3 py-2">
            <p className="text-sm text-slate-600" role="status">
              {isSessionUnknown ? "We couldn’t verify your account session." : "Checking your account…"}
            </p>
            {isSessionUnknown && (
              <button className="mt-2 text-sm font-semibold text-red-700 underline-offset-4 hover:underline" onClick={() => void onRetrySession()} type="button">
                Check again
              </button>
            )}
          </div>
        ) : isSignedIn ? (
          <>
            <div className="border-b border-slate-100 px-3 pb-3">
              <p className="truncate text-sm font-bold">{name || "Your BDMR account"}</p>
              {email && <p className="mt-0.5 truncate text-xs text-slate-500">{email}</p>}
            </div>
            <Link
              className="mt-2 flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold hover:bg-slate-100"
              href="/account"
              onClick={() => menuRef.current?.removeAttribute("open")}
            >
              <UserRound size={16} /> View profile
            </Link>
            <Link
              className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold hover:bg-slate-100"
              href="/account/orders"
              onClick={() => menuRef.current?.removeAttribute("open")}
            >
              <ClipboardList size={16} /> Order history
            </Link>
            <button
              className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-red-600 hover:bg-red-50"
              onClick={async () => {
                await onLogout();
                menuRef.current?.removeAttribute("open");
              }}
              type="button"
            >
              <LogOut size={16} /> Log out
            </button>
          </>
        ) : (
          <>
            <p className="px-3 pb-2 pt-1 text-sm text-slate-600">Sign in to manage your BDMR account.</p>
            <button
              className="flex w-full items-center gap-2 rounded-lg bg-red-600 px-3 py-2.5 text-sm font-bold text-white hover:bg-red-700"
              onClick={() => {
                closeMenu();
                onLogin();
              }}
              type="button"
            >
              <LogIn size={16} /> Login
            </button>
          </>
        )}
        {error && <p className="px-3 pt-2 text-xs text-red-600" role="alert">{error}</p>}
      </div>
    </details>
  );
}
