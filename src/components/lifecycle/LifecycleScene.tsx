"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { STAGES } from "@/lib/lifecycle";
import { glyphFor } from "./glyphs";
import AgentRig from "./AgentRig";
import Payload from "./Payload";
import Pipeline from "./Pipeline";
import Platform from "./Platform";
import { lifecycleProgress } from "./progress";
import { BRAND, COOL, LAST, NODES, PATH, live, seeded, shown } from "./world";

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
    const progress = live.progress;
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
    if (baseLine.current) baseLine.current.opacity = (0.03 + near * 0.08 * strength) * shown();
    if (accentLine.current) {
      accentLine.current.opacity = (0.04 + near * 0.12 * strength) * shown();
    }

    // Each stage moves the way it works.
    group.current.rotation.y = Math.sin(time * 0.5 + index) * 0.28;
    group.current.rotation.z = stage === "iterate" ? -time * 0.5 : 0;
    group.current.position.y =
      stage === "deploy" ? Math.sin(time * 1.4) * 0.2 + 0.22 : 0;
    group.current.scale.setScalar(1.1);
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

const TRAIL = 110;

function Packet({ glow }: { glow: THREE.Texture }) {
  const head = useRef<THREE.Group>(null);
  const trail = useRef<THREE.BufferAttribute>(null);
  const dots = useRef<THREE.PointsMaterial>(null);
  const positions = useMemo(() => new Float32Array(TRAIL * 3), []);
  const point = useMemo(() => new THREE.Vector3(), []);
  const look = useMemo(() => new THREE.Vector3(), []);
  const sample = useMemo(() => new THREE.Vector3(), []);

  useFrame((state) => {
    const t = THREE.MathUtils.clamp(live.progress / LAST, 0, 1);
    const time = state.clock.elapsedTime;

    PATH.getPoint(t, point);
    head.current?.position.copy(point);
    head.current?.scale.setScalar((1 + Math.sin(time * 4) * 0.12) * shown());
    if (dots.current) dots.current.opacity = 0.7 * shown();

    if (trail.current) {
      const array = trail.current.array as Float32Array;
      for (let i = 0; i < TRAIL; i++) {
        PATH.getPoint(Math.max(0, t - i * 0.0007), sample);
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
    // Fast scrolling widens the lens and banks the camera a little.
    const lens = state.camera as THREE.PerspectiveCamera;
    lens.rotateZ(Math.sin(live.progress * 1.3) * 0.05 * live.speed);
    const fov = 55 + live.speed * 9;
    if (Math.abs(lens.fov - fov) > 0.05) {
      lens.fov = fov;
      lens.updateProjectionMatrix();
    }
  });

  return (
    <>
      <group ref={head}>
        <mesh>
          <sphereGeometry args={[0.055, 16, 16]} />
          <meshBasicMaterial color="#fff4ea" />
        </mesh>
        <sprite scale={[0.8, 0.8, 1]}>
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
          ref={dots}
          map={glow}
          color={BRAND}
          size={0.1}
          transparent
          opacity={0.7}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>
    </>
  );
}

function Stars({ glow }: { glow: THREE.Texture }) {
  const stars = useMemo(() => {
    const random = seeded(20261227);
    const count = window.innerWidth < 768 ? 250 : 600;
    const array = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      array[i * 3] = (random() - 0.5) * 34;
      array[i * 3 + 1] = (random() - 0.5) * 20;
      array[i * 3 + 2] = 10 - random() * (LAST * 7 + 24);
    }
    return array;
  }, []);

  return (
    <>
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

/* Reads the page once a frame and smooths it for everything in the scene. */
function Driver() {
  useFrame((_, delta) => {
    const step = Math.min(delta, 0.1);
    const target = lifecycleProgress();
    // How fast the page is moving, in stages a second: smoothed and capped.
    const speed = Math.min(1, Math.abs(target - live.progress) * 1.4);
    live.speed = THREE.MathUtils.damp(live.speed, speed < 0.04 ? 0 : speed, 4, step);
    live.progress = THREE.MathUtils.damp(live.progress, target, 3.5, step);
  });
  return null;
}

/* A ring that bursts outward each time the product arrives at a stage. */
function Arrival() {
  const ring = useRef<THREE.Mesh>(null);
  const hit = useRef({ stage: 0, at: -10, left: false });
  // While the scene exists, sound follows it rather than the page headings.
  useEffect(() => {
    document.documentElement.dataset.scene = "on";
    return () => void delete document.documentElement.dataset.scene;
  }, []);
  useFrame(({ clock, camera }) => {
    const mesh = ring.current;
    if (!mesh) return;
    const nearest = Math.round(live.progress);
    if (nearest !== hit.current.stage && Math.abs(live.progress - nearest) < 0.08) {
      hit.current = { stage: nearest, at: clock.elapsedTime, left: false };
      mesh.position.copy(NODES[nearest]);
      // SoundEffects plays the stage on the very frame the ring bursts.
      window.dispatchEvent(new CustomEvent("stage-arrive", { detail: nearest }));
    } else if (!hit.current.left && Math.abs(live.progress - hit.current.stage) > 0.3) {
      hit.current.left = true;
      window.dispatchEvent(new Event("stage-leave"));
    }
    const age = (clock.elapsedTime - hit.current.at) / 1.3;
    mesh.visible = age < 1 && hit.current.stage > 0;
    if (!mesh.visible) return;
    mesh.quaternion.copy(camera.quaternion);
    mesh.scale.setScalar(0.4 + (1 - Math.pow(1 - age, 3)) * 4.2);
    (mesh.material as THREE.MeshBasicMaterial).opacity = 0.55 * (1 - age) * (1 - age);
  });
  return (
    <mesh ref={ring} visible={false}>
      <ringGeometry args={[0.985, 1, 96]} />
      <meshBasicMaterial
        color={BRAND}
        transparent
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </mesh>
  );
}

/* A device that cannot hold ~40fps drops to native resolution and half the
 * particles. One way only, so quality never flickers back and forth. */
function Governor({ onSlow }: { onSlow: () => void }) {
  const sample = useRef({ frames: 0, time: 0, done: false });
  useFrame((state, delta) => {
    const window_ = sample.current;
    if (window_.done || state.clock.elapsedTime < 1.5) return;
    window_.frames += 1;
    window_.time += Math.min(delta, 0.1);
    if (window_.frames < 90) return;
    if (window_.time / window_.frames > 1 / 40) {
      window_.done = true;
      state.setDpr(1);
      onSlow();
    }
    window_.frames = 0;
    window_.time = 0;
  });
  return null;
}

function World({ particles }: { particles: number }) {
  const glow = useGlowTexture();
  const [slow, setSlow] = useState(false);
  useEffect(() => () => glow.dispose(), [glow]);

  return (
    <>
      <Driver />
      <Governor onSlow={() => setSlow(true)} />
      <fog attach="fog" args={["#0a0a0a", 9, 30]} />
      <Stars glow={glow} />
      <Pipeline />
      {STAGES.map((span, index) => (
        <StageNode key={span.id} index={index} />
      ))}
      <Payload count={slow ? Math.round(particles / 2) : particles} halo={!slow} />
      <Arrival />
      <Platform />
      <AgentRig glow={glow} />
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
      <World particles={small ? 2400 : 9000} />
    </Canvas>
  );
}
