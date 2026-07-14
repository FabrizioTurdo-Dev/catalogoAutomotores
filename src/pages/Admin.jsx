import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Input from "../components/admin/ui/Input";
import AdminApp from "../components/admin/AdminApp";
import { STORE_CONFIG } from "../data/store";

const ADMIN_USER = "admin";
const ADMIN_PASS = "calzado2025";

export default function Admin() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [form, setForm] = useState({ user: "", pass: "" });
  const [error, setError] = useState(false);

  function handleLogin() {
    if (form.user === ADMIN_USER && form.pass === ADMIN_PASS) {
      setLoggedIn(true);
    } else {
      setError(true);
      setTimeout(() => setError(false), 2000);
    }
  }

  if (!loggedIn) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center font-sans px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-[#121212] rounded-2xl border border-[#222] p-6 sm:p-8 w-full max-w-[380px] shadow-2xl"
        >
          <div className="text-center mb-8">
            <div className="w-14 h-14 rounded-2xl bg-[#d4a853]/20 flex items-center justify-center text-3xl mx-auto mb-4">
              {STORE_CONFIG.emoji}
            </div>
            <h1 className="text-lg font-extrabold text-[#e8e8e8]">Panel Admin</h1>
            <p className="text-xs text-[#888] mt-1">{STORE_CONFIG.name}</p>
          </div>

          <div className="flex flex-col gap-3">
            <Input
              label="Usuario"
              name="username"
              autoComplete="username"
              value={form.user}
              onChange={e => setForm(f => ({ ...f, user: e.target.value }))}
              placeholder="Usuario"
            />
            <Input
              label="Contraseña"
              name="password"
              type="password"
              autoComplete="current-password"
              value={form.pass}
              onChange={e => setForm(f => ({ ...f, pass: e.target.value }))}
              onKeyDown={e => e.key === "Enter" && handleLogin()}
              placeholder="Ingresá tu contraseña…"
            />

            <AnimatePresence>
              {error && (
                <motion.p
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="text-xs text-red-400 text-center"
                >
                  Usuario o contraseña incorrectos
                </motion.p>
              )}
            </AnimatePresence>

            <button
              onClick={handleLogin}
              className="w-full py-3 rounded-xl bg-[#d4a853] text-[#0a0a0a] font-bold text-sm hover:bg-[#e8c97a] transition-colors duration-200 cursor-pointer active:scale-[0.98] mt-1 focus-visible:ring-2 focus-visible:ring-[#d4a853] focus-visible:ring-offset-2 focus-visible:ring-offset-[#121212]"
            >
              Ingresar →
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return <AdminApp />;
}
