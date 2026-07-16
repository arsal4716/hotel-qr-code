import { Suspense, lazy, useCallback, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import WelcomeOverlay from '../components/landing/WelcomeOverlay';
import useTable from '../hooks/useTable';
import { formatTableNumber } from '../utils/format';

const OceanScene = lazy(() => import('../components/landing/OceanScene'));

export default function Landing() {
  const { tableNumber } = useParams();
  const navigate = useNavigate();
  const { loading, error } = useTable(tableNumber);
  const [transitioning, setTransitioning] = useState(false);

  const status = loading ? 'loading' : error ? 'error' : 'ready';

  const handleStart = useCallback(() => {
    setTransitioning(true);
  }, []);

  return (
    <div className="relative min-h-screen overflow-hidden bg-luxe-black">
      <Suspense fallback={null}>
        <OceanScene />
      </Suspense>
      <AnimatePresence onExitComplete={() => navigate(`/table/${tableNumber}/menu`)}>
        {!transitioning && (
          <motion.div
            key="overlay"
            exit={{ opacity: 0, scale: 1.15, filter: 'blur(20px)' }}
            transition={{ duration: 0.7, ease: 'easeInOut' }}
          >
            <WelcomeOverlay
              tableLabel={formatTableNumber(tableNumber)}
              status={status}
              errorMessage={error}
              onStart={handleStart}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
