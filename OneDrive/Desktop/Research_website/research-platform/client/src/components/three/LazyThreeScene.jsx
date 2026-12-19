import React, { Suspense, lazy } from 'react';

const ThreeGlassScene = lazy(() => import('./ThreeGlassScene'));

const ScenePlaceholder = () => (
  <div className="w-full h-full flex items-center justify-center pointer-events-none" aria-hidden="true">
    <div
      className="w-44 h-44 rounded-full animate-float-slow opacity-70"
      style={{
        background:
          'radial-gradient(circle at 35% 30%, rgba(250,251,255,0.95), rgba(185,216,255,0.55) 55%, rgba(216,197,255,0.45) 100%)',
        boxShadow: '0 20px 45px -12px rgba(23,36,59,0.1)',
      }}
    />
  </div>
);

const LazyThreeScene = ({ variant = 'hero', interactive = true, className = '' }) => {
  return (
    <Suspense fallback={<ScenePlaceholder />}>
      <ThreeGlassScene variant={variant} interactive={interactive} className={className} />
    </Suspense>
  );
};

export default LazyThreeScene;
