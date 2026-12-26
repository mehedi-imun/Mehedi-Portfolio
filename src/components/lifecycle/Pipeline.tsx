"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { BRAND, COOL, LAST, PATH, live, shown } from "./world";

/* The route between stages: pulses run along it, lit once the work has passed. */
const vertexShader = /* glsl */ `
  attribute float along;
  uniform float uDone;
  uniform float uTime;
  uniform float uScale;
  varying float vDone;
  varying float vPulse;

  void main() {
    vDone = step(along, uDone);
    vPulse = pow(fract(along * 28.0 - uTime * 0.6), 5.0);
    vec4 view = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * view;
    gl_PointSize = uScale * (0.7 + vPulse * 1.8) / -view.z;
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uCool;
  uniform vec3 uBrand;
  uniform float uShow;
  varying float vDone;
  varying float vPulse;

  void main() {
    float disc = smoothstep(0.5, 0.05, length(gl_PointCoord - 0.5));
    gl_FragColor = vec4(mix(uCool, uBrand, vDone), disc * (0.2 + vPulse * 0.7) * uShow);
  }
`;

const COUNT = 520;

export default function Pipeline() {
  const height = useThree((state) => state.size.height);
  const dpr = useThree((state) => state.viewport.dpr);

  const geometry = useMemo(() => {
    const built = new THREE.BufferGeometry().setFromPoints(
      Array.from({ length: COUNT }, (_, i) => PATH.getPoint(i / (COUNT - 1))),
    );
    built.setAttribute(
      "along",
      new THREE.BufferAttribute(
        Float32Array.from({ length: COUNT }, (_, i) => i / (COUNT - 1)),
        1,
      ),
    );
    return built;
  }, []);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader,
        fragmentShader,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uDone: { value: 0 },
          uShow: { value: 0 },
          uTime: { value: 0 },
          uScale: { value: 40 },
          uCool: { value: new THREE.Color(COOL) },
          uBrand: { value: new THREE.Color(BRAND) },
        },
      }),
    [],
  );

  useEffect(() => () => geometry.dispose(), [geometry]);
  useEffect(() => () => material.dispose(), [material]);

  const points = useRef<THREE.Points>(null);
  useFrame(({ clock }) => {
    if (!points.current) return;
    const { uniforms } = points.current.material as THREE.ShaderMaterial;
    uniforms.uShow.value = shown();
    uniforms.uDone.value = live.progress / LAST;
    uniforms.uTime.value = clock.elapsedTime;
    uniforms.uScale.value = height * dpr * 0.05;
  });

  return <points ref={points} geometry={geometry} material={material} frustumCulled={false} />;
}
