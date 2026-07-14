import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Package, Plus, Trash2, Search, ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react";
import Btn from "./ui/Btn";
import Modal from "./Modal";
import ProductForm from "./ProductForm";
import { useApp } from "../../context/AppContext";
import { formatPrice, STORE_CONFIG, conditionLabel, catLabel, MOCK_MODE } from "../../data/store";
import { supabase } from "../../config/supabase";

function SortHeader({ label, field, current, direction, onSort }) {
  const active = current === field;
  const Icon = active ? (direction === "asc" ? ArrowUp : ArrowDown) : ArrowUpDown;
  return (
    <th
      className="text-left px-4 py-3 text-[11px] font-bold text-[#888] uppercase tracking-[0.05em] border-b border-[#222] cursor-pointer select-none hover:text-[#e8e8e8] transition-colors"
      onClick={() => onSort(field)}
    >
      <div className="flex items-center gap-1.5">
        {label}
        <Icon size={12} className={active ? "text-[#d4a853]" : "opacity-40"} />
      </div>
    </th>
  );
}

function SkeletonRow() {
  return (
    <tr className="border-b border-[#1a1a1a]">
      {[1,2,3,4,5,6,7,8,9].map(i => (
        <td key={i} className="px-4 py-4">
          <div className="h-4 bg-[#1a1a1a] rounded animate-pulse" style={{ width: `${40 + i * 6}%` }} />
        </td>
      ))}
    </tr>
  );
}

function EmptyState({ hasFilters }) {
  return (
    <div className="py-16 text-center text-[#555]">
      <Package size={40} className="mx-auto mb-3 opacity-50" />
      <p className="text-sm">{hasFilters ? "No hay vehículos para esos filtros" : "No hay vehículos aún. ¡Creá el primero!"}</p>
    </div>
  );
}

