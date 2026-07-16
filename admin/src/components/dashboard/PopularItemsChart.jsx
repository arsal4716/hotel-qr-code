import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Cell } from "recharts";

const GOLD = "#D4AF37";

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const p = payload[0];
  return (
    <div className="glass-panel !bg-luxe-navy/95 px-3 py-2 text-xs border border-white/10">
      <p className="text-white font-medium">{p.payload.name}</p>
      <p className="text-white/60">{p.value} orders</p>
    </div>
  );
}

export default function PopularItemsChart({ data = [] }) {
  const hasData = data.length > 0;
  const chartData = [...data].sort((a, b) => b.count - a.count).slice(0, 8);

  return (
    <div className="glass-panel p-5">
      <h3 className="text-white font-semibold mb-4">Popular Items</h3>
      {!hasData ? (
        <div className="h-72 flex items-center justify-center text-white/30 text-sm">No data yet</div>
      ) : (
        <ResponsiveContainer width="100%" height={288}>
          <BarChart data={chartData} layout="vertical" margin={{ top: 0, right: 16, left: 8, bottom: 0 }}>
            <CartesianGrid stroke="rgba(255,255,255,0.06)" horizontal={false} />
            <XAxis type="number" tick={{ fill: "rgba(255,255,255,0.4)", fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis
              type="category"
              dataKey="name"
              width={110}
              tick={{ fill: "rgba(255,255,255,0.7)", fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(255,255,255,0.04)" }} />
            <Bar dataKey="count" radius={[0, 6, 6, 0]} maxBarSize={18}>
              {chartData.map((_, i) => (
                <Cell key={i} fill={GOLD} fillOpacity={1 - i * 0.07} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
