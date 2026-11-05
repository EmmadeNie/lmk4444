import { createFileRoute } from "@tanstack/react-router";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useEffect, useState } from "react";
import { MountainArt } from "@/components/mountain-art";
import { SiteShell } from "@/components/site-shell";
import { Button } from "@/components/ui/button";
import { sampleProducts } from "@/lib/lmk-data";

export const Route = createFileRoute("/shop")({
  head: () => ({ meta: [
    { title: "LMKshop — Limited editions" },
    { name: "description", content: "A preview shop for limited LMK prints, studio objects, and garments." },
    { property: "og:title", content: "LMKshop — Limited editions" },
    { property: "og:description", content: "Preview limited editions and studio objects by LMK." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: ShopPage,
});

type Cart = Record<string, number>;

function ShopPage() {
  const [cart, setCart] = useState<Cart>({});
  const [open, setOpen] = useState(false);
  useEffect(() => { const saved = window.localStorage.getItem("lmk-cart"); if (saved) { try { setCart(JSON.parse(saved) as Cart); } catch { window.localStorage.removeItem("lmk-cart"); } } }, []);
  useEffect(() => { window.localStorage.setItem("lmk-cart", JSON.stringify(cart)); }, [cart]);
  const count = Object.values(cart).reduce((sum, quantity) => sum + quantity, 0);
  const total = sampleProducts.reduce((sum, product) => sum + product.price * (cart[product.id] ?? 0), 0);
  const update = (id: string, change: number) => setCart((current) => { const quantity = Math.max(0, (current[id] ?? 0) + change); const next = { ...current, [id]: quantity }; if (!quantity) delete next[id]; return next; });

  return <SiteShell suffix="shop" cartCount={count}><section className="mx-auto max-w-screen-2xl px-5 pb-28 pt-16 md:px-8 md:pt-24"><div className="grid grid-cols-12 gap-4"><div className="col-span-12 md:col-span-8"><span className="text-xs font-semibold uppercase text-commerce">Sample catalogue</span><h1 className="mt-5 font-display text-6xl uppercase leading-[0.9] sm:text-7xl">Objects<br />in edition</h1></div><div className="col-span-12 flex items-end justify-between gap-4 md:col-span-4"><p className="max-w-xs text-muted-foreground">A working shop preview. Product names, stock, and prices are placeholders until the real collection is supplied.</p><Button variant="outline" className="relative shrink-0 border-commerce text-commerce hover:bg-commerce" onClick={() => setOpen(true)} aria-label="Open cart"><ShoppingBag size={18} />{count ? <span>{count}</span> : null}</Button></div></div><div className="mt-12 grid gap-12 md:mt-20 md:grid-cols-3 md:gap-10">{sampleProducts.map((product, index) => <article key={product.id}><div className="relative grid aspect-square place-items-center overflow-hidden bg-card sm:aspect-[4/5]"><MountainArt seed={51 + index * 13} look={index + 1} density={14} className="absolute inset-0" /><span className="relative font-display text-7xl text-foreground/90">{String(index + 1).padStart(2,'0')}</span><span className="absolute left-4 top-4 bg-background/80 px-1.5 text-[10px] uppercase text-commerce">Sample / {product.id}</span></div><div className="mt-5 flex justify-between gap-4"><div><h2 className="font-display text-lg uppercase">{product.name}</h2><p className="text-xs text-muted-foreground">{product.kind}</p></div><span className="text-commerce">€{product.price}</span></div><Button variant="outline" className="mt-5 w-full border-commerce text-commerce hover:bg-commerce hover:text-commerce-foreground" onClick={() => { update(product.id, 1); setOpen(true); }}>Add to cart</Button></article>)}</div></section>{open ? <div className="fixed inset-0 z-50 bg-background/70" onClick={() => setOpen(false)}><aside className="ml-auto flex h-full w-full max-w-md flex-col border-l border-structure bg-card p-6" onClick={(event) => event.stopPropagation()} aria-label="Shopping cart"><div className="flex items-center justify-between"><h2 className="font-display text-2xl uppercase">Cart / {count}</h2><Button variant="ghost" className="h-11 w-11 px-0" onClick={() => setOpen(false)} aria-label="Close cart"><X /></Button></div><div className="mt-8 flex-1 space-y-5 overflow-auto">{count === 0 ? <p className="text-muted-foreground">Your cart is empty.</p> : sampleProducts.filter((product) => cart[product.id]).map((product) => <div key={product.id} className="border-b border-structure pb-5"><div className="flex justify-between gap-4"><div><h3 className="font-semibold uppercase">{product.name}</h3><span className="text-sm text-commerce">€{product.price}</span></div><Button variant="ghost" className="h-10 w-10 px-0" onClick={() => setCart((current) => { const next = { ...current }; delete next[product.id]; return next; })} aria-label={`Remove ${product.name}`}><Trash2 size={16} /></Button></div><div className="mt-3 flex items-center gap-3"><Button variant="ghost" className="h-9 w-9 min-h-9 border border-structure px-0" onClick={() => update(product.id, -1)} aria-label="Decrease quantity"><Minus size={14} /></Button><span>{cart[product.id]}</span><Button variant="ghost" className="h-9 w-9 min-h-9 border border-structure px-0" onClick={() => update(product.id, 1)} aria-label="Increase quantity"><Plus size={14} /></Button></div></div>)}</div><div className="border-t border-structure pt-5"><div className="mb-5 flex justify-between font-display text-lg uppercase"><span>Total</span><span className="text-commerce">€{total}</span></div><Button variant="commerce" className="w-full" disabled>Checkout coming later</Button></div></aside></div> : null}</SiteShell>;
}