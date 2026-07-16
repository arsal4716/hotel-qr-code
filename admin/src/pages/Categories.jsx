import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { CategoriesAPI } from "../api/endpoints";
import Loader from "../components/common/Loader";
import Modal from "../components/common/Modal";
import ConfirmDialog from "../components/common/ConfirmDialog";
import ImageInput from "../components/common/ImageInput";
import Toggle from "../components/common/Toggle";
import { useToast } from "../context/ToastContext";
import { resolveImageUrl } from "../utils/media";

const emptyForm = { name: "", order: 0, isActive: true, image: null };

export default function Categories() {
  const { addToast } = useToast();
  const [categories, setCategories] = useState([]);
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
      const res = await CategoriesAPI.list();
      setCategories(res.data?.data ?? res.data ?? []);
    } catch {
      addToast("Failed to load categories", { type: "error" });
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

  const openEdit = (cat) => {
    setEditing(cat);
    setForm({ name: cat.name, order: cat.order ?? 0, isActive: cat.isActive ?? true, image: null });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append("name", form.name);
      fd.append("order", form.order);
      fd.append("isActive", form.isActive);
      if (form.image) fd.append("image", form.image);

      if (editing) {
        await CategoriesAPI.update(editing._id, fd);
        addToast("Category updated", { type: "success" });
      } else {
        await CategoriesAPI.create(fd);
        addToast("Category created", { type: "success" });
      }
      setModalOpen(false);
      load();
    } catch (err) {
      addToast(err.response?.data?.message || "Failed to save category", { type: "error" });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await CategoriesAPI.remove(deleteTarget._id);
      addToast("Category deleted", { type: "success" });
      setDeleteTarget(null);
      load();
    } catch (err) {
      addToast(err.response?.data?.message || "Failed to delete category", { type: "error" });
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <Loader full label="Loading categories..." />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white">Categories</h1>
          <p className="text-white/40 text-sm mt-1">Organize your menu into categories.</p>
        </div>
        <button className="luxe-btn-gold" onClick={openCreate} type="button">
          + Add Category
        </button>
      </div>

      {!categories.length ? (
        <div className="glass-panel p-10 text-center text-white/40">No categories yet.</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {categories.map((cat, i) => (
            <motion.div
              key={cat._id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: Math.min(i * 0.03, 0.3) }}
              className="glass-panel overflow-hidden flex flex-col"
            >
              <div className="h-32 bg-white/5 overflow-hidden">
                {cat.image ? (
                  <img src={resolveImageUrl(cat.image)} alt={cat.name} className="h-full w-full object-cover" />
                ) : (
                  <div className="h-full w-full flex items-center justify-center text-white/20 text-xs">No image</div>
                )}
              </div>
              <div className="p-4 flex flex-col gap-2 flex-1">
                <div className="flex items-center justify-between">
                  <p className="text-white font-semibold">{cat.name}</p>
                  <span
                    className={`badge ${
                      cat.isActive
                        ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                        : "bg-white/5 text-white/40 border border-white/10"
                    }`}
                  >
                    {cat.isActive ? "Active" : "Hidden"}
                  </span>
                </div>
                <p className="text-white/30 text-xs">Order: {cat.order ?? 0} · {cat.slug}</p>
                <div className="flex gap-2 mt-auto pt-2">
                  <button className="luxe-btn-ghost flex-1 !py-1.5 text-xs" onClick={() => openEdit(cat)} type="button">
                    Edit
                  </button>
                  <button
                    className="luxe-btn-danger flex-1 !py-1.5 text-xs"
                    onClick={() => setDeleteTarget(cat)}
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

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? "Edit Category" : "Add Category"}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="luxe-label">Name</label>
            <input
              className="luxe-input"
              required
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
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
            label="Category Image"
            existingUrl={editing?.image ? resolveImageUrl(editing.image) : null}
            onChange={(file) => setForm((f) => ({ ...f, image: file }))}
          />
          <Toggle
            label="Active (visible to customers)"
            checked={form.isActive}
            onChange={(v) => setForm((f) => ({ ...f, isActive: v }))}
          />
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" className="luxe-btn-ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="luxe-btn-gold" disabled={saving}>
              {saving ? "Saving..." : "Save Category"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete category"
        message={`Delete "${deleteTarget?.name}"? Menu items in this category may become uncategorized.`}
      />
    </div>
  );
}
