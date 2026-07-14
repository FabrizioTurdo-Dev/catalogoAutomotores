const VARIANTS = {
  primary: "bg-[#d4a853] text-[#0a0a0a] hover:bg-[#e8c97a]",
  ghost:   "bg-transparent text-[#888] border border-[#333] hover:border-[#555] hover:text-[#e8e8e8]",
  danger:  "bg-red-500/10 text-red-400 border border-red-500/30 hover:bg-red-500/20",
  success: "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/20",
  accent:  "bg-[#d4a853]/10 text-[#d4a853] border border-[#d4a853]/30 hover:bg-[#d4a853]/20",
};

export default function Btn({ children, variant = "primary", small, className = "", ...props }) {
  return (
    <button
      {...props}
      className={`${small ? "px-3 py-1.5 text-[12px]" : "px-5 py-2.5 text-sm"} rounded-xl font-bold transition-colors duration-200 flex items-center gap-1.5 cursor-pointer active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-[#d4a853] focus-visible:ring-offset-2 focus-visible:ring-offset-[#121212] ${VARIANTS[variant]} ${className}`}
    >
      {children}
    </button>
  );
}
