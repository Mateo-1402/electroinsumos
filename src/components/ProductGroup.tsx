import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { useCart } from "@/contexts/CartContext";
import { displayName, formatPrice, STOCK_LABEL, stockStatus, whatsappUrl } from "@/lib/store";

export interface Product {
  id: string;
  code: string;
  name: string;
  category: string;
  specifications: string | null;
  price: number;
  unit: string | null;
  stock: number;
  image_url: string | null;
}

interface ProductGroupProps {
  title: string;
  category: string;
  products: Product[];
  /** Con búsqueda activa se muestran todas las filas. */
  expanded?: boolean;
}

const COLLAPSED_ROWS = 8;

const STATUS_COLOR = {
  out: "text-muted-foreground",
  low: "text-brand",
  ok: "text-accent",
} as const;

const ProductRow = ({ product }: { product: Product }) => {
  const { items, addItem, updateQuantity } = useCart();
  const inCart = items.find((i) => i.id === product.id);
  const status = stockStatus(product.stock);
  const label = product.specifications || product.name;

  const add = () =>
    addItem({
      id: product.id,
      code: product.code,
      name: product.specifications ? `${displayName(product.name)} ${product.specifications}` : displayName(product.name),
      specifications: null,
      price: product.price,
      unit: product.unit,
      stock: product.stock,
    });

  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3 sm:flex-nowrap">
      <div className="min-w-0 flex-1 basis-[60%] sm:basis-auto">
        <p className="font-tag text-[17px] font-semibold leading-tight">{label}</p>
        <p className="mt-0.5 text-[13px] text-muted-foreground">
          <span className="font-tag">{product.code}</span>
          <span aria-hidden="true"> · </span>
          <span className={`font-semibold ${STATUS_COLOR[status]}`}>{STOCK_LABEL[status]}</span>
        </p>
      </div>

      <div className="flex shrink-0 items-baseline gap-1 sm:w-28 sm:justify-end">
        <span className="font-tag text-lg font-semibold">{formatPrice(product.price)}</span>
        {product.unit && product.unit !== "unidad" && (
          <span className="text-xs text-muted-foreground">/ {product.unit}</span>
        )}
      </div>

      <div className="ml-auto flex shrink-0 justify-end sm:w-[132px]">
        {status === "out" ? (
          <a
            href={whatsappUrl(`Hola Electroinsumos, ¿cuándo tendrán ${displayName(product.name)} ${label} (${product.code})?`)}
            target="_blank"
            rel="noopener noreferrer"
            className="grid h-10 w-full place-items-center rounded-md border border-input px-3 text-sm font-bold hover:bg-muted"
          >
            Avísame
          </a>
        ) : inCart ? (
          <div className="flex h-10 w-full items-center justify-between rounded-md border border-primary bg-primary/5 text-primary">
            <button
              onClick={() => updateQuantity(product.id, inCart.quantity - 1)}
              className="grid h-10 w-10 place-items-center"
              aria-label={`Quitar uno de ${label}`}
            >
              <Minus size={15} />
            </button>
            <span className="font-bold" aria-live="polite">{inCart.quantity}</span>
            <button
              onClick={() => updateQuantity(product.id, inCart.quantity + 1)}
              disabled={inCart.quantity >= product.stock}
              className="grid h-10 w-10 place-items-center disabled:opacity-40"
              aria-label={`Agregar uno de ${label}`}
            >
              <Plus size={15} />
            </button>
          </div>
        ) : (
          <button
            onClick={add}
            className="h-10 w-full rounded-md bg-primary px-4 text-sm font-bold text-primary-foreground hover:bg-primary/90 active:scale-[0.98]"
          >
            Agregar
          </button>
        )}
      </div>
    </li>
  );
};

const ProductGroup = ({ title, category, products, expanded = false }: ProductGroupProps) => {
  const [showAll, setShowAll] = useState(false);
  const image = products.find((p) => p.image_url)?.image_url;
  const collapsible = !expanded && products.length > COLLAPSED_ROWS + 2;
  const visible = collapsible && !showAll ? products.slice(0, COLLAPSED_ROWS) : products;
  const many = products.length > 1;

  return (
    <section className="rounded-md border border-border bg-card">
      <header className="flex items-center gap-4 border-b-2 border-secondary px-4 py-3 md:px-5">
        {image && (
          <img src={image} alt={title} className="h-16 w-16 shrink-0 rounded-md bg-muted object-cover" loading="lazy" />
        )}
        <div className="min-w-0 flex-1">
          <p className="font-tag text-[13px] uppercase tracking-[0.06em] text-muted-foreground">
            {category}
            {many && ` · ${products.length} medidas`}
          </p>
          <h2 className="font-display text-xl font-black leading-tight md:text-2xl">{displayName(title)}</h2>
        </div>
      </header>

      <ul className="divide-y divide-border px-4 md:px-5">
        {visible.map((p) => (
          <ProductRow key={p.id} product={p} />
        ))}
      </ul>

      {collapsible && (
        <button
          onClick={() => setShowAll((v) => !v)}
          className="w-full border-t border-border py-3 text-sm font-bold text-primary hover:bg-muted"
          aria-expanded={showAll}
        >
          {showAll ? "Mostrar menos" : `Ver las ${products.length} medidas`}
        </button>
      )}
    </section>
  );
};

export default ProductGroup;
