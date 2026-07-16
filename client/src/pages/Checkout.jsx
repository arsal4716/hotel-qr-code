import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import useCart from '../hooks/useCart';
import CartItemsList from '../components/cart/CartItemsList';
import OrderSummaryFooter from '../components/cart/OrderSummaryFooter';

export default function Checkout() {
  const { tableNumber } = useParams();
  const navigate = useNavigate();
  const { setTableNumber } = useCart();

  useEffect(() => {
    setTableNumber(tableNumber);
  }, [tableNumber, setTableNumber]);

  return (
    <div className="min-h-screen bg-luxe-black bg-[radial-gradient(circle_at_top,_#101830,_#0B0B0F_65%)] px-4 py-10 sm:px-8">
      <div className="mx-auto flex min-h-[80vh] max-w-lg flex-col">
        <button
          type="button"
          onClick={() => navigate(`/table/${tableNumber}/menu`)}
          className="mb-6 self-start text-sm text-luxe-gold/80 hover:text-luxe-gold"
        >
          ← Back to menu
        </button>
        <div className="glass-panel flex flex-1 flex-col p-6">
          <h1 className="mb-6 font-display text-2xl text-white">Review Your Order</h1>
          <CartItemsList />
          <OrderSummaryFooter />
        </div>
      </div>
    </div>
  );
}
