import { FormEvent, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useCart } from "@/contexts/CartContext";
import { displayName, formatPrice, STOCK_LABEL, STORE_ADDRESS, STORE_HOURS, stockStatus, whatsappUrl, WHATSAPP_DISPLAY } from "@/lib/store";
import WhatsAppIcon from "@/components/WhatsAppIcon";

interface PriceRow {
  id: string;
  code: string;
  name: string;
  category: string;
  specifications: string | null;
  price: number;
  unit: string | null;
  stock: number;
}


const lanes = [
  {
    who: "Talleres de rebobinado",
    title: "Alambre por kilo y todo para el bobinado",
    desc: "Alambre esmaltado por calibre, aislantes, barnices y fundas. Arma tu lista y pide todo junto.",
    cta: "Cotizar por WhatsApp",
    href: whatsappUrl("Hola Electroinsumos, soy de un taller de rebobinado y quiero cotizar:"),
  },
  {
    who: "Mantenimiento industrial",
    title: "Repuestos para los equipos de tu planta",
    desc: "Rodamientos, sellos y condensadores. Mándanos tu lista completa y te cotizamos todo en un solo mensaje.",
    cta: "Enviar mi lista",
    href: whatsappUrl("Hola Electroinsumos, quiero cotizar esta lista de repuestos:"),
  },
  {
    who: "Reparación puntual",
    title: "¿Se dañó tu bomba o ventilador?",
    desc: "Dinos qué equipo es o mándanos una foto. Te ayudamos a encontrar el condensador o repuesto correcto.",
    cta: "Consultar por WhatsApp",
    href: whatsappUrl("Hola Electroinsumos, necesito un repuesto para mi equipo:"),
  },
  {
    who: "Fuera de Quito",
    title: "Pedidos desde provincia",
    desc: "Haz tu cotización aquí o por WhatsApp. Coordinamos el pago y te enviamos el pedido.",
    cta: "Armar mi cotización",
    to: "/catalogo",
  },
];

const CATEGORY_HINTS: Record<string, string> = {
  Alambres: "Esmaltado de cobre, por calibre AWG",
  Aislantes: "Papel, fundas y cintas, por medida",
  Cables: "De conexión, por medida",
  Condensadores: "De trabajo y de arranque",
  Rodamientos: "NTN y otras marcas",
  Sellos: "Mecánicos y retenes",
  Ventiladores: "Aspas y tapas de motor",
  Químicos: "Aceites, barnices y selladores",
  Repuestos: "Otras piezas para motores",
};

interface CatalogSummary {
  categories: { name: string; count: number }[];
  families: { name: string; count: number }[];
}

