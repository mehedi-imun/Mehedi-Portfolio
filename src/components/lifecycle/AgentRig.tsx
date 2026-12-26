"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { STAGES, type Stage } from "@/lib/lifecycle";
import { BRAND, COOL, NODES, live, seeded, shown } from "./world";

/*
 * Agentic RAG, acted out at whichever stage is on screen. A query is run
 * against a small vector store (a real nearest-neighbour search over the points
 * drawn), the closest chunks light up and stream to the agent, and the agent
 * writes the result into the product.
 */
const STORE = 320;
const TOP_K = 5;
const CYCLE = 2.6; // seconds per query
const DOTS = 14; // per stream
const STREAMS = TOP_K + 1; // chunk -> agent, then agent -> product

const STORE_AT = new THREE.Vector3(-0.5, -1.75, 0.9);

function storePoints() {
  const random = seeded(4242);
  const out = new Float32Array(STORE * 3);
  for (let i = 0; i < STORE; i++) {
    // Even through a flattened ball.
    const radius = Math.cbrt(random());
    const theta = random() * Math.PI * 2;
    const phi = Math.acos(2 * random() - 1);
    out[i * 3] = radius * Math.sin(phi) * Math.cos(theta) * 1.5;
    out[i * 3 + 1] = radius * Math.cos(phi) * 0.7;
    out[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta) * 1.1;
  }
  return out;
}

/** Indices of the k stored points closest to the query. */
function nearest(points: Float32Array, query: THREE.Vector3, k: number) {
  const distance = (i: number) =>
    (points[i * 3] - query.x) ** 2 +
    (points[i * 3 + 1] - query.y) ** 2 +
    (points[i * 3 + 2] - query.z) ** 2;
  return Array.from({ length: STORE }, (_, i) => i)
    .sort((a, b) => distance(a) - distance(b))
    .slice(0, k);
}

