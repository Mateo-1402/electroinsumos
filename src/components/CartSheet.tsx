import { useState } from "react";
import { CheckCircle2, Minus, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/contexts/CartContext";
import { supabase } from "@/integrations/supabase/client";
import { orderSchema } from "@/lib/validation";
import { formatPrice, STORE_ADDRESS, whatsappUrl } from "@/lib/store";
import { useIsMobile } from "@/hooks/use-mobile";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import WhatsAppIcon from "@/components/WhatsAppIcon";

type Delivery = "pickup" | "shipping";

interface SentOrder {
  code: string;
  url: string;
}

const PHONE_DIGITS = /\d/g;

const CartSheet = () => {
  const { items, totalItems, totalPrice, updateQuantity, removeItem, clearCart, isOpen, setOpen } = useCart();
  const isMobile = useIsMobile();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [delivery, setDelivery] = useState<Delivery>("pickup");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sent, setSent] = useState<SentOrder | null>(null);

  const handleOpenChange = (open: boolean) => {
    setOpen(open);
    if (!open) setSent(null);
  };

  const validate = () => {
    const next: Record<string, string> = {};
    if ((phone.match(PHONE_DIGITS) ?? []).length < 9) next.phone = "Escribe un teléfono de al menos 9 dígitos.";
    if (delivery === "shipping" && address.trim().length < 4) next.address = "Indica la dirección o ciudad de envío.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const sendOrder = () => {
    if (items.length === 0 || !validate()) return;

    const id = crypto.randomUUID();
    const code = `EI-${id.slice(0, 6).toUpperCase()}`;
    const deliveryText = delivery === "pickup" ? "Retiro en local" : `Envío a: ${address.trim()}`;

    const lines = items.map((i) => {
      const detail = [i.code, i.specifications].filter(Boolean).join(" · ");
      return `• ${i.quantity} × ${i.name}${detail ? ` (${detail})` : ""} — ${formatPrice(i.price * i.quantity)}`;
    });
    const message = [
      `Hola Electroinsumos, este es mi pedido *${code}*:`,
      "",
      ...lines,
      "",
      `*Total estimado: ${formatPrice(totalPrice)}*`,
      "",
      `Nombre: ${name.trim() || "—"}`,
      `Teléfono: ${phone.trim()}`,
      `Entrega: ${deliveryText}`,
      notes.trim() ? `Nota: ${notes.trim()}` : "",
    ]
      .filter((l, idx, arr) => l !== "" || arr[idx - 1] !== "")
      .join("\n");
    const url = whatsappUrl(message);

    // WhatsApp se abre dentro del mismo toque del cliente: si esperamos a la
    // base de datos, Safari y muchos Android bloquean la ventana.
    // (Sin "noopener" en las opciones: con él window.open siempre devuelve null.)
    const opened = window.open(url, "_blank");
    if (opened) opened.opener = null;
    else window.location.href = url;

    const customer = [name.trim() || "Sin nombre", phone.trim(), deliveryText].join(" · ").slice(0, 200);
    const orderData = {
      customer_name: customer,
      total_price: totalPrice,
      status: "pending" as const,
      items: items.map((i) => ({
        id: i.id,
        name: i.name,
        specifications: i.specifications,
        quantity: i.quantity,
        price: i.price,
      })),
    };

    const validation = orderSchema.safeParse(orderData);
    if (validation.success) {
      supabase
        .from("orders")
        .insert({
          id,
          customer_name: validation.data.customer_name,
          total_price: validation.data.total_price,
          status: validation.data.status,
          items: validation.data.items,
        })
        .then(({ error }) => {
          if (error) console.error("No se pudo registrar el pedido", error);
        });
    } else {
      console.error("Pedido inválido", validation.error);
    }

    setSent({ code, url });
    clearCart();
    setNotes("");
    toast.success(`Pedido ${code} listo para enviar por WhatsApp`);
  };

  const field = "flex flex-col gap-1.5 text-sm font-semibold";

  return (
    <Sheet open={isOpen} onOpenChange={handleOpenChange}>
      <SheetContent
        side={isMobile ? "bottom" : "right"}
        className={
          isMobile
            ? "max-h-[92vh] overflow-y-auto rounded-t-lg p-0"
            : "w-full sm:max-w-md overflow-y-auto p-0"
        }
      >
        <div className="flex flex-col gap-5 p-5 pb-8">
          {sent ? (
            <div className="flex flex-col items-center gap-4 py-6 text-center">
              <CheckCircle2 size={56} className="text-accent" aria-hidden="true" />
              <SheetHeader className="space-y-2 text-center sm:text-center">
                <SheetTitle className="font-display text-2xl font-black">Pedido {sent.code}</SheetTitle>
                <SheetDescription className="text-base">
                  Se abrió WhatsApp con tu pedido. Envía el mensaje y te confirmamos precio final y entrega.
                </SheetDescription>
              </SheetHeader>
              <Button asChild size="lg" className="h-12 w-full gap-2 bg-accent text-accent-foreground hover:bg-accent/90">
                <a href={sent.url} target="_blank" rel="noopener noreferrer">
                  <WhatsAppIcon size={20} />
                  Abrir WhatsApp de nuevo
                </a>
              </Button>
              <Button variant="outline" className="h-12 w-full" onClick={() => handleOpenChange(false)}>
                Seguir viendo el catálogo
              </Button>
            </div>
          ) : (
            <>
              <SheetHeader className="space-y-1 pr-8 text-left">
                <SheetTitle className="font-display text-2xl font-black">Tu cotización</SheetTitle>
                <SheetDescription>
                  {totalItems === 0
                    ? "Aún no agregas productos."
                    : `${items.length} ${items.length === 1 ? "producto" : "productos"} · ${totalItems} ${totalItems === 1 ? "unidad" : "unidades"}`}
                </SheetDescription>
              </SheetHeader>

              {items.length === 0 ? (
                <p className="rounded-md bg-muted px-4 py-8 text-center text-sm text-muted-foreground">
                  Elige productos del catálogo y aparecerán aquí. Tu cotización se guarda aunque cierres la página.
                </p>
              ) : (
                <ul className="divide-y divide-border border-y border-border">
                  {items.map((item) => (
                    <li key={item.id} className="flex items-center gap-3 py-3">
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold leading-snug">{item.name}</p>
                        <p className="font-tag text-xs text-muted-foreground">
                          {[item.code, item.specifications].filter(Boolean).join(" · ")}
                        </p>
                        <p className="font-tag text-sm font-semibold">
                          {formatPrice(item.price)} × {item.quantity}
                          {item.unit ? <span className="font-sans text-xs font-normal text-muted-foreground"> / {item.unit}</span> : null}
                        </p>
                      </div>
                      <div className="flex items-center rounded-md border border-input">
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="grid h-10 w-10 place-items-center active:scale-95"
                          aria-label={`Quitar uno de ${item.name}`}
                        >
                          <Minus size={14} />
                        </button>
                        <span className="w-7 text-center text-sm font-bold">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          disabled={item.stock !== undefined && item.stock > 0 && item.quantity >= item.stock}
                          className="grid h-10 w-10 place-items-center active:scale-95 disabled:opacity-40"
                          aria-label={`Agregar uno de ${item.name}`}
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                      <button
                        onClick={() => removeItem(item.id)}
                        className="grid h-10 w-10 place-items-center rounded-md text-destructive hover:bg-destructive/10"
                        aria-label={`Eliminar ${item.name}`}
                      >
                        <Trash2 size={16} />
                      </button>
                    </li>
                  ))}
                </ul>
              )}

              {items.length > 0 && (
                <>
                  <div className="flex flex-col gap-4">
                    <label className={field}>
                      Nombre o taller
                      <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Opcional" className="h-12 text-base font-normal" autoComplete="name" />
                    </label>
                    <label className={field}>
                      Teléfono (WhatsApp)
                      <Input
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="09X XXX XXXX"
                        type="tel"
                        inputMode="tel"
                        autoComplete="tel"
                        aria-invalid={!!errors.phone}
                        className="h-12 text-base font-normal"
                      />
                      {errors.phone && <span className="text-xs font-normal text-destructive">{errors.phone}</span>}
                    </label>

                    <fieldset className="flex flex-col gap-1.5">
                      <legend className="mb-1.5 text-sm font-semibold">¿Cómo lo recibes?</legend>
                      <div className="grid grid-cols-2 gap-2">
                        {([
                          ["pickup", "Retiro en local", "Av. Galo Plaza Lasso"],
                          ["shipping", "Envío", "Quito o provincia"],
                        ] as const).map(([value, label, hint]) => (
                          <button
                            key={value}
                            type="button"
                            aria-pressed={delivery === value}
                            onClick={() => setDelivery(value)}
                            className={`flex min-h-16 flex-col items-start gap-0.5 rounded-md px-3 py-2 text-left text-sm transition-colors ${
                              delivery === value
                                ? "border-2 border-primary bg-primary/5 text-primary"
                                : "border border-input bg-background"
                            }`}
                          >
                            <span className="font-bold">{label}</span>
                            <span className="text-xs text-muted-foreground">{hint}</span>
                          </button>
                        ))}
                      </div>
                    </fieldset>

                    {delivery === "shipping" && (
                      <label className={field}>
                        Dirección o ciudad
                        <Input
                          value={address}
                          onChange={(e) => setAddress(e.target.value)}
                          placeholder="Sector, calle, referencia"
                          aria-invalid={!!errors.address}
                          className="h-12 text-base font-normal"
                          autoComplete="street-address"
                        />
                        {errors.address && <span className="text-xs font-normal text-destructive">{errors.address}</span>}
                      </label>
                    )}

                    <label className={field}>
                      Nota (opcional)
                      <Textarea
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Ej. motor de 1 HP, lo necesito para el viernes"
                        rows={2}
                        maxLength={300}
                        className="text-base font-normal"
                      />
                    </label>
                  </div>

                  <div className="border-t border-border pt-4">
                    <div className="flex items-baseline justify-between">
                      <span className="font-bold">Total estimado</span>
                      <span className="font-tag text-2xl font-semibold">{formatPrice(totalPrice)}</span>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Precio referencial. Te confirmamos el valor final por WhatsApp. Retiro en {STORE_ADDRESS}.
                    </p>
                  </div>

                  <Button
                    onClick={sendOrder}
                    size="lg"
                    className="h-14 w-full gap-2 bg-accent text-base font-bold text-accent-foreground hover:bg-accent/90 active:scale-[0.98]"
                  >
                    <WhatsAppIcon size={20} />
                    Enviar pedido por WhatsApp
                  </Button>
                </>
              )}
            </>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default CartSheet;
