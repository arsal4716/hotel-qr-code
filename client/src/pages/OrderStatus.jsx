import { useParams } from 'react-router-dom';
import useOrder from '../hooks/useOrder';
import StatusTracker from '../components/order/StatusTracker';
import Loader from '../components/common/Loader';
import { formatCurrency } from '../utils/format';

export default function OrderStatus() {
  const { tableNumber, orderId } = useParams();
  const { order, loading, error } = useOrder(orderId, tableNumber);

  if (loading) return <Loader label="Fetching your order" />;

  if (error || !order) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-luxe-black px-4 text-center">
        <div className="glass-panel p-8">
          <p className="text-red-400">{error || 'Order not found'}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-luxe-black bg-[radial-gradient(circle_at_top,_#101830,_#0B0B0F_65%)] px-4 py-10 sm:px-8">
      <div className="mx-auto max-w-2xl">
        <header className="mb-8 text-center">
          <p className="text-xs uppercase tracking-[0.4em] text-luxe-gold/80">
            Table {tableNumber}
          </p>
          <h1 className="mt-2 font-display text-3xl text-white">
            Order #{order._id.slice(-6).toUpperCase()}
          </h1>
        </header>

        <div className="glass-panel mb-8 p-6 sm:p-8">
          <StatusTracker status={order.status} />
        </div>

        <div className="glass-card p-6">
          <h2 className="mb-4 font-display text-lg text-white">Order Summary</h2>
          <ul className="space-y-3">
            {order.items.map((item, idx) => (
              <li key={idx} className="flex items-center justify-between text-sm text-white/80">
                <span>
                  {item.quantity} × {item.name}
                  {item.notes && (
                    <span className="block text-xs text-white/40">Note: {item.notes}</span>
                  )}
                </span>
                <span className="text-luxe-gold">
                  {formatCurrency(item.price * item.quantity)}
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-4 font-semibold text-white">
            <span>Total</span>
            <span className="text-luxe-gold">{formatCurrency(order.totalAmount)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
