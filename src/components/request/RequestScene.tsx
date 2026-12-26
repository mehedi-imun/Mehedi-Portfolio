"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { TRACE } from "@/lib/trace";
import { traceProgress } from "./progress";

const BRAND = "#ff914d";
const COOL = "#6ea8ff";
const LAST = TRACE.length - 1;

/* Seeded, so the star field is the same on every visit and render stays pure. */
function seeded(seed: number) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}

const NODES = TRACE.map(
  (_, i) =>
    new THREE.Vector3(
      Math.sin(i * 1.7) * 2.2,
      Math.cos(i * 1.15) * 1.3,
      -i * 7,
    ),
);
const PATH = new THREE.CatmullRomCurve3(NODES, false, "centripetal");

function geometryFor(node: string): THREE.BufferGeometry {
  switch (node) {
    case "client":
      return new THREE.IcosahedronGeometry(1.25, 1);
    case "edge":
      return new THREE.OctahedronGeometry(1.4);
    case "api":
      return new THREE.BoxGeometry(1.7, 1.7, 1.7, 2, 2, 2);
    case "database":
      return new THREE.CylinderGeometry(1.1, 1.1, 2, 24, 3);
    case "cache":
      return new THREE.TorusGeometry(1.1, 0.38, 10, 36);
    case "queue":
      return new THREE.CylinderGeometry(0.6, 0.6, 2.6, 8, 5);
    case "agent":
      return new THREE.TorusKnotGeometry(0.85, 0.24, 90, 10);
    default:
      return new THREE.SphereGeometry(1.3, 20, 14);
  }
}

function ServiceNode({ index }: { index: number }) {
  const group = useRef<THREE.Group>(null);
  const edges = useMemo(() => {
    const solid = geometryFor(TRACE[index].node);
    const wire = new THREE.EdgesGeometry(solid, 8);
    solid.dispose();
    return wire;
  }, [index]);
  const line = useRef<THREE.LineBasicMaterial>(null);

  useEffect(() => () => edges.dispose(), [edges]);

  useFrame((_, delta) => {
    if (!group.current || !line.current) return;
    group.current.rotation.y += delta * 0.25;
    group.current.rotation.x += delta * 0.07;
    // The node the request is in lights up and swells.
    const near = Math.max(0, 1 - Math.abs(traceProgress() - index));
    // Brightest at the hero; calmer once there is text to read over it.
    const strength = traceProgress() < 1 ? 0.6 : 0.34;
    line.current.opacity = 0.09 + near * strength;
    group.current.scale.setScalar(1 + near * 0.12);
  });

  return (
    <group position={NODES[index]}>
      <group ref={group}>
        <lineSegments geometry={edges}>
          <lineBasicMaterial
            ref={line}
            color={index % 2 ? COOL : BRAND}
            transparent
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </lineSegments>
      </group>
      <mesh rotation={[Math.PI / 2.4, 0, 0]}>
        <torusGeometry args={[2.1, 0.008, 6, 80]} />
        <meshBasicMaterial color={BRAND} transparent opacity={0.1} />
      </mesh>
    </group>
  );
}

/* A soft round dot, so points do not render as hard squares. */
function useGlowTexture() {
  return useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 64;
    const context = canvas.getContext("2d")!;
    const gradient = context.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, "rgba(255,255,255,1)");
    gradient.addColorStop(0.25, "rgba(255,255,255,0.55)");
    gradient.addColorStop(1, "rgba(255,255,255,0)");
    context.fillStyle = gradient;
    context.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(canvas);
  }, []);
}

const TRAIL = 40;

