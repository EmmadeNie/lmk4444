import { Link } from "@tanstack/react-router";
import { Menu, ShoppingBag, X } from "lucide-react";
import { useState, type CSSProperties, type ReactNode } from "react";
import { Button } from "@/components/ui/button";

const links = [
  { to: "/artwork" as const, label: "Artwork" },
  { to: "/tattoo" as const, label: "Tattoo" },
  { to: "/installations" as const, label: "Installations" },
  { to: "/projects" as const, label: "Projects" },
  { to: "/shop" as const, label: "Shop" },
];

export function LmkLogo({ suffix }: { suffix?: string | undefined }) {
  return (
    <span className="flex items-baseline font-display text-xl uppercase leading-none">
      <span className="border-b-2 border-current">LMK</span>
      {suffix ? <span className="ml-1 text-xs font-normal text-muted-foreground">{suffix}</span> : null}
    </span>
  );
}

/**
 * `background` lets a page swap the flat background for its own, such as a pattern. It stays put
 * behind the page (and fills the header bar) while the content scrolls over it.
 */
export function SiteShell({ children, suffix, cartCount = 0, background }: { children: ReactNode; suffix?: string; cartCount?: number; background?: CSSProperties }) {
  const [open, setOpen] = useState(false);

  return (
    <div className={background ? "relative isolate min-h-screen text-foreground" : "min-h-screen bg-background text-foreground"}>
      {background ? <div aria-hidden="true" className="fixed inset-0 -z-10" style={background} /> : null}
      <header className="fixed inset-x-0 top-0 z-40 border-b border-structure/55 bg-background/90 backdrop-blur-md" style={background}>
        <div className="mx-auto flex h-20 max-w-screen-2xl items-center justify-between px-5 md:px-8">
          <Link to="/" aria-label="LMK home" onClick={() => setOpen(false)}><LmkLogo suffix={suffix} /></Link>
          <nav className="hidden items-center gap-8 md:flex" aria-label="Primary navigation">
            {links.map((link) => (
              <Link key={link.to} to={link.to} className="text-xs font-semibold uppercase text-muted-foreground transition-colors hover:text-interactive" activeProps={{ className: "text-discipline" }}>
                {link.label}
              </Link>
            ))}
            <Link to="/shop" aria-label={`Cart with ${cartCount} items`} className="relative text-commerce">
              <ShoppingBag size={18} strokeWidth={1.7} />
              {cartCount > 0 ? <span className="absolute -right-2 -top-2 text-[9px] font-bold">{cartCount}</span> : null}
            </Link>
          </nav>
          <Button variant="ghost" className="h-11 w-11 px-0 md:hidden" onClick={() => setOpen((value) => !value)} aria-expanded={open} aria-label="Toggle menu">
            {open ? <X size={22} /> : <Menu size={22} />}
          </Button>
        </div>
        {open ? (
          <nav className="border-t border-structure bg-background px-5 py-5 md:hidden" aria-label="Mobile navigation">
            {links.map((link) => <Link key={link.to} to={link.to} onClick={() => setOpen(false)} className="block border-b border-structure/50 py-4 font-display text-xl uppercase">{link.label}</Link>)}
          </nav>
        ) : null}
      </header>
      <main className="pt-20">{children}</main>
      <footer className="border-t border-structure/60 px-5 py-10 md:px-8">
        <div className="mx-auto flex max-w-screen-2xl flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
          <LmkLogo />
          <p className="max-w-sm text-xs uppercase text-muted-foreground">Artwork · Tattoo · Installations · Projects · Editions</p>
          <span className="text-xs text-metadata">LMK © 2026</span>
        </div>
      </footer>
    </div>
  );
}