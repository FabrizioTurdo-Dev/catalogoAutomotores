import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { X, MessageCircle, Fuel, Gauge, Cog, Calendar, Car, DoorOpen, Palette } from "lucide-react";
import { formatPrice, formatMileage, SELLER_PHONE, conditionLabel, catLabel } from "../data/store";

export default function ProductModal({ product, onClose }) {
  const prefersReduced = useReducedMotion();
  const [imgError, setImgError] = useState(false);

  if (!product) return null;

  const waMsg = `Hola! Me interesa el ${product.make} ${product.model} (${product.year}) - ${formatPrice(product.price)}.\n\nDetalles:\n• Condición: ${conditionLabel(product.condition)}\n• Kilometraje: ${formatMileage(product.mileage)}\n• Combustible: ${product.fuel}\n• Transmisión: ${product.transmission}\n• Color: ${product.color}\n\n¿Sigue disponible?`;
  const waLink = `https://wa.me/${SELLER_PHONE}?text=${encodeURIComponent(waMsg)}`;

  function handleConsult() {
    window.open(waLink, "_blank");
    onClose();
  }

  const specs = [
    { icon: Calendar, label: "Año", value: product.year },
    { icon: Gauge, label: "Kilometraje", value: formatMileage(product.mileage) },
    { icon: Fuel, label: "Combustible", value: product.fuel },
    { icon: Cog, label: "Transmisión", value: product.transmission },
    { icon: Palette, label: "Color", value: product.color },
    { icon: DoorOpen, label: "Puertas", value: product.doors },
    { icon: Car, label: "Condición", value: conditionLabel(product.condition) },
  ];

  return (
    <motion.div
      initial={prefersReduced ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={prefersReduced ? { opacity: 1 } : { opacity: 0 }}
      transition={{ duration: prefersReduced ? 0 : 0.2 }}
      className="fixed inset-0 bg-black/70 flex items-center justify-center z-[300] p-4"
      onClick={e => e.target === e.currentTarget && onClose()}
      role="dialog"
      aria-modal="true"
      aria-label={`Detalle de ${product.make} ${product.model}`}
    >
      <motion.div
        initial={prefersReduced ? false : { scale: 0.92, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={prefersReduced ? { scale: 1, opacity: 1 } : { scale: 0.92, opacity: 0 }}
        transition={{ duration: prefersReduced ? 0 : 0.2 }}
        className="bg-[#121212] rounded-2xl border border-[#222] w-full max-w-lg max-h-[90vh] overflow-y-auto"
        style={{ overscrollBehavior: "contain" }}
      >
        <div className="sticky top-0 bg-[#121212] z-10 flex items-center justify-between px-5 py-4 border-b border-[#222]">
          <h2 className="text-base font-extrabold text-[#e8e8e8] truncate pr-4">{product.make} {product.model}</h2>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-[#222] flex items-center justify-center text-[#888] hover:bg-[#333] hover:text-[#e8e8e8] transition-all cursor-pointer shrink-0 focus-visible:ring-2 focus-visible:ring-[#d4a853] focus-visible:ring-offset-2 focus-visible:ring-offset-[#121212]"
            aria-label="Cerrar detalle"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 flex flex-col gap-5">
          <div className="relative h-56 rounded-xl bg-[#1a1a1a] overflow-hidden">
            {product.image && !imgError ? (
              <img
                src={product.image}
                alt={`${product.make} ${product.model}`}
                onError={() => setImgError(true)}
                width={500}
                height={300}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-6xl" aria-hidden="true">{product.emoji}</div>
            )}
            <div className="absolute top-3 left-3 flex gap-2">
              {product.tag && (
                <span className="bg-[#d4a853] text-[#0a0a0a] text-[10px] font-bold px-2.5 py-1 rounded-md uppercase tracking-wider">
                  {product.tag}
                </span>
              )}
              <span className={`text-[10px] font-bold px-2.5 py-1 rounded-md uppercase tracking-wider ${
                product.condition === "new" ? "bg-emerald-500 text-white" : "bg-amber-500 text-white"
              }`}>
                {product.condition === "new" ? "0km" : "Usado"}
              </span>
            </div>
            <div className="absolute bottom-3 right-3 bg-[#0a0a0a]/80 backdrop-blur-sm px-3 py-1.5 rounded-lg">
              <span className="text-lg font-extrabold text-[#d4a853]">{formatPrice(product.price)}</span>
            </div>
          </div>

          <div>
            <span className="text-[11px] uppercase tracking-[0.15em] text-[#888] font-semibold" translate="no">{product.make}</span>
            <h3 className="text-xl font-extrabold text-[#e8e8e8] mt-0.5 text-pretty">{product.model}</h3>
            <span className="text-xs text-[#555]">{catLabel(product.cat)} · {conditionLabel(product.condition)}</span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {specs.map((spec, i) => {
              const Icon = spec.icon;
              return (
                <div key={i} className="bg-[#0a0a0a] rounded-xl px-3.5 py-3 border border-[#333]">
                  <div className="flex items-center gap-2 text-[11px] text-[#555] mb-1">
                    <Icon size={13} aria-hidden="true" />
                    {spec.label}
                  </div>
                  <div className="text-sm font-bold text-[#e8e8e8]">{spec.value}</div>
                </div>
              );
            })}
          </div>

          <div className="bg-[#0a0a0a] rounded-xl p-4 border border-[#333] flex items-center justify-between">
            <div>
              <span className="text-xs text-[#888] font-medium">Stock disponible</span>
              <div className="text-lg font-extrabold text-[#e8e8e8]">{product.stock} unidades</div>
            </div>
            <div className="text-right">
              <span className="text-xs text-[#888] font-medium">Categoría</span>
              <div className="text-sm font-bold text-[#d4a853]">{catLabel(product.cat)}</div>
            </div>
          </div>

          <button
            onClick={handleConsult}
            className="w-full py-3.5 rounded-xl text-sm font-bold transition-colors duration-200 flex items-center justify-center gap-2 bg-[#22c55e] text-white hover:bg-[#16a34a] active:scale-[0.97] cursor-pointer focus-visible:ring-2 focus-visible:ring-[#22c55e] focus-visible:ring-offset-2 focus-visible:ring-offset-[#121212]"
            aria-label={`Consultar ${product.make} ${product.model} por WhatsApp`}
          >
            <MessageCircle size={18} aria-hidden="true" />
            Consultar por WhatsApp
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
