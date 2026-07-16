import { motion } from 'framer-motion';
import { scaleIn } from '../../animations/motionVariants';

export default function CategoryCard({ category, index, onClick }) {
  return (
    <div className="animate-float" style={{ animationDelay: `${(index % 4) * 0.6}s` }}>
      <motion.button
        type="button"
        onClick={onClick}
        className="glass-card group relative w-full overflow-hidden text-left"
        variants={scaleIn}
        custom={index}
        initial="hidden"
        animate="visible"
        whileHover={{ scale: 1.06, boxShadow: '0 25px 60px rgba(0,0,0,0.6)' }}
        whileTap={{ scale: 0.96 }}
      >
        <div className="aspect-[4/3] w-full overflow-hidden">
          <img
            src={category.image}
            alt={category.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
        </div>
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-luxe-black via-luxe-black/10 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-4">
          <h3 className="font-display text-lg text-white drop-shadow">{category.name}</h3>
        </div>
      </motion.button>
    </div>
  );
}
