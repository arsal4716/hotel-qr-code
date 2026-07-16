import { AnimatePresence, motion } from 'framer-motion';
import CartItemsList from './CartItemsList';
import OrderSummaryFooter from './OrderSummaryFooter';

export default function CartDrawer({ open, onClose }) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.aside
            className="glass-panel fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col rounded-none p-6 sm:rounded-l-2xl"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 260 }}
          >
            <div className="mb-6 flex items-center justify-between">
              <h2 className="font-display text-xl text-white">Your Order</h2>
              <button
                type="button"
                onClick={onClose}
                className="text-2xl leading-none text-white/60 hover:text-white"
                aria-label="Close cart"
              >
                ×
              </button>
            </div>

            <CartItemsList />
            <OrderSummaryFooter onPlaced={onClose} />
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
