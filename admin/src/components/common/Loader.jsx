export default function Loader({ full = false, label = "Loading..." }) {
  return (
    <div
      className={
        full
          ? "flex flex-col items-center justify-center gap-3 min-h-[60vh] w-full"
          : "flex flex-col items-center justify-center gap-3 py-10 w-full"
      }
    >
      <div className="relative h-10 w-10">
        <div className="absolute inset-0 rounded-full border-2 border-luxe-gold/20" />
        <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-luxe-gold animate-spin" />
      </div>
      <p className="text-sm text-white/50">{label}</p>
    </div>
  );
}
