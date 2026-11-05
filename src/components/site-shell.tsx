import { Link } from "@tanstack/react-router";
import { Menu, ShoppingBag, X } from "lucide-react";
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/lib/cart";
import { livePage, menuPages } from "@/content/pages";

// The menu follows the pages marked "In menu" in the editor (src/content/site.json).
const links = menuPages.map((page) => ({ slug: page.slug, label: page.name }));
const hasShop = Boolean(livePage("shop"));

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
export function SiteShell({ children, suffix, background }: { children: ReactNode; suffix?: string | undefined; background?: CSSProperties | undefined }) {
  const [open, setOpen] = useState(false);
  const cartCount = useCart().count;

  // Keep the page still behind the full-screen phone menu.
  useEffect(() => {
    if (!open) return;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = overflow;
    };
  }, [open]);

  return (
    <div className={background ? "relative isolate min-h-screen text-foreground" : "min-h-screen bg-background text-foreground"}>
      {background ? <div aria-hidden="true" className="fixed inset-0 -z-10" style={background} /> : null}
      <header className="fixed inset-x-0 top-0 z-40 border-b border-structure/55 bg-background/90 backdrop-blur-md" style={background}>
        <div className="mx-auto flex h-20 max-w-screen-2xl items-center justify-between px-5 md:px-8">
          <Link to="/" aria-label="LMK home" onClick={() => setOpen(false)}><LmkLogo suffix={suffix} /></Link>
          <nav className="hidden items-center gap-8 md:flex" aria-label="Primary navigation">
            {links.map((link) => (
              <Link key={link.slug} to="/$slug" params={{ slug: link.slug }} className="text-xs font-semibold uppercase text-muted-foreground transition-colors hover:text-interactive" activeProps={{ className: "text-discipline" }}>
                {link.label}
              </Link>
            ))}
            {hasShop ? (
            <Link to="/$slug" params={{ slug: "shop" }} aria-label={`Cart with ${cartCount} items`} className="relative text-commerce">
              <ShoppingBag size={18} strokeWidth={1.7} />
              {cartCount > 0 ? <span className="absolute -right-2 -top-2 text-[9px] font-bold">{cartCount}</span> : null}
            </Link>
            ) : null}
          </nav>
          <Button variant="ghost" className="h-11 w-11 px-0 md:hidden" onClick={() => setOpen((value) => !value)} aria-expanded={open} aria-label="Toggle menu">
            {open ? <X size={22} /> : <Menu size={22} />}
          </Button>
        </div>
      </header>
      {/* Outside the header: its backdrop blur would otherwise clip this fixed panel to the bar. */}
      {open ? (
        <nav
          className="fixed inset-x-0 bottom-0 top-20 z-40 flex flex-col overflow-y-auto bg-background px-5 pb-8 pt-6 md:hidden"
          aria-label="Mobile navigation"
        >
          <ol className="border-t border-structure/60">
            {links.map((link, index) => (
              <li
                key={link.slug}
                className="animate-in fade-in slide-in-from-bottom-2 fill-mode-both duration-500"
                style={{ animationDelay: `${index * 60}ms` }}
              >
                <Link
                  to="/$slug"
                  params={{ slug: link.slug }}
                  onClick={() => setOpen(false)}
                  className="flex items-baseline gap-4 border-b border-structure/60 py-5 font-display text-[2rem] uppercase leading-none"
                  activeProps={{ className: "text-discipline" }}
                >
                  <span className="w-7 shrink-0 font-sans text-xs font-semibold text-metadata tabular-nums">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  {link.label}
                </Link>
              </li>
            ))}
          </ol>
          <div className="mt-auto flex items-end justify-between pt-10 text-xs uppercase text-muted-foreground">
            <span>Artwork · Tattoo · Space</span>
            <span className="text-metadata">LMK © 2026</span>
          </div>
        </nav>
      ) : null}
      <main className="pt-20">{children}</main>
      {/* Above any pinned art on the page, so the footer is never covered. */}
      <footer className="relative z-10 border-t border-structure/60 bg-background px-5 pb-10 pt-14 md:py-10 md:px-8">
        <div className="mx-auto flex max-w-screen-2xl flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
          <Link to="/" aria-label="LMK home" className="w-fit">
            <span className="block font-display text-7xl uppercase leading-none sm:hidden">
              <span className="border-b-4 border-current">LMK</span>
            </span>
            <span className="hidden sm:block">
              <LmkLogo />
            </span>
          </Link>
          <nav className="grid grid-cols-2 border-t border-structure/60 sm:hidden" aria-label="Footer navigation">
            {links.map((link) => (
              <Link
                key={link.slug}
                to="/$slug"
                  params={{ slug: link.slug }}
                className="border-b border-structure/60 py-4 text-sm font-semibold uppercase text-muted-foreground odd:pr-4 even:pl-4 even:border-l"
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <p className="hidden max-w-sm text-xs uppercase text-muted-foreground sm:block">Artwork · Tattoo · Installations · Projects · Editions</p>
          <span className="text-xs text-metadata">LMK © 2026</span>
        </div>
      </footer>
    </div>
  );
}