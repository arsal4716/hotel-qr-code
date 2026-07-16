import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import useMenuItems from '../hooks/useMenuItems';
import useCart from '../hooks/useCart';
import MenuItemCard from '../components/menu/MenuItemCard';
import CartButton from '../components/cart/CartButton';
import CartDrawer from '../components/cart/CartDrawer';
import Loader from '../components/common/Loader';

export default function MenuItems() {
  const { tableNumber, categorySlug } = useParams();
  const navigate = useNavigate();
  const { items, loading, error } = useMenuItems(categorySlug);
  const { setTableNumber, totalItems } = useCart();
  const [cartOpen, setCartOpen] = useState(false);

  useEffect(() => {
    setTableNumber(tableNumber);
  }, [tableNumber, setTableNumber]);

  if (loading) return <Loader label="Plating your options" />;

  return (
    <div className="min-h-screen bg-luxe-black bg-[radial-gradient(circle_at_top,_#101830,_#0B0B0F_65%)] px-4 py-10 sm:px-8">
      <header className="mx-auto mb-10 max-w-5xl">
        <button
          type="button"
          onClick={() => navigate(`/table/${tableNumber}/menu`)}
          className="mb-4 text-sm text-luxe-gold/80 hover:text-luxe-gold"
        >
          ← Back to categories
        </button>
        <div className="gold-divider" />
      </header>

      {error && <p className="mx-auto max-w-md text-center text-red-400">{error}</p>}

      {!error && items.length === 0 && (
        <p className="text-center text-white/50">No items in this category yet.</p>
      )}

      <div className="mx-auto grid max-w-5xl grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item, i) => (
          <MenuItemCard key={item._id} item={item} index={i} />
        ))}
      </div>

      <CartButton count={totalItems} onClick={() => setCartOpen(true)} />
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </div>
  );
}
