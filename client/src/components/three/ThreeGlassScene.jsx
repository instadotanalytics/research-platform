import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

const CssFallbackOrbs = ({ variant = 'hero', className = '' }) => {
  return (
    <div
      className={`relative w-full h-full flex items-center justify-center overflow-hidden pointer-events-none select-none ${className}`}
      aria-hidden="true"
    >
      <div className="relative w-56 h-56 sm:w-64 sm:h-64 preserve-3d">
        <div
          className="absolute inset-6 rounded-full animate-float-slow"
          style={{
            background:
              'radial-gradient(circle at 32% 28%, rgba(250,251,255,0.98) 0%, rgba(185,216,255,0.68) 46%, rgba(216,197,255,0.52) 100%)',
            boxShadow:
              '0 24px 60px -12px rgba(23,36,59,0.14), inset -12px -14px 28px rgba(216,197,255,0.45), inset 10px 10px 24px rgba(255,255,255,0.95)',
          }}
        />
        <div
          className="absolute top-3 right-3 w-16 h-16 rounded-full animate-float-reverse"
          style={{
            background:
              'radial-gradient(circle at 30% 30%, #FAFBFF 0%, rgba(216,197,255,0.8) 70%, rgba(185,216,255,0.55) 100%)',
            boxShadow: '0 14px 30px -8px rgba(23,36,59,0.12), inset 4px 4px 12px rgba(255,255,255,0.9)',
          }}
        />
        {variant === 'hero' && (
          <div
            className="absolute bottom-4 left-2 w-20 h-20 rounded-2xl rotate-12 animate-float-reverse"
            style={{
              background:
                'linear-gradient(135deg, rgba(250,251,255,0.92), rgba(185,216,255,0.58))',
              backdropFilter: 'blur(12px)',
              boxShadow: '0 18px 36px -10px rgba(23,36,59,0.12), inset 0 1px 0 rgba(255,255,255,0.95)',
            }}
          />
        )}
      </div>
    </div>
  );
};

