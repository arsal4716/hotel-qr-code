import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

export default function Home() {
  const navigate = useNavigate();
  const [tableNumber, setTableNumber] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = tableNumber.trim();
    if (trimmed) {
      navigate(`/table/${trimmed}`);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-luxe-black px-4 text-center">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="glass-panel w-full max-w-md p-10"
      >
        <p className="font-display text-3xl tracking-widest text-luxe-gold">HÔTEL LUXE</p>
        <div className="gold-divider mx-auto mt-4" />
        <p className="mt-6 text-white/70">
          Please scan the QR code on your table to begin your dining experience.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-3">
          <label htmlFor="tableNumber" className="text-xs uppercase tracking-widest text-white/40">
            Or enter your table number
          </label>
          <input
            id="tableNumber"
            inputMode="numeric"
            value={tableNumber}
            onChange={(e) => setTableNumber(e.target.value)}
            placeholder="e.g. 07"
            className="rounded-full border border-white/10 bg-white/5 px-5 py-3 text-center text-white outline-none focus:border-luxe-gold/60"
          />
          <button type="submit" className="btn-gold mt-2 px-6 py-3 text-sm" disabled={!tableNumber.trim()}>
            Go to Table
          </button>
        </form>
      </motion.div>
    </div>
  );
}
