import { motion } from 'framer-motion';

export default function StartButton({ onClick }) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      className="btn-gold px-12 py-4 text-lg uppercase tracking-widest"
      animate={{
        boxShadow: [
          '0 0 20px rgba(212,175,55,0.35)',
          '0 0 45px rgba(212,175,55,0.85)',
          '0 0 20px rgba(212,175,55,0.35)',
        ],
      }}
      transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
      whileTap={{ scale: 0.92 }}
      whileHover={{ scale: 1.05 }}
    >
      Touch to Start
    </motion.button>
  );
}
