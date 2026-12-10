import Link from "next/link";
import Logo from "./Logo";
import NavLinks from "./NavLinks";
import ThemeToggle from "./ThemeToggle";

export default function Header() {
  return (
    <header className="mx-auto flex w-full max-w-[1200px] flex-wrap items-center justify-between gap-3 px-4 py-5 sm:px-6">
      <Link href="/" className="flex min-w-0 items-center gap-3">
        <Logo />
        <div className="flex min-w-0 flex-col">
          <span className="truncate text-[17px] leading-tight font-bold">Sistem za sažimanje teksta</span>
          <span className="truncate text-xs text-gray-600">Automatsko sažimanje dokumenata · srpski jezik</span>
        </div>
      </Link>
      <div className="flex items-center gap-3">
        <NavLinks />
        <ThemeToggle />
      </div>
    </header>
  );
}