export default function ProductsTable({ stockThreshold }) {
  const { products, setProducts } = useApp();
  const [modal, setModal] = useState(null);
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("todos");
  const [condFilter, setCondFilter] = useState("todos");
  const [statusFilter, setStatusFilter] = useState("todos");
  const [stockFilter, setStockFilter] = useState("todos");
  const [sortField, setSortField] = useState("id");
  const [sortDir, setSortDir] = useState("desc");
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const PER_PAGE = 10;

  useEffect(() => {
    async function fetchProducts() {
      if (MOCK_MODE) {
        setLoading(false);
        return;
      }
      const { data, error } = await supabase
        .from("productos")
        .select("*")
        .order("id", { ascending: false });
      if (!error && data) setProducts(data);
      else console.error("Error al traer productos:", error);
      setLoading(false);
    }
    fetchProducts();
  }, [setProducts]);

  useEffect(() => {
    setPage(1);
  }, [search, catFilter, condFilter, statusFilter, stockFilter]);

  function handleSort(field) {
    if (sortField === field) {
      setSortDir(d => d === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDir(field === "id" ? "desc" : "asc");
    }
  }

  function saveProduct(formData) {
    if (MOCK_MODE) {
      if (formData.id) {
        setProducts(prev => prev.map(p => p.id === formData.id ? { ...formData } : p));
      } else {
        const newId = Math.max(...products.map(p => p.id), 0) + 1;
        setProducts(prev => [{ ...formData, id: newId }, ...prev]);
      }
      setModal(null);
      return;
    }

    if (formData.id) {
      supabase.from("productos").update({
        model: formData.model, make: formData.make, cat: formData.cat,
        condition: formData.condition, year: formData.year, mileage: formData.mileage,
        fuel: formData.fuel, transmission: formData.transmission,
        price: formData.price, tag: formData.tag, active: formData.active,
        emoji: formData.emoji, stock: formData.stock, image: formData.image,
        color: formData.color, doors: formData.doors,
      }).eq("id", formData.id).select().then(({ data, error }) => {
        if (error) return alert(`Error: ${error.message}`);
        setProducts(prev => prev.map(p => p.id === formData.id ? data[0] : p));
      });
    } else {
      supabase.from("productos").insert([{
        model: formData.model, make: formData.make, cat: formData.cat,
        condition: formData.condition, year: formData.year, mileage: formData.mileage,
        fuel: formData.fuel, transmission: formData.transmission,
        price: formData.price, tag: formData.tag, active: formData.active,
        emoji: formData.emoji, stock: formData.stock, image: formData.image,
        color: formData.color, doors: formData.doors,
      }]).select().then(({ data, error }) => {
        if (error) return alert(`Error: ${error.message}`);
        setProducts(prev => [data[0], ...prev]);
      });
    }
    setModal(null);
  }

  function deleteProduct(id) {
    if (!window.confirm("¿Eliminar este vehículo permanentemente?")) return;

    if (MOCK_MODE) {
      setProducts(prev => prev.filter(p => p.id !== id));
      return;
    }

    supabase.from("productos").delete().eq("id", id).then(({ error }) => {
      if (error) return alert(`Error: ${error.message}`);
      setProducts(prev => prev.filter(p => p.id !== id));
    });
  }

  function toggleActive(product) {
    const next = !product.active;

    if (MOCK_MODE) {
      setProducts(prev => prev.map(p => p.id === product.id ? { ...p, active: next } : p));
      return;
    }

    supabase.from("productos").update({ active: next }).eq("id", product.id).then(({ error }) => {
      if (error) return alert(`Error: ${error.message}`);
      setProducts(prev => prev.map(p => p.id === product.id ? { ...p, active: next } : p));
    });
  }

  const filtered = useMemo(() => {
    let list = [...products];

    if (search) {
      const q = search.toLowerCase();
      list = list.filter(p =>
        p.model?.toLowerCase().includes(q) ||
        p.make?.toLowerCase().includes(q)
      );
    }
    if (catFilter !== "todos") list = list.filter(p => p.cat === catFilter);
    if (condFilter !== "todos") list = list.filter(p => p.condition === condFilter);
    if (statusFilter === "activos") list = list.filter(p => p.active);
    if (statusFilter === "ocultos") list = list.filter(p => !p.active);
    if (stockFilter === "con-stock") list = list.filter(p => (p.stock || 0) > 0);
    if (stockFilter === "sin-stock") list = list.filter(p => (p.stock || 0) === 0);
    if (stockFilter === "stock-bajo") list = list.filter(p => (p.stock || 0) > 0 && p.stock <= stockThreshold);

    list.sort((a, b) => {
      let cmp = 0;
      if (sortField === "model") cmp = (a.model || "").localeCompare(b.model || "");
      else if (sortField === "make") cmp = (a.make || "").localeCompare(b.make || "");
      else if (sortField === "cat") cmp = (a.cat || "").localeCompare(b.cat || "");
      else if (sortField === "year") cmp = (a.year || 0) - (b.year || 0);
      else if (sortField === "condition") cmp = (a.condition || "").localeCompare(b.condition || "");
      else if (sortField === "price") cmp = (a.price || 0) - (b.price || 0);
      else if (sortField === "stock") cmp = (a.stock || 0) - (b.stock || 0);
      else if (sortField === "active") cmp = Number(a.active) - Number(b.active);
      else cmp = a.id - b.id;
      return sortDir === "asc" ? cmp : -cmp;
    });

    return list;
  }, [products, search, catFilter, condFilter, statusFilter, stockFilter, sortField, sortDir, stockThreshold]);

  function exportCSV() {
    const headers = ["Marca", "Modelo", "Año", "Categoría", "Condición", "Km", "Combustible", "Transmisión", "Precio", "Stock", "Color", "Estado"];
    const rows = filtered.map(p => [
      p.make, p.model, p.year, catLabel(p.cat), conditionLabel(p.condition),
      p.mileage || 0, p.fuel, p.transmission, formatPrice(p.price),
      p.stock || 0, p.color || "", p.active ? "Activo" : "Oculto",
    ]);

    const csv = [headers.join(","), ...rows.map(r => r.map(c => `"${c}"`).join(","))].join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `vehiculos-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const paginated = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const hasFilters = search || catFilter !== "todos" || condFilter !== "todos" || statusFilter !== "todos" || stockFilter !== "todos";

  const FILTERS = [
    { key: "catFilter", value: catFilter, set: setCatFilter, label: "Tipo", options: [
      { v: "todos", l: "Todos" },
      ...STORE_CONFIG.categories.map(c => ({ v: c.id, l: c.label })),
    ]},
    { key: "condFilter", value: condFilter, set: setCondFilter, label: "Condición", options: [
      { v: "todos", l: "Todas" },
      ...STORE_CONFIG.conditions.map(c => ({ v: c.id, l: c.label })),
    ]},
    { key: "statusFilter", value: statusFilter, set: setStatusFilter, label: "Estado", options: [
      { v: "todos", l: "Todos" }, { v: "activos", l: "Activos" }, { v: "ocultos", l: "Ocultos" }
    ]},
    { key: "stockFilter", value: stockFilter, set: setStockFilter, label: "Stock", options: [
      { v: "todos", l: "Todos" }, { v: "con-stock", l: "Con stock" },
      { v: "sin-stock", l: "Sin stock" }, { v: "stock-bajo", l: `Stock bajo (≤${stockThreshold})` }
    ]},
  ];

  return (
    <div>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-6">
        <div>
          <h2 className="text-lg font-extrabold text-[#e8e8e8]">Vehículos</h2>
          <p className="text-xs text-[#888]">{products.length} cargados · {filtered.length} visibles{totalPages > 1 ? ` · Pág. ${page}/${totalPages}` : ""}</p>
        </div>
        <div className="flex gap-2">
          <Btn small variant="ghost" onClick={exportCSV} disabled={filtered.length === 0}>
            Exportar CSV
          </Btn>
          <Btn onClick={() => setModal("new")}>
            <Plus size={16} /> Nuevo vehículo
          </Btn>
        </div>
      </div>

      <div className="bg-[#121212] rounded-2xl border border-[#222] mb-6 p-4">
        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
          <div className="relative flex-1 w-full">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#555]" />
            <input
              type="text"
              placeholder="Buscar por marca o modelo…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-[#333] bg-[#0a0a0a] text-[#e8e8e8] text-sm outline-none focus:border-[#d4a853] transition-colors placeholder:text-[#555]"
            />
          </div>
          {FILTERS.map(f => (
            <select
              key={f.key}
              value={f.value}
              onChange={e => f.set(e.target.value)}
              className="px-3 py-2.5 rounded-xl border border-[#333] bg-[#0a0a0a] text-[#e8e8e8] text-sm outline-none cursor-pointer focus:border-[#d4a853]"
            >
              {f.options.map(o => (
                <option key={o.v} value={o.v}>{o.l}</option>
              ))}
            </select>
          ))}
        </div>
      </div>

      <div className="bg-[#121212] rounded-2xl border border-[#222] overflow-hidden">
        {loading ? (
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-[#0a0a0a]">
                {["Marca", "Modelo", "Año", "Tipo", "Condición", "Precio", "Stock", "Estado", "Acciones"].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-[11px] font-bold text-[#888] uppercase tracking-[0.05em] border-b border-[#222]">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[1,2,3,4,5].map(i => <SkeletonRow key={i} />)}
            </tbody>
          </table>
        ) : products.length === 0 ? (
          <EmptyState hasFilters={false} />
        ) : filtered.length === 0 ? (
          <EmptyState hasFilters={true} />
        ) : (
          <>
            <div className="divide-y divide-[#222] sm:hidden">
              {paginated.map(p => (
                <div key={p.id} className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-lg bg-[#1a1a1a] flex items-center justify-center text-lg overflow-hidden shrink-0">
                        {p.image ? <img src={p.image} alt="" className="w-full h-full object-cover" /> : p.emoji}
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-[#e8e8e8] truncate">{p.make} {p.model}</div>
                        <div className="text-[11px] text-[#888]">{p.year} · {catLabel(p.cat)} · {conditionLabel(p.condition)}</div>
                      </div>
                    </div>
                    <div className="text-sm font-extrabold text-[#d4a853] shrink-0 tabular-nums">{formatPrice(p.price)}</div>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <button onClick={() => toggleActive(p)} className={`text-[11px] font-bold px-2.5 py-1 rounded-full cursor-pointer transition-all ${
                        p.active
                          ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30"
                          : "bg-[#1a1a1a] text-[#555] border border-[#333]"
                      }`}>{p.active ? "● Activo" : "○ Oculto"}</button>
                      <span className="text-[10px] text-[#555]">{p.stock || 0} uds.</span>
                    </div>
                    <div className="flex gap-1.5">
                      <Btn small variant="ghost" onClick={() => setModal(p)}>Editar</Btn>
                      <button onClick={() => deleteProduct(p.id)} className="p-1.5 rounded-lg text-red-400 hover:bg-red-500/10 transition-all cursor-pointer">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-[#0a0a0a]">
                    <SortHeader label="Marca" field="make" current={sortField} direction={sortDir} onSort={handleSort} />
                    <SortHeader label="Modelo" field="model" current={sortField} direction={sortDir} onSort={handleSort} />
                    <SortHeader label="Año" field="year" current={sortField} direction={sortDir} onSort={handleSort} />
                    <SortHeader label="Tipo" field="cat" current={sortField} direction={sortDir} onSort={handleSort} />
                    <SortHeader label="Condición" field="condition" current={sortField} direction={sortDir} onSort={handleSort} />
                    <SortHeader label="Precio" field="price" current={sortField} direction={sortDir} onSort={handleSort} />
                    <SortHeader label="Stock" field="stock" current={sortField} direction={sortDir} onSort={handleSort} />
                    <SortHeader label="Estado" field="active" current={sortField} direction={sortDir} onSort={handleSort} />
                    <th className="text-left px-4 py-3 text-[11px] font-bold text-[#888] uppercase tracking-[0.05em] border-b border-[#222]">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {paginated.map(p => (
                    <tr key={p.id} className="border-b border-[#1a1a1a] last:border-0 hover:bg-[#0a0a0a]/50 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-lg bg-[#1a1a1a] flex items-center justify-center text-lg overflow-hidden shrink-0">
                            {p.image ? <img src={p.image} alt="" className="w-full h-full object-cover" /> : p.emoji}
                          </div>
                          <span className="text-sm font-bold text-[#e8e8e8]">{p.make}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm font-bold text-[#e8e8e8]">{p.model}</td>
                      <td className="px-4 py-3 text-sm text-[#888]">{p.year}</td>
                      <td className="px-4 py-3 text-xs text-[#888]">{catLabel(p.cat)}</td>
                      <td className="px-4 py-3">
                        <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                          p.condition === "new"
                            ? "bg-emerald-500/10 text-emerald-400"
                            : "bg-amber-500/10 text-amber-400"
                        }`}>
                          {conditionLabel(p.condition)}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm font-bold text-[#d4a853] tabular-nums">{formatPrice(p.price)}</td>
                      <td className="px-4 py-3">
                        <span className={`text-xs font-bold ${(p.stock || 0) === 0 ? "text-red-400" : (p.stock || 0) <= stockThreshold ? "text-amber-400" : "text-emerald-400"}`}>
                          {p.stock || 0}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <button onClick={() => toggleActive(p)} className={`text-[11px] font-bold px-2.5 py-1 rounded-full cursor-pointer transition-all ${
                          p.active
                            ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30"
                            : "bg-[#1a1a1a] text-[#555] border border-[#333]"
                        }`}>{p.active ? "● Activo" : "○ Oculto"}</button>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-1.5">
                          <Btn small variant="ghost" onClick={() => setModal(p)}>Editar</Btn>
                          <button onClick={() => deleteProduct(p.id)} className="p-1.5 rounded-lg text-red-400 hover:bg-red-500/10 transition-all cursor-pointer">
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {!loading && filtered.length > 0 && totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-4 pb-2">
          <button
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page <= 1}
            className="px-3 py-1.5 rounded-lg text-xs font-bold bg-[#1a1a1a] text-[#888] border border-[#333] hover:border-[#555] hover:text-[#e8e8e8] transition-colors disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer focus-visible:ring-2 focus-visible:ring-[#d4a853] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0a]"
          >
            Anterior
          </button>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
            <button
              key={p}
              onClick={() => setPage(p)}
              className={`w-8 h-8 rounded-lg text-xs font-bold transition-colors cursor-pointer focus-visible:ring-2 focus-visible:ring-[#d4a853] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0a] ${
                page === p
                  ? "bg-[#d4a853] text-[#0a0a0a]"
                  : "bg-[#1a1a1a] text-[#888] border border-[#333] hover:border-[#555]"
              }`}
            >
              {p}
            </button>
          ))}
          <button
            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            disabled={page >= totalPages}
            className="px-3 py-1.5 rounded-lg text-xs font-bold bg-[#1a1a1a] text-[#888] border border-[#333] hover:border-[#555] hover:text-[#e8e8e8] transition-colors disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer focus-visible:ring-2 focus-visible:ring-[#d4a853] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0a]"
          >
            Siguiente
          </button>
        </div>
      )}

      <AnimatePresence>
        {modal && (
          <Modal title={modal === "new" ? "Nuevo vehículo" : `Editar: ${modal.make} ${modal.model}`} onClose={() => setModal(null)} wide>
            <ProductForm product={modal === "new" ? null : modal} onSave={saveProduct} onCancel={() => setModal(null)} />
          </Modal>
        )}
      </AnimatePresence>
    </div>
  );
}
