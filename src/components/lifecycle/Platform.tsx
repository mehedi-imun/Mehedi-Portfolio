"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { BRAND, COOL, NODES, live, shown } from "./world";

/*
 * The stage floor: the hero's dial, laid flat under whatever is being built.
 * Thin rings, a tick scale and one bright arc, turning against each other.
 */
function circle(radius: number, from = 0, to = Math.PI * 2, steps = 160) {
  return new THREE.BufferGeometry().setFromPoints(
    Array.from({ length: steps + 1 }, (_, i) => {
      const a = from + ((to - from) * i) / steps;
      return new THREE.Vector3(Math.cos(a) * radius, Math.sin(a) * radius, 0);
    }),
  );
}

function ticks(radius: number, count: number) {
  return new THREE.BufferGeometry().setFromPoints(
    Array.from({ length: count }, (_, i) => {
      const a = (i / count) * Math.PI * 2;
      // Every tenth tick is longer, like an instrument scale.
      const length = i % 10 === 0 ? 0.24 : 0.09;
      return [radius, radius + length].map(
        (r) => new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, 0),
      );
    }).flat(),
  );
}

export default function Platform() {
  const rig = useRef<THREE.Group>(null);
  const scale = useRef<THREE.Group>(null);
  const sweep = useRef<THREE.Group>(null);

  const parts = useMemo(() => {
    const line = (color: string, opacity: number) =>
      new THREE.LineBasicMaterial({
        color,
        opacity,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        userData: { opacity },
      });
    return {
      outer: new THREE.Line(circle(3), line(COOL, 0.22)),
      inner: new THREE.Line(circle(2.2), line(COOL, 0.12)),
      core: new THREE.Line(circle(0.9), line(BRAND, 0.3)),
      scale: new THREE.LineSegments(ticks(2.7, 120), line(COOL, 0.3)),
      arc: new THREE.Line(circle(3, 0, Math.PI * 0.4, 60), line(BRAND, 0.95)),
      echo: new THREE.Line(circle(2.2, Math.PI, Math.PI * 1.25, 40), line(BRAND, 0.55)),
    };
  }, []);

  useEffect(
    () => () =>
      Object.values(parts).forEach((part) => {
        part.geometry.dispose();
        part.material.dispose();
      }),
    [parts],
  );

  useFrame(({ clock }) => {
    if (!rig.current || !scale.current || !sweep.current) return;
    const stage = Math.round(live.progress);
    const presence =
      stage === 0 ? 0 : Math.max(0, 1 - Math.abs(live.progress - stage) * 1.8) * shown();
    rig.current.visible = presence > 0.01;
    if (!rig.current.visible) return;

    rig.current.position.copy(NODES[stage]).y -= 2.15;
    // Opens out as the product lands on it.
    rig.current.scale.setScalar(0.7 + presence * 0.3);
    scale.current.rotation.z = clock.elapsedTime * 0.06;
    sweep.current.rotation.z = -clock.elapsedTime * 0.55;
    rig.current.traverse((object) => {
      const material = (object as THREE.Line).material as THREE.Material | undefined;
      if (material) material.opacity = material.userData.opacity * presence;
    });
  });

  return (
    <group ref={rig} visible={false} rotation={[-Math.PI / 2 + 0.3, 0, 0]}>
      <primitive object={parts.outer} />
      <primitive object={parts.inner} />
      <primitive object={parts.core} />
      <group ref={scale}>
        <primitive object={parts.scale} />
      </group>
      <group ref={sweep}>
        <primitive object={parts.arc} />
        <primitive object={parts.echo} />
      </group>
    </group>
  );
}
