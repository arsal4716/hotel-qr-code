import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { OffersAPI } from "../api/endpoints";
import Loader from "../components/common/Loader";
import Modal from "../components/common/Modal";
import ConfirmDialog from "../components/common/ConfirmDialog";
import ImageInput from "../components/common/ImageInput";
import Toggle from "../components/common/Toggle";
import { useToast } from "../context/ToastContext";
import { resolveImageUrl } from "../utils/media";

const emptyForm = { title: "", description: "", discountPercent: "", isActive: true, expiresAt: "", image: null };

function toDateInputValue(dateStr) {
  if (!dateStr) return "";
  return new Date(dateStr).toISOString().slice(0, 10);
}

export default function Offers() {
  const { addToast } = useToast();
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await OffersAPI.list();
      setOffers(res.data?.data ?? res.data ?? []);
    } catch {
      addToast("Failed to load offers", { type: "error" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (offer) => {
    setEditing(offer);
    setForm({
      title: offer.title || "",
      description: offer.description || "",
      discountPercent: offer.discountPercent ?? "",
      isActive: offer.isActive ?? true,
      expiresAt: toDateInputValue(offer.expiresAt),
      image: null,
    });
    setModalOpen(true);
  };

  const isExpired = (offer) => offer.expiresAt && new Date(offer.expiresAt) < new Date();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append("title", form.title);
      fd.append("description", form.description);
      fd.append("discountPercent", form.discountPercent);
      fd.append("isActive", form.isActive);
      if (form.expiresAt) fd.append("expiresAt", form.expiresAt);
      if (form.image) fd.append("image", form.image);

      if (editing) {
        await OffersAPI.update(editing._id, fd);
        addToast("Offer updated", { type: "success" });
      } else {
        await OffersAPI.create(fd);
        addToast("Offer created", { type: "success" });
      }
      setModalOpen(false);
      load();
    } catch (err) {
      addToast(err.response?.data?.message || "Failed to save offer", { type: "error" });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await OffersAPI.remove(deleteTarget._id);
      addToast("Offer deleted", { type: "success" });
      setDeleteTarget(null);
      load();
    } catch (err) {
      addToast(err.response?.data?.message || "Failed to delete offer", { type: "error" });
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <Loader full label="Loading offers..." />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white">Offers</h1>
          <p className="text-white/40 text-sm mt-1">Promotional discounts shown to guests.</p>
        </div>
        <button className="luxe-btn-gold" onClick={openCreate} type="button">
          + Add Offer
        </button>
      </div>

      {!offers.length ? (
        <div className="glass-panel p-10 text-center text-white/40">No offers yet.</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {offers.map((o, i) => (
            <motion.div
              key={o._id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: Math.min(i * 0.03, 0.3) }}
              className="glass-panel overflow-hidden flex flex-col"
            >
              <div className="h-36 bg-white/5 overflow-hidden relative">
                {o.image ? (
                  <img src={resolveImageUrl(o.image)} alt={o.title} className="h-full w-full object-cover" />
                ) : (
                  <div className="h-full w-full flex items-center justify-center text-white/20 text-xs">No image</div>
                )}
                <span className="absolute top-2 right-2 badge bg-luxe-gold text-luxe-black font-bold">
                  {o.discountPercent}% OFF
                </span>
              </div>
              <div className="p-4 flex flex-col gap-1.5 flex-1">
                <div className="flex items-center justify-between">
                  <p className="text-white font-semibold">{o.title}</p>
                  <span
                    className={`badge ${
                      isExpired(o)
                        ? "bg-white/5 text-white/40 border border-white/10"
                        : o.isActive
                        ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                        : "bg-white/5 text-white/40 border border-white/10"
                    }`}
                  >
                    {isExpired(o) ? "Expired" : o.isActive ? "Active" : "Hidden"}
                  </span>
                </div>
                <p className="text-white/40 text-xs line-clamp-2">{o.description}</p>
                {o.expiresAt && (
                  <p className="text-white/30 text-[11px]">Expires {new Date(o.expiresAt).toLocaleDateString()}</p>
                )}
                <div className="flex gap-2 mt-auto pt-2">
                  <button className="luxe-btn-ghost flex-1 !py-1.5 text-xs" onClick={() => openEdit(o)} type="button">
                    Edit
                  </button>
                  <button
                    className="luxe-btn-danger flex-1 !py-1.5 text-xs"
                    onClick={() => setDeleteTarget(o)}
                    type="button"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? "Edit Offer" : "Add Offer"}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="luxe-label">Title</label>
            <input
              className="luxe-input"
              required
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            />
          </div>
          <div>
            <label className="luxe-label">Description</label>
            <textarea
              className="luxe-input min-h-[80px] resize-none"
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="luxe-label">Discount %</label>
              <input
                type="number"
                min="0"
                max="100"
                required
                className="luxe-input"
                value={form.discountPercent}
                onChange={(e) => setForm((f) => ({ ...f, discountPercent: e.target.value }))}
              />
            </div>
            <div>
              <label className="luxe-label">Expires On</label>
              <input
                type="date"
                className="luxe-input"
                value={form.expiresAt}
                onChange={(e) => setForm((f) => ({ ...f, expiresAt: e.target.value }))}
              />
            </div>
          </div>
          <ImageInput
            label="Offer Image"
            existingUrl={editing?.image ? resolveImageUrl(editing.image) : null}
            onChange={(file) => setForm((f) => ({ ...f, image: file }))}
          />
          <Toggle label="Active" checked={form.isActive} onChange={(v) => setForm((f) => ({ ...f, isActive: v }))} />
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" className="luxe-btn-ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="luxe-btn-gold" disabled={saving}>
              {saving ? "Saving..." : "Save Offer"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete offer"
        message={`Delete offer "${deleteTarget?.title}"?`}
      />
    </div>
  );
}
