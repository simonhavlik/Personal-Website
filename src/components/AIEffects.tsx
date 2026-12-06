import { lazy, Suspense, useEffect, useRef, useState } from 'react';

// three.js only downloads when the AI section gets close, and the canvas stops when it leaves the screen.
const AIOrbit = lazy(() => import('./AIOrbit'));

const AIEffects = () => {
  const hostRef = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [near, setNear] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 900px)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setEnabled(desktop && !reduced);
  }, []);

  useEffect(() => {
    const host = hostRef.current;
    if (!enabled || !host) return;
    const preload = new IntersectionObserver((e) => e[0].isIntersecting && setNear(true), { rootMargin: '600px 0px' });
    const onScreen = new IntersectionObserver((e) => setVisible(e[0].isIntersecting), { threshold: 0.01 });
    preload.observe(host);
    onScreen.observe(host);
    return () => {
      preload.disconnect();
      onScreen.disconnect();
    };
  }, [enabled]);

  return (
    <div ref={hostRef} aria-hidden="true" className="section-fx pointer-events-none absolute inset-0 overflow-hidden">
      {enabled && near && (
        <div className="ai-orbit-in absolute inset-0 opacity-90">
          <Suspense fallback={null}>
            <AIOrbit active={visible} />
          </Suspense>
        </div>
      )}
    </div>
  );
};

export default AIEffects;
