import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import useCategories from '../hooks/useCategories';
import useCart from '../hooks/useCart';
import CategoryCard from '../components/menu/CategoryCard';
import CartButton from '../components/cart/CartButton';
import CartDrawer from '../components/cart/CartDrawer';
import Loader from '../components/common/Loader';

export default function Categories() {
  const { tableNumber } = useParams();
  const navigate = useNavigate();
  const { categories, loading, error } = useCategories();
  const { setTableNumber, totalItems } = useCart();
  const [cartOpen, setCartOpen] = useState(false);

  useEffect(() => {
    setTableNumber(tableNumber);
  }, [tableNumber, setTableNumber]);

  if (loading) return <Loader label="Curating your menu" />;

  return (
    <div className="min-h-screen bg-luxe-black bg-[radial-gradient(circle_at_top,_#101830,_#0B0B0F_65%)] px-4 py-10 sm:px-8">
      <header className="mx-auto mb-10 max-w-5xl text-center">
        <p className="text-xs uppercase tracking-[0.4em] text-luxe-gold/80">
          Table {tableNumber}
        </p>
        <h1 className="mt-2 font-display text-3xl text-white sm:text-4xl">Explore Our Menu</h1>
        <div className="gold-divider mx-auto mt-4" />
      </header>

      {error && <p className="mx-auto max-w-md text-center text-red-400">{error}</p>}

      {!error && categories.length === 0 && (
        <p className="text-center text-white/50">No categories available right now.</p>
      )}

      <div className="mx-auto grid max-w-5xl grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6">
        {categories.map((cat, i) => (
          <CategoryCard
            key={cat._id}
            category={cat}
            index={i}
            onClick={() => navigate(`/table/${tableNumber}/menu/${cat.slug}`)}
          />
        ))}
      </div>

      <CartButton count={totalItems} onClick={() => setCartOpen(true)} />
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </div>
  );
}
