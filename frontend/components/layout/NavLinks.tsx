"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "Sažimanje" },
  { href: "/evaluacija", label: "Evaluacija" },
];

export default function NavLinks() {
  const pathname = usePathname().replace(/\/$/, "") || "/";

  return (
    <nav aria-label="Glavna navigacija" className="flex items-center gap-1 rounded-xl bg-gray-100 p-1">
      {LINKS.map((link) => {
        const active = pathname === link.href;
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
              active ? "bg-surface text-gray-900 shadow-tab" : "text-gray-600 hover:text-gray-900"
            }`}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
