import { useMemo, useState } from "react";
import { Minus, Plus } from "lucide-react";
import { useCart } from "@/contexts/CartContext";
import { formatPrice, STOCK_LABEL, stockStatus, whatsappUrl } from "@/lib/store";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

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

interface ProductCardProps {
  /** Una o varias variantes (calibres, medidas) del mismo producto. */
  variants: Product[];
  title?: string;
  variantLabel?: string;
}

const MAX_CHIPS = 8;

const STATUS_STYLE = {
  out: "bg-secondary text-secondary-foreground",
  low: "bg-[#FCEBD9] text-brand",
  ok: "bg-[#E3F4E8] text-[#166534]",
} as const;

const ProductCard = ({ variants, title, variantLabel = "Variante" }: ProductCardProps) => {
  const { addItem } = useCart();
  const [selectedId, setSelectedId] = useState(variants[0]?.id ?? "");
  const [quantity, setQuantity] = useState(1);

  const selected = useMemo(() => variants.find((v) => v.id === selectedId) ?? variants[0], [selectedId, variants]);
  if (!selected) return null;

  const status = stockStatus(selected.stock);
  const out = status === "out";
  const maxQty = Math.max(1, selected.stock);
  const hasVariants = variants.length > 1;
  const variantText = (v: Product) => v.specifications || v.name;

  const choose = (id: string) => {
    setSelectedId(id);
    setQuantity(1);
  };

  const add = () =>
    addItem(
      {
        id: selected.id,
        code: selected.code,
        name: selected.name,
        specifications: selected.specifications,
        price: selected.price,
        unit: selected.unit,
        stock: selected.stock,
      },
      quantity
    );

  return (
    <article className="flex flex-col overflow-hidden rounded-md border border-border bg-card">
      <div className="relative grid aspect-[4/3] place-items-center overflow-hidden bg-muted">
        {selected.image_url ? (
          <img src={selected.image_url} alt={title ?? selected.name} className="h-full w-full object-cover" loading="lazy" />
        ) : (
          <span className="font-tag text-sm uppercase tracking-[0.08em] text-muted-foreground/70">{selected.category}</span>
        )}
        <span className={`absolute left-2.5 top-2.5 rounded-sm px-2 py-0.5 text-xs font-bold ${STATUS_STYLE[status]}`}>
          {STOCK_LABEL[status]}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <span className="font-tag text-[13px] uppercase tracking-[0.06em] text-muted-foreground">
          {selected.category} · {selected.code}
        </span>
        <h3 className="font-display text-base font-extrabold leading-snug">{title ?? selected.name}</h3>
        {!hasVariants && selected.specifications && (
          <p className="text-[13px] text-muted-foreground">{selected.specifications}</p>
        )}

        {hasVariants && (
          <div className="flex flex-col gap-1.5">
            <span className="text-xs text-muted-foreground">{variantLabel}</span>
            {variants.length <= MAX_CHIPS ? (
              <div className="flex flex-wrap gap-1.5" role="group" aria-label={variantLabel}>
                {variants.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => choose(v.id)}
                    aria-pressed={v.id === selected.id}
                    className={`min-h-9 rounded-md px-2.5 text-[13px] font-semibold transition-colors ${
                      v.id === selected.id
                        ? "border border-primary bg-primary/10 text-primary"
                        : "border border-input bg-background hover:border-primary/60"
                    } ${v.stock <= 0 ? "line-through opacity-60" : ""}`}
                  >
                    {variantText(v)}
                  </button>
                ))}
              </div>
            ) : (
              <Select value={selected.id} onValueChange={choose}>
                <SelectTrigger className="h-11 text-sm">
                  <SelectValue placeholder={variantLabel} />
                </SelectTrigger>
                <SelectContent>
                  {variants.map((v) => (
                    <SelectItem key={v.id} value={v.id} className="py-2.5 text-sm">
                      {variantText(v)} — {formatPrice(v.price)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>
        )}

        <div className="mt-auto flex items-baseline gap-1.5 pt-2">
          <span className="font-tag text-xl font-semibold">{formatPrice(selected.price)}</span>
          {selected.unit && <span className="text-[13px] text-muted-foreground">/ {selected.unit}</span>}
        </div>

        {out ? (
          <a
            href={whatsappUrl(`Hola Electroinsumos, ¿cuándo tendrán ${selected.name} (${selected.code})?`)}
            target="_blank"
            rel="noopener noreferrer"
            className="grid h-11 place-items-center rounded-md border border-input text-sm font-bold text-foreground hover:bg-muted"
          >
            Avísame por WhatsApp
          </a>
        ) : (
          <div className="flex gap-2">
            <div className="flex items-center rounded-md border border-input">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                disabled={quantity <= 1}
                className="grid h-11 w-10 place-items-center disabled:opacity-40"
                aria-label="Menos"
              >
                <Minus size={15} />
              </button>
              <span className="w-7 text-center font-bold" aria-live="polite">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                disabled={quantity >= maxQty}
                className="grid h-11 w-10 place-items-center disabled:opacity-40"
                aria-label="Más"
              >
                <Plus size={15} />
              </button>
            </div>
            <button
              type="button"
              onClick={add}
              className="h-11 flex-1 rounded-md bg-primary text-sm font-bold text-primary-foreground hover:bg-primary/90 active:scale-[0.98]"
            >
              Agregar
            </button>
          </div>
        )}
      </div>
    </article>
  );
};

export default ProductCard;
