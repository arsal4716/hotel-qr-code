import { motion } from 'framer-motion';

export default function Loader({ label = 'Loading' }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-luxe-black">
      <motion.div
        className="h-14 w-14 rounded-full border-2 border-luxe-gold/20 border-t-luxe-gold"
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
      />
      <p className="text-sm uppercase tracking-[0.3em] text-luxe-gold/70">{label}</p>
    </div>
  );
}
