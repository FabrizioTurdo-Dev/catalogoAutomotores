import { useState } from "react";
import Input from "./ui/Input";
import Select from "./ui/Select";
import Btn from "./ui/Btn";

export default function SettingsPanel({ stockThreshold, onStockThresholdChange }) {
  const [cfg, setCfg] = useState({
    shopName: "Auto Agencia",
    phone: "5491154922800",
    currency: "ARS",
    welcomeMsg: "Hola! Gracias por contactarte con Auto Agencia. Consultá nuestro catálogo 🚗",
    lowStock: stockThreshold || 5,
  });
  const [saved, setSaved] = useState(false);

  const set = (k, v) => setCfg(c => ({ ...c, [k]: v }));

  function handleSave() {
    if (onStockThresholdChange && Number(cfg.lowStock) >= 0) {
      onStockThresholdChange(Number(cfg.lowStock));
    }
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  return (
    <div>
      <h2 className="text-lg font-extrabold text-[#e8e8e8] mb-5">Configuración</h2>
      <div className="flex flex-col gap-4">
        <div className="bg-[#121212] rounded-xl border border-[#222] p-6">
          <h3 className="text-sm font-extrabold text-[#e8e8e8] mb-4">🏪 Datos del negocio</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input label="Nombre" value={cfg.shopName} onChange={e => set("shopName", e.target.value)} />
            <Input label="Teléfono WhatsApp" value={cfg.phone} onChange={e => set("phone", e.target.value)} placeholder="5491154922800" />
            <Select label="Moneda" value={cfg.currency} onChange={e => set("currency", e.target.value)}>
              <option value="ARS">ARS – Peso argentino</option>
              <option value="USD">USD – Dólar</option>
              <option value="BRL">BRL – Real</option>
            </Select>
          </div>
        </div>

        <div className="bg-[#121212] rounded-xl border border-[#222] p-6">
          <h3 className="text-sm font-extrabold text-[#e8e8e8] mb-4"><span className="text-amber-400">●</span> Alertas de stock</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Umbral de stock bajo"
              type="number" min="0"
              value={cfg.lowStock}
              onChange={e => set("lowStock", e.target.value)}
              placeholder="5"
            />
            <div className="flex flex-col gap-1.5 justify-end">
              <label className="text-[11px] font-bold text-[#888] uppercase tracking-[0.05em]">Ayuda</label>
              <p className="text-xs text-[#555]">
                Vehículos con cantidad menor o igual a este número se marcarán como <span className="text-amber-400">stock bajo</span> en la tabla.
              </p>
            </div>
          </div>
        </div>

        <div className="bg-[#121212] rounded-xl border border-[#222] p-6">
          <h3 className="text-sm font-extrabold text-[#e8e8e8] mb-4"><span className="text-emerald-400">●</span> Mensajes WhatsApp</h3>
          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-bold text-[#888] uppercase tracking-[0.05em]">Mensaje de bienvenida</label>
              <textarea
                value={cfg.welcomeMsg}
                onChange={e => set("welcomeMsg", e.target.value)}
                rows={3}
                className="w-full px-3 py-2.5 rounded-xl border border-[#333] bg-[#0a0a0a] text-[#e8e8e8] text-sm outline-none transition-colors focus:border-[#d4a853] resize-vertical placeholder:text-[#555]"
              />
            </div>
            <div className="px-4 py-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 text-xs border border-emerald-500/20">
              <strong>Preview:</strong> "{cfg.welcomeMsg}"
            </div>
          </div>
        </div>

        <div className="flex justify-end items-center gap-3">
          {saved && <span className="text-sm text-emerald-400 font-semibold">✓ Guardado</span>}
          <Btn onClick={handleSave}>Guardar cambios</Btn>
        </div>
      </div>
    </div>
  );
}