function Packet({ glow }: { glow: THREE.Texture }) {
  const head = useRef<THREE.Group>(null);
  const trail = useRef<THREE.BufferAttribute>(null);
  const eased = useRef(0);
  const positions = useMemo(() => new Float32Array(TRAIL * 3), []);
  const point = useMemo(() => new THREE.Vector3(), []);
  const look = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, delta) => {
    const target = traceProgress() / LAST;
    eased.current = THREE.MathUtils.damp(eased.current, target, 3.5, delta);
    const t = THREE.MathUtils.clamp(eased.current, 0, 1);
    const time = state.clock.elapsedTime;

    PATH.getPoint(t, point);
    head.current?.position.copy(point);
    head.current?.scale.setScalar(1 + Math.sin(time * 4) * 0.12);

    if (trail.current) {
      const array = trail.current.array as Float32Array;
      const sample = new THREE.Vector3();
      for (let i = 0; i < TRAIL; i++) {
        PATH.getPoint(Math.max(0, t - i * 0.0022), sample);
        sample.toArray(array, i * 3);
      }
      trail.current.needsUpdate = true;
    }

    /*
     * The camera rides behind the packet. On wide screens it aims left of it,
     * which parks the action on the right, clear of the text column.
     */
    const wide = state.size.width >= 1024;
    state.camera.position.set(
      point.x * 0.5 + state.pointer.x * 0.4,
      point.y * 0.5 + 0.5 + state.pointer.y * 0.25,
      point.z + 8.5,
    );
    look.set(point.x - (wide ? 3.4 : 0), point.y * 0.6, point.z - 1);
    state.camera.lookAt(look);
  });

  return (
    <>
      <group ref={head}>
        <mesh>
          <sphereGeometry args={[0.09, 16, 16]} />
          <meshBasicMaterial color="#fff4ea" />
        </mesh>
        <sprite scale={[1.1, 1.1, 1]}>
          <spriteMaterial
            map={glow}
            color={BRAND}
            transparent
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </sprite>
      </group>
      <points frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute
            ref={trail}
            attach="attributes-position"
            args={[positions, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          map={glow}
          color={BRAND}
          size={0.22}
          transparent
          opacity={0.7}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>
    </>
  );
}

function Wiring({ glow }: { glow: THREE.Texture }) {
  const line = useMemo(
    () => new THREE.BufferGeometry().setFromPoints(PATH.getPoints(260)),
    [],
  );
  const stars = useMemo(() => {
    const random = seeded(20261227);
    const count = window.innerWidth < 768 ? 350 : 900;
    const array = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      array[i * 3] = (random() - 0.5) * 34;
      array[i * 3 + 1] = (random() - 0.5) * 20;
      array[i * 3 + 2] = 10 - random() * (LAST * 7 + 24);
    }
    return array;
  }, []);

  useEffect(() => () => line.dispose(), [line]);

  return (
    <>
      <lineLoop geometry={line} visible={false} />
      <points geometry={line}>
        <pointsMaterial
          map={glow}
          color={COOL}
          size={0.09}
          transparent
          opacity={0.5}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[stars, 3]} />
        </bufferGeometry>
        <pointsMaterial
          map={glow}
          color="#cfd8ff"
          size={0.07}
          transparent
          opacity={0.55}
          depthWrite={false}
        />
      </points>
    </>
  );
}

function World() {
  const glow = useGlowTexture();
  useEffect(() => () => glow.dispose(), [glow]);

  return (
    <>
      <fog attach="fog" args={["#0a0a0a", 9, 30]} />
      <Wiring glow={glow} />
      {TRACE.map((span, index) => (
        <ServiceNode key={span.id} index={index} />
      ))}
      <Packet glow={glow} />
    </>
  );
}

export default function RequestScene() {
  // Phones get the same scene at native-1x without antialiasing.
  const small = window.innerWidth < 768;

  return (
    <Canvas
      dpr={small ? 1 : [1, 1.5]}
      camera={{ fov: 55, position: [0, 0.5, 8.5], near: 0.1, far: 60 }}
      gl={{ antialias: !small, alpha: true, powerPreference: "high-performance" }}
      // The canvas sits behind the page, so pointer movement is read from body.
      eventSource={document.body}
      eventPrefix="client"
    >
      <World />
    </Canvas>
  );
}
