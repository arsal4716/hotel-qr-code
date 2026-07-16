import { useState } from "react";
import { motion } from "framer-motion";
import { AuthAPI } from "../api/endpoints";
import { useToast } from "../context/ToastContext";
import { useAuth } from "../context/AuthContext";

const ROLES = ["admin", "kitchen", "staff"];
const STORAGE_KEY = "admin_known_users";

function loadKnownUsers() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

export default function Users() {
  const { addToast } = useToast();
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState(loadKnownUsers);
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "staff" });
  const [creating, setCreating] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await AuthAPI.register(form);
      const created = res.data?.data ?? res.data?.user ?? { ...form, password: undefined, _id: Date.now() };
      const next = [{ ...created, password: undefined }, ...users];
      setUsers(next);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      addToast(`User "${form.name}" created`, { type: "success" });
      setForm({ name: "", email: "", password: "", role: "staff" });
    } catch (err) {
      addToast(err.response?.data?.message || "Failed to create user", { type: "error" });
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Users</h1>
        <p className="text-white/40 text-sm mt-1">
          Create staff, kitchen, and admin accounts. Signed in as{" "}
          <span className="text-luxe-gold">{currentUser?.name}</span> ({currentUser?.role}).
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form onSubmit={handleSubmit} className="glass-panel p-5 space-y-4 lg:col-span-1 h-fit">
          <h2 className="text-white font-semibold">New User</h2>
          <div>
            <label className="luxe-label">Full Name</label>
            <input
              className="luxe-input"
              required
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            />
          </div>
          <div>
            <label className="luxe-label">Email</label>
            <input
              type="email"
              className="luxe-input"
              required
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
            />
          </div>
          <div>
            <label className="luxe-label">Password</label>
            <input
              type="password"
              className="luxe-input"
              required
              minLength={6}
              value={form.password}
              onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
            />
          </div>
          <div>
            <label className="luxe-label">Role</label>
            <select
              className="luxe-input"
              value={form.role}
              onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
            >
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
          <button type="submit" className="luxe-btn-gold w-full" disabled={creating}>
            {creating ? "Creating..." : "Create User"}
          </button>
        </form>

        <div className="lg:col-span-2">
          <h2 className="text-white font-semibold mb-3">Users created this session</h2>
          {!users.length ? (
            <div className="glass-panel p-10 text-center text-white/40">
              No users created yet. New accounts you create will appear here.
            </div>
          ) : (
            <div className="glass-panel divide-y divide-white/5">
              {users.map((u, i) => (
                <motion.div
                  key={u._id || i}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex items-center justify-between px-5 py-3"
                >
                  <div>
                    <p className="text-white font-medium">{u.name}</p>
                    <p className="text-white/40 text-xs">{u.email}</p>
                  </div>
                  <span className="badge bg-luxe-gold/15 text-luxe-gold border border-luxe-gold/30 capitalize">
                    {u.role}
                  </span>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
