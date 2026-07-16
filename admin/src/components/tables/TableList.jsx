import { motion } from "framer-motion";

export default function TableList({ tables, onShowQR, onDelete }) {
  if (!tables.length) {
    return <div className="glass-panel p-10 text-center text-white/40">No tables yet. Add one to get started.</div>;
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {tables.map((table, i) => (
        <motion.div
          key={table._id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: Math.min(i * 0.03, 0.3) }}
          className="glass-panel p-4 flex flex-col gap-3"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white font-semibold text-lg">Table {table.tableNumber}</p>
              <p className="text-white/40 text-xs">Capacity {table.capacity}</p>
            </div>
            <span
              className={`badge ${
                table.status === "occupied"
                  ? "bg-red-500/15 text-red-400 border border-red-500/30"
                  : "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
              }`}
            >
              {table.status}
            </span>
          </div>

          <button
            className="rounded-xl bg-white p-2 flex items-center justify-center hover:opacity-90 transition-opacity"
            onClick={() => onShowQR(table)}
            type="button"
          >
            <img src={table.qrCodeDataUrl} alt={`QR for table ${table.tableNumber}`} className="h-24 w-24" />
          </button>

          <div className="flex gap-2 mt-auto">
            <button className="luxe-btn-ghost flex-1 !py-1.5 text-xs" onClick={() => onShowQR(table)} type="button">
              View / Print
            </button>
            <button className="luxe-btn-danger flex-1 !py-1.5 text-xs" onClick={() => onDelete(table)} type="button">
              Delete
            </button>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
