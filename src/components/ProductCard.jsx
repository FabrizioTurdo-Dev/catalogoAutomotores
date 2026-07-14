import { useState, memo } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { MessageCircle, Fuel, Gauge, Cog } from "lucide-react";
import { formatPrice, formatMileage, SELLER_PHONE } from "../data/store";

const ProductCard = memo(function ProductCard({ product, onDetail }) {
  const prefersReduced = useReducedMotion();
  const [imgError, setImgError] = useState(false);

  if (!product.active) return null;

  const waMsg = `Hola! Me interesa el ${product.make} ${product.model} (${product.year}) - ${formatPrice(product.price)}. ¿Sigue disponible?`;
  const waLink = `https://wa.me/${SELLER_PHONE}?text=${encodeURIComponent(waMsg)}`;

  function handleConsult(e) {
    e.stopPropagation();
    window.open(waLink, "_blank");
  }

  return (
    <motion.div
      layout
      initial={prefersReduced ? false : { opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: prefersReduced ? 0 : 0.4 }}
      className="group relative flex flex-col rounded-xl border border-[#222] bg-[#121212] overflow-hidden hover:border-[#d4a853]/40 transition-colors duration-300 cursor-pointer"
      onClick={() => onDetail(product)}
      role="button"
      tabIndex={0}
      onKeyDown={e => e.key === "Enter" && onDetail(product)}
      aria-label={`Ver detalle de ${product.make} ${product.model}`}
    >
      <div className="relative h-48 overflow-hidden bg-[#1a1a1a]">
        {product.image && !imgError ? (
          <img
            src={product.image}
            alt={`${product.make} ${product.model}`}
            onError={() => setImgError(true)}
            loading="lazy"
            width={400}
            height={300}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-5xl" aria-hidden="true">
            {product.emoji}
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#121212] via-transparent to-transparent opacity-0 group-hover:opacity-60 transition-opacity duration-300" />

        <div className="absolute top-3 left-3 flex gap-2">
          {product.tag && (
            <span className="bg-[#d4a853] text-[#0a0a0a] text-[10px] font-bold px-2.5 py-1 rounded-md uppercase tracking-wider">
              {product.tag}
            </span>
          )}
          <span className={`text-[10px] font-bold px-2.5 py-1 rounded-md uppercase tracking-wider ${
            product.condition === "new"
              ? "bg-emerald-500 text-white"
              : "bg-amber-500 text-white"
          }`}>
            {product.condition === "new" ? "0km" : "Usado"}
          </span>
        </div>

        <div className="absolute bottom-3 right-3 bg-[#0a0a0a]/80 backdrop-blur-sm px-2.5 py-1 rounded-lg">
          <span className="text-sm font-extrabold text-[#d4a853]">{product.year}</span>
        </div>
      </div>

      <div className="p-4 flex flex-col gap-2.5 flex-1">
        <div>
          <span className="text-[10px] uppercase tracking-[0.15em] text-[#888] font-semibold" translate="no">
            {product.make}
          </span>
          <h3 className="text-[15px] font-bold text-[#e8e8e8] mt-0.5 text-pretty">
            {product.model}
          </h3>
        </div>

        <div className="flex items-center gap-3 text-[11px] text-[#888] flex-wrap">
          <span className="flex items-center gap-1">
            <Gauge size={12} aria-hidden="true" />
            {formatMileage(product.mileage)}
          </span>
          <span className="flex items-center gap-1">
            <Fuel size={12} aria-hidden="true" />
            {product.fuel}
          </span>
          <span className="flex items-center gap-1">
            <Cog size={12} aria-hidden="true" />
            {product.transmission}
          </span>
        </div>

        <div className="flex items-baseline justify-between mt-1">
          <div className="text-xl font-bold text-[#d4a853] tabular-nums">
            {formatPrice(product.price)}
          </div>
          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
            product.stock > 0
              ? "text-emerald-400 bg-emerald-500/10"
              : "text-red-400 bg-red-500/10"
          }`}>
            {product.stock > 0 ? "Disponible" : "Consultar"}
          </span>
        </div>

        <button
          onClick={handleConsult}
          className="mt-auto w-full py-3 rounded-lg text-sm font-bold transition-colors duration-200 flex items-center justify-center gap-2 bg-[#22c55e] text-white hover:bg-[#16a34a] active:scale-[0.97] cursor-pointer focus-visible:ring-2 focus-visible:ring-[#22c55e] focus-visible:ring-offset-2 focus-visible:ring-offset-[#121212]"
          aria-label={`Consultar ${product.make} ${product.model} por WhatsApp`}
        >
          <MessageCircle size={16} aria-hidden="true" />
          Consultar
        </button>
      </div>
    </motion.div>
  );
});

export default ProductCard;
