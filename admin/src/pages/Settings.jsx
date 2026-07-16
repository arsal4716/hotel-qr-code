import { useEffect, useState } from "react";
import { SettingsAPI } from "../api/endpoints";
import Loader from "../components/common/Loader";
import { useToast } from "../context/ToastContext";

const emptyForm = {
  restaurantName: "",
  logoUrl: "",
  address: "",
  phone: "",
  primaryColor: "#D4AF37",
  taxPercent: 0,
  currency: "USD",
};

export default function Settings() {
  const { addToast } = useToast();
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    SettingsAPI.get()
      .then((res) => {
        const data = res.data?.data ?? res.data;
        if (data) setForm((f) => ({ ...f, ...data }));
      })
      .catch(() => addToast("Failed to load settings", { type: "error" }))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await SettingsAPI.update(form);
      addToast("Settings saved", { type: "success" });
    } catch (err) {
      addToast(err.response?.data?.message || "Failed to save settings", { type: "error" });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loader full label="Loading settings..." />;

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-white">Settings</h1>
        <p className="text-white/40 text-sm mt-1">Global restaurant configuration.</p>
      </div>

      <form onSubmit={handleSubmit} className="glass-panel p-6 space-y-4">
        <div>
          <label className="luxe-label">Restaurant Name</label>
          <input
            className="luxe-input"
            value={form.restaurantName}
            onChange={(e) => setForm((f) => ({ ...f, restaurantName: e.target.value }))}
          />
        </div>
        <div>
          <label className="luxe-label">Logo URL</label>
          <input
            className="luxe-input"
            value={form.logoUrl}
            onChange={(e) => setForm((f) => ({ ...f, logoUrl: e.target.value }))}
          />
        </div>
        <div>
          <label className="luxe-label">Address</label>
          <input
            className="luxe-input"
            value={form.address}
            onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="luxe-label">Phone</label>
            <input
              className="luxe-input"
              value={form.phone}
              onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
            />
          </div>
          <div>
            <label className="luxe-label">Currency</label>
            <input
              className="luxe-input"
              value={form.currency}
              onChange={(e) => setForm((f) => ({ ...f, currency: e.target.value }))}
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="luxe-label">Tax %</label>
            <input
              type="number"
              min="0"
              step="0.01"
              className="luxe-input"
              value={form.taxPercent}
              onChange={(e) => setForm((f) => ({ ...f, taxPercent: e.target.value }))}
            />
          </div>
          <div>
            <label className="luxe-label">Primary Color</label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                className="h-10 w-14 rounded-lg bg-transparent border border-white/10 cursor-pointer"
                value={form.primaryColor}
                onChange={(e) => setForm((f) => ({ ...f, primaryColor: e.target.value }))}
              />
              <input
                className="luxe-input"
                value={form.primaryColor}
                onChange={(e) => setForm((f) => ({ ...f, primaryColor: e.target.value }))}
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button type="submit" className="luxe-btn-gold" disabled={saving}>
            {saving ? "Saving..." : "Save Settings"}
          </button>
        </div>
      </form>
    </div>
  );
}
