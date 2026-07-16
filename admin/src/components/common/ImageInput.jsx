import { useEffect, useState } from "react";

export default function ImageInput({ label = "Image", existingUrl, onChange }) {
  const [preview, setPreview] = useState(existingUrl || null);

  useEffect(() => {
    setPreview(existingUrl || null);
  }, [existingUrl]);

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    onChange(file);
    const reader = new FileReader();
    reader.onload = () => setPreview(reader.result);
    reader.readAsDataURL(file);
  };

  return (
    <div>
      <label className="luxe-label">{label}</label>
      <div className="flex items-center gap-4">
        <div className="h-20 w-20 rounded-xl overflow-hidden bg-white/5 border border-white/10 flex items-center justify-center shrink-0">
          {preview ? (
            <img src={preview} alt="preview" className="h-full w-full object-cover" />
          ) : (
            <span className="text-white/20 text-xs">No image</span>
          )}
        </div>
        <input
          type="file"
          accept="image/*"
          onChange={handleFile}
          className="text-xs text-white/60 file:mr-3 file:rounded-lg file:border-0 file:bg-luxe-gold/15 file:text-luxe-gold file:px-3 file:py-2 file:text-xs file:font-medium hover:file:bg-luxe-gold/25 file:cursor-pointer cursor-pointer"
        />
      </div>
    </div>
  );
}
