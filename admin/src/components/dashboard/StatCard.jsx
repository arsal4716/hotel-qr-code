import { useEffect, useState } from "react";
import { motion } from "framer-motion";

function useCountUp(target, duration = 900) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    const end = Number(target) || 0;
    if (end === 0) {
      setValue(0);
      return;
    }
    let start = null;
    let raf;
    const step = (ts) => {
      if (start === null) start = ts;
      const progress = Math.min((ts - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(end * eased);
      if (progress < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);

  return value;
}

export default function StatCard({ label, value, prefix = "", suffix = "", icon, accent = "gold", decimals = 0 }) {
  const animated = useCountUp(value);

  const accentClasses = {
    gold: "from-luxe-gold/20 to-transparent text-luxe-gold",
    blue: "from-sky-400/20 to-transparent text-sky-300",
    green: "from-emerald-400/20 to-transparent text-emerald-300",
    violet: "from-violet-400/20 to-transparent text-violet-300",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="glass-panel p-5 relative overflow-hidden"
    >
      <div className={`absolute -top-8 -right-8 h-28 w-28 rounded-full bg-gradient-to-br ${accentClasses[accent]} blur-2xl opacity-70`} />
      <div className="relative flex items-start justify-between">
        <div>
          <p className="text-xs uppercase tracking-wider text-white/50 font-medium">{label}</p>
          <p className="mt-2 text-3xl font-bold text-white tabular-nums">
            {prefix}
            {animated.toLocaleString(undefined, { maximumFractionDigits: decimals, minimumFractionDigits: decimals })}
            {suffix}
          </p>
        </div>
        {icon && (
          <div className={`h-10 w-10 rounded-xl flex items-center justify-center text-lg bg-white/5 border border-white/10 ${accentClasses[accent].split(" ").pop()}`}>
            {icon}
          </div>
        )}
      </div>
    </motion.div>
  );
}
