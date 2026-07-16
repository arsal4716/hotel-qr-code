import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { OrdersAPI } from "../api/endpoints";
import Loader from "../components/common/Loader";
import { useToast } from "../context/ToastContext";
import { useSocketEvent } from "../hooks/useSocketEvent";
import { STATUS_FLOW, statusBadgeClass } from "../utils/status";

const ALL_STATUSES = [...STATUS_FLOW, "cancelled"];
const FILTERS = ["all", ...ALL_STATUSES];

function itemsSummary(items = []) {
  return items.map((it) => `${it.quantity}× ${it.name}`).join(", ");
}

function formatTime(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
}

export default function Orders() {
  const { addToast } = useToast();
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [highlighted, setHighlighted] = useState(new Set());
  const [updatingId, setUpdatingId] = useState(null);

  const load = useCallback(async (status) => {
    setLoading(true);
    try {
      const res = await OrdersAPI.list(status && status !== "all" ? { status } : undefined);
      setOrders(res.data?.data ?? res.data ?? []);
    } catch {
      addToast("Failed to load orders", { type: "error" });
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    load(filter);
  }, [filter, load]);

  const flashHighlight = (id) => {
    setHighlighted((prev) => new Set(prev).add(id));
    window.setTimeout(() => {
      setHighlighted((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }, 3000);
  };

  useSocketEvent("order:new", (order) => {
    addToast(`New order from Table ${order.tableNumber}`, { type: "success" });
    flashHighlight(order._id);
    setOrders((prev) => {
      if (filter !== "all" && filter !== order.status) return prev;
      if (prev.some((o) => o._id === order._id)) return prev;
      return [order, ...prev];
    });
  });

  useSocketEvent("order:status", ({ orderId, status }) => {
    flashHighlight(orderId);
    setOrders((prev) => {
      if (filter !== "all" && filter !== status) {
        return prev.filter((o) => o._id !== orderId);
      }
      return prev.map((o) => (o._id === orderId ? { ...o, status } : o));
    });
  });

  const handleStatusChange = async (order, status) => {
    setUpdatingId(order._id);
    try {
      await OrdersAPI.updateStatus(order._id, status);
      setOrders((prev) => prev.map((o) => (o._id === order._id ? { ...o, status } : o)));
    } catch (err) {
      addToast(err.response?.data?.message || "Failed to update status", { type: "error" });
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white">Orders</h1>
          <p className="text-white/40 text-sm mt-1">Live order feed across all tables.</p>
        </div>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {FILTERS.map((f) => (
          <button
            key={f}
            className={`luxe-btn-ghost !py-1.5 text-xs whitespace-nowrap capitalize ${
              filter === f ? "!border-luxe-gold/50 !text-luxe-gold" : ""
            }`}
            onClick={() => setFilter(f)}
          >
            {f}
          </button>
        ))}
      </div>

      {loading ? (
        <Loader label="Loading orders..." />
      ) : !orders.length ? (
        <div className="glass-panel p-10 text-center text-white/40">No orders found.</div>
      ) : (
        <div className="glass-panel overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-white/40 text-xs uppercase tracking-wider border-b border-white/10">
                <th className="px-4 py-3">Table</th>
                <th className="px-4 py-3">Items</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Time</th>
                <th className="px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody>
              <AnimatePresence initial={false}>
                {orders.map((order) => (
                  <motion.tr
                    key={order._id}
                    layout
                    initial={{ opacity: 0 }}
                    animate={{
                      opacity: 1,
                      backgroundColor: highlighted.has(order._id)
                        ? "rgba(212,175,55,0.12)"
                        : "rgba(255,255,255,0)",
                    }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.6 }}
                    className="border-b border-white/5 last:border-0"
                  >
                    <td className="px-4 py-3 font-semibold text-white">#{order.tableNumber}</td>
                    <td className="px-4 py-3 text-white/60 max-w-xs truncate" title={itemsSummary(order.items)}>
                      {itemsSummary(order.items)}
                    </td>
                    <td className="px-4 py-3 text-luxe-gold font-semibold">${Number(order.totalAmount).toFixed(2)}</td>
                    <td className="px-4 py-3">
                      <span className={statusBadgeClass(order.status)}>{order.status}</span>
                    </td>
                    <td className="px-4 py-3 text-white/40 text-xs">{formatTime(order.createdAt)}</td>
                    <td className="px-4 py-3">
                      {order.status === "cancelled" || order.status === "delivered" ? (
                        <span className="text-white/20 text-xs">—</span>
                      ) : (
                        <select
                          className="luxe-input !py-1.5 !text-xs w-32"
                          value={order.status}
                          disabled={updatingId === order._id}
                          onChange={(e) => handleStatusChange(order, e.target.value)}
                        >
                          {ALL_STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      )}
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
