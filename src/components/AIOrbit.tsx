import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * AI section background: a router core (a meshed sphere of nodes) with model
 * satellites on tilted orbits and request pulses travelling core → model → core.
 * Loaded lazily by AIEffects and only rendered while on screen.
 */

const CLAY = '#d97757';
const AMBER = '#e0a458';
const INK = '#6b6456';

const ORBITS = [
  { r: 3.2, tilt: [0.5, 0, 0.25], speed: 0.16, sats: 3 },
  { r: 4.6, tilt: [-0.35, 0.4, -0.2], speed: -0.11, sats: 4 },
  { r: 6.2, tilt: [1.15, -0.3, 0.1], speed: 0.07, sats: 3 },
  { r: 8.0, tilt: [1.35, 0.2, -0.12], speed: -0.045, sats: 5 },
] as const;

const PULSES = 56;

let dotTex: THREE.Texture | null = null;
function dot() {
  if (dotTex) return dotTex;
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d')!;
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.35, 'rgba(255,255,255,0.9)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  dotTex = new THREE.CanvasTexture(c);
  return dotTex;
}

function fibonacciSphere(n: number, r: number) {
  const pts: THREE.Vector3[] = [];
  const g = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i += 1) {
    const y = 1 - (i / (n - 1)) * 2;
    const rad = Math.sqrt(1 - y * y);
    pts.push(new THREE.Vector3(Math.cos(g * i) * rad * r, y * r, Math.sin(g * i) * rad * r));
  }
  return pts;
}

