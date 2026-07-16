export const STATUS_FLOW = ["pending", "accepted", "preparing", "ready", "delivered"];

export const STATUS_COLORS = {
  pending: { hex: "#c98500", bg: "bg-amber-500/15", text: "text-amber-400", border: "border-amber-500/30" },
  accepted: { hex: "#3987e5", bg: "bg-blue-500/15", text: "text-blue-400", border: "border-blue-500/30" },
  preparing: { hex: "#9085e9", bg: "bg-violet-500/15", text: "text-violet-400", border: "border-violet-500/30" },
  ready: { hex: "#199e70", bg: "bg-teal-500/15", text: "text-teal-400", border: "border-teal-500/30" },
  delivered: { hex: "#008300", bg: "bg-green-500/15", text: "text-green-400", border: "border-green-500/30" },
  cancelled: { hex: "#e66767", bg: "bg-red-500/15", text: "text-red-400", border: "border-red-500/30" },
};

export function nextStatus(current) {
  const idx = STATUS_FLOW.indexOf(current);
  if (idx === -1 || idx === STATUS_FLOW.length - 1) return null;
  return STATUS_FLOW[idx + 1];
}

export function statusBadgeClass(status) {
  const c = STATUS_COLORS[status] || STATUS_COLORS.pending;
  return `badge ${c.bg} ${c.text} border ${c.border}`;
}
