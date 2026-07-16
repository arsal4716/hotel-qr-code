import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useSocket } from "../../context/SocketContext";

export default function Topbar({ onMenuClick }) {
  const { user, logout } = useAuth();
  const { connected } = useSocket();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className="sticky top-0 z-20 flex items-center justify-between gap-4 px-4 sm:px-6 py-4 bg-luxe-black/60 backdrop-blur-xl border-b border-white/10">
      <div className="flex items-center gap-3">
        <button
          className="lg:hidden h-9 w-9 flex items-center justify-center rounded-lg text-white/70 hover:text-white hover:bg-white/10 border border-white/10"
          onClick={onMenuClick}
          aria-label="Toggle menu"
        >
          ☰
        </button>
        <div
          className="flex items-center gap-2 rounded-full px-3 py-1.5 border border-white/10 bg-white/5 text-xs"
          title={connected ? "Live connection active" : "Disconnected from live updates"}
        >
          <span
            className={`h-2 w-2 rounded-full ${
              connected ? "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)] animate-pulse" : "bg-red-400"
            }`}
          />
          <span className="text-white/60">{connected ? "Live" : "Offline"}</span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="text-right hidden sm:block">
          <p className="text-sm font-medium text-white leading-tight">{user?.name || "Admin"}</p>
          <p className="text-[11px] uppercase tracking-wider text-luxe-gold/80">{user?.role || "admin"}</p>
        </div>
        <div className="h-9 w-9 rounded-full bg-luxe-gold/20 border border-luxe-gold/40 flex items-center justify-center text-luxe-gold font-semibold text-sm">
          {(user?.name || "A").charAt(0).toUpperCase()}
        </div>
        <button onClick={handleLogout} className="luxe-btn-ghost !px-3 !py-2 text-sm">
          Logout
        </button>
      </div>
    </header>
  );
}
