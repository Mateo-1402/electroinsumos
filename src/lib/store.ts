export const WHATSAPP_NUMBER = "593994103005";
export const WHATSAPP_DISPLAY = "099 410 3005";
export const STORE_ADDRESS = "Av. Galo Plaza Lasso y De Los Eucaliptos, Quito 170144";
export const STORE_HOURS = "Lunes a viernes, 8:00 – 17:00";

export const whatsappUrl = (text?: string) =>
  `https://wa.me/${WHATSAPP_NUMBER}${text ? `?text=${encodeURIComponent(text)}` : ""}`;

const priceFormatter = new Intl.NumberFormat("es-EC", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
});

export const formatPrice = (value: number) => priceFormatter.format(value);

/** Minúsculas y sin tildes, para buscar "quimico" y encontrar "Químico". */
export const normalize = (value: string) =>
  value.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();

export type StockStatus = "out" | "low" | "ok";

export const LOW_STOCK_THRESHOLD = 5;

export const stockStatus = (stock: number): StockStatus =>
  stock <= 0 ? "out" : stock <= LOW_STOCK_THRESHOLD ? "low" : "ok";

export const STOCK_LABEL: Record<StockStatus, string> = {
  out: "Agotado",
  low: "Quedan pocos",
  ok: "Disponible",
};

/** "CAPACITOR TRABAJO" → "Capacitor trabajo" (respeta textos ya escritos con mayúsculas y minúsculas). */
export const displayName = (name: string) =>
  name === name.toUpperCase() ? name.charAt(0) + name.slice(1).toLowerCase() : name;