const Index = () => {
  const navigate = useNavigate();
  const { addItem } = useCart();
  const [query, setQuery] = useState("");
  const [prices, setPrices] = useState<PriceRow[] | null>(null);
  const [summary, setSummary] = useState<CatalogSummary | null>(null);

  useEffect(() => {
    supabase
      .from("products")
      .select("id, code, name, category, specifications, price, unit, stock")
      .gt("stock", 0)
      .order("stock", { ascending: false })
      .limit(6)
      .then(({ data }) => setPrices((data as PriceRow[]) ?? []));

    // Secciones y búsquedas rápidas salen de lo que realmente hay en la web.
    supabase
      .from("products")
      .select("category, name")
      .then(({ data }) => {
        const rows = (data as { category: string; name: string }[]) ?? [];
        const count = (keys: string[]) => {
          const m = new Map<string, number>();
          for (const k of keys) m.set(k, (m.get(k) ?? 0) + 1);
          return Array.from(m, ([name, n]) => ({ name, count: n })).sort((a, b) => b.count - a.count);
        };
        setSummary({
          categories: count(rows.map((r) => r.category)),
          families: count(rows.map((r) => r.name.trim())),
        });
      });
  }, []);

  const submitSearch = (e: FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    navigate(q ? `/catalogo?q=${encodeURIComponent(q)}` : "/catalogo");
  };

  const eyebrow = "font-tag text-sm font-semibold uppercase tracking-[0.06em] text-brand";

  return (
    <div>
      {/* Portada: búsqueda + asesoría */}
      <section className="container mx-auto flex flex-col gap-10 px-4 py-10 md:py-14 lg:flex-row lg:items-stretch lg:gap-12">
        <div className="flex min-w-0 flex-[7] flex-col">
          <p className={`${eyebrow} mb-3`}>Insumos para rebobinaje de motores</p>
          <h1 className="font-display text-[34px] font-black leading-[1.05] md:text-5xl lg:text-[58px] lg:leading-[1.02]">
            Alambre esmaltado, condensadores y repuestos para el taller.
          </h1>
          <p className="mt-4 max-w-[600px] text-base leading-relaxed text-muted-foreground md:mt-5 md:text-lg">
            Lo que se necesita para rebobinar y reparar motores eléctricos, en Quito y con envío a provincia. Si no
            sabes qué calibre o repuesto lleva tu motor, te ayudamos a encontrarlo.
          </p>
          <form onSubmit={submitSearch} role="search" className="mt-6 flex max-w-[640px] overflow-hidden rounded-md border-2 border-secondary md:mt-8">
            <label htmlFor="home-search" className="sr-only">Buscar producto</label>
            <input
              id="home-search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Busca por nombre, medida o código"
              className="h-14 min-w-0 flex-1 px-4 text-base outline-none md:text-[17px]"
            />
            <button type="submit" className="h-14 bg-primary px-5 font-display text-base font-extrabold text-primary-foreground hover:bg-primary/90 md:px-7 md:text-[17px]">
              Buscar
            </button>
          </form>
          {summary && summary.families.length > 0 && (
            <p className="mt-3 text-sm text-muted-foreground md:text-[15px]">
              Lo más buscado:{" "}
              {summary.families.slice(0, 4).map((f, i) => (
                <span key={f.name}>
                  {i > 0 && " · "}
                  <Link to={`/catalogo?q=${encodeURIComponent(f.name.toLowerCase())}`} className="text-primary underline-offset-2 hover:underline">
                    {displayName(f.name).toLowerCase()}
                  </Link>
                </span>
              ))}
            </p>
          )}
        </div>

        <aside className="flex min-w-0 flex-[5] flex-col">
          <div className="flex flex-col gap-3 rounded-b-md border-t-[6px] border-brand bg-muted p-6 md:p-7">
            <span className={eyebrow}>Asesoría técnica</span>
            <h2 className="font-display text-2xl font-black leading-tight md:text-[28px]">¿No sabes qué pedir?</h2>
            <p className="text-base leading-relaxed text-muted-foreground">
              Mándanos una foto de la placa del motor o del repuesto dañado. Te decimos qué calibre, condensador o
              rodamiento lleva.
            </p>
            <a
              href={whatsappUrl("Hola Electroinsumos, les envío la foto de la placa / repuesto para que me ayuden:")}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 inline-flex h-[50px] items-center justify-center gap-2.5 self-stretch rounded-md bg-accent px-5 font-bold text-accent-foreground hover:bg-accent/90 sm:self-start"
            >
              <WhatsAppIcon size={20} />
              Enviar foto al {WHATSAPP_DISPLAY}
            </a>
          </div>
          <div className="mt-4 hidden flex-col gap-1 rounded-md border border-border p-5 text-[15px] leading-relaxed text-muted-foreground lg:flex">
            <span className="font-display font-extrabold text-foreground">Visítanos en el local</span>
            <span>{STORE_ADDRESS}</span>
            <span>{STORE_HOURS}</span>
            <Link to="/ubicacion" className="font-bold text-primary hover:underline">Ver mapa →</Link>
          </div>
        </aside>
      </section>

      {/* Recorridos por tipo de cliente */}
      <section className="bg-secondary text-secondary-foreground">
        <div className="container mx-auto px-4 py-10 md:py-12">
          <h2 className="mb-4 font-display text-[26px] font-black md:mb-7 md:text-[32px]">¿Qué te trae hoy?</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4">
            {lanes.map((l) => {
              const cta = (
                <span className="mt-1 inline-flex items-center gap-1 text-[15px] font-bold text-white">
                  {l.cta} <ArrowRight size={16} aria-hidden="true" />
                </span>
              );
              const body = (
                <>
                  <span className="font-tag text-xs uppercase tracking-[0.06em] text-[#F2B8A8] md:text-sm">{l.who}</span>
                  <h3 className="font-display text-lg font-extrabold leading-tight md:text-[21px]">{l.title}</h3>
                  <p className="text-sm leading-relaxed text-[#C9CFD8] md:text-[15px]">{l.desc}</p>
                  {cta}
                </>
              );
              const cls =
                "flex flex-col gap-2 border-b border-white/15 py-4 hover:bg-white/5 md:py-5 md:pr-6 xl:border-b-0 xl:border-r xl:py-1 xl:pl-0 xl:pr-7 xl:mr-7 xl:last:mr-0 xl:last:border-r-0 xl:hover:bg-transparent";
              return l.href ? (
                <a key={l.who} href={l.href} target="_blank" rel="noopener noreferrer" className={cls}>
                  {body}
                </a>
              ) : (
                <Link key={l.who} to={l.to!} className={cls}>
                  {body}
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Índice del catálogo */}
      <section className="container mx-auto flex flex-col gap-6 px-4 pt-12 md:pt-16 lg:flex-row lg:gap-16">
        <div className="lg:max-w-[320px] lg:flex-1">
          <h2 className="font-display text-[26px] font-black leading-tight md:text-[34px]">El catálogo, por sección</h2>
          <p className="mt-3 text-base leading-relaxed text-muted-foreground">
            Cada producto muestra todas sus medidas con precio y stock. ¿No ves lo que buscas? Pregúntanos: tenemos más en el local.
          </p>
          <Link to="/catalogo" className="mt-4 hidden font-bold text-primary hover:underline lg:inline-block">
            Ver todo el catálogo →
          </Link>
        </div>
        <div className="grid min-w-0 flex-[3] content-start grid-cols-1 border-t-2 border-secondary sm:grid-cols-2 sm:gap-x-10 xl:grid-cols-3">
          {(summary?.categories ?? []).map((c) => (
            <Link
              key={c.name}
              to={`/catalogo?categoria=${encodeURIComponent(c.name)}`}
              className="group flex items-center justify-between gap-3 border-b border-border py-3.5 md:py-4"
            >
              <span className="flex flex-col">
                <span className="font-display text-lg font-extrabold group-hover:text-primary md:text-[21px]">{c.name}</span>
                <span className="text-[13px] text-muted-foreground md:text-sm">
                  {CATEGORY_HINTS[c.name] ? `${CATEGORY_HINTS[c.name]} · ` : ""}
                  {c.count} {c.count === 1 ? "producto" : "productos"}
                </span>
              </span>
              <ArrowRight size={20} className="text-primary transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </Link>
          ))}
        </div>
      </section>

      {/* Lista de precios */}
      <section className="container mx-auto px-4 py-12 md:py-16">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
          <h2 className="font-display text-[26px] font-black md:text-[34px]">Precios de referencia</h2>
          <span className="text-sm text-muted-foreground">El valor final te lo confirmamos al cotizar.</span>
        </div>

        {prices === null ? (
          <div className="space-y-2" aria-busy="true">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-14 animate-pulse rounded-md bg-muted" />
            ))}
          </div>
        ) : prices.length === 0 ? (
          <p className="rounded-md bg-muted p-6 text-center text-muted-foreground">
            Consulta precios en el <Link to="/catalogo" className="font-bold text-primary">catálogo</Link>.
          </p>
        ) : (
          <>
          {/* Móvil: lista apilada */}
          <ul className="divide-y divide-border border-y-2 border-secondary md:hidden">
            {prices.map((p) => {
              const status = stockStatus(p.stock);
              return (
                <li key={p.id} className="flex items-center gap-3 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-[15px] font-bold leading-snug">
                      {displayName(p.name)} {p.specifications && <span className="font-tag font-semibold">{p.specifications}</span>}
                    </p>
                    <p className="font-tag text-[13px] text-muted-foreground">
                      {p.code} · {p.unit || "unidad"} ·{" "}
                      <span className={status === "low" ? "text-brand" : "text-accent"}>{STOCK_LABEL[status]}</span>
                    </p>
                  </div>
                  <span className="font-tag text-[17px] font-semibold">{formatPrice(p.price)}</span>
                  <button
                    onClick={() =>
                      addItem({ id: p.id, code: p.code, name: [displayName(p.name), p.specifications].filter(Boolean).join(" "), specifications: null, price: p.price, unit: p.unit, stock: p.stock })
                    }
                    aria-label={`Agregar ${p.name}`}
                    className="grid h-11 w-11 shrink-0 place-items-center rounded-md border border-primary text-xl font-bold text-primary"
                  >
                    +
                  </button>
                </li>
              );
            })}
          </ul>
          <div className="hidden w-full overflow-x-auto rounded-md border border-border md:block">
            <table className="w-full min-w-[680px] border-separate border-spacing-0 text-[15px]">
              <thead>
                <tr className="bg-muted font-tag text-[13px] uppercase tracking-[0.06em] text-muted-foreground">
                  <th scope="col" className="w-[14%] border-b border-border px-4 py-3 text-left font-medium">Código</th>
                  <th scope="col" className="w-[40%] border-b border-border px-4 py-3 text-left font-medium">Producto</th>
                  <th scope="col" className="w-[10%] border-b border-border px-4 py-3 text-left font-medium">Unidad</th>
                  <th scope="col" className="w-[12%] border-b border-border px-4 py-3 text-right font-medium">Precio</th>
                  <th scope="col" className="w-[10%] border-b border-border px-4 py-3 text-left font-medium">Stock</th>
                  <th scope="col" className="w-[14%] border-b border-border px-4 py-3"><span className="sr-only">Agregar</span></th>
                </tr>
              </thead>
              <tbody>
                {prices.map((p, i) => {
                  const status = stockStatus(p.stock);
                  const last = i === prices.length - 1 ? "" : "border-b border-border/70";
                  return (
                    <tr key={p.id}>
                      <td className={`${last} px-4 py-3 font-tag text-muted-foreground`}>{p.code}</td>
                      <th scope="row" className={`${last} px-4 py-3 text-left font-bold`}>
                        {displayName(p.name)}
                        {p.specifications && <span className="block font-tag text-sm font-medium text-muted-foreground">{p.specifications}</span>}
                      </th>
                      <td className={`${last} px-4 py-3`}>{p.unit || "unidad"}</td>
                      <td className={`${last} px-4 py-3 text-right font-tag text-[17px] font-semibold`}>{formatPrice(p.price)}</td>
                      <td className={`${last} px-4 py-3 font-semibold ${status === "low" ? "text-brand" : "text-accent"}`}>
                        {STOCK_LABEL[status]}
                      </td>
                      <td className={`${last} px-4 py-2 text-right`}>
                        <button
                          onClick={() =>
                            addItem({ id: p.id, code: p.code, name: [displayName(p.name), p.specifications].filter(Boolean).join(" "), specifications: null, price: p.price, unit: p.unit, stock: p.stock })
                          }
                          className="h-10 rounded-md border border-primary px-3.5 font-bold text-primary hover:bg-primary/5"
                        >
                          + Agregar
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          </>
        )}

        <p className="mt-5 text-[15px] leading-relaxed text-muted-foreground md:text-base">
          <strong className="text-foreground">Cómo se pide:</strong> agregas lo que necesitas, dejas tu nombre y teléfono, y
          te escribimos por WhatsApp con el precio final y la entrega. Sin crear cuenta ni pagar en línea.
        </p>
      </section>
    </div>
  );
};

export default Index;