function Scene({ pointer }: { pointer: React.MutableRefObject<{ x: number; y: number }> }) {
  const root = useRef<THREE.Group>(null);
  const core = useRef<THREE.Group>(null);
  const orbitRefs = useRef<(THREE.Group | null)[]>([]);
  const pulseRef = useRef<THREE.Points>(null);
  const satRef = useRef<THREE.Points>(null);

  // Core: node sphere + nearest-neighbour mesh
  const { nodeGeo, edgeGeo } = useMemo(() => {
    const nodes = fibonacciSphere(140, 1.6);
    const nodeGeo = new THREE.BufferGeometry().setFromPoints(nodes);
    const seg: number[] = [];
    nodes.forEach((a, i) => {
      const near = nodes
        .map((b, j) => ({ j, d: a.distanceTo(b) }))
        .filter((x) => x.j > i)
        .sort((x, y) => x.d - y.d)
        .slice(0, 3);
      near.forEach(({ j }) => seg.push(a.x, a.y, a.z, nodes[j].x, nodes[j].y, nodes[j].z));
    });
    const edgeGeo = new THREE.BufferGeometry();
    edgeGeo.setAttribute('position', new THREE.Float32BufferAttribute(seg, 3));
    return { nodeGeo, edgeGeo };
  }, []);

  // Orbit rings
  const rings = useMemo(
    () =>
      ORBITS.map((o) => {
        const pts = new THREE.EllipseCurve(0, 0, o.r, o.r, 0, Math.PI * 2).getPoints(160);
        return new THREE.BufferGeometry().setFromPoints(pts.map((p) => new THREE.Vector3(p.x, 0, p.y)));
      }),
    [],
  );

  // Satellites (one buffer for all, positions written per frame in world space)
  const satCount = ORBITS.reduce((n, o) => n + o.sats, 0);
  const satGeo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(satCount * 3), 3));
    return g;
  }, [satCount]);

  // Pulses: each travels from the core to a satellite and back
  const pulses = useMemo(
    () =>
      Array.from({ length: PULSES }, () => ({
        sat: Math.floor(Math.random() * satCount),
        t: Math.random(),
        speed: 0.18 + Math.random() * 0.25,
      })),
    [satCount],
  );
  const pulseGeo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(PULSES * 3), 3));
    return g;
  }, []);

  const dustRef = useRef<THREE.Points>(null);
  const dustGeo = useMemo(() => {
    const n = 900;
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i += 1) {
      const rad = 2.2 + Math.pow(Math.random(), 0.7) * 7.5;
      const a = Math.random() * Math.PI * 2;
      pos[i * 3] = Math.cos(a) * rad;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 0.9;
      pos[i * 3 + 2] = Math.sin(a) * rad;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return g;
  }, []);

  const satWorld = useMemo(() => Array.from({ length: satCount }, () => new THREE.Vector3()), [satCount]);
  const tmp = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, dt) => {
    const t = state.clock.getElapsedTime();
    const d = Math.min(dt, 0.05);
    if (root.current) {
      root.current.rotation.y += (pointer.current.x * 0.35 - root.current.rotation.y) * 0.03;
      root.current.rotation.x += (-pointer.current.y * 0.2 + 0.15 - root.current.rotation.x) * 0.03;
    }
    if (core.current) {
      core.current.rotation.y = t * 0.12;
      core.current.rotation.z = Math.sin(t * 0.2) * 0.1;
      const s = 1 + Math.sin(t * 1.4) * 0.025;
      core.current.scale.setScalar(s);
    }

    if (dustRef.current) dustRef.current.rotation.y = t * 0.03;

    // satellites
    const sp = satGeo.attributes.position as THREE.BufferAttribute;
    let k = 0;
    ORBITS.forEach((o, oi) => {
      const g = orbitRefs.current[oi];
      if (!g) return;
      g.updateMatrix();
      for (let s = 0; s < o.sats; s += 1) {
        const a = t * o.speed + (s / o.sats) * Math.PI * 2;
        tmp.set(Math.cos(a) * o.r, 0, Math.sin(a) * o.r).applyMatrix4(g.matrix);
        satWorld[k].copy(tmp);
        sp.setXYZ(k, tmp.x, tmp.y, tmp.z);
        k += 1;
      }
    });
    sp.needsUpdate = true;

    // pulses
    const pp = pulseGeo.attributes.position as THREE.BufferAttribute;
    pulses.forEach((p, i) => {
      p.t += d * p.speed;
      if (p.t >= 1) {
        p.t = 0;
        p.sat = Math.floor(Math.random() * satCount);
      }
      // out and back on a slight arc
      const u = p.t < 0.5 ? p.t * 2 : (1 - p.t) * 2;
      const target = satWorld[p.sat];
      tmp.copy(target).multiplyScalar(u);
      tmp.y += Math.sin(u * Math.PI) * 0.6;
      pp.setXYZ(i, tmp.x, tmp.y, tmp.z);
    });
    pp.needsUpdate = true;
  });

  return (
    <group position={[0.45, -0.2, 0]}>
    <group ref={root}>
      <group ref={core}>
        <lineSegments geometry={edgeGeo}>
          <lineBasicMaterial color={INK} transparent opacity={0.3} depthWrite={false} />
        </lineSegments>
        <points geometry={nodeGeo}>
          <pointsMaterial map={dot()} color={CLAY} size={0.12} transparent opacity={0.95} sizeAttenuation depthWrite={false} />
        </points>
        <lineSegments>
          <wireframeGeometry args={[new THREE.IcosahedronGeometry(0.7, 1)]} />
          <lineBasicMaterial color={CLAY} transparent opacity={0.35} depthWrite={false} />
        </lineSegments>
      </group>

      {ORBITS.map((o, i) => (
        <group
          key={i}
          ref={(el) => {
            orbitRefs.current[i] = el;
          }}
          rotation={o.tilt as unknown as [number, number, number]}
          matrixAutoUpdate={false}
        >
          <lineLoop geometry={rings[i]}>
            <lineBasicMaterial color={INK} transparent opacity={0.3} depthWrite={false} />
          </lineLoop>
        </group>
      ))}

      <group rotation={[1.2, 0, 0.18]}>
        <points ref={dustRef} geometry={dustGeo}>
          <pointsMaterial map={dot()} color={AMBER} size={0.07} transparent opacity={0.6} sizeAttenuation depthWrite={false} />
        </points>
      </group>

      <points ref={satRef} geometry={satGeo}>
        <pointsMaterial map={dot()} color={AMBER} size={0.42} transparent opacity={1} sizeAttenuation depthWrite={false} />
      </points>
      <points ref={pulseRef} geometry={pulseGeo}>
        <pointsMaterial map={dot()} color={CLAY} size={0.2} transparent opacity={1} sizeAttenuation depthWrite={false} />
      </points>
    </group>
    </group>
  );
}

const AIOrbit = ({ active }: { active: boolean }) => {
  const pointer = useRef({ x: 0, y: 0 });
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);
  return (
    <div className="absolute inset-0">
      <Canvas
        camera={{ position: [0, 0.8, 7.2], fov: 50 }}
        dpr={[1, 1.5]}
        frameloop={active ? 'always' : 'never'}
        gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}
        style={{ position: 'absolute', inset: 0 }}
      >
        <Scene pointer={pointer} />
      </Canvas>
    </div>
  );
};

export default AIOrbit;
