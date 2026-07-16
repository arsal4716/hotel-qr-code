import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-luxe-black px-4 text-center">
      <div className="glass-panel p-10">
        <p className="font-display text-5xl text-luxe-gold">404</p>
        <p className="mt-3 text-white/70">This page does not exist.</p>
        <Link to="/" className="btn-gold mt-6 inline-block px-6 py-3 text-sm">
          Go Home
        </Link>
      </div>
    </div>
  );
}
