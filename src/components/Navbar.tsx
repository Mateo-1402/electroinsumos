import { Link, useLocation, useNavigate } from "react-router-dom";
import { Menu, Search, ShoppingCart, X } from "lucide-react";
import { FormEvent, useState } from "react";
import { useCart } from "@/contexts/CartContext";
import { STORE_HOURS, WHATSAPP_DISPLAY } from "@/lib/store";

const links = [
  { to: "/", label: "Inicio" },
  { to: "/catalogo", label: "Catálogo" },
  { to: "/ubicacion", label: "Ubicación" },
];

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const location = useLocation();
  const navigate = useNavigate();
  const { totalItems, items, openCart } = useCart();

  const submitSearch = (e: FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    navigate(q ? `/catalogo?q=${encodeURIComponent(q)}` : "/catalogo");
  };

  return (
    <>
      <div className="bg-brand text-brand-foreground text-xs sm:text-[13px]">
        <div className="container mx-auto flex flex-wrap justify-center gap-x-6 gap-y-1 px-4 py-1.5 sm:justify-between">
          <span className="hidden sm:inline">Av. Galo Plaza Lasso y De Los Eucaliptos, Quito · {STORE_HOURS}</span>
          <span className="font-bold">WhatsApp {WHATSAPP_DISPLAY} · Envíos a provincia</span>
        </div>
      </div>

      <nav className="sticky top-0 z-50 border-b-2 border-secondary bg-card">
        <div className="container mx-auto flex h-16 items-center gap-4 px-4 md:h-[72px] md:gap-8">
          <Link to="/" className="shrink-0" aria-label="Electroinsumos, inicio">
            <img src="/logo-electroinsumos.png" alt="Electroinsumos" className="h-11 object-contain md:h-14" />
          </Link>

          <div className="hidden items-center gap-6 md:flex">
            {links.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                className={`font-display text-base font-extrabold transition-colors hover:text-primary ${
                  location.pathname === l.to ? "text-primary" : "text-foreground"
                }`}
              >
                {l.label}
              </Link>
            ))}
          </div>

          <form onSubmit={submitSearch} className="hidden flex-1 lg:flex" role="search">
            <label htmlFor="nav-search" className="sr-only">Buscar producto</label>
            <div className="flex h-11 w-full max-w-md items-center gap-2 rounded-md border border-input bg-muted px-3 ml-auto">
              <Search size={18} className="text-muted-foreground" aria-hidden="true" />
              <input
                id="nav-search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Busca por nombre, medida o código"
                className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
              />
            </div>
          </form>

          <div className="ml-auto flex items-center gap-1 lg:ml-0">
            <button
              onClick={openCart}
              className="hidden h-11 items-center gap-2.5 rounded-md bg-secondary px-4 text-[15px] font-bold text-secondary-foreground transition-opacity hover:opacity-90 md:flex"
            >
              <ShoppingCart size={20} aria-hidden="true" />
              Mi cotización
              <span className="rounded-sm bg-white px-1.5 font-tag text-sm text-secondary">{items.length}</span>
            </button>

            <button
              onClick={openCart}
              className="relative grid h-11 w-11 place-items-center text-foreground md:hidden"
              aria-label={`Mi cotización, ${items.length} productos`}
            >
              <ShoppingCart size={24} aria-hidden="true" />
              {totalItems > 0 && (
                <span className="absolute right-0 top-1 grid h-[18px] min-w-[18px] place-items-center rounded-sm bg-secondary px-1 font-tag text-xs text-secondary-foreground">
                  {items.length}
                </span>
              )}
            </button>

            <button
              className="grid h-11 w-11 place-items-center text-foreground md:hidden"
              onClick={() => setOpen(!open)}
              aria-label={open ? "Cerrar menú" : "Abrir menú"}
              aria-expanded={open}
            >
              {open ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {open && (
          <div className="space-y-1 border-t border-border bg-card px-4 pb-4 pt-2 md:hidden">
            {links.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                onClick={() => setOpen(false)}
                className={`block rounded-md px-2 py-3 font-display text-base font-extrabold ${
                  location.pathname === l.to ? "bg-primary/5 text-primary" : "text-foreground hover:bg-muted"
                }`}
              >
                {l.label}
              </Link>
            ))}
          </div>
        )}
      </nav>
    </>
  );
};

export default Navbar;
