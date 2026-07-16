import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 text-center p-6">
      <p className="text-luxe-gold text-6xl font-bold">404</p>
      <p className="text-white/60">This page does not exist.</p>
      <Link to="/" className="luxe-btn-gold mt-2">
        Back to Dashboard
      </Link>
    </div>
  );
}
