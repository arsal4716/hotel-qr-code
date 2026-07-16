import { useCallback, useEffect, useState } from "react";
import { DashboardAPI } from "../api/endpoints";
import StatCard from "../components/dashboard/StatCard";
import RevenueChart from "../components/dashboard/RevenueChart";
import PopularItemsChart from "../components/dashboard/PopularItemsChart";
import StatusBreakdownChart from "../components/dashboard/StatusBreakdownChart";
import Loader from "../components/common/Loader";
import { useSocketEvent } from "../hooks/useSocketEvent";

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadAll = useCallback(async () => {
    try {
      const [summaryRes, analyticsRes] = await Promise.all([
        DashboardAPI.summary(),
        DashboardAPI.analytics(),
      ]);
      setSummary(summaryRes.data?.data ?? summaryRes.data);
      setAnalytics(analyticsRes.data?.data ?? analyticsRes.data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load dashboard data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const refreshSummary = useCallback(() => {
    DashboardAPI.summary()
      .then((res) => setSummary(res.data?.data ?? res.data))
      .catch(() => {});
    DashboardAPI.analytics()
      .then((res) => setAnalytics(res.data?.data ?? res.data))
      .catch(() => {});
  }, []);

  useSocketEvent("order:new", refreshSummary);
  useSocketEvent("order:status", refreshSummary);

  if (loading) return <Loader full label="Loading dashboard..." />;

  if (error) {
    return <div className="glass-panel p-8 text-center text-red-400">{error}</div>;
  }

  const stats = [
    { label: "Total Orders", value: summary?.totalOrders || 0, icon: "🧾", accent: "gold" },
    { label: "Revenue", value: summary?.revenue || 0, prefix: "$", decimals: 2, icon: "💰", accent: "blue" },
    { label: "Active Tables", value: summary?.activeTables || 0, icon: "▦", accent: "violet" },
    { label: "Orders Today", value: summary?.ordersToday || 0, icon: "📅", accent: "green" },
    { label: "Revenue Today", value: summary?.revenueToday || 0, prefix: "$", decimals: 2, icon: "✦", accent: "gold" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Dashboard</h1>
        <p className="text-white/40 text-sm mt-1">Live overview of restaurant performance.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        {stats.map((s) => (
          <StatCard key={s.label} {...s} />
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2">
          <RevenueChart data={analytics?.last7Days || []} />
        </div>
        <StatusBreakdownChart data={analytics?.statusBreakdown || []} />
      </div>

      <PopularItemsChart data={summary?.popularItems || []} />
    </div>
  );
}