const ThreeGlassScene = ({ variant = 'hero', interactive = true, className = '' }) => {
  const containerRef = useRef(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isSmallDevice = typeof window !== 'undefined' && window.innerWidth < 768;

    if (prefersReducedMotion || isSmallDevice) {
      setFallback(true);
      return undefined;
    }

    let renderer;
    let rafId = null;
    let isVisible = true;
    const disposables = [];

    try {
      const width = container.clientWidth || 460;
      const height = container.clientHeight || 420;

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
      camera.position.set(0, 0, variant === 'hero' ? 7.6 : 6.8);

      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      container.innerHTML = '';
      container.appendChild(renderer.domElement);

      // Lighting tuned strictly to Pearl White, Ice Blue, and Soft Lavender
      const ambient = new THREE.AmbientLight(0xfafbff, 1.45);
      scene.add(ambient);

      const keyLight = new THREE.DirectionalLight(0xffffff, 2.1);
      keyLight.position.set(5, 7, 6);
      scene.add(keyLight);

      const iceLight = new THREE.PointLight(0xb9d8ff, 3.2, 22);
      iceLight.position.set(-4.5, 2.5, 4);
      scene.add(iceLight);

      const lavenderLight = new THREE.PointLight(0xd8c5ff, 3.2, 22);
      lavenderLight.position.set(4.2, -2.5, 3.5);
      scene.add(lavenderLight);

      // Shared physical frosted-glass & pearl materials
      const pearlGlassMat = new THREE.MeshPhysicalMaterial({
        color: 0xfafbff,
        metalness: 0.04,
        roughness: 0.16,
        transmission: 0.72,
        thickness: 1.4,
        ior: 1.45,
        clearcoat: 1,
        clearcoatRoughness: 0.1,
        transparent: true,
        opacity: 0.92,
      });

      const iceMat = new THREE.MeshPhysicalMaterial({
        color: 0xb9d8ff,
        metalness: 0.05,
        roughness: 0.2,
        transmission: 0.55,
        thickness: 1.1,
        clearcoat: 0.95,
        clearcoatRoughness: 0.14,
        transparent: true,
        opacity: 0.88,
      });

      const lavenderMat = new THREE.MeshPhysicalMaterial({
        color: 0xd8c5ff,
        metalness: 0.06,
        roughness: 0.22,
        transmission: 0.5,
        thickness: 1.0,
        clearcoat: 0.95,
        clearcoatRoughness: 0.15,
        transparent: true,
        opacity: 0.86,
      });

      const silverMat = new THREE.MeshStandardMaterial({
        color: 0xe6e9f0,
        metalness: 0.25,
        roughness: 0.28,
      });

      const navyWireMat = new THREE.MeshBasicMaterial({
        color: 0x17243b,
        wireframe: true,
        transparent: true,
        opacity: 0.14,
      });

      disposables.push(pearlGlassMat, iceMat, lavenderMat, silverMat, navyWireMat);

      const rootGroup = new THREE.Group();
      scene.add(rootGroup);

      const animatedItems = [];

      if (variant === 'hero') {
        // Central crystalline frosted polyhedron + glowing inner core
        const icoGeo = new THREE.IcosahedronGeometry(1.42, 0);
        const ico = new THREE.Mesh(icoGeo, pearlGlassMat);
        rootGroup.add(ico);

        const coreGeo = new THREE.OctahedronGeometry(0.72, 0);
        const core = new THREE.Mesh(coreGeo, lavenderMat);
        rootGroup.add(core);

        const cageGeo = new THREE.IcosahedronGeometry(1.72, 1);
        const cage = new THREE.Mesh(cageGeo, navyWireMat);
        rootGroup.add(cage);

        // Tilted glass orbital ring
        const torusGeo = new THREE.TorusGeometry(2.35, 0.09, 28, 96);
        const torus = new THREE.Mesh(torusGeo, iceMat);
        torus.rotation.set(1.12, 0.35, 0.2);
        rootGroup.add(torus);

        const torusGeo2 = new THREE.TorusGeometry(2.85, 0.045, 20, 96);
        const torus2 = new THREE.Mesh(torusGeo2, silverMat);
        torus2.rotation.set(-0.9, 0.55, 0.4);
        rootGroup.add(torus2);

        disposables.push(icoGeo, coreGeo, cageGeo, torusGeo, torusGeo2);

        animatedItems.push(
          { mesh: ico, rx: 0.0028, ry: 0.0042, baseY: 0, amp: 0.12, speed: 1.0 },
          { mesh: core, rx: -0.004, ry: 0.006, baseY: 0, amp: 0.08, speed: 1.3 },
          { mesh: cage, rx: 0.0012, ry: -0.0025, baseY: 0, amp: 0.06, speed: 0.8 },
          { mesh: torus, rx: 0.0015, ry: 0.002, baseY: 0, amp: 0.05, speed: 0.9 },
          { mesh: torus2, rx: -0.0012, ry: 0.0018, baseY: 0, amp: 0.05, speed: 1.1 }
        );

        // Floating orbital spheres around the crystal
        const sphereSpecs = [
          { r: 0.44, pos: [-2.3, 1.35, 0.7], mat: iceMat, speed: 1.1, amp: 0.24 },
          { r: 0.34, pos: [2.45, -1.1, 0.9], mat: lavenderMat, speed: 1.4, amp: 0.22 },
          { r: 0.26, pos: [2.1, 1.55, -0.6], mat: pearlGlassMat, speed: 0.95, amp: 0.18 },
          { r: 0.22, pos: [-2.15, -1.45, -0.4], mat: silverMat, speed: 1.25, amp: 0.2 },
          { r: 0.18, pos: [0.35, 2.35, 0.4], mat: iceMat, speed: 1.55, amp: 0.16 },
          { r: 0.16, pos: [-0.65, -2.2, 0.8], mat: lavenderMat, speed: 1.35, amp: 0.18 },
        ];
        sphereSpecs.forEach((s, i) => {
          const g = new THREE.SphereGeometry(s.r, 32, 32);
          const m = new THREE.Mesh(g, s.mat);
          m.position.set(...s.pos);
          rootGroup.add(m);
          disposables.push(g);
          animatedItems.push({
            mesh: m,
            rx: 0.002,
            ry: 0.003,
            baseY: s.pos[1],
            amp: s.amp,
            speed: s.speed,
            phase: i * 1.1,
          });
        });
      } else if (variant === 'orbital') {
        const ring1 = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.12, 28, 90), iceMat);
        const ring2 = new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.08, 24, 80), lavenderMat);
        const center = new THREE.Mesh(new THREE.SphereGeometry(0.68, 36, 36), pearlGlassMat);
        ring1.rotation.set(0.85, 0.4, 0.2);
        ring2.rotation.set(-0.6, 0.7, 0.5);
        rootGroup.add(ring1, ring2, center);
        disposables.push(ring1.geometry, ring2.geometry, center.geometry);

        const sat1 = new THREE.Mesh(new THREE.SphereGeometry(0.28, 28, 28), lavenderMat);
        sat1.position.set(1.9, 1.1, 0.5);
        const sat2 = new THREE.Mesh(new THREE.SphereGeometry(0.22, 28, 28), iceMat);
        sat2.position.set(-1.8, -1.0, 0.7);
        rootGroup.add(sat1, sat2);
        disposables.push(sat1.geometry, sat2.geometry);

        animatedItems.push(
          { mesh: ring1, rx: 0.0022, ry: 0.003, baseY: 0, amp: 0.08, speed: 1 },
          { mesh: ring2, rx: -0.003, ry: 0.0025, baseY: 0, amp: 0.08, speed: 1.2 },
          { mesh: center, rx: 0.001, ry: 0.003, baseY: 0, amp: 0.14, speed: 0.9 },
          { mesh: sat1, rx: 0, ry: 0, baseY: 1.1, amp: 0.2, speed: 1.4, phase: 0.5 },
          { mesh: sat2, rx: 0, ry: 0, baseY: -1.0, amp: 0.22, speed: 1.1, phase: 2.1 }
        );
      } else if (variant === 'crystal') {
        const oct = new THREE.Mesh(new THREE.OctahedronGeometry(1.35, 0), iceMat);
        const halo = new THREE.Mesh(new THREE.TorusGeometry(1.88, 0.06, 20, 80), lavenderMat);
        halo.rotation.set(1.15, 0.25, 0);
        const orbA = new THREE.Mesh(new THREE.SphereGeometry(0.32, 28, 28), pearlGlassMat);
        orbA.position.set(-1.75, 1.1, 0.6);
        const orbB = new THREE.Mesh(new THREE.SphereGeometry(0.24, 28, 28), lavenderMat);
        orbB.position.set(1.65, -1.15, 0.5);
        rootGroup.add(oct, halo, orbA, orbB);
        disposables.push(oct.geometry, halo.geometry, orbA.geometry, orbB.geometry);

        animatedItems.push(
          { mesh: oct, rx: 0.0025, ry: 0.0045, baseY: 0, amp: 0.12, speed: 1.0 },
          { mesh: halo, rx: -0.0015, ry: 0.002, baseY: 0, amp: 0.06, speed: 1.1 },
          { mesh: orbA, rx: 0, ry: 0, baseY: 1.1, amp: 0.18, speed: 1.3, phase: 0.7 },
          { mesh: orbB, rx: 0, ry: 0, baseY: -1.15, amp: 0.18, speed: 1.0, phase: 2.4 }
        );
      } else {
        // Ambient background floating spheres
        const positions = [
          [-2.8, 1.2, -1.2, 0.75, iceMat],
          [2.7, -1.1, -0.8, 0.85, lavenderMat],
          [0.2, 1.8, -1.5, 0.5, pearlGlassMat],
          [-1.5, -1.6, -0.6, 0.42, silverMat],
        ];
        positions.forEach(([x, y, z, r, mat], idx) => {
          const g = new THREE.SphereGeometry(r, 28, 28);
          const m = new THREE.Mesh(g, mat);
          m.position.set(x, y, z);
          rootGroup.add(m);
          disposables.push(g);
          animatedItems.push({
            mesh: m,
            rx: 0.001,
            ry: 0.0015,
            baseY: y,
            amp: 0.25,
            speed: 0.7 + idx * 0.15,
            phase: idx * 1.4,
          });
        });
      }

      const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
      const handlePointerMove = (e) => {
        if (!interactive) return;
        const rect = container.getBoundingClientRect();
        const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
        pointer.tx = Math.max(-1, Math.min(1, nx));
        pointer.ty = Math.max(-1, Math.min(1, ny));
      };
      const handlePointerLeave = () => {
        pointer.tx = 0;
        pointer.ty = 0;
      };

      if (interactive) {
        window.addEventListener('pointermove', handlePointerMove, { passive: true });
        container.addEventListener('pointerleave', handlePointerLeave);
      }

      const handleResize = () => {
        if (!container || !renderer) return;
        const w = container.clientWidth || 420;
        const h = container.clientHeight || 380;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      };
      window.addEventListener('resize', handleResize);

      const io = new IntersectionObserver(
        (entries) => {
          isVisible = Boolean(entries[0]?.isIntersecting);
        },
        { threshold: 0.05 }
      );
      io.observe(container);

      const clock = new THREE.Clock();
      const renderLoop = () => {
        rafId = window.requestAnimationFrame(renderLoop);
        if (!isVisible) return;

        const t = clock.getElapsedTime();
        pointer.x += (pointer.tx - pointer.x) * 0.05;
        pointer.y += (pointer.ty - pointer.y) * 0.05;

        rootGroup.rotation.y = pointer.x * 0.34;
        rootGroup.rotation.x = -pointer.y * 0.24;

        for (let i = 0; i < animatedItems.length; i += 1) {
          const item = animatedItems[i];
          item.mesh.rotation.x += item.rx;
          item.mesh.rotation.y += item.ry;
          item.mesh.position.y = item.baseY + Math.sin(t * item.speed + (item.phase || 0)) * item.amp;
        }

        renderer.render(scene, camera);
      };
      renderLoop();

      return () => {
        if (rafId) window.cancelAnimationFrame(rafId);
        io.disconnect();
        window.removeEventListener('resize', handleResize);
        if (interactive) {
          window.removeEventListener('pointermove', handlePointerMove);
          container.removeEventListener('pointerleave', handlePointerLeave);
        }
        disposables.forEach((d) => d.dispose && d.dispose());
        renderer.dispose();
        if (renderer.domElement && renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
      };
    } catch {
      setFallback(true);
      return undefined;
    }
  }, [variant, interactive]);

  if (fallback) {
    return <CssFallbackOrbs variant={variant} className={className} />;
  }

  return (
    <div
      ref={containerRef}
      className={`w-full h-full pointer-events-none select-none ${className}`}
      aria-hidden="true"
    />
  );
};

export default ThreeGlassScene;
