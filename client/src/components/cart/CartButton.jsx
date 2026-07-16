import { motion } from 'framer-motion';

export default function CartButton({ count, onClick }) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      className="fixed bottom-6 right-5 z-40 flex h-16 w-16 items-center justify-center rounded-full border border-luxe-gold/50 bg-luxe-black/80 shadow-glow backdrop-blur-xl"
      whileTap={{ scale: 0.9 }}
      whileHover={{ scale: 1.08 }}
    >
      <span className="text-2xl">🛍️</span>
      {count > 0 && (
        <motion.span
          key={count}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full bg-luxe-gold text-xs font-bold text-luxe-black"
        >
          {count}
        </motion.span>
      )}
    </motion.button>
  );
}
