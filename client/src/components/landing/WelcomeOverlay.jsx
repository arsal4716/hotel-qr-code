import { useEffect, useRef } from 'react';
import { playLandingIntro } from '../../animations/landingIntro';
import StartButton from './StartButton';

export default function WelcomeOverlay({ tableLabel, status, errorMessage, onStart }) {
  const containerRef = useRef(null);

  useEffect(() => {
    const ctx = playLandingIntro(containerRef);
    return () => ctx.revert();
  }, [status]);

  return (
    <div
      ref={containerRef}
      className="relative z-10 flex min-h-screen items-center justify-center px-4"
    >
      <div className="glass-panel welcome-stagger w-full max-w-md p-8 text-center sm:p-10">
        <div className="welcome-stagger mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full border border-luxe-gold/60 font-display text-2xl text-luxe-gold">
          LH
        </div>

        <p className="welcome-stagger text-xs uppercase tracking-[0.4em] text-luxe-gold/80">
          Welcome to
        </p>
        <h1 className="welcome-stagger mt-2 font-display text-3xl text-white sm:text-4xl">
          Luxe Hotel &amp; Resort
        </h1>

        <div className="welcome-stagger gold-divider mx-auto my-6" />

        {status === 'loading' && (
          <p className="welcome-stagger text-white/60">Verifying your table…</p>
        )}

        {status === 'error' && (
          <div className="welcome-stagger">
            <p className="mb-1 font-medium text-red-400">Table not found</p>
            <p className="text-sm text-white/50">{errorMessage}</p>
          </div>
        )}

        {status === 'ready' && (
          <>
            <p className="welcome-stagger mb-1 text-sm uppercase tracking-widest text-white/60">
              You are seated at
            </p>
            <p className="welcome-stagger mb-8 text-2xl font-semibold text-luxe-gold">
              Table {tableLabel}
            </p>
            <div className="welcome-stagger flex justify-center">
              <StartButton onClick={onStart} />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
