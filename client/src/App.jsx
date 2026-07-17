import { Suspense, lazy } from 'react';
import { Routes, Route } from 'react-router-dom';
import Loader from './components/common/Loader';

const Home = lazy(() => import('./pages/Home'));
const Landing = lazy(() => import('./pages/Landing'));
const Categories = lazy(() => import('./pages/Categories'));
const MenuItems = lazy(() => import('./pages/MenuItems'));
const Checkout = lazy(() => import('./pages/Checkout'));
const OrderStatus = lazy(() => import('./pages/OrderStatus'));
const NotFound = lazy(() => import('./pages/NotFound'));

export default function App() {
  return (
    <Suspense fallback={<Loader />}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/table/:tableNumber" element={<Landing />} />
        <Route path="/table/:tableNumber/menu" element={<Categories />} />
        <Route path="/table/:tableNumber/menu/:categorySlug" element={<MenuItems />} />
        <Route path="/table/:tableNumber/checkout" element={<Checkout />} />
        <Route path="/table/:tableNumber/order/:orderId" element={<OrderStatus />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}
