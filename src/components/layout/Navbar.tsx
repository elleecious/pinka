"use client";

import { useState } from "react";
import { Menu, X } from "lucide-react";

const LINKS = [
  { href: "#home", label: "Home" },
  { href: "#explore", label: "Explore Restaurants" },
  { href: "#map", label: "Food Map" },
  { href: "#about", label: "About" },
  { href: "#contact", label: "Contact" },
];

export function Logo({ className = "" }: { className?: string }) {
  return (
    <a href="#home" className={`inline-flex items-center gap-2 font-heading text-xl font-bold text-pinka-deep ${className}`} aria-label="Pinka home">
      <span className="grid h-8 w-8 place-items-center rounded-full bg-pinka-rose text-white shadow-soft">
        <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden>
          <path d="M12 22s-7-6.2-7-12a7 7 0 1 1 14 0c0 5.8-7 12-7 12zm0-9a3 3 0 1 0 0-6 3 3 0 0 0 0 6z" />
        </svg>
      </span>
      Pinka
    </a>
  );
}

export function Navbar() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 border-b border-pinka-rose/15 bg-pinka-blush/90 backdrop-blur">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4" aria-label="Main">
        <Logo />
        <ul className="hidden items-center gap-1 md:flex">
          {LINKS.map((l) => (
            <li key={l.href}>
              <a href={l.href} className="rounded-full px-3.5 py-2 text-sm font-medium text-pinka-charcoal transition-colors hover:bg-pinka-soft hover:text-pinka-deep">
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <button className="grid h-10 w-10 place-items-center rounded-full text-pinka-deep hover:bg-pinka-soft md:hidden" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>
      {open && (
        <ul className="border-t border-pinka-rose/15 bg-pinka-blush px-4 pb-3 md:hidden">
          {LINKS.map((l) => (
            <li key={l.href}>
              <a href={l.href} onClick={() => setOpen(false)} className="block rounded-2xl px-3 py-3 text-sm font-medium text-pinka-charcoal hover:bg-pinka-soft">
                {l.label}
              </a>
            </li>
          ))}
        </ul>
      )}
    </header>
  );
}
