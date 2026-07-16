import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { MenuAPI, CategoriesAPI } from "../api/endpoints";
import Loader from "../components/common/Loader";
import Modal from "../components/common/Modal";
import ConfirmDialog from "../components/common/ConfirmDialog";
import ImageInput from "../components/common/ImageInput";
import Toggle from "../components/common/Toggle";
import { useToast } from "../context/ToastContext";
import { resolveImageUrl } from "../utils/media";

const emptyForm = {
  name: "",
  description: "",
  price: "",
  category: "",
  isAvailable: true,
  isVeg: false,
  image: null,
};

export default function Menu() {
  const { addToast } = useToast();
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [filter, setFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = async (categorySlug) => {
    setLoading(true);
    try {
      const [itemsRes, catRes] = await Promise.all([
        MenuAPI.list(categorySlug ? { category: categorySlug } : undefined),
        categories.length ? Promise.resolve({ data: { data: categories } }) : CategoriesAPI.list(),
      ]);
      setItems(itemsRes.data?.data ?? itemsRes.data ?? []);
      if (!categories.length) setCategories(catRes.data?.data ?? catRes.data ?? []);
    } catch {
      addToast("Failed to load menu", { type: "error" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load(filter);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter]);

  const categoryMap = useMemo(() => {
    const m = {};
    categories.forEach((c) => (m[c._id] = c.name));
    return m;
  }, [categories]);

  const openCreate = () => {
    setEditing(null);
    setForm({ ...emptyForm, category: categories[0]?._id || "" });
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setForm({
      name: item.name,
      description: item.description || "",
      price: item.price,
      category: item.category?._id || item.category || "",
      isAvailable: item.isAvailable ?? true,
      isVeg: item.isVeg ?? false,
      image: null,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append("name", form.name);
      fd.append("description", form.description);
      fd.append("price", form.price);
      fd.append("category", form.category);
      fd.append("isAvailable", form.isAvailable);
      fd.append("isVeg", form.isVeg);
      if (form.image) fd.append("image", form.image);

      if (editing) {
        await MenuAPI.update(editing._id, fd);
        addToast("Menu item updated", { type: "success" });
      } else {
        await MenuAPI.create(fd);
        addToast("Menu item created", { type: "success" });
      }
      setModalOpen(false);
      load(filter);
    } catch (err) {
      addToast(err.response?.data?.message || "Failed to save item", { type: "error" });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await MenuAPI.remove(deleteTarget._id);
      addToast("Menu item deleted", { type: "success" });
      setDeleteTarget(null);
      load(filter);
    } catch (err) {
      addToast(err.response?.data?.message || "Failed to delete item", { type: "error" });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white">Menu</h1>
          <p className="text-white/40 text-sm mt-1">Manage dishes available for ordering.</p>
        </div>
        <button className="luxe-btn-gold" onClick={openCreate} type="button">
          + Add Item
        </button>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <button
          className={`luxe-btn-ghost !py-1.5 text-xs whitespace-nowrap ${!filter ? "!border-luxe-gold/50 !text-luxe-gold" : ""}`}
          onClick={() => setFilter("")}
        >
          All
        </button>
        {categories.map((c) => (
          <button
            key={c._id}
            className={`luxe-btn-ghost !py-1.5 text-xs whitespace-nowrap ${
              filter === c.slug ? "!border-luxe-gold/50 !text-luxe-gold" : ""
            }`}
            onClick={() => setFilter(c.slug)}
          >
            {c.name}
          </button>
        ))}
      </div>

      {loading ? (
        <Loader label="Loading menu items..." />
      ) : !items.length ? (
        <div className="glass-panel p-10 text-center text-white/40">No menu items found.</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {items.map((item, i) => (
            <motion.div
              key={item._id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: Math.min(i * 0.03, 0.3) }}
              className="glass-panel overflow-hidden flex flex-col"
            >
              <div className="h-32 bg-white/5 overflow-hidden relative">
                {item.image ? (
                  <img src={resolveImageUrl(item.image)} alt={item.name} className="h-full w-full object-cover" />
                ) : (
                  <div className="h-full w-full flex items-center justify-center text-white/20 text-xs">No image</div>
                )}
                <span
                  className={`absolute top-2 left-2 h-2.5 w-2.5 rounded-full ${item.isVeg ? "bg-green-400" : "bg-red-400"}`}
                  title={item.isVeg ? "Veg" : "Non-veg"}
                />
              </div>
              <div className="p-4 flex flex-col gap-1.5 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-white font-semibold truncate">{item.name}</p>
                  <p className="text-luxe-gold font-semibold shrink-0">${Number(item.price).toFixed(2)}</p>
                </div>
                <p className="text-white/40 text-xs line-clamp-2">{item.description}</p>
                <p className="text-white/30 text-[11px]">
                  {categoryMap[item.category?._id || item.category] || "Uncategorized"}
                </p>
                <span
                  className={`badge w-fit ${
                    item.isAvailable
                      ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                      : "bg-white/5 text-white/40 border border-white/10"
                  }`}
                >
                  {item.isAvailable ? "Available" : "Unavailable"}
                </span>
                <div className="flex gap-2 mt-auto pt-2">
                  <button className="luxe-btn-ghost flex-1 !py-1.5 text-xs" onClick={() => openEdit(item)} type="button">
                    Edit
                  </button>
                  <button
                    className="luxe-btn-danger flex-1 !py-1.5 text-xs"
                    onClick={() => setDeleteTarget(item)}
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

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? "Edit Menu Item" : "Add Menu Item"}>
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
            <label className="luxe-label">Description</label>
            <textarea
              className="luxe-input min-h-[80px] resize-none"
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="luxe-label">Price ($)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                required
                className="luxe-input"
                value={form.price}
                onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
              />
            </div>
            <div>
              <label className="luxe-label">Category</label>
              <select
                className="luxe-input"
                required
                value={form.category}
                onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
              >
                <option value="" disabled>
                  Select category
                </option>
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <ImageInput
            label="Item Image"
            existingUrl={editing?.image ? resolveImageUrl(editing.image) : null}
            onChange={(file) => setForm((f) => ({ ...f, image: file }))}
          />
          <div className="grid grid-cols-2 gap-4">
            <Toggle label="Available" checked={form.isAvailable} onChange={(v) => setForm((f) => ({ ...f, isAvailable: v }))} />
            <Toggle label="Vegetarian" checked={form.isVeg} onChange={(v) => setForm((f) => ({ ...f, isVeg: v }))} />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" className="luxe-btn-ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="luxe-btn-gold" disabled={saving}>
              {saving ? "Saving..." : "Save Item"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete menu item"
        message={`Delete "${deleteTarget?.name}"? This cannot be undone.`}
      />
    </div>
  );
}
