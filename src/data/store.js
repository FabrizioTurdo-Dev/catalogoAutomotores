export const MOCK_MODE = true;

export { default as MOCK_PRODUCTS } from "./mockProducts";
export const INITIAL_PRODUCTS = [];
export const INITIAL_ORDERS   = [];

export const STORE_CONFIG = {
  name: "Auto Agencia",
  subtitle: "Concesionaria Oficial",
  emoji: "🚗",

  metaTitle: "Auto Agencia — Concesionaria Oficial",
  metaDescription: "Catálogo de autos 0km y usados. Concesionaria oficial con los mejores precios del mercado.",

  categories: [
    { id: "sedan",     label: "Sedán",     labelPlural: "Sedanes",    emoji: "🚗" },
    { id: "suv",       label: "SUV",       labelPlural: "SUVs",       emoji: "🚙" },
    { id: "hatchback", label: "Hatchback", labelPlural: "Hatchbacks", emoji: "🚘" },
    { id: "pickup",    label: "Pickup",    labelPlural: "Pickups",    emoji: "🛻" },
    { id: "deportivo", label: "Deportivo", labelPlural: "Deportivos", emoji: "🏎️" },
  ],

  currency: {
    locale: "es-AR",
    symbol: "$",
  },

  conditions: [
    { id: "new",  label: "0km" },
    { id: "used", label: "Usado" },
  ],

  fuelTypes: ["Nafta", "Diésel", "Eléctrico", "Híbrido"],
  transmissions: ["Manual", "Automático", "CVT"],

  makePlaceholder: "Toyota",
  productPlaceholder: "Corolla",
  productEmojis: ["🚗", "🚙", "🚘", "🛻", "🏎️", "⚡", "🔥"],

  schedule: "Lun–Sáb 9:00–19:00",
  shipping: "Financiación y entrega en todo el país",
  minOrderText: "consultar",
  copyrightYear: 2026,
};

export const SELLER_PHONE = "5491154922800";

export function catLabel(id, plural = false) {
  const c = STORE_CONFIG.categories.find(c => c.id === id);
  if (!c) return id;
  return plural ? c.labelPlural : c.label;
}

export function conditionLabel(id) {
  const c = STORE_CONFIG.conditions.find(c => c.id === id);
  return c ? c.label : id;
}

export function formatPrice(n) {
  return STORE_CONFIG.currency.symbol + Number(n).toLocaleString(STORE_CONFIG.currency.locale);
}

export function formatMileage(km) {
  if (!km) return "0 km";
  return Number(km).toLocaleString("es-AR") + " km";
}

export function formatStock(n) {
  if (n === 0) return "Sin stock";
  if (n === 1) return "1 unidad";
  return `${n} unidades`;
}