/* The agent's card: what it is, what it is calling, what it retrieved. */
function label({ agent }: Stage) {
  const canvas = document.createElement("canvas");
  canvas.width = 720;
  canvas.height = 236;
  const context = canvas.getContext("2d")!;
  const sans = getComputedStyle(document.body).fontFamily;
  const mono = "ui-monospace, 'Cascadia Code', Consolas, monospace";

  const glass = context.createLinearGradient(0, 0, 0, 236);
  glass.addColorStop(0, "rgba(28,28,32,0.94)");
  glass.addColorStop(1, "rgba(10,10,12,0.94)");
  const edge = context.createLinearGradient(0, 0, 720, 236);
  edge.addColorStop(0, "rgba(255,145,77,0.9)");
  edge.addColorStop(0.4, "rgba(255,255,255,0.12)");
  edge.addColorStop(1, "rgba(255,255,255,0.12)");
  context.fillStyle = glass;
  context.strokeStyle = edge;
  context.lineWidth = 2.5;
  context.beginPath();
  context.roundRect(2, 2, 716, 232, 28);
  context.fill();
  context.stroke();

  context.fillStyle = BRAND;
  context.beginPath();
  context.arc(46, 58, 9, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = "#ffffff";
  context.font = `600 42px ${sans}`;
  context.fillText(agent.name, 72, 73);
  context.fillStyle = "#ffb184";
  context.font = `30px ${mono}`;
  context.fillText(`> ${agent.call}`, 36, 134);

  context.fillStyle = "rgba(255,255,255,0.12)";
  context.fillRect(36, 164, 648, 2);
  context.fillStyle = "#9aa4b8";
  context.font = `25px ${mono}`;
  context.fillText("RAG", 36, 206);
  context.textAlign = "right";
  context.fillText(`top ${TOP_K} chunks retrieved`, 684, 206);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

export default function AgentRig({ glow }: { glow: THREE.Texture }) {
  const rig = useRef<THREE.Group>(null);
  const agent = useRef<THREE.Group>(null);
  const core = useRef<THREE.Group>(null);
  const tag = useRef<THREE.Sprite>(null);
  const store = useRef<THREE.Points>(null);
  const hits = useRef<THREE.Points>(null);
  const links = useRef<THREE.LineSegments>(null);
  const streams = useRef<THREE.Points>(null);
  const state = useRef({
    round: -1,
    stage: -1,
    found: [] as number[],
    query: new THREE.Vector3(),
  });

  const data = useMemo(
    () => ({
      store: storePoints(),
      hits: new Float32Array(TOP_K * 3),
      links: new Float32Array(TOP_K * 6),
      streams: new Float32Array(STREAMS * DOTS * 3),
    }),
    [],
  );
  const labels = useMemo(() => STAGES.map(label), []);
  const shell = useMemo(
    () => new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(0.34, 0)),
    [],
  );
  const random = useMemo(() => seeded(99), []);

  useEffect(
    () => () => {
      shell.dispose();
      labels.forEach((texture) => texture.dispose());
    },
    [shell, labels],
  );

  useFrame(({ clock, size }) => {
    if (!rig.current || !agent.current || !core.current || !tag.current) return;
    if (!store.current || !hits.current || !links.current || !streams.current) return;

    const stage = Math.round(live.progress);
    // Present at a stage, gone while the product is in flight between two.
    const presence =
      stage === 0 ? 0 : Math.max(0, 1 - Math.abs(live.progress - stage) * 1.8) * shown();
    rig.current.visible = presence > 0.01;
    if (!rig.current.visible) return;
    rig.current.position.copy(NODES[stage]);

    const now = clock.elapsedTime;
    const memo = state.current;
    const round = Math.floor(now / CYCLE);
    const phase = (now / CYCLE) % 1;

    if (stage !== memo.stage) {
      memo.stage = stage;
      const material = tag.current.material;
      material.map = labels[stage];
      material.needsUpdate = true;
    }

    // A new query: search the store, remember what came back.
    if (round !== memo.round) {
      memo.round = round;
      memo.query.set((random() - 0.5) * 2.2, (random() - 0.5) * 0.9, (random() - 0.5) * 1.4);
      memo.found = nearest(data.store, memo.query, TOP_K);
    }

    // The agent circles its product.
    const orbit = now * 0.45 + stage;
    // A narrow screen has no room to the sides, or for the name.
    const wide = size.width >= 1024;
    agent.current.position.set(
      wide ? 0.3 + Math.cos(orbit) * 1.6 : Math.cos(orbit) * 0.6,
      Math.sin(orbit) * 0.25 + 1.45,
      0.8 + Math.sin(orbit) * 0.6,
    );
    tag.current.visible = wide;
    core.current.rotation.set(now * 0.8, now * 1.1, 0);
    core.current.scale.setScalar(1 + Math.max(0, Math.sin((phase - 0.55) * 9)) * 0.25);

    const hitArray = hits.current.geometry.attributes.position;
    const linkArray = links.current.geometry.attributes.position;
    const streamArray = streams.current.geometry.attributes.position;
    const from = new THREE.Vector3();
    const reach = Math.min(1, phase / 0.3); // links grow out from the query

    memo.found.forEach((index, i) => {
      from.fromArray(data.store, index * 3).add(STORE_AT);
      hitArray.setXYZ(i, from.x, from.y, from.z);
      linkArray.setXYZ(i * 2, memo.query.x + STORE_AT.x, memo.query.y + STORE_AT.y, memo.query.z + STORE_AT.z);
      linkArray.setXYZ(
        i * 2 + 1,
        THREE.MathUtils.lerp(memo.query.x + STORE_AT.x, from.x, reach),
        THREE.MathUtils.lerp(memo.query.y + STORE_AT.y, from.y, reach),
        THREE.MathUtils.lerp(memo.query.z + STORE_AT.z, from.z, reach),
      );
    });

    // Retrieval flows up to the agent, then generation flows into the product.
    const target = agent.current.position;
    for (let s = 0; s < STREAMS; s++) {
      const writing = s === TOP_K;
      const start = writing
        ? target
        : from.fromArray(data.store, (memo.found[s] ?? 0) * 3).add(STORE_AT);
      const endX = writing ? 0 : target.x;
      const endY = writing ? 0 : target.y;
      const endZ = writing ? 0 : target.z;
      const begin = writing ? 0.6 : 0.25 + s * 0.02;
      const head = (phase - begin) / 0.35;
      for (let d = 0; d < DOTS; d++) {
        const t = head - d * 0.028;
        // Off screen until it is this dot's turn.
        const live_ = t > 0 && t < 1;
        const arc = Math.sin(t * Math.PI) * (writing ? 0.7 : 1.1);
        streamArray.setXYZ(
          s * DOTS + d,
          live_ ? start.x + (endX - start.x) * t + arc * (writing ? 0 : -0.6) : 0,
          live_ ? start.y + (endY - start.y) * t + (writing ? arc : 0) : 999,
          live_ ? start.z + (endZ - start.z) * t + arc * 0.5 : 0,
        );
      }
    }
    hitArray.needsUpdate = linkArray.needsUpdate = streamArray.needsUpdate = true;

    store.current.rotation.y = Math.sin(now * 0.25) * 0.12;
    const fade = (object: THREE.Points | THREE.LineSegments, opacity: number) => {
      (object.material as THREE.Material).opacity = opacity * presence;
    };
    fade(store.current, 0.85);
    fade(hits.current, 0.55 + Math.sin(now * 9) * 0.25);
    fade(links.current, 0.75 * (1 - Math.max(0, phase - 0.7) / 0.3));
    fade(streams.current, 0.95);
    tag.current.material.opacity = presence;
    core.current.children.forEach((child) => {
      const material = (child as THREE.LineSegments).material as THREE.Material;
      material.opacity = presence;
    });
  });

  const dots = {
    map: glow,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  } as const;

  return (
    <group ref={rig} visible={false}>
      <points ref={store} position={STORE_AT}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[data.store, 3]} />
        </bufferGeometry>
        <pointsMaterial {...dots} color={COOL} size={0.09} />
      </points>
      <points ref={hits} frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[data.hits, 3]} />
        </bufferGeometry>
        <pointsMaterial {...dots} color="#ffd2ad" size={0.3} />
      </points>
      <lineSegments ref={links} frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[data.links, 3]} />
        </bufferGeometry>
        <lineBasicMaterial color={BRAND} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
      </lineSegments>
      <points ref={streams} frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[data.streams, 3]} />
        </bufferGeometry>
        <pointsMaterial {...dots} color={BRAND} size={0.11} />
      </points>
      <group ref={agent}>
        <group ref={core}>
          <lineSegments geometry={shell}>
            <lineBasicMaterial color="#fff1e4" transparent />
          </lineSegments>
          <lineSegments geometry={shell} scale={1.55}>
            <lineBasicMaterial color={BRAND} transparent />
          </lineSegments>
        </group>
        {/* Travels with its agent. */}
        <sprite ref={tag} renderOrder={10} position={[0, -1, 0.4]} scale={[2.8, 0.92, 1]}>
          <spriteMaterial transparent depthWrite={false} depthTest={false} />
        </sprite>
        <sprite scale={[1.3, 1.3, 1]}>
          <spriteMaterial {...dots} color={BRAND} opacity={0.6} />
        </sprite>
      </group>
    </group>
  );
}
