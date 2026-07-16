import useCart from '../../hooks/useCart';
import { formatCurrency } from '../../utils/format';

export default function CartItemsList() {
  const { items, removeItem, updateQuantity, updateNotes } = useCart();

  if (items.length === 0) {
    return <p className="flex-1 text-center text-white/50">Your cart is empty.</p>;
  }

  return (
    <div className="flex-1 space-y-4 overflow-y-auto pr-1">
      {items.map((item) => (
        <div key={item.menuItemId} className="glass-card p-3">
          <div className="flex gap-3">
            <img
              src={item.image}
              alt={item.name}
              className="h-16 w-16 rounded-xl object-cover"
            />
            <div className="flex-1">
              <div className="flex items-start justify-between">
                <h4 className="text-sm font-semibold text-white">{item.name}</h4>
                <button
                  type="button"
                  onClick={() => removeItem(item.menuItemId)}
                  className="text-white/40 hover:text-red-400"
                  aria-label={`Remove ${item.name}`}
                >
                  ✕
                </button>
              </div>
              <p className="text-xs text-luxe-gold">{formatCurrency(item.price)}</p>
              <div className="mt-2 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => updateQuantity(item.menuItemId, item.quantity - 1)}
                  className="h-6 w-6 rounded-full border border-white/20 text-white/70"
                >
                  −
                </button>
                <span className="w-4 text-center text-sm">{item.quantity}</span>
                <button
                  type="button"
                  onClick={() => updateQuantity(item.menuItemId, item.quantity + 1)}
                  className="h-6 w-6 rounded-full border border-white/20 text-white/70"
                >
                  +
                </button>
              </div>
            </div>
          </div>
          <input
            type="text"
            value={item.notes || ''}
            onChange={(e) => updateNotes(item.menuItemId, e.target.value)}
            placeholder='e.g. "No onions", "Extra cheese", "Less spicy"'
            className="mt-3 w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs text-white placeholder:text-white/30 focus:border-luxe-gold/50 focus:outline-none"
          />
        </div>
      ))}
    </div>
  );
}
