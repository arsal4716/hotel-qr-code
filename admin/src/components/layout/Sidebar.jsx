import { NavLink } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";

const NAV_ITEMS = [
  { to: "/", label: "Dashboard", icon: "◆", end: true },
  { to: "/categories", label: "Categories", icon: "▤" },
  { to: "/menu", label: "Menu", icon: "☰" },
  { to: "/tables", label: "Tables", icon: "▦" },
  { to: "/orders", label: "Orders", icon: "🧾" },
  { to: "/kitchen", label: "Kitchen", icon: "🍳" },
  { to: "/sliders", label: "Sliders", icon: "🖼" },
  { to: "/offers", label: "Offers", icon: "%" },
  { to: "/users", label: "Users", icon: "◎" },
  { to: "/settings", label: "Settings", icon: "⚙" },
];

export default function Sidebar({ open, onClose }) {
  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 bg-black/60 z-30 lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
        )}
      </AnimatePresence>

      <aside
        className={`fixed lg:sticky top-0 left-0 z-40 h-screen w-64 shrink-0 transform transition-transform duration-300 ease-out
        bg-luxe-navy/70 backdrop-blur-2xl border-r border-white/10
        ${open ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}
      >
        <div className="flex flex-col h-full">
          <div className="flex items-center gap-3 px-6 py-6 border-b border-white/10">
            <div className="h-9 w-9 rounded-xl bg-luxe-gold/90 flex items-center justify-center text-luxe-black font-bold text-lg shadow-[0_0_20px_rgba(212,175,55,0.35)]">
              H
            </div>
            <div>
              <p className="text-white font-semibold leading-tight">Hotel QR</p>
              <p className="text-[11px] text-luxe-gold/80 tracking-widest uppercase">Admin Suite</p>
            </div>
          </div>

          <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-150 ${
                    isActive
                      ? "bg-luxe-gold/15 text-luxe-gold border border-luxe-gold/30 shadow-[0_0_16px_rgba(212,175,55,0.12)]"
                      : "text-white/60 hover:text-white hover:bg-white/5 border border-transparent"
                  }`
                }
              >
                <span className="text-base w-5 text-center">{item.icon}</span>
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="px-6 py-4 border-t border-white/10 text-[11px] text-white/30">
            v1.0 · Luxury QR Ordering
          </div>
        </div>
      </aside>
    </>
  );
}
