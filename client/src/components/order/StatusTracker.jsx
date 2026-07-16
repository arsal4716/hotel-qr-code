import { motion } from 'framer-motion';

const STAGES = [
  { key: 'pending', label: 'Pending' },
  { key: 'accepted', label: 'Accepted' },
  { key: 'preparing', label: 'Preparing' },
  { key: 'ready', label: 'Ready' },
  { key: 'delivered', label: 'Delivered' },
];

export default function StatusTracker({ status }) {
  if (status === 'cancelled') {
    return (
      <div className="text-center">
        <p className="text-lg font-semibold text-red-400">Order Cancelled</p>
        <p className="mt-1 text-sm text-white/50">Please contact staff for assistance.</p>
      </div>
    );
  }

  const currentIndex = STAGES.findIndex((s) => s.key === status);
  const activeIndex = currentIndex === -1 ? 0 : currentIndex;

  return (
    <div>
      <div className="flex items-center">
        {STAGES.map((stage, i) => {
          const reached = i <= activeIndex;
          const isCurrent = i === activeIndex;
          return (
            <div
              key={stage.key}
              className="flex items-center"
              style={{ flex: i === STAGES.length - 1 ? '0 0 auto' : '1 1 auto' }}
            >
              <motion.div
                animate={
                  isCurrent
                    ? {
                        scale: [1, 1.15, 1],
                        boxShadow: [
                          '0 0 0px rgba(212,175,55,0)',
                          '0 0 20px rgba(212,175,55,0.8)',
                          '0 0 0px rgba(212,175,55,0)',
                        ],
                      }
                    : {}
                }
                transition={{ duration: 1.8, repeat: isCurrent ? Infinity : 0 }}
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 text-xs font-bold ${
                  reached
                    ? 'border-luxe-gold bg-luxe-gold text-luxe-black'
                    : 'border-white/20 text-white/40'
                }`}
              >
                {reached ? '✓' : i + 1}
              </motion.div>
              {i < STAGES.length - 1 && (
                <div
                  className={`mx-1 h-0.5 flex-1 ${
                    i < activeIndex ? 'bg-luxe-gold' : 'bg-white/10'
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>
      <div
        className="mt-2 grid"
        style={{ gridTemplateColumns: `repeat(${STAGES.length}, minmax(0,1fr))` }}
      >
        {STAGES.map((stage, i) => (
          <span
            key={stage.key}
            className={`text-center text-[9px] uppercase tracking-wide sm:text-xs ${
              i <= activeIndex ? 'text-luxe-gold' : 'text-white/40'
            }`}
          >
            {stage.label}
          </span>
        ))}
      </div>
    </div>
  );
}
