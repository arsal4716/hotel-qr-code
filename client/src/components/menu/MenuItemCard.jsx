import { useState } from 'react';
import { motion } from 'framer-motion';
import useCart from '../../hooks/useCart';
import { formatCurrency } from '../../utils/format';
import { fadeUp } from '../../animations/motionVariants';

export default function MenuItemCard({ item, index }) {
  const { addItem } = useCart();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  const handleAdd = () => {
    addItem({
      menuItemId: item._id,
      name: item.name,
      price: item.price,
      image: item.image,
      quantity: qty,
      notes: '',
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
    setQty(1);
  };

  const stars = Math.round(item.rating || 0);

  return (
    <div className="animate-float" style={{ animationDelay: `${(index % 4) * 0.5}s` }}>
      <motion.div
        className="glass-card flex flex-col overflow-hidden"
        variants={fadeUp}
        custom={index}
        initial="hidden"
        animate="visible"
        whileHover={{ scale: 1.03, boxShadow: '0 25px 60px rgba(0,0,0,0.6)' }}
      >
        <div className="relative aspect-[4/3] w-full overflow-hidden">
          <img
            src={item.image}
            alt={item.name}
            loading="lazy"
            className="h-full w-full object-cover"
          />
          <span
            className={`absolute right-3 top-3 rounded-full px-3 py-1 text-xs font-semibold ${
              item.isAvailable ? 'bg-emerald-500/90 text-white' : 'bg-red-500/90 text-white'
            }`}
          >
            {item.isAvailable ? 'Available' : 'Sold Out'}
          </span>
        </div>

        <div className="flex flex-1 flex-col p-4">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-start gap-2">
              <span
                className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-sm border ${
                  item.isVeg ? 'border-emerald-400 bg-emerald-400' : 'border-red-400 bg-red-400'
                }`}
                title={item.isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
              />
              <h3 className="font-display text-lg text-white">{item.name}</h3>
            </div>
            <span className="whitespace-nowrap font-semibold text-luxe-gold">
              {formatCurrency(item.price)}
            </span>
          </div>

          <p className="mt-1 line-clamp-2 text-sm text-white/60">{item.description}</p>

          <div className="mt-2 flex items-center gap-1 text-luxe-gold" aria-label={`Rated ${item.rating || 0} out of 5`}>
            {Array.from({ length: 5 }).map((_, i) => (
              <span key={i} className={i < stars ? 'opacity-100' : 'opacity-25'}>
                ★
              </span>
            ))}
          </div>

          <div className="mt-auto flex items-center justify-between pt-4">
            <div className="flex items-center gap-3 rounded-full border border-white/10 bg-white/5 px-2 py-1">
              <button
                type="button"
                disabled={!item.isAvailable}
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="h-7 w-7 rounded-full text-white/80 transition-colors hover:text-luxe-gold disabled:opacity-30"
              >
                −
              </button>
              <span className="w-4 text-center">{qty}</span>
              <button
                type="button"
                disabled={!item.isAvailable}
                onClick={() => setQty((q) => q + 1)}
                className="h-7 w-7 rounded-full text-white/80 transition-colors hover:text-luxe-gold disabled:opacity-30"
              >
                +
              </button>
            </div>

            <motion.button
              type="button"
              disabled={!item.isAvailable}
              onClick={handleAdd}
              whileTap={{ scale: 0.92 }}
              className="btn-gold px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-30"
            >
              {added ? 'Added ✓' : 'Add to Cart'}
            </motion.button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
