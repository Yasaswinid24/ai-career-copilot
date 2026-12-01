"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { Me } from "@/lib/types";

const links = [
  { href: "/", label: "Jobs" },
  { href: "/tracker", label: "Tracker" },
  { href: "/learning", label: "Learning" },
];

export default function Nav() {
  const path = usePathname().replace(/\/$/, "") || "/";
  const [me, setMe] = useState<Me | null>(null);
  useEffect(() => { api.me().then(setMe); }, []);

  return (
    <header className="border-b border-line bg-surface">
      <div className="mx-auto flex max-w-6xl items-center gap-8 px-5 py-3.5">
        <Link href="/" className="text-[15px] font-semibold tracking-tight">
          Career Copilot
        </Link>
        <nav className="flex gap-1" aria-label="Main">
          {links.map((l) => {
            const active = l.href === path;
            return (
              <Link
                key={l.href}
                href={l.href}
                aria-current={active ? "page" : undefined}
                className={`rounded-md px-3 py-1.5 text-sm transition-colors ${
                  active ? "bg-ink text-white" : "text-muted hover:bg-paper hover:text-ink"
                }`}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>
        <div className="ml-auto text-sm">
          {me?.logged_in ? (
            <span className="flex items-center gap-3">
              {me.picture && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={me.picture} alt="" className="size-7 rounded-full" referrerPolicy="no-referrer" />
              )}
              <span className="hidden sm:inline">{me.name}</span>
              <a href="/auth/logout" className="text-muted hover:text-ink">Log out</a>
            </span>
          ) : me ? (
            <a href="/auth/login" className="rounded-md border border-line px-3 py-1.5 hover:bg-paper">
              Sign in with Google
            </a>
          ) : null}
        </div>
      </div>
    </header>
  );
}
