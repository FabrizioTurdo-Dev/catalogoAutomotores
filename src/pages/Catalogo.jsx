import { useState, useMemo, useEffect, lazy, Suspense } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { Search, ArrowUpDown, Package } from "lucide-react";

const Footer = lazy(() => import("../components/Footer"));
import ProductCard from "../components/ProductCard";
import ProductModal from "../components/ProductModal";
import { useApp } from "../context/AppContext";
import { STORE_CONFIG } from "../data/store";

function ProductCardSkeleton() {
  return (
    <div className="flex flex-col rounded-xl border border-[#222] bg-[#121212] overflow-hidden">
      <div className="h-48 bg-[#1a1a1a] animate-pulse" />
      <div className="p-4 flex flex-col gap-3">
        <div className="h-3 bg-[#1a1a1a] rounded animate-pulse w-1/3" />
        <div className="h-4 bg-[#1a1a1a] rounded animate-pulse w-2/3" />
        <div className="h-3 bg-[#1a1a1a] rounded animate-pulse w-1/2" />
        <div className="h-6 bg-[#1a1a1a] rounded animate-pulse w-1/4" />
        <div className="h-11 bg-[#1a1a1a] rounded-lg animate-pulse w-full" />
      </div>
    </div>
  );
}

export default function Catalogo() {
  const { products } = useApp();
  const [catFilter, setCatFilter] = useState("todos");
  const [conditionFilter, setConditionFilter] = useState("todos");
  const [brandFilter, setBrandFilter] = useState(null);
  const [sortBy, setSortBy] = useState("default");
  const [search, setSearch] = useState("");
  const [detailProduct, setDetailProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  const prefersReduced = useReducedMotion();

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 350);
    return () => clearTimeout(t);
  }, []);

  const brands = useMemo(() => {
    const b = new Set();
    products.filter(p => p.active).forEach(p => b.add(p.make));
    return [...b].sort();
  }, [products]);

  const filtered = useMemo(() => {
    let list = products.filter(p => {
      if (!p.active) return false;
      if (catFilter !== "todos" && p.cat !== catFilter) return false;
      if (conditionFilter !== "todos" && p.condition !== conditionFilter) return false;
      if (brandFilter && p.make !== brandFilter) return false;
      if (search) {
        const q = search.toLowerCase();
        if (!p.model.toLowerCase().includes(q) && !p.make.toLowerCase().includes(q)) return false;
      }
      return true;
    });

    switch (sortBy) {
      case "price-asc": list.sort((a, b) => a.price - b.price); break;
      case "price-desc": list.sort((a, b) => b.price - a.price); break;
      case "year": list.sort((a, b) => b.year - a.year); break;
      case "name": list.sort((a, b) => a.model.localeCompare(b.model)); break;
      default: break;
    }

    return list;
  }, [products, catFilter, conditionFilter, brandFilter, search, sortBy]);

  return (
    <div className="min-h-screen bg-[#0a0a0a] font-sans flex flex-col">
      <header className="sticky top-0 z-50 border-b border-[#1a1a1a] bg-[#0a0a0a]/80 backdrop-blur-lg">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#d4a853] flex items-center justify-center text-lg">{STORE_CONFIG.emoji}</div>
            <div>
              <h1 className="text-lg font-extrabold text-[#e8e8e8] tracking-tight">{STORE_CONFIG.name}</h1>
              <span className="text-[10px] font-bold text-[#888] tracking-[0.15em] uppercase">{STORE_CONFIG.subtitle}</span>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 flex-1">
        <div className="relative mb-6">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#555]" />
          <input
            type="text"
            placeholder="Buscar por marca o modelo..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-11 pr-4 py-3 rounded-xl border border-[#333] bg-[#121212] text-[#e8e8e8] text-sm outline-none transition-all duration-200 placeholder:text-[#555] focus:border-[#d4a853]"
          />
        </div>

        <div className="flex flex-col gap-4 mb-6">
          <div className="flex gap-2.5 flex-wrap items-center justify-between">
            <div className="flex gap-2.5 flex-wrap">
              {[
                { id: "todos", label: "Todos" },
                ...STORE_CONFIG.categories.map(c => ({ id: c.id, label: c.emoji + " " + c.labelPlural })),
              ].map(({ id, label }) => (
                <button
                  key={id}
                  onClick={() => setCatFilter(id)}
                  className={`px-4 py-2 rounded-xl text-sm font-bold transition-all duration-200 cursor-pointer ${
                    catFilter === id
                      ? "bg-[#d4a853] text-[#0a0a0a]"
                      : "bg-[#1a1a1a] text-[#888] border border-[#222] hover:border-[#444] hover:text-[#e8e8e8]"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <ArrowUpDown size={14} className="text-[#555]" />
              <select
                value={sortBy}
                onChange={e => setSortBy(e.target.value)}
                className="px-3 py-2 rounded-xl border border-[#333] bg-[#1a1a1a] text-[#888] text-xs font-bold outline-none cursor-pointer focus:border-[#d4a853] transition-colors"
              >
                <option value="default">Orden</option>
                <option value="price-asc">Menor precio</option>
                <option value="price-desc">Mayor precio</option>
                <option value="year">Más nuevos</option>
                <option value="name">Modelo A - Z</option>
              </select>
            </div>
          </div>

          {brands.length > 0 && (
            <div className="flex gap-2 items-center flex-wrap">
              <span className="text-[10px] font-bold text-[#555] uppercase tracking-[0.08em] shrink-0">Marcas:</span>
              <button
                onClick={() => setBrandFilter(null)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all duration-200 cursor-pointer ${
                  !brandFilter
                    ? "bg-[#d4a853] text-[#0a0a0a]"
                    : "bg-[#1a1a1a] text-[#888] border border-[#222] hover:border-[#444]"
                }`}
              >
                Todas
              </button>
              {brands.map(b => (
                <button
                  key={b}
                  onClick={() => setBrandFilter(b)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all duration-200 cursor-pointer ${
                    brandFilter === b
                      ? "bg-[#d4a853] text-[#0a0a0a]"
                      : "bg-[#1a1a1a] text-[#888] border border-[#222] hover:border-[#444]"
                  }`}
                >
                  {b}
                </button>
              ))}
            </div>
          )}

          <div className="flex gap-2 items-center pb-2 border-b border-[#1a1a1a]">
            <span className="text-[10px] font-bold text-[#888] tracking-[0.08em] mr-1 uppercase shrink-0">
              Condición
            </span>
            {[
              { id: "todos", label: "Todos" },
              ...STORE_CONFIG.conditions.map(c => ({ id: c.id, label: c.label })),
            ].map(({ id, label }) => (
              <button
                key={id}
                onClick={() => setConditionFilter(id)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all duration-200 cursor-pointer ${
                  conditionFilter === id
                    ? "bg-[#d4a853] text-[#0a0a0a]"
                    : "bg-[#1a1a1a] text-[#888] border border-[#222] hover:border-[#444]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="text-xs font-semibold text-[#555] mb-6">
          {filtered.length} vehículo{filtered.length !== 1 ? "s" : ""}
          {brandFilter ? ` - ${brandFilter}` : ""}
          {conditionFilter !== "todos" ? ` - ${STORE_CONFIG.conditions.find(c => c.id === conditionFilter)?.label}` : ""}
          {search ? ` - "${search}"` : ""}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {Array.from({ length: 6 }).map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        ) : (
          <AnimatePresence mode="wait">
            {filtered.length === 0 ? (
              <motion.div
                key="empty"
                initial={prefersReduced ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? { opacity: 1 } : { opacity: 0 }}
                transition={{ duration: prefersReduced ? 0 : 0.3 }}
                className="text-center py-20 text-[#555]"
              >
                <Package size={48} className="mx-auto mb-4 opacity-40" aria-hidden="true" />
                <p className="text-base font-bold text-[#888]">
                  {search
                    ? 'Sin resultados para "' + search + '"'
                    : "Sin vehículos para esa combinación de filtros"}
                </p>
                <p className="text-xs text-[#555] mt-1">
                  {search
                    ? "Probá con otro término o limpiá los filtros"
                    : "Probá cambiando los filtros para ver más vehículos"}
                </p>
              </motion.div>
            ) : (
              <motion.div
                key="grid"
                initial={prefersReduced ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={prefersReduced ? { opacity: 1 } : { opacity: 0 }}
                transition={{ duration: prefersReduced ? 0 : 0.3 }}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5"
              >
                {filtered.map(p => (
                  <ProductCard
                    key={p.id}
                    product={p}
                    onDetail={setDetailProduct}
                  />
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </main>

      <Suspense fallback={null}>
        <Footer />
      </Suspense>

      <AnimatePresence>
        {detailProduct && (
          <ProductModal
            product={detailProduct}
            onClose={() => setDetailProduct(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
