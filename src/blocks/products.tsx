import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useState } from "react";
import { MountainArt } from "@/components/mountain-art";
import { Button } from "@/components/ui/button";
import type { BlockOf } from "@/content/schema";
import { useCart } from "@/lib/cart";
import { imageUrl } from "@/lib/image-url";
import { Lines } from "./shared";

/** Shop block: product cards with an add-to-cart button and the cart drawer. */
export function ProductsBlock({ block }: { block: BlockOf<"products"> }) {
  const { cart, count, update, remove } = useCart();
  const [open, setOpen] = useState(false);
  const products = block.items;
  const total = products.reduce((sum, product) => sum + product.price * (cart[product.id] ?? 0), 0);

  return (
    <>
      <section className="mx-auto max-w-screen-2xl px-5 pb-28 pt-16 md:px-8 md:pt-24">
        <div className="grid grid-cols-12 gap-4">
          <div className="col-span-12 md:col-span-8">
            {block.label ? (
              <span className="text-xs font-semibold uppercase text-commerce">{block.label}</span>
            ) : null}
            <h1 className="mt-5 font-display text-6xl uppercase leading-[0.9] sm:text-7xl">
              <Lines text={block.heading} />
            </h1>
          </div>
          <div className="col-span-12 flex items-end justify-between gap-4 md:col-span-4">
            <p className="max-w-xs text-muted-foreground">{block.text}</p>
            <Button
              variant="outline"
              className="relative shrink-0 border-commerce text-commerce hover:bg-commerce"
              onClick={() => setOpen(true)}
              aria-label="Open cart"
            >
              <ShoppingBag size={18} />
              {count ? <span>{count}</span> : null}
            </Button>
          </div>
        </div>
        <div className="mt-12 grid gap-12 md:mt-20 md:grid-cols-3 md:gap-10">
          {products.map((product, index) => (
            <article key={product.id}>
              <div className="relative grid aspect-square place-items-center overflow-hidden bg-card sm:aspect-[4/5]">
                {product.image.src ? (
                  <img
                    src={imageUrl(product.image.src)}
                    alt={product.image.alt}
                    className="absolute inset-0 h-full w-full object-cover"
                    loading="lazy"
                  />
                ) : (
                  <>
                    <MountainArt
                      seed={51 + index * 13}
                      look={index + 1}
                      density={14}
                      className="absolute inset-0"
                    />
                    <span className="relative font-display text-7xl text-foreground/90">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="absolute left-4 top-4 bg-background/80 px-1.5 text-[10px] uppercase text-commerce">
                      Sample / {product.id}
                    </span>
                  </>
                )}
              </div>
              <div className="mt-5 flex justify-between gap-4">
                <div>
                  <h2 className="font-display text-lg uppercase">{product.name}</h2>
                  <p className="text-xs text-muted-foreground">{product.kind}</p>
                </div>
                <span className="text-commerce">€{product.price}</span>
              </div>
              <Button
                variant="outline"
                className="mt-5 w-full border-commerce text-commerce hover:bg-commerce hover:text-commerce-foreground"
                onClick={() => {
                  update(product.id, 1);
                  setOpen(true);
                }}
              >
                Add to cart
              </Button>
            </article>
          ))}
        </div>
      </section>
      {open ? (
        <div className="fixed inset-0 z-50 bg-background/70" onClick={() => setOpen(false)}>
          <aside
            className="ml-auto flex h-full w-full max-w-md flex-col border-l border-structure bg-card p-6"
            onClick={(event) => event.stopPropagation()}
            aria-label="Shopping cart"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl uppercase">Cart / {count}</h2>
              <Button
                variant="ghost"
                className="h-11 w-11 px-0"
                onClick={() => setOpen(false)}
                aria-label="Close cart"
              >
                <X />
              </Button>
            </div>
            <div className="mt-8 flex-1 space-y-5 overflow-auto">
              {count === 0 ? (
                <p className="text-muted-foreground">Your cart is empty.</p>
              ) : (
                products
                  .filter((product) => cart[product.id])
                  .map((product) => (
                    <div key={product.id} className="border-b border-structure pb-5">
                      <div className="flex justify-between gap-4">
                        <div>
                          <h3 className="font-semibold uppercase">{product.name}</h3>
                          <span className="text-sm text-commerce">€{product.price}</span>
                        </div>
                        <Button
                          variant="ghost"
                          className="h-10 w-10 px-0"
                          onClick={() => remove(product.id)}
                          aria-label={`Remove ${product.name}`}
                        >
                          <Trash2 size={16} />
                        </Button>
                      </div>
                      <div className="mt-3 flex items-center gap-3">
                        <Button
                          variant="ghost"
                          className="h-9 w-9 min-h-9 border border-structure px-0"
                          onClick={() => update(product.id, -1)}
                          aria-label="Decrease quantity"
                        >
                          <Minus size={14} />
                        </Button>
                        <span>{cart[product.id]}</span>
                        <Button
                          variant="ghost"
                          className="h-9 w-9 min-h-9 border border-structure px-0"
                          onClick={() => update(product.id, 1)}
                          aria-label="Increase quantity"
                        >
                          <Plus size={14} />
                        </Button>
                      </div>
                    </div>
                  ))
              )}
            </div>
            <div className="border-t border-structure pt-5">
              <div className="mb-5 flex justify-between font-display text-lg uppercase">
                <span>Total</span>
                <span className="text-commerce">€{total}</span>
              </div>
              <Button variant="commerce" className="w-full" disabled>
                Checkout coming later
              </Button>
            </div>
          </aside>
        </div>
      ) : null}
    </>
  );
}
