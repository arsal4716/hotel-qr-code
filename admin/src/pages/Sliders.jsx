import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { SlidersAPI } from "../api/endpoints";
import Loader from "../components/common/Loader";
import Modal from "../components/common/Modal";
import ConfirmDialog from "../components/common/ConfirmDialog";
import ImageInput from "../components/common/ImageInput";
import Toggle from "../components/common/Toggle";
import { useToast } from "../context/ToastContext";
import { resolveImageUrl } from "../utils/media";

const emptyForm = { title: "", subtitle: "", order: 0, isActive: true, image: null };

export default function Sliders() {
  const { addToast } = useToast();
  const [sliders, setSliders] = useState([]);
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
      const res = await SlidersAPI.list();
      setSliders(res.data?.data ?? res.data ?? []);
    } catch {
      addToast("Failed to load sliders", { type: "error" });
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

  const openEdit = (slider) => {
    setEditing(slider);
    setForm({
      title: slider.title || "",
      subtitle: slider.subtitle || "",
      order: slider.order ?? 0,
      isActive: slider.isActive ?? true,
      image: null,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append("title", form.title);
      fd.append("subtitle", form.subtitle);
      fd.append("order", form.order);
      fd.append("isActive", form.isActive);
      if (form.image) fd.append("image", form.image);

      if (editing) {
        await SlidersAPI.update(editing._id, fd);
        addToast("Slider updated", { type: "success" });
      } else {
        await SlidersAPI.create(fd);
        addToast("Slider created", { type: "success" });
      }
      setModalOpen(false);
      load();
    } catch (err) {
      addToast(err.response?.data?.message || "Failed to save slider", { type: "error" });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await SlidersAPI.remove(deleteTarget._id);
      addToast("Slider deleted", { type: "success" });
      setDeleteTarget(null);
      load();
    } catch (err) {
      addToast(err.response?.data?.message || "Failed to delete slider", { type: "error" });
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <Loader full label="Loading sliders..." />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white">Sliders</h1>
          <p className="text-white/40 text-sm mt-1">Homepage hero slides for the customer app.</p>
        </div>
        <button className="luxe-btn-gold" onClick={openCreate} type="button">
          + Add Slider
        </button>
      </div>

      {!sliders.length ? (
        <div className="glass-panel p-10 text-center text-white/40">No sliders yet.</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {sliders.map((s, i) => (
            <motion.div
              key={s._id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: Math.min(i * 0.03, 0.3) }}
              className="glass-panel overflow-hidden flex flex-col"
            >
              <div className="h-36 bg-white/5 overflow-hidden">
                {s.image ? (
                  <img src={resolveImageUrl(s.image)} alt={s.title} className="h-full w-full object-cover" />
                ) : (
                  <div className="h-full w-full flex items-center justify-center text-white/20 text-xs">No image</div>
                )}
              </div>
              <div className="p-4 flex flex-col gap-1.5 flex-1">
                <div className="flex items-center justify-between">
                  <p className="text-white font-semibold">{s.title}</p>
                  <span
                    className={`badge ${
                      s.isActive
                        ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                        : "bg-white/5 text-white/40 border border-white/10"
                    }`}
                  >
                    {s.isActive ? "Active" : "Hidden"}
                  </span>
                </div>
                <p className="text-white/40 text-xs">{s.subtitle}</p>
                <p className="text-white/30 text-[11px]">Order: {s.order ?? 0}</p>
                <div className="flex gap-2 mt-auto pt-2">
                  <button className="luxe-btn-ghost flex-1 !py-1.5 text-xs" onClick={() => openEdit(s)} type="button">
                    Edit
                  </button>
                  <button
                    className="luxe-btn-danger flex-1 !py-1.5 text-xs"
                    onClick={() => setDeleteTarget(s)}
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

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? "Edit Slider" : "Add Slider"}>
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
            <label className="luxe-label">Subtitle</label>
            <input
              className="luxe-input"
              value={form.subtitle}
              onChange={(e) => setForm((f) => ({ ...f, subtitle: e.target.value }))}
            />
          </div>
          <div>
            <label className="luxe-label">Display Order</label>
            <input
              type="number"
              className="luxe-input"
              value={form.order}
              onChange={(e) => setForm((f) => ({ ...f, order: e.target.value }))}
            />
          </div>
          <ImageInput
            label="Slide Image"
            existingUrl={editing?.image ? resolveImageUrl(editing.image) : null}
            onChange={(file) => setForm((f) => ({ ...f, image: file }))}
          />
          <Toggle label="Active" checked={form.isActive} onChange={(v) => setForm((f) => ({ ...f, isActive: v }))} />
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" className="luxe-btn-ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="luxe-btn-gold" disabled={saving}>
              {saving ? "Saving..." : "Save Slider"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete slider"
        message={`Delete slide "${deleteTarget?.title}"?`}
      />
    </div>
  );
}
