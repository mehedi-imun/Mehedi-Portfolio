"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { STAGES } from "@/lib/lifecycle";
import { glyphFor } from "./glyphs";
import { lifecycleProgress } from "./progress";

const BRAND = "#ff914d";
const COOL = "#6ea8ff";
const LAST = STAGES.length - 1;

/* Seeded, so the star field is the same on every visit and render stays pure. */
function seeded(seed: number) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}

const NODES = STAGES.map(
  (_, i) =>
    new THREE.Vector3(
      Math.sin(i * 1.7) * 2.2,
      Math.cos(i * 1.15) * 1.3,
      -i * 7,
    ),
);
const PATH = new THREE.CatmullRomCurve3(NODES, false, "centripetal");

function segments(points: number[]) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(points, 3));
  return geometry;
}

function StageNode({ index }: { index: number }) {
  const group = useRef<THREE.Group>(null);
  const baseLine = useRef<THREE.LineBasicMaterial>(null);
  const accentLine = useRef<THREE.LineBasicMaterial>(null);
  const { stage } = STAGES[index];

  const { base, accent } = useMemo(() => {
    const glyph = glyphFor(stage);
    return { base: segments(glyph.base), accent: segments(glyph.accent) };
  }, [stage]);

  useEffect(
    () => () => {
      base.dispose();
      accent.dispose();
    },
    [base, accent],
  );

  useFrame(({ clock }) => {
    if (!group.current) return;
    const progress = lifecycleProgress();
    const near = Math.max(0, 1 - Math.abs(progress - index));
    const time = clock.elapsedTime;

    // Arriving draws the stage, frame first and detail after.
    const drawn = THREE.MathUtils.clamp(near * 1.6, 0.2, 1);
    const half = (geometry: THREE.BufferGeometry, share: number) =>
      geometry.setDrawRange(
        0,
        Math.floor((geometry.attributes.position.count / 2) * share) * 2,
      );
    half(base, Math.min(1, drawn * 1.6));
    half(accent, THREE.MathUtils.clamp(drawn * 1.8 - 0.8, 0, 1));

    // Calmer once there is text to read over it.
    const strength = progress < 1 ? 1 : 0.75;
    if (baseLine.current) baseLine.current.opacity = 0.1 + near * 0.38 * strength;
    if (accentLine.current) {
      accentLine.current.opacity = 0.14 + near * 0.7 * strength;
    }

    // Each stage moves the way it works.
    group.current.rotation.y = Math.sin(time * 0.5 + index) * 0.28;
    group.current.rotation.z = stage === "iterate" ? -time * 0.5 : 0;
    group.current.position.y =
      stage === "deploy" ? Math.sin(time * 1.4) * 0.18 + near * 0.2 : 0;
    group.current.scale.setScalar(0.9 + near * 0.2);
  });

  return (
    <group position={NODES[index]}>
      <group ref={group}>
        <lineSegments geometry={base}>
          <lineBasicMaterial
            ref={baseLine}
            color={COOL}
            transparent
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </lineSegments>
        <lineSegments geometry={accent}>
          <lineBasicMaterial
            ref={accentLine}
            color={BRAND}
            transparent
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </lineSegments>
      </group>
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
    const target = lifecycleProgress() / LAST;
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
      {STAGES.map((span, index) => (
        <StageNode key={span.id} index={index} />
      ))}
      <Packet glow={glow} />
    </>
  );
}

export default function LifecycleScene() {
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
