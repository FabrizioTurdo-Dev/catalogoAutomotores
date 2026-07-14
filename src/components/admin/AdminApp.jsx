import { useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { Menu } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { STORE_CONFIG } from "../../data/store";
import Sidebar from "./Sidebar";
import Dashboard from "./Dashboard";
import ProductsTable from "./ProductsTable";
import OrdersList from "./OrdersList";
import SettingsPanel from "./SettingsPanel";

export default function AdminApp() {
  const { products, orders } = useApp();
  const prefersReduced = useReducedMotion();
  const [page, setPage] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [stockThreshold, setStockThreshold] = useState(5);

  const pending = orders.filter(o => o.status === "pendiente").length;
  const stockAlerts = products.filter(p => {
    const s = p.stock || 0;
    return s > 0 && s <= stockThreshold;
  }).length;

  const sections = {
    dashboard: <Dashboard products={products} orders={orders} setPage={setPage} stockThreshold={stockThreshold} />,
    products:  <ProductsTable stockThreshold={stockThreshold} />,
    orders:    <OrdersList />,
    settings:  <SettingsPanel stockThreshold={stockThreshold} onStockThresholdChange={setStockThreshold} />,
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] font-sans flex">
      {/* Sidebar desktop */}
      <aside className="hidden sm:flex w-[220px] bg-[#121212] border-r border-[#222] flex-col px-3 py-5 sticky top-0 h-screen shrink-0">
        <Sidebar page={page} setPage={setPage} pending={pending} stockAlerts={stockAlerts} />
      </aside>

      {/* Sidebar mobile overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              initial={prefersReduced ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={prefersReduced ? { opacity: 1 } : { opacity: 0 }}
              transition={{ duration: prefersReduced ? 0 : 0.2 }}
              className="fixed inset-0 bg-black/60 z-[100] sm:hidden"
              onClick={() => setSidebarOpen(false)}
            />
            <motion.aside
              initial={prefersReduced ? false : { x: "-100%" }}
              animate={{ x: 0 }}
              exit={prefersReduced ? { x: 0 } : { x: "-100%" }}
              transition={prefersReduced ? { duration: 0 } : { type: "spring", damping: 25, stiffness: 250 }}
              className="fixed top-0 left-0 bottom-0 w-[260px] bg-[#121212] z-[101] flex flex-col px-3 py-5 sm:hidden"
            >
              <Sidebar page={page} setPage={(p) => { setPage(p); setSidebarOpen(false); }} pending={pending} stockAlerts={stockAlerts} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <main className="flex-1 overflow-auto py-5 px-4 sm:py-7 sm:px-8">
        {/* Mobile header */}
        <div className="flex items-center gap-3 mb-6 sm:hidden">
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-2 rounded-xl bg-[#1a1a1a] text-[#888] hover:text-[#e8e8e8] transition-colors cursor-pointer focus-visible:ring-2 focus-visible:ring-[#d4a853] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0a]"
            aria-label="Abrir menú"
          >
            <Menu size={20} aria-hidden="true" />
          </button>
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#d4a853] flex items-center justify-center text-sm shrink-0">{STORE_CONFIG.emoji}</div>
            <div>
              <div className="text-sm font-extrabold text-[#e8e8e8] tracking-tight">Admin</div>
              <div className="text-[11px] text-[#888]">{STORE_CONFIG.name}</div>
            </div>
          </div>
        </div>

        {sections[page]}
      </main>
    </div>
  );
}
