import { useEffect, useState } from "react";
import { TablesAPI } from "../api/endpoints";
import Loader from "../components/common/Loader";
import ConfirmDialog from "../components/common/ConfirmDialog";
import TableList from "../components/tables/TableList";
import QRModal from "../components/tables/QRModal";
import { useToast } from "../context/ToastContext";
import { useSocketEvent } from "../hooks/useSocketEvent";

export default function Tables() {
  const { addToast } = useToast();
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(true);
  const [qrTarget, setQrTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [form, setForm] = useState({ tableNumber: "", capacity: 2 });
  const [creating, setCreating] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await TablesAPI.list();
      setTables(res.data?.data ?? res.data ?? []);
    } catch {
      addToast("Failed to load tables", { type: "error" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useSocketEvent("table:update", (updated) => {
    setTables((prev) => {
      const exists = prev.some((t) => t._id === updated._id);
      if (!exists) return [...prev, updated];
      return prev.map((t) => (t._id === updated._id ? { ...t, ...updated } : t));
    });
  });

  const handleCreate = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      await TablesAPI.create({ tableNumber: Number(form.tableNumber), capacity: Number(form.capacity) });
      addToast("Table added", { type: "success" });
      setForm({ tableNumber: "", capacity: 2 });
      load();
    } catch (err) {
      addToast(err.response?.data?.message || "Failed to add table", { type: "error" });
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await TablesAPI.remove(deleteTarget._id);
      addToast("Table deleted", { type: "success" });
      setDeleteTarget(null);
      load();
    } catch (err) {
      addToast(err.response?.data?.message || "Failed to delete table", { type: "error" });
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <Loader full label="Loading tables..." />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Tables</h1>
        <p className="text-white/40 text-sm mt-1">Manage tables and their printable QR codes.</p>
      </div>

      <form onSubmit={handleCreate} className="glass-panel p-4 flex flex-wrap items-end gap-3">
        <div>
          <label className="luxe-label">Table Number</label>
          <input
            type="number"
            required
            min="1"
            className="luxe-input w-32"
            value={form.tableNumber}
            onChange={(e) => setForm((f) => ({ ...f, tableNumber: e.target.value }))}
          />
        </div>
        <div>
          <label className="luxe-label">Capacity</label>
          <input
            type="number"
            min="1"
            className="luxe-input w-28"
            value={form.capacity}
            onChange={(e) => setForm((f) => ({ ...f, capacity: e.target.value }))}
          />
        </div>
        <button type="submit" className="luxe-btn-gold" disabled={creating}>
          {creating ? "Adding..." : "+ Add Table"}
        </button>
      </form>

      <TableList tables={tables} onShowQR={setQrTarget} onDelete={setDeleteTarget} />

      <QRModal open={!!qrTarget} onClose={() => setQrTarget(null)} table={qrTarget} />

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete table"
        message={`Delete table ${deleteTarget?.tableNumber}? Its QR code will stop working.`}
      />
    </div>
  );
}
