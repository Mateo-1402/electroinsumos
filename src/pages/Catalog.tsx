import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import ProductCard, { type Product } from "@/components/ProductCard";
import WhatsAppIcon from "@/components/WhatsAppIcon";
import { normalize, whatsappUrl } from "@/lib/store";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

const VARIANT_CATEGORIES = ["Alambres", "Aislantes", "Cables"];
const PRODUCTS_PER_PAGE = 12;

type DisplayItem = { key: string; category: string; products: Product[] };

const getBaseName = (name: string): string =>
  name
    .replace(/\s*(AWG|#|calibre|gauge)\s*\d+/gi, "")
    .replace(/\s*\d+\s*AWG/gi, "")
    .replace(/\s*\d+(\.\d+)?\s*(mm|cm|m|pulg|")\s*/gi, " ")
    .trim();

const getVariantLabel = (category: string): string => {
  if (category === "Alambres") return "Calibre (AWG)";
  if (category === "Aislantes" || category === "Cables") return "Medida";
  return "Variante";
};

const Catalog = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();

  const activeCategory = searchParams.get("categoria") || "Todos";
  const currentPage = parseInt(searchParams.get("pagina") || "1", 10) || 1;
  const urlQuery = searchParams.get("q") || "";
  const [search, setSearch] = useState(urlQuery);

  useEffect(() => setSearch((s) => (s.trim() === urlQuery ? s : urlQuery)), [urlQuery]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      const { data, error } = await supabase.from("products").select("*").order("category").order("name");
      if (cancelled) return;
      setFailed(!!error);
      setProducts((data as Product[]) || []);
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const updateParams = (changes: Record<string, string | null>) => {
    const next = new URLSearchParams(searchParams);
    for (const [k, v] of Object.entries(changes)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    setSearchParams(next, { replace: true });
  };

  // La búsqueda se refleja en la URL (compartible) con una pequeña espera.
  useEffect(() => {
    if (search.trim() === urlQuery) return;
    const t = setTimeout(() => updateParams({ q: search.trim() || null, pagina: null }), 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of products) counts.set(p.category, (counts.get(p.category) ?? 0) + 1);
    return [
      { name: "Todos", count: products.length },
      ...Array.from(counts.entries())
        .sort(([a], [b]) => a.localeCompare(b, "es"))
        .map(([name, count]) => ({ name, count })),
    ];
  }, [products]);

  const filtered = useMemo(() => {
    const terms = normalize(urlQuery).split(/\s+/).filter(Boolean);
    return products.filter((p) => {
      if (activeCategory !== "Todos" && p.category !== activeCategory) return false;
      if (terms.length === 0) return true;
      const haystack = normalize(`${p.name} ${p.code} ${p.specifications ?? ""} ${p.category}`);
      return terms.every((t) => haystack.includes(t));
    });
  }, [products, activeCategory, urlQuery]);

  const displayItems = useMemo<DisplayItem[]>(() => {
    const groups = new Map<string, DisplayItem>();
    const items: DisplayItem[] = [];
    for (const p of filtered) {
      if (!VARIANT_CATEGORIES.includes(p.category)) {
        items.push({ key: p.id, category: p.category, products: [p] });
        continue;
      }
      const key = `${p.category}::${getBaseName(p.name)}`;
      let group = groups.get(key);
      if (!group) {
        group = { key, category: p.category, products: [] };
        groups.set(key, group);
        items.push(group);
      }
      group.products.push(p);
    }
    return items;
  }, [filtered]);

  const totalPages = Math.max(1, Math.ceil(displayItems.length / PRODUCTS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedItems = displayItems.slice((safePage - 1) * PRODUCTS_PER_PAGE, safePage * PRODUCTS_PER_PAGE);

  const setCategory = (cat: string) => updateParams({ categoria: cat === "Todos" ? null : cat, pagina: null });

  const setPage = (page: number) => {
    updateParams({ pagina: page <= 1 ? null : String(page) });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const getPageNumbers = () => {
    const pages: (number | "ellipsis")[] = [];
    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (safePage > 3) pages.push("ellipsis");
      for (let i = Math.max(2, safePage - 1); i <= Math.min(totalPages - 1, safePage + 1); i++) pages.push(i);
      if (safePage < totalPages - 2) pages.push("ellipsis");
      pages.push(totalPages);
    }
    return pages;
  };

  const title = urlQuery ? `Resultados para “${urlQuery}”` : activeCategory === "Todos" ? "Catálogo" : activeCategory;

  const chip = (active: boolean) =>
    `shrink-0 rounded-md px-3.5 text-sm font-bold transition-colors ${
      active ? "bg-primary text-primary-foreground" : "border border-input bg-background text-foreground hover:bg-muted"
    }`;

  return (
    <div className="container mx-auto px-4 py-6 md:py-8">
      {/* Búsqueda: siempre visible, también en móvil */}
      <div className="mb-4 flex h-12 items-center gap-2 rounded-md border-2 border-secondary bg-background px-3 lg:hidden">
        <Search size={18} className="text-muted-foreground" aria-hidden="true" />
        <label htmlFor="catalog-search-m" className="sr-only">Buscar producto</label>
        <input
          id="catalog-search-m"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Nombre, medida o código"
          className="min-w-0 flex-1 bg-transparent text-base outline-none"
          type="search"
        />
        {search && (
          <button onClick={() => setSearch("")} aria-label="Borrar búsqueda" className="grid h-9 w-9 place-items-center text-muted-foreground">
            <X size={18} />
          </button>
        )}
      </div>

      <div className="-mx-4 mb-5 flex gap-2 overflow-x-auto px-4 pb-1 lg:hidden" role="group" aria-label="Categorías">
        {categories.map((c) => (
          <button key={c.name} onClick={() => setCategory(c.name)} className={`h-10 ${chip(activeCategory === c.name)}`}>
            {c.name}
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-6 lg:flex-row lg:gap-8">
        <aside className="hidden shrink-0 lg:sticky lg:top-28 lg:block lg:w-56 lg:self-start">
          <div className="mb-5 flex h-11 items-center gap-2 rounded-md border border-input bg-muted px-3">
            <Search size={16} className="text-muted-foreground" aria-hidden="true" />
            <label htmlFor="catalog-search" className="sr-only">Buscar producto</label>
            <input
              id="catalog-search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar en el catálogo"
              className="min-w-0 flex-1 bg-transparent text-sm outline-none"
              type="search"
            />
          </div>
          <h2 className="mb-2 font-tag text-sm uppercase tracking-[0.06em] text-muted-foreground">Categorías</h2>
          <nav className="flex flex-col gap-0.5">
            {categories.map((c) => (
              <button
                key={c.name}
                onClick={() => setCategory(c.name)}
                className={`flex min-h-11 items-center justify-between rounded-md px-3 text-left text-[15px] font-bold transition-colors ${
                  activeCategory === c.name ? "bg-primary text-primary-foreground" : "text-foreground hover:bg-muted"
                }`}
              >
                <span>{c.name}</span>
                <span className="font-tag text-sm font-medium opacity-75">{c.count}</span>
              </button>
            ))}
          </nav>
        </aside>

        <main className="min-w-0 flex-1">
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
            <h1 className="font-display text-2xl font-black md:text-[32px]">{title}</h1>
            {!loading && !failed && (
              <span className="text-sm text-muted-foreground">
                {displayItems.length} {displayItems.length === 1 ? "producto" : "productos"}
              </span>
            )}
          </div>

          {loading ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-busy="true" aria-label="Cargando productos">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="overflow-hidden rounded-md border border-border">
                  <div className="aspect-[4/3] animate-pulse bg-muted" />
                  <div className="space-y-2 p-4">
                    <div className="h-3 w-1/3 animate-pulse rounded bg-muted" />
                    <div className="h-4 w-3/4 animate-pulse rounded bg-muted" />
                    <div className="h-11 animate-pulse rounded bg-muted" />
                  </div>
                </div>
              ))}
            </div>
          ) : failed ? (
            <div className="rounded-md bg-muted p-8 text-center">
              <p className="font-bold">No pudimos cargar el catálogo.</p>
              <p className="mt-1 text-sm text-muted-foreground">Revisa tu conexión e inténtalo de nuevo.</p>
              <button onClick={() => window.location.reload()} className="mt-4 h-11 rounded-md bg-primary px-5 font-bold text-primary-foreground">
                Reintentar
              </button>
            </div>
          ) : displayItems.length === 0 ? (
            <div className="rounded-md bg-muted p-8 text-center">
              <p className="font-display text-xl font-extrabold">No encontramos {urlQuery ? `“${urlQuery}”` : "productos aquí"}.</p>
              <p className="mx-auto mt-2 max-w-md text-muted-foreground">
                Puede que lo tengamos y aún no esté en la web. Pregúntanos o mándanos una foto del repuesto.
              </p>
              <a
                href={whatsappUrl(`Hola Electroinsumos, ¿tienen ${urlQuery || "este repuesto"}?`)}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex h-12 items-center gap-2 rounded-md bg-accent px-5 font-bold text-accent-foreground hover:bg-accent/90"
              >
                <WhatsAppIcon size={20} />
                Preguntar por WhatsApp
              </a>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {paginatedItems.map((item) => (
                  <ProductCard
                    key={item.key}
                    variants={item.products}
                    title={item.products.length > 1 ? getBaseName(item.products[0].name) : undefined}
                    variantLabel={getVariantLabel(item.category)}
                  />
                ))}
              </div>

              {totalPages > 1 && (
                <Pagination className="mt-8">
                  <PaginationContent>
                    <PaginationItem>
                      <PaginationPrevious
                        onClick={() => safePage > 1 && setPage(safePage - 1)}
                        className={safePage <= 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
                      />
                    </PaginationItem>
                    {getPageNumbers().map((p, i) =>
                      p === "ellipsis" ? (
                        <PaginationItem key={`e-${i}`}>
                          <PaginationEllipsis />
                        </PaginationItem>
                      ) : (
                        <PaginationItem key={p}>
                          <PaginationLink isActive={p === safePage} onClick={() => setPage(p)} className="cursor-pointer">
                            {p}
                          </PaginationLink>
                        </PaginationItem>
                      )
                    )}
                    <PaginationItem>
                      <PaginationNext
                        onClick={() => safePage < totalPages && setPage(safePage + 1)}
                        className={safePage >= totalPages ? "pointer-events-none opacity-50" : "cursor-pointer"}
                      />
                    </PaginationItem>
                  </PaginationContent>
                </Pagination>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
};

export default Catalog;
