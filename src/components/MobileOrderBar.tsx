import { useCart } from "@/contexts/CartContext";
import { whatsappUrl } from "@/lib/store";
import WhatsAppIcon from "@/components/WhatsAppIcon";

/** Barra inferior en móvil: reemplaza los dos botones flotantes. */
const MobileOrderBar = () => {
  const { items, openCart } = useCart();

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 flex gap-2 border-t-2 border-secondary bg-card px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-2.5 md:hidden">
      <a
        href={whatsappUrl()}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Escribir por WhatsApp"
        className="grid h-[52px] w-[52px] shrink-0 place-items-center rounded-md border border-input text-accent"
      >
        <WhatsAppIcon size={24} />
      </a>
      <button
        onClick={openCart}
        className="flex h-[52px] flex-1 items-center justify-between rounded-md bg-secondary px-4 text-base font-bold text-secondary-foreground active:scale-[0.99]"
      >
        Mi cotización
        <span className="font-tag text-[15px] font-medium">
          {items.length} {items.length === 1 ? "producto" : "productos"} →
        </span>
      </button>
    </div>
  );
};

export default MobileOrderBar;
