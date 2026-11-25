"use client";

import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

const RADIUS = 1.6;

type Palette = { base: string; arc: string; ring1: string; ring2: string; baseOpacity: number };

const PALETTES: Record<"light" | "dark", Palette> = {
  dark: { base: "#ffffff", arc: "#14a89d", ring1: "#14a89d", ring2: "#0f766e", baseOpacity: 0.18 },
  light: { base: "#0f172a", arc: "#0f766e", ring1: "#0f766e", ring2: "#14a89d", baseOpacity: 0.14 },
};

function fibonacciSpherePoints(count: number, radius: number) {
  const points: THREE.Vector3[] = [];
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    const y = 1 - (i / (count - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const theta = goldenAngle * i;
    points.push(
      new THREE.Vector3(Math.cos(theta) * r, y, Math.sin(theta) * r).multiplyScalar(
        radius
      )
    );
  }
  return points;
}

function SurfaceDots({ p }: { p: Palette }) {
  const points = useMemo(() => fibonacciSpherePoints(220, RADIUS), []);
  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const positions = new Float32Array(points.length * 3);
    points.forEach((p, i) => {
      positions[i * 3] = p.x;
      positions[i * 3 + 1] = p.y;
      positions[i * 3 + 2] = p.z;
    });
    g.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return g;
  }, [points]);

  return (
    <points geometry={geometry}>
      <pointsMaterial
        color={p.base}
        size={0.028}
        sizeAttenuation
        transparent
        opacity={0.85}
      />
    </points>
  );
}

/** Deterministic PRNG (mulberry32) so arc geometry is stable across renders. */
function createRng(seed: number) {
  let t = seed;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), t | 1);
    r ^= r + Math.imul(r ^ (r >>> 7), r | 61);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function ConnectionArcs({ p }: { p: Palette }) {
  const points = useMemo(() => fibonacciSpherePoints(220, RADIUS), []);

  const arcs = useMemo(() => {
    const rng = createRng(1337);
    const lines: THREE.BufferGeometry[] = [];
    const arcCount = 14;
    for (let i = 0; i < arcCount; i++) {
      const a = points[Math.floor(rng() * points.length)];
      const b = points[Math.floor(rng() * points.length)];
      const mid = a
        .clone()
        .add(b)
        .multiplyScalar(0.5)
        .normalize()
        .multiplyScalar(RADIUS * (1.35 + rng() * 0.35));
      const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
      const g = new THREE.BufferGeometry().setFromPoints(curve.getPoints(40));
      lines.push(g);
    }
    return lines;
  }, [points]);

  return (
    <group>
      {arcs.map((geometry, i) => (
        // @ts-expect-error R3F line element accepts geometry
        <line key={i} geometry={geometry}>
          <lineBasicMaterial color={p.arc} transparent opacity={0.45} />
        </line>
      ))}
    </group>
  );
}

function Rings({ p }: { p: Palette }) {
  return (
    <group rotation={[Math.PI / 2.3, 0.5, 0.15]}>
      <mesh>
        <ringGeometry args={[RADIUS * 1.45, RADIUS * 1.48, 96]} />
        <meshBasicMaterial
          color={p.ring1}
          transparent
          opacity={0.4}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh>
        <ringGeometry args={[RADIUS * 1.62, RADIUS * 1.64, 96]} />
        <meshBasicMaterial
          color={p.ring2}
          transparent
          opacity={0.28}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh>
        <ringGeometry args={[RADIUS * 1.75, RADIUS * 1.765, 96]} />
        <meshBasicMaterial
          color={p.base}
          transparent
          opacity={0.15}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}

function Scene({ p }: { p: Palette }) {
  const group = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (group.current) {
      group.current.rotation.y += delta * 0.12;
    }
  });

  return (
    <group ref={group}>
      <mesh>
        <sphereGeometry args={[RADIUS, 28, 22]} />
        <meshBasicMaterial color={p.base} wireframe transparent opacity={p.baseOpacity} />
      </mesh>
      <SurfaceDots p={p} />
      <ConnectionArcs p={p} />
      <Rings p={p} />
    </group>
  );
}

export function Globe({
  className,
  tone = "dark",
}: {
  className?: string;
  tone?: "light" | "dark";
}) {
  return (
    <div className={className} aria-hidden>
      <Canvas
        camera={{ position: [0, 0.6, 4.4], fov: 45 }}
        gl={{ alpha: true, antialias: true }}
        dpr={[1, 1.5]}
      >
        <Scene p={PALETTES[tone]} />
      </Canvas>
    </div>
  );
}
