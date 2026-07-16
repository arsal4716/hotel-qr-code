import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts";
import { STATUS_COLORS } from "../../utils/status";

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const p = payload[0];
  return (
    <div className="glass-panel !bg-luxe-navy/95 px-3 py-2 text-xs border border-white/10">
      <p className="text-white font-medium capitalize">{p.name}</p>
      <p className="text-white/60">{p.value} orders</p>
    </div>
  );
}

export default function StatusBreakdownChart({ data = [] }) {
  const hasData = data.some((d) => d.count > 0);

  return (
    <div className="glass-panel p-5">
      <h3 className="text-white font-semibold mb-4">Order Status Breakdown</h3>
      {!hasData ? (
        <div className="h-72 flex items-center justify-center text-white/30 text-sm">No data yet</div>
      ) : (
        <ResponsiveContainer width="100%" height={288}>
          <PieChart>
            <Pie
              data={data}
              dataKey="count"
              nameKey="status"
              innerRadius={60}
              outerRadius={95}
              paddingAngle={2}
              stroke="none"
            >
              {data.map((entry) => (
                <Cell
                  key={entry.status}
                  fill={STATUS_COLORS[entry.status]?.hex || "#888"}
                />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
            <Legend
              formatter={(value) => <span className="text-white/60 text-xs capitalize">{value}</span>}
              iconType="circle"
              iconSize={8}
            />
          </PieChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
