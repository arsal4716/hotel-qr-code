import { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate, useParams } from 'react-router-dom';
import useCart from '../../hooks/useCart';
import { createOrder } from '../../api/order.api';
import { formatCurrency } from '../../utils/format';

export default function OrderSummaryFooter({ onPlaced }) {
  const { tableNumber } = useParams();
  const navigate = useNavigate();
  const { items, totalAmount, clearCart } = useCart();
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState(null);

  const handlePlaceOrder = async () => {
    if (items.length === 0) return;
    setPlacing(true);
    setError(null);

    try {
      const payload = {
        tableNumber: Number(tableNumber),
        items: items.map((i) => ({
          menuItem: i.menuItemId,
          quantity: i.quantity,
          notes: i.notes || '',
        })),
        notes: '',
      };
      const res = await createOrder(payload);
      const order = res.data.data;
      clearCart();
      if (onPlaced) onPlaced();
      navigate(`/table/${tableNumber}/order/${order._id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not place order. Please try again.');
    } finally {
      setPlacing(false);
    }
  };

  return (
    <div className="mt-6 border-t border-white/10 pt-4">
      <div className="mb-4 flex items-center justify-between text-white">
        <span className="text-sm uppercase tracking-wide text-white/60">Total</span>
        <span className="font-display text-xl text-luxe-gold">{formatCurrency(totalAmount)}</span>
      </div>

      {error && <p className="mb-3 text-sm text-red-400">{error}</p>}

      <motion.button
        type="button"
        disabled={items.length === 0 || placing}
        onClick={handlePlaceOrder}
        whileTap={{ scale: 0.96 }}
        animate={
          items.length > 0
            ? {
                boxShadow: [
                  '0 0 15px rgba(212,175,55,0.3)',
                  '0 0 35px rgba(212,175,55,0.7)',
                  '0 0 15px rgba(212,175,55,0.3)',
                ],
              }
            : {}
        }
        transition={{ duration: 2.2, repeat: Infinity }}
        className="btn-gold w-full py-4 text-base disabled:cursor-not-allowed disabled:opacity-30"
      >
        {placing ? 'Placing Order…' : 'Place Order'}
      </motion.button>
    </div>
  );
}
