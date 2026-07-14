import { SELLER_PHONE, STORE_CONFIG } from "../data/store";

export default function Footer() {
  const waLink = `https://wa.me/${SELLER_PHONE}`;

  return (
    <footer className="border-t border-[#1a1a1a] bg-[#0a0a0a] mt-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 text-center sm:text-left">
          <div>
            <div className="flex items-center gap-2 justify-center sm:justify-start mb-2">
              <div className="w-7 h-7 rounded-lg bg-[#d4a853] flex items-center justify-center text-sm">{STORE_CONFIG.emoji}</div>
              <span className="text-sm font-extrabold text-[#e8e8e8]" translate="no">{STORE_CONFIG.name}</span>
            </div>
            <p className="text-[11px] text-[#555] leading-relaxed">
              {STORE_CONFIG.subtitle}. {STORE_CONFIG.metaDescription}
            </p>
          </div>

          <div>
            <h4 className="text-[11px] font-bold text-[#888] uppercase tracking-[0.08em] mb-3">Contacto</h4>
            <div className="flex flex-col gap-1.5">
              <a
                href={waLink}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[12px] text-[#888] hover:text-[#22c55e] transition-colors no-underline"
              >
                WhatsApp: +{SELLER_PHONE}
              </a>
              <span className="text-[12px] text-[#555]">
                {STORE_CONFIG.schedule}
              </span>
            </div>
          </div>

          <div>
            <h4 className="text-[11px] font-bold text-[#888] uppercase tracking-[0.08em] mb-3">Información</h4>
            <div className="flex flex-col gap-1.5">
              <span className="text-[12px] text-[#555]">Consultá por {STORE_CONFIG.minOrderText}</span>
              <span className="text-[12px] text-[#555]">{STORE_CONFIG.shipping}</span>
            </div>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-[#1a1a1a] text-center">
          <p className="text-[10px] text-[#444]">
            &copy; {STORE_CONFIG.copyrightYear} {STORE_CONFIG.name} &mdash; {STORE_CONFIG.subtitle}
          </p>
        </div>
      </div>
    </footer>
  );
}
