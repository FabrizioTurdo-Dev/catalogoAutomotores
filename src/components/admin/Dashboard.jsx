import { useMemo } from "react";
import { Package, AlertCircle, BarChart3, TrendingUp, MessageCircle } from "lucide-react";
import { formatPrice, STORE_CONFIG } from "../../data/store";

function KpiCard({ icon, label, value, sub, color, trend }) {
  return (
    <div className="bg-[#121212] rounded-xl border border-[#222] p-4 sm:p-5 flex flex-col gap-2">
      <div className="flex items-start justify-between">
        <div className={`${color}`}>{icon}</div>
        {trend !== undefined && (
          <span className={`text-[11px] font-bold flex items-center gap-0.5 ${trend >= 0 ? "text-emerald-400" : "text-red-400"}`}>
            <TrendingUp size={12} className={trend < 0 ? "rotate-180" : ""} />
            {trend > 0 ? "+" : ""}{trend}%
          </span>
        )}
      </div>
      <div>
        <div className="text-xl sm:text-2xl font-extrabold text-[#e8e8e8] tabular-nums">{value}</div>
        <div className="text-[11px] text-[#888]">{label}</div>
        {sub && <div className="text-[10px] text-[#555] mt-0.5">{sub}</div>}
      </div>
    </div>
  );
}

function StatCard({ label, items }) {
  return (
    <div className="bg-[#121212] rounded-xl border border-[#222] p-4 sm:p-5">
      <h3 className="text-xs font-bold text-[#888] uppercase tracking-[0.08em] mb-3">{label}</h3>
      <div className="space-y-2">
        {items.map((item, i) => (
          <div key={i} className="flex items-center justify-between text-sm">
            <span className="text-[#e8e8e8] font-medium">{item.label}</span>
            <span className="text-[#d4a853] font-bold">{item.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function QuickActions({ setPage }) {
  const actions = [
    { label: "Nuevo vehículo", icon: Package, onClick: () => setPage("products"), variant: "primary" },
    { label: "Consultas recibidas", icon: MessageCircle, onClick: () => setPage("orders"), variant: "ghost" },
    { label: "Sin stock", icon: AlertCircle, onClick: () => setPage("products"), variant: "ghost" },
  ];

  return (
    <div className="bg-[#121212] rounded-xl border border-[#222] p-4 sm:p-5">
      <h3 className="text-xs font-bold text-[#888] uppercase tracking-[0.08em] mb-3">Acceso rápido</h3>
      <div className="flex gap-2 flex-wrap">
        {actions.map((a, i) => {
          const Icon = a.icon;
          const base = "px-4 py-2 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer flex items-center gap-1.5";
          const styles = {
            primary: `${base} bg-[#d4a853] text-[#0a0a0a] hover:bg-[#e8c97a]`,
            ghost: `${base} bg-[#1a1a1a] text-[#888] border border-[#333] hover:border-[#555] hover:text-[#e8e8e8]`,
          };
          return (
            <button key={i} onClick={a.onClick} className={styles[a.variant]}>
              <Icon size={14} /> {a.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function Dashboard({ products, orders, setPage, stockThreshold }) {
  const metrics = useMemo(() => {
    const total = products.length;
    const active = products.filter(p => p.active).length;
    const hidden = total - active;
    const zeroStock = products.filter(p => p.stock === 0).length;
    const lowStock = products.filter(p => p.stock > 0 && p.stock <= stockThreshold).length;
    const totalUnits = products.reduce((s, p) => s + (p.stock || 0), 0);
    const newCount = products.filter(p => p.condition === "new").length;
    const usedCount = products.filter(p => p.condition === "used").length;
    const pendingInquiries = orders.filter(o => o.status === "pendiente").length;
    const avgPrice = active > 0 ? Math.round(products.reduce((s, p) => s + p.price, 0) / total) : 0;
    return { total, active, hidden, zeroStock, lowStock, totalUnits, newCount, usedCount, pendingInquiries, avgPrice };
  }, [products, orders, stockThreshold]);

  const distItems = [];
  STORE_CONFIG.categories.forEach(c => {
    const count = products.filter(p => p.cat === c.id).length;
    distItems.push({ label: `${c.emoji} ${c.labelPlural}`, value: count });
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-lg font-extrabold text-[#e8e8e8]">Dashboard</h2>
          <p className="text-xs text-[#888]">Resumen general del catálogo</p>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 mb-6">
        <KpiCard icon={<Package size={18} />} label="Vehículos" value={metrics.total} sub={`${metrics.active} activos · ${metrics.hidden} ocultos`} color="text-[#d4a853]" />
        <KpiCard icon={<BarChart3 size={18} />} label="Unidades en stock" value={metrics.totalUnits} sub={`${metrics.newCount} nuevos · ${metrics.usedCount} usados`} color="text-blue-400" />
        <KpiCard icon={<AlertCircle size={18} />} label="Stock crítico" value={metrics.lowStock} sub={`${metrics.zeroStock} sin stock`} color={metrics.lowStock > 0 ? "text-red-400" : "text-emerald-400"} />
        <KpiCard icon={<MessageCircle size={18} />} label="Consultas" value={metrics.pendingInquiries} sub="Pendientes" color="text-amber-400" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-6">
        <StatCard label="Distribución por tipo" items={[
          ...distItems,
          { label: "Precio promedio", value: formatPrice(metrics.avgPrice) },
        ]} />
        <StatCard label="Estado de vehículos" items={[
          { label: "Activos", value: metrics.active },
          { label: "Ocultos", value: metrics.hidden },
          { label: "Stock bajo", value: metrics.lowStock },
        ]} />
        <QuickActions setPage={setPage} />
      </div>
    </div>
  );
}
