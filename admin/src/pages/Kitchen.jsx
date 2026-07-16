import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { OrdersAPI } from "../api/endpoints";
import Loader from "../components/common/Loader";
import { useToast } from "../context/ToastContext";
import { useSocketEvent } from "../hooks/useSocketEvent";
import { nextStatus } from "../utils/status";

const COLUMNS = [
  { status: "pending", label: "Pending", color: "border-amber-500/40", dot: "bg-amber-400", bg: "bg-amber-500/5" },
  { status: "accepted", label: "Accepted", color: "border-blue-500/40", dot: "bg-blue-400", bg: "bg-blue-500/5" },
  { status: "preparing", label: "Preparing", color: "border-violet-500/40", dot: "bg-violet-400", bg: "bg-violet-500/5" },
  { status: "ready", label: "Ready", color: "border-teal-500/40", dot: "bg-teal-400", bg: "bg-teal-500/5" },
];

function elapsedMinutes(dateStr) {
  return Math.max(0, Math.round((Date.now() - new Date(dateStr).getTime()) / 60000));
}

function OrderCard({ order, onAdvance, busy }) {
  const next = nextStatus(order.status);
  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ duration: 0.25 }}
      className="glass-panel p-4 flex flex-col gap-2"
    >
      <div className="flex items-center justify-between">
        <p className="text-xl font-bold text-white">Table {order.tableNumber}</p>
        <span className="text-xs text-white/40">{elapsedMinutes(order.createdAt)}m ago</span>
      </div>
      <ul className="text-sm text-white/70 space-y-0.5">
        {order.items.map((it, idx) => (
          <li key={idx} className="flex justify-between gap-2">
            <span>
              {it.quantity}× {it.name}
            </span>
          </li>
        ))}
      </ul>
      {order.notes && <p className="text-xs text-luxe-gold/80 italic">"{order.notes}"</p>}
      {next && (
        <button
          className="luxe-btn-gold mt-2 w-full text-sm"
          onClick={() => onAdvance(order, next)}
          disabled={busy}
          type="button"
        >
          {busy ? "Updating..." : `Move to ${next}`}
        </button>
      )}
    </motion.div>
  );
}

export default function Kitchen() {
  const { addToast } = useToast();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const results = await Promise.all(COLUMNS.map((c) => OrdersAPI.list({ status: c.status })));
      const merged = results.flatMap((r) => r.data?.data ?? r.data ?? []);
      setOrders(merged);
    } catch {
      addToast("Failed to load kitchen orders", { type: "error" });
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useSocketEvent("order:new", (order) => {
    addToast(`New order — Table ${order.tableNumber}`, { type: "success" });
    setOrders((prev) => (prev.some((o) => o._id === order._id) ? prev : [order, ...prev]));
  });

  useSocketEvent("order:status", ({ orderId, status }) => {
    setOrders((prev) => {
      const isKanbanStatus = COLUMNS.some((c) => c.status === status);
      if (!isKanbanStatus) return prev.filter((o) => o._id !== orderId);
      return prev.map((o) => (o._id === orderId ? { ...o, status } : o));
    });
  });

  const handleAdvance = async (order, status) => {
    setBusyId(order._id);
    try {
      await OrdersAPI.updateStatus(order._id, status);
      setOrders((prev) =>
        status === "delivered" || status === "cancelled"
          ? prev.filter((o) => o._id !== order._id)
          : prev.map((o) => (o._id === order._id ? { ...o, status } : o))
      );
    } catch (err) {
      addToast(err.response?.data?.message || "Failed to update order", { type: "error" });
    } finally {
      setBusyId(null);
    }
  };

  if (loading) return <Loader full label="Loading kitchen board..." />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Kitchen Board</h1>
        <p className="text-white/40 text-sm mt-1">Live orders — advance status as items are prepared.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {COLUMNS.map((col) => {
          const colOrders = orders.filter((o) => o.status === col.status);
          return (
            <div key={col.status} className={`rounded-2xl border ${col.color} ${col.bg} p-3 min-h-[60vh]`}>
              <div className="flex items-center gap-2 mb-3 px-1">
                <span className={`h-3 w-3 rounded-full ${col.dot}`} />
                <h2 className="text-lg font-bold text-white">{col.label}</h2>
                <span className="ml-auto text-white/40 text-sm font-mono">{colOrders.length}</span>
              </div>
              <div className="space-y-3">
                <AnimatePresence>
                  {colOrders.map((order) => (
                    <OrderCard key={order._id} order={order} onAdvance={handleAdvance} busy={busyId === order._id} />
                  ))}
                </AnimatePresence>
                {!colOrders.length && (
                  <p className="text-center text-white/20 text-sm py-8">No orders</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
