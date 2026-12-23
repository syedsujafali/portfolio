import serifFontUrl from "@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff?url";
import { ContactShadows, Environment, Lightformer, Stars, Text, useGLTF } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import type { MotionValue } from "motion/react";
import { Component, type ReactNode, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { siWipro } from "simple-icons";
import * as THREE from "three";

export type OfficeStageId = "gaman" | "formidium" | "birlasoft" | "wipro";

interface StageTheme {
  company: string;
  subtitle: string;
  badge: string;
  accent: string;
}

const STAGE_THEMES: Record<OfficeStageId, StageTheme> = {
  gaman: {
    company: "GAMAN Software",
    subtitle: "Database Administrator · 2015 – 2021",
    badge: "Stage 01 · Foundation",
    accent: "#fbbf24",
  },
  formidium: {
    company: "Formidium",
    subtitle: "DBA Team Lead · 2021 – 2022",
    badge: "Stage 02 · Leadership",
    accent: "#a78bfa",
  },
  birlasoft: {
    company: "Birlasoft",
    subtitle: "Lead Database Administrator · 2021 – 2023",
    badge: "Stage 03 · Enterprise Lead",
    accent: "#fb7185",
  },
  wipro: {
    company: "Wipro",
    subtitle: "Software Engineer · 2022 – Present",
    badge: "Present · Active Role",
    accent: "#34d399",
  },
};

const MODEL_URL = "/models/office-desk-rows.glb";
const KEEP_FURNITURE = new Set([
  "Desk_36",
  "Monitor_37",
  "Office_Chair_38",
  "Filing_Cabinet_50",
  "Filing_Cabinet_51",
  "Filing_Cabinet_52",
  "Filing_Cabinet_53",
  "Fig_54",
  "Fig_55",
  "Rubber_Plant_56",
  "Water_Cooler_57",
]);
const FURNITURE_PREFIX =
  /^(Desk|Monitor|Office_Chair|Photocopier|Copier_Table|Filing_Cabinet|Fig|Rubber_Plant|Water_Cooler)_/;

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/** Procedural CanvasTexture rendering a live database administration console with an animated cursor. */
function drawDatabaseScreen(
  ctx: CanvasRenderingContext2D,
  accent: string,
  company: string,
  tick: number,
) {
  ctx.fillStyle = "#090d16";
  ctx.fillRect(0, 0, 512, 320);

  // Top window bar
  ctx.fillStyle = "#111827";
  ctx.fillRect(0, 0, 512, 34);
  ctx.fillStyle = accent;
  ctx.fillRect(0, 32, 512, 2);

  ctx.fillStyle = "#e2e8f0";
  ctx.font = "bold 13px monospace";
  ctx.fillText(`DB_ADMIN // ${company.toUpperCase()}`, 14, 22);

  ctx.fillStyle = tick % 2 === 0 ? "#34d399" : "#10b981";
  ctx.font = "bold 11px monospace";
  ctx.fillText("● PRIMARY SYNCED", 376, 22);

  // Left panel: SQL & MongoDB queries
  ctx.fillStyle = "#0f172a";
  ctx.fillRect(14, 48, 292, 168);
  ctx.strokeStyle = "#1e293b";
  ctx.strokeRect(14, 48, 292, 168);

  const lines = [
    { c: "#94a3b8", t: "-- Oracle GoldenGate + MongoDB" },
    { c: "#38bdf8", t: "SELECT node, lag_ms, status" },
    { c: "#38bdf8", t: "FROM db_replication_clusters" },
    { c: "#c084fc", t: "WHERE health = 'OPTIMAL';" },
    { c: "#34d399", t: "> 4 replicas | 0.2ms lag | OK" },
    { c: "#fbbf24", t: "db.telemetry.aggregate([...])" },
    { c: "#34d399", t: tick % 2 === 0 ? "> 99.99% uptime verified _" : "> 99.99% uptime verified" },
  ];
  ctx.font = "12px monospace";
  lines.forEach((line, idx) => {
    ctx.fillStyle = line.c;
    ctx.fillText(line.t, 24, 72 + idx * 20);
  });

  // Right panel: Cluster metrics
  ctx.fillStyle = "#0f172a";
  ctx.fillRect(318, 48, 180, 168);
  ctx.strokeStyle = "#1e293b";
  ctx.strokeRect(318, 48, 180, 168);

  ctx.fillStyle = "#94a3b8";
  ctx.font = "bold 11px monospace";
  ctx.fillText("CLUSTER IOPS", 330, 70);

  const baseBars = [0.68, 0.85, 0.72, 0.94, 0.79, 0.88, 0.92];
  baseBars.forEach((h, i) => {
    const pulse = Math.sin(tick * 0.9 + i) * 0.08;
    const bx = 332 + i * 22;
    const bh = Math.min(1, Math.max(0.25, h + pulse)) * 92;
    ctx.fillStyle = i % 2 === 0 ? accent : "#38bdf8";
    ctx.fillRect(bx, 186 - bh, 14, bh);
  });

  // Bottom status bar: Schema & tables
  ctx.fillStyle = "#0f172a";
  ctx.fillRect(14, 228, 484, 76);
  ctx.strokeStyle = "#1e293b";
  ctx.strokeRect(14, 228, 484, 76);

  ctx.fillStyle = accent;
  ctx.font = "bold 11px monospace";
  ctx.fillText("ENGINES: ORACLE DB  |  MONGODB  |  SQL SERVER  |  ELASTICSEARCH", 26, 254);
  ctx.fillStyle = "#cbd5e1";
  ctx.font = "11px monospace";
  ctx.fillText("SHARDING: ACTIVE   REPLICATION: GOLDENGATE   BACKUP: VERIFIED", 26, 280);
}

/** Realistic lived-in desk props: lamp (auto-lit at evening/night), coffee mug with steam, notebook, headphones & succulent. */
function RealisticDeskProps({
  position,
  scale,
  scrollProgress,
  reducedMotion,
}: {
  position: [number, number, number];
  scale: number;
  scrollProgress?: MotionValue<number>;
  reducedMotion: boolean;
}) {
  const lampLightRef = useRef<THREE.PointLight>(null);
  const bulbMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const steamRefs = useRef<(THREE.Mesh | null)[]>([]);

  useFrame((state) => {
    const p = scrollProgress && !reducedMotion ? scrollProgress.get() : 0;
    // Turn on warm desk lamp smoothly as evening approaches night
    const lampStrength = smoothstep(0.35, 0.72, p);
    if (lampLightRef.current) {
      lampLightRef.current.intensity = lampStrength * 2.2;
    }
    if (bulbMatRef.current) {
      bulbMatRef.current.emissiveIntensity = 0.15 + lampStrength * 2.4;
    }

    // Gentle rising coffee steam
    if (!reducedMotion) {
      const t = state.clock.elapsedTime;
      steamRefs.current.forEach((mesh, idx) => {
        if (!mesh) return;
        const cycle = (t * 0.45 + idx * 0.33) % 1;
        mesh.position.y = 0.11 + cycle * 0.13;
        mesh.position.x = -0.36 + Math.sin(t * 2 + idx) * 0.012;
        mesh.scale.setScalar(0.7 + cycle * 0.8);
        const mat = mesh.material as THREE.MeshBasicMaterial;
        mat.opacity = (1 - cycle) * 0.28;
      });
    }
  });

  steamRefs.current = [];

  return (
    <group position={position} scale={scale}>
      {/* Articulated Architect Desk Lamp (left rear corner) */}
      <group position={[-0.48, 0, 0.12]}>
        <mesh position={[0, 0.01, 0]} castShadow>
          <cylinderGeometry args={[0.065, 0.072, 0.02, 20]} />
          <meshStandardMaterial color="#1e293b" metalness={0.75} roughness={0.25} />
        </mesh>
        <mesh position={[0, 0.15, -0.02]} rotation={[-0.22, 0, 0]} castShadow>
          <cylinderGeometry args={[0.01, 0.01, 0.28, 12]} />
          <meshStandardMaterial color="#334155" metalness={0.8} roughness={0.22} />
        </mesh>
        <mesh position={[0.05, 0.31, 0.05]} rotation={[0.45, 0, -0.35]} castShadow>
          <cylinderGeometry args={[0.009, 0.009, 0.22, 12]} />
          <meshStandardMaterial color="#334155" metalness={0.8} roughness={0.22} />
        </mesh>
        {/* Lamp Shade */}
        <mesh position={[0.1, 0.36, 0.11]} rotation={[0.45, 0, -0.25]} castShadow>
          <coneGeometry args={[0.065, 0.095, 20, 1, true]} />
          <meshStandardMaterial color="#0f172a" metalness={0.65} roughness={0.3} side={THREE.DoubleSide} />
        </mesh>
        {/* Warm Lamp Bulb */}
        <mesh position={[0.1, 0.33, 0.11]}>
          <sphereGeometry args={[0.022, 12, 12]} />
          <meshStandardMaterial
            ref={bulbMatRef}
            color="#fef3c7"
            emissive="#fbbf24"
            emissiveIntensity={0.2}
          />
        </mesh>
        <pointLight ref={lampLightRef} position={[0.1, 0.3, 0.11]} color="#fde68a" intensity={0} distance={2.5} />
      </group>

      {/* Ceramic Coffee Mug + Steam */}
      <group position={[-0.36, 0, -0.06]}>
        <mesh position={[0, 0.045, 0]} castShadow>
          <cylinderGeometry args={[0.036, 0.032, 0.09, 20]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.2} metalness={0.05} />
        </mesh>
        <mesh position={[0, 0.082, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.031, 18]} />
          <meshStandardMaterial color="#3e2723" roughness={0.15} />
        </mesh>
        <mesh position={[-0.036, 0.045, 0]} rotation={[0, 0, Math.PI / 2]}>
          <torusGeometry args={[0.02, 0.005, 8, 16, Math.PI]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.2} />
        </mesh>
      </group>
      {[0, 1, 2].map((idx) => (
        <mesh
          key={idx}
          ref={(el) => {
            if (el) steamRefs.current.push(el);
          }}
          position={[-0.36, 0.11 + idx * 0.04, -0.06]}
        >
          <sphereGeometry args={[0.014, 10, 10]} />
          <meshBasicMaterial color="#e2e8f0" transparent opacity={0.2} depthWrite={false} />
        </mesh>
      ))}

      {/* Notebook & Pen (right side near mouse) */}
      <group position={[0.42, 0.008, -0.05]} rotation={[0, -0.18, 0]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.14, 0.014, 0.19]} />
          <meshStandardMaterial color="#1e293b" roughness={0.75} />
        </mesh>
        <mesh position={[0, 0.008, 0]}>
          <boxGeometry args={[0.132, 0.002, 0.182]} />
          <meshStandardMaterial color="#f1f5f9" roughness={0.85} />
        </mesh>
        <mesh position={[0.04, 0.014, 0.01]} rotation={[Math.PI / 2, 0, 0.25]} castShadow>
          <cylinderGeometry args={[0.004, 0.004, 0.13, 10]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.8} roughness={0.2} />
        </mesh>
      </group>

      {/* Over-Ear Headphones resting on right rear desk */}
      <group position={[0.45, 0.025, 0.14]} rotation={[Math.PI / 2 - 0.1, 0.3, 0]}>
        <mesh>
          <torusGeometry args={[0.065, 0.009, 10, 24, Math.PI]} />
          <meshStandardMaterial color="#18181b" roughness={0.4} metalness={0.3} />
        </mesh>
        <mesh position={[-0.065, 0, 0]} rotation={[0, Math.PI / 2, 0]} castShadow>
          <cylinderGeometry args={[0.026, 0.026, 0.022, 16]} />
          <meshStandardMaterial color="#27272a" roughness={0.5} />
        </mesh>
        <mesh position={[0.065, 0, 0]} rotation={[0, Math.PI / 2, 0]} castShadow>
          <cylinderGeometry args={[0.026, 0.026, 0.022, 16]} />
          <meshStandardMaterial color="#27272a" roughness={0.5} />
        </mesh>
      </group>

      {/* Small Potted Succulent */}
      <group position={[0.54, 0, 0.02]}>
        <mesh position={[0, 0.032, 0]} castShadow>
          <cylinderGeometry args={[0.035, 0.026, 0.065, 16]} />
          <meshStandardMaterial color="#d97706" roughness={0.75} />
        </mesh>
        <mesh position={[0, 0.075, 0]} castShadow>
          <dodecahedronGeometry args={[0.036, 0]} />
          <meshStandardMaterial color="#15803d" roughness={0.7} />
        </mesh>
      </group>
    </group>
  );
}

/** Crisp architectural wall plaque texture with each company's official brand styling. */
function createWallLogoTexture(stage: OfficeStageId): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 768;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    // Brushed dark architectural glass backing
    ctx.fillStyle = "#101423";
    ctx.fillRect(0, 0, 768, 256);

    const accent = STAGE_THEMES[stage].accent;
    ctx.strokeStyle = accent;
    ctx.lineWidth = 6;
    ctx.strokeRect(10, 10, 748, 236);

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    if (stage === "wipro") {
      // Exact official Wipro SVG vector from simple-icons (viewBox 0 0 24 24)
      ctx.save();
      ctx.translate(224, 38);
      ctx.scale(13.3, 7.6);
      ctx.fillStyle = "#ffffff";
      ctx.fill(new Path2D(siWipro.path));
      ctx.restore();
    } else if (stage === "birlasoft") {
      ctx.fillStyle = "#e11d48";
      ctx.font = "bold 84px sans-serif";
      ctx.fillText("birlasoft", 384, 128);
    } else if (stage === "formidium") {
      ctx.fillStyle = "#60a5fa";
      ctx.font = "bold 70px monospace";
      ctx.fillText("FORMIDIUM", 384, 128);
    } else {
      ctx.fillStyle = "#fbbf24";
      ctx.font = "bold 78px serif";
      ctx.fillText("GAMAN", 384, 108);
      ctx.fillStyle = "#cbd5e1";
      ctx.font = "600 22px monospace";
      ctx.fillText("SOFTWARE SOLUTIONS", 384, 168);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

interface WorkerProps {
  chairPos: THREE.Vector3;
  monitorPos: THREE.Vector3;
  unitScale: number;
  accent: string;
  reducedMotion: boolean;
}

/** Realistic, articulated 3D software engineer seated on the office chair, typing at the desk. */
function SeatedWorker({ chairPos, monitorPos, unitScale, accent, reducedMotion }: WorkerProps) {
  const torsoRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const leftShoulderRef = useRef<THREE.Group>(null);
  const rightShoulderRef = useRef<THREE.Group>(null);
  const leftForearmRef = useRef<THREE.Group>(null);
  const rightForearmRef = useRef<THREE.Group>(null);

  const yaw = useMemo(() => {
    return Math.atan2(monitorPos.x - chairPos.x, monitorPos.z - chairPos.z);
  }, [chairPos, monitorPos]);

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.elapsedTime;

    if (torsoRef.current) {
      torsoRef.current.rotation.x = 0.12 + Math.sin(t * 1.8) * 0.018;
    }
    if (headRef.current) {
      headRef.current.rotation.y = Math.sin(t * 0.75) * 0.07;
      headRef.current.rotation.x = 0.08 + Math.sin(t * 1.5) * 0.018;
    }
    if (leftForearmRef.current) {
      // Left hand typing gently on the keyboard
      leftForearmRef.current.rotation.x = 0.02 + Math.sin(t * 12) * 0.035;
      leftForearmRef.current.rotation.y = -0.06 + Math.sin(t * 4.5) * 0.03;
    }
    if (rightForearmRef.current) {
      // Right hand resting on and subtly gliding the mouse
      rightForearmRef.current.rotation.x = 0.02 + Math.sin(t * 2.2) * 0.012;
      rightForearmRef.current.rotation.y = -0.04 + Math.sin(t * 1.9) * 0.045;
    }
    if (leftShoulderRef.current) {
      leftShoulderRef.current.rotation.x = -0.32 + Math.sin(t * 6) * 0.015;
    }
    if (rightShoulderRef.current) {
      rightShoulderRef.current.rotation.x = -0.32 + Math.cos(t * 2.2) * 0.01;
    }
  });

  const skinColor = "#d9a07e";
  const hairColor = "#1a1715";
  const shirtColor = "#243047";
  const pantsColor = "#161b26";
  const shoeColor = "#0d1017";

  return (
    <group position={[chairPos.x, chairPos.y, chairPos.z]} rotation={[0, yaw, 0]} scale={unitScale}>
      {/* Pelvis / Seated Hips */}
      <mesh position={[0, 0.48, -0.02]} castShadow receiveShadow>
        <boxGeometry args={[0.33, 0.13, 0.25]} />
        <meshStandardMaterial color={pantsColor} roughness={0.78} />
      </mesh>

      {/* Left & Right Thighs resting on seat */}
      {[-0.095, 0.095].map((xPos, i) => (
        <group key={i}>
          <mesh position={[xPos, 0.47, 0.19]} rotation={[Math.PI / 2 - 0.06, 0, 0]} castShadow>
            <capsuleGeometry args={[0.072, 0.29, 8, 16]} />
            <meshStandardMaterial color={pantsColor} roughness={0.78} />
          </mesh>
          {/* Knee joint */}
          <mesh position={[xPos, 0.44, 0.36]} castShadow>
            <sphereGeometry args={[0.07, 14, 14]} />
            <meshStandardMaterial color={pantsColor} roughness={0.78} />
          </mesh>
          {/* Lower leg */}
          <mesh position={[xPos, 0.24, 0.37]} rotation={[0.05, 0, 0]} castShadow>
            <capsuleGeometry args={[0.058, 0.31, 8, 16]} />
            <meshStandardMaterial color={pantsColor} roughness={0.78} />
          </mesh>
          {/* Sneaker / Dress Shoe */}
          <group position={[xPos, 0.045, 0.42]}>
            <mesh castShadow>
              <boxGeometry args={[0.095, 0.065, 0.19]} />
              <meshStandardMaterial color={shoeColor} roughness={0.45} metalness={0.1} />
            </mesh>
            <mesh position={[0, -0.028, 0.01]}>
              <boxGeometry args={[0.1, 0.018, 0.2]} />
              <meshStandardMaterial color="#e2e8f0" roughness={0.6} />
            </mesh>
          </group>
        </group>
      ))}

      {/* Upper Body */}
      <group ref={torsoRef} position={[0, 0.54, 0.01]}>
        {/* Lower Waist */}
        <mesh position={[0, 0.11, 0.01]} castShadow>
          <cylinderGeometry args={[0.145, 0.14, 0.2, 20]} />
          <meshStandardMaterial color={shirtColor} roughness={0.68} />
        </mesh>

        {/* Ribcage / Chest */}
        <mesh position={[0, 0.28, 0.01]} scale={[1.18, 1, 0.78]} castShadow>
          <capsuleGeometry args={[0.145, 0.2, 10, 20]} />
          <meshStandardMaterial color={shirtColor} roughness={0.66} />
        </mesh>

        {/* Shirt Collar & Neck */}
        <mesh position={[0, 0.44, 0.01]} castShadow>
          <cylinderGeometry args={[0.058, 0.068, 0.09, 16]} />
          <meshStandardMaterial color={skinColor} roughness={0.62} />
        </mesh>
        <mesh position={[0, 0.415, 0.02]} rotation={[0.18, 0, 0]} castShadow>
          <torusGeometry args={[0.075, 0.018, 10, 24]} />
          <meshStandardMaterial color="#f1f5f9" roughness={0.55} />
        </mesh>
        {/* Accent ID lanyard */}
        <mesh position={[0, 0.36, 0.09]} rotation={[0.35, 0, 0]}>
          <torusGeometry args={[0.09, 0.008, 8, 24]} />
          <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.45} />
        </mesh>

        {/* Detailed Head */}
        <group ref={headRef} position={[0, 0.56, 0.025]}>
          {/* Cranium / Face */}
          <mesh scale={[0.92, 1.06, 0.98]} castShadow>
            <sphereGeometry args={[0.115, 24, 24]} />
            <meshStandardMaterial color={skinColor} roughness={0.6} />
          </mesh>

          {/* Jawline / Chin */}
          <mesh position={[0, -0.05, 0.025]} scale={[0.82, 0.7, 0.85]} castShadow>
            <sphereGeometry args={[0.088, 18, 18]} />
            <meshStandardMaterial color={skinColor} roughness={0.62} />
          </mesh>

          {/* Ears */}
          {[-0.105, 0.105].map((ex, i) => (
            <mesh key={i} position={[ex, -0.005, -0.005]} scale={[0.45, 0.85, 0.65]} castShadow>
              <sphereGeometry args={[0.028, 12, 12]} />
              <meshStandardMaterial color={skinColor} roughness={0.65} />
            </mesh>
          ))}

          {/* Nose */}
          <mesh position={[0, -0.01, 0.112]} rotation={[0.25, 0, 0]} castShadow>
            <coneGeometry args={[0.016, 0.04, 10]} />
            <meshStandardMaterial color="#cf9472" roughness={0.6} />
          </mesh>

          {/* Eyes & Eyebrows */}
          {[-0.038, 0.038].map((ex, i) => (
            <group key={i} position={[ex, 0.018, 0.098]}>
              {/* Sclera */}
              <mesh scale={[1.1, 0.85, 0.6]}>
                <sphereGeometry args={[0.014, 12, 12]} />
                <meshStandardMaterial color="#f8fafc" roughness={0.2} />
              </mesh>
              {/* Iris */}
              <mesh position={[0, 0, 0.007]}>
                <sphereGeometry args={[0.008, 10, 10]} />
                <meshStandardMaterial color="#1e1b18" roughness={0.15} />
              </mesh>
              {/* Eyebrow */}
              <mesh position={[0, 0.024, 0.004]} rotation={[0, 0, i === 0 ? 0.08 : -0.08]}>
                <boxGeometry args={[0.028, 0.007, 0.008]} />
                <meshStandardMaterial color={hairColor} roughness={0.85} />
              </mesh>
            </group>
          ))}

          {/* Stylish Glasses Frame */}
          <group position={[0, 0.018, 0.11]}>
            <mesh position={[-0.038, 0, 0]}>
              <torusGeometry args={[0.022, 0.0032, 8, 20]} />
              <meshStandardMaterial color="#0f172a" metalness={0.7} roughness={0.2} />
            </mesh>
            <mesh position={[0.038, 0, 0]}>
              <torusGeometry args={[0.022, 0.0032, 8, 20]} />
              <meshStandardMaterial color="#0f172a" metalness={0.7} roughness={0.2} />
            </mesh>
            <mesh position={[0, 0.004, 0]}>
              <boxGeometry args={[0.032, 0.004, 0.004]} />
              <meshStandardMaterial color="#0f172a" metalness={0.7} roughness={0.2} />
            </mesh>
          </group>

          {/* Hair Volume (matte natural dark hair, no specular cap) */}
          <mesh position={[0, 0.045, -0.015]} scale={[0.96, 0.88, 1.02]} castShadow>
            <sphereGeometry args={[0.116, 22, 18, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
            <meshStandardMaterial color={hairColor} roughness={0.96} metalness={0} />
          </mesh>
          <mesh position={[0, 0.005, -0.064]} scale={[0.9, 0.92, 0.55]} castShadow>
            <sphereGeometry args={[0.095, 16, 14]} />
            <meshStandardMaterial color={hairColor} roughness={0.96} metalness={0} />
          </mesh>

          {/* Subtle Light Beard */}
          <mesh position={[0, -0.055, 0.03]} scale={[0.85, 0.65, 0.85]}>
            <sphereGeometry args={[0.088, 16, 12, 0, Math.PI * 2, Math.PI * 0.55, Math.PI * 0.45]} />
            <meshStandardMaterial color="#27221e" roughness={0.9} />
          </mesh>
        </group>

        {/* Left Shoulder, Arm, Forearm & Hand positioned directly onto the Keyboard */}
        <group ref={leftShoulderRef} position={[-0.205, 0.37, 0.03]}>
          <mesh castShadow>
            <sphereGeometry args={[0.056, 14, 14]} />
            <meshStandardMaterial color={shirtColor} roughness={0.66} />
          </mesh>
          <mesh position={[0, -0.105, 0.04]} rotation={[-0.3, 0, 0]} castShadow>
            <capsuleGeometry args={[0.045, 0.18, 8, 14]} />
            <meshStandardMaterial color={shirtColor} roughness={0.66} />
          </mesh>
          {/* Forearm & Hand resting on Keyboard */}
          <group ref={leftForearmRef} position={[0, -0.195, 0.09]}>
            <mesh position={[0.05, 0, 0.16]} rotation={[Math.PI / 2, 0, -0.25]} castShadow>
              <capsuleGeometry args={[0.035, 0.23, 8, 14]} />
              <meshStandardMaterial color={skinColor} roughness={0.62} />
            </mesh>
            {/* Wristwatch */}
            <mesh position={[0.085, 0, 0.255]} rotation={[Math.PI / 2, 0, -0.25]}>
              <cylinderGeometry args={[0.039, 0.039, 0.02, 16]} />
              <meshStandardMaterial color="#0f172a" metalness={0.65} roughness={0.3} />
            </mesh>
            {/* Hand resting directly on keyboard keys */}
            <mesh position={[0.105, -0.016, 0.36]} castShadow>
              <boxGeometry args={[0.064, 0.022, 0.082]} />
              <meshStandardMaterial color={skinColor} roughness={0.62} />
            </mesh>
          </group>
        </group>

        {/* Right Shoulder, Arm, Forearm & Hand positioned directly onto the Mouse */}
        <group ref={rightShoulderRef} position={[0.205, 0.37, 0.03]}>
          <mesh castShadow>
            <sphereGeometry args={[0.056, 14, 14]} />
            <meshStandardMaterial color={shirtColor} roughness={0.66} />
          </mesh>
          <mesh position={[0, -0.105, 0.04]} rotation={[-0.3, 0, 0]} castShadow>
            <capsuleGeometry args={[0.045, 0.18, 8, 14]} />
            <meshStandardMaterial color={shirtColor} roughness={0.66} />
          </mesh>
          {/* Forearm & Hand resting on Mouse */}
          <group ref={rightForearmRef} position={[0, -0.195, 0.09]}>
            <mesh position={[-0.012, 0, 0.16]} rotation={[Math.PI / 2, 0, 0.06]} castShadow>
              <capsuleGeometry args={[0.035, 0.23, 8, 14]} />
              <meshStandardMaterial color={skinColor} roughness={0.62} />
            </mesh>
            {/* Hand cupped directly on the mouse */}
            <mesh position={[-0.022, -0.014, 0.36]} castShadow>
              <boxGeometry args={[0.06, 0.024, 0.082]} />
              <meshStandardMaterial color={skinColor} roughness={0.62} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
}

interface DeskModelProps {
  stage: OfficeStageId;
  displayYear?: number | "Present";
  scrollProgress?: MotionValue<number>;
  reducedMotion: boolean;
}

const DAY_SKY = new THREE.Color("#93c5fd");
const EVENING_SKY = new THREE.Color("#fb923c");
const NIGHT_SKY = new THREE.Color("#090d1a");

const DAY_ZENITH = new THREE.Color("#1d4ed8");
const EVENING_ZENITH = new THREE.Color("#3b0764");
const NIGHT_ZENITH = new THREE.Color("#020617");

const DAY_HORIZON = new THREE.Color("#e0f2fe");
const EVENING_HORIZON = new THREE.Color("#fb923c");
const NIGHT_HORIZON = new THREE.Color("#0f172a");

const DAY_SUN = new THREE.Color("#fffbeb");
const EVENING_SUN = new THREE.Color("#fdba74");
const NIGHT_MOON = new THREE.Color("#60a5fa");

interface BuildingSpec {
  x: number;
  z: number;
  w: number;
  h: number;
  d: number;
  color: string;
}

const CITY_BUILDINGS: BuildingSpec[] = [
  // Behind the main back windows (+Z)
  { x: -9, z: 12, w: 2.8, h: 9, d: 2.6, color: "#1e293b" },
  { x: -5.2, z: 14, w: 3.2, h: 13, d: 3.0, color: "#334155" },
  { x: -1.4, z: 13, w: 2.6, h: 10.5, d: 2.5, color: "#1e293b" },
  { x: 2.4, z: 15, w: 3.5, h: 15, d: 3.2, color: "#0f172a" },
  { x: 6.2, z: 13, w: 2.8, h: 11, d: 2.6, color: "#334155" },
  { x: 10, z: 14, w: 3.0, h: 8.5, d: 2.8, color: "#1e293b" },
  // Behind the front windows (-Z)
  { x: -8, z: -12, w: 3.0, h: 10, d: 2.6, color: "#1e293b" },
  { x: -3.5, z: -14, w: 3.4, h: 14, d: 3.0, color: "#334155" },
  { x: 1.5, z: -13, w: 2.8, h: 11, d: 2.6, color: "#0f172a" },
  { x: 6.5, z: -14, w: 3.2, h: 9.5, d: 2.8, color: "#1e293b" },
  // Side skylines (-X and +X)
  { x: -13, z: -4, w: 2.8, h: 11, d: 3.2, color: "#1e293b" },
  { x: -14, z: 2, w: 3.2, h: 14, d: 3.0, color: "#334155" },
  { x: -13, z: 7, w: 2.6, h: 9.5, d: 2.8, color: "#0f172a" },
  { x: 13, z: -3, w: 3.0, h: 12, d: 3.0, color: "#334155" },
  { x: 14, z: 3, w: 3.4, h: 15, d: 3.2, color: "#1e293b" },
  { x: 13, z: 8, w: 2.8, h: 10, d: 2.8, color: "#0f172a" },
];

/** Realistic outdoor sky dome, sun/moon, drifting clouds, stars, and 3D city skyline outside the windows. */
function OutdoorEnvironment({
  scrollProgress,
  reducedMotion,
}: {
  scrollProgress?: MotionValue<number>;
  reducedMotion: boolean;
}) {
  const cloudsRef = useRef<THREE.Group>(null);
  const sunMeshRef = useRef<THREE.Mesh>(null);
  const starsGroupRef = useRef<THREE.Group>(null);
  const windowMatsRef = useRef<THREE.MeshStandardMaterial[]>([]);

  const skyShader = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: {
          uTopColor: { value: DAY_ZENITH.clone() },
          uBottomColor: { value: DAY_HORIZON.clone() },
        },
        vertexShader: `
          varying vec3 vWorldPosition;
          void main() {
            vec4 worldPosition = modelMatrix * vec4(position, 1.0);
            vWorldPosition = worldPosition.xyz;
            gl_Position = projectionMatrix * viewMatrix * worldPosition;
          }
        `,
        fragmentShader: `
          uniform vec3 uTopColor;
          uniform vec3 uBottomColor;
          varying vec3 vWorldPosition;
          void main() {
            float h = normalize(vWorldPosition).y;
            float factor = pow(max(h + 0.12, 0.0), 0.65);
            gl_FragColor = vec4(mix(uBottomColor, uTopColor, clamp(factor, 0.0, 1.0)), 1.0);
          }
        `,
      }),
    [],
  );

  useEffect(() => {
    return () => {
      skyShader.dispose();
    };
  }, [skyShader]);

  useFrame((state, delta) => {
    const p = scrollProgress && !reducedMotion ? scrollProgress.get() : 0;

    // Update Sky Dome gradient (Day -> Evening Sunset -> Night)
    if (p < 0.45) {
      const t = smoothstep(0.15, 0.45, p);
      skyShader.uniforms.uTopColor.value.lerpColors(DAY_ZENITH, EVENING_ZENITH, t);
      skyShader.uniforms.uBottomColor.value.lerpColors(DAY_HORIZON, EVENING_HORIZON, t);
    } else {
      const t = smoothstep(0.45, 0.85, p);
      skyShader.uniforms.uTopColor.value.lerpColors(EVENING_ZENITH, NIGHT_ZENITH, t);
      skyShader.uniforms.uBottomColor.value.lerpColors(EVENING_HORIZON, NIGHT_HORIZON, t);
    }

    // Move Sun / Moon along the horizon outside the windows
    if (sunMeshRef.current) {
      const yArc = p < 0.5 ? 11 - p * 16 : 3 + (p - 0.5) * 14;
      sunMeshRef.current.position.set(-4 + p * 8, yArc, 28);
      const mat = sunMeshRef.current.material as THREE.MeshBasicMaterial;
      if (p < 0.55) {
        mat.color.lerpColors(DAY_SUN, EVENING_SUN, smoothstep(0.15, 0.5, p));
      } else {
        mat.color.lerpColors(EVENING_SUN, NIGHT_MOON, smoothstep(0.55, 0.85, p));
      }
    }

    // Show stars as dusk turns into night
    if (starsGroupRef.current) {
      starsGroupRef.current.visible = p > 0.48;
      starsGroupRef.current.rotation.y += delta * 0.015;
    }

    // Drift clouds gently outside
    if (cloudsRef.current && !reducedMotion) {
      cloudsRef.current.position.x = Math.sin(state.clock.elapsedTime * 0.08) * 2.2;
    }

    // Illuminate city building windows smoothly at evening & night
    const cityGlow = smoothstep(0.38, 0.78, p) * 1.4;
    for (const mat of windowMatsRef.current) {
      if (mat) mat.emissiveIntensity = cityGlow;
    }
  });

  windowMatsRef.current = [];

  return (
    <group>
      {/* Procedural Gradient Sky Dome */}
      <mesh material={skyShader}>
        <sphereGeometry args={[62, 32, 24]} />
      </mesh>

      {/* Sun / Moon disc */}
      <mesh ref={sunMeshRef} position={[-4, 11, 28]}>
        <sphereGeometry args={[1.6, 24, 24]} />
        <meshBasicMaterial color="#fffbeb" toneMapped={false} />
      </mesh>

      {/* Night Stars */}
      <group ref={starsGroupRef} visible={false}>
        <Stars radius={40} depth={18} count={1400} factor={3} saturation={0.2} fade speed={0.4} />
      </group>

      {/* Soft Outdoor Clouds */}
      <group ref={cloudsRef}>
        {[
          [-8, 6.5, 22, 1.3],
          [-2, 7.8, 24, 1.6],
          [5, 6.2, 21, 1.25],
          [9, 8.0, 25, 1.45],
          [-6, 7.2, -22, 1.4],
          [4, 6.8, -23, 1.5],
        ].map(([cx, cy, cz, cs], i) => (
          <group key={i} position={[cx, cy, cz]} scale={cs}>
            <mesh position={[0, 0, 0]}>
              <sphereGeometry args={[1.1, 14, 12]} />
              <meshStandardMaterial color="#f8fafc" roughness={1} transparent opacity={0.85} />
            </mesh>
            <mesh position={[1.0, -0.2, 0.1]}>
              <sphereGeometry args={[0.85, 14, 12]} />
              <meshStandardMaterial color="#f8fafc" roughness={1} transparent opacity={0.8} />
            </mesh>
            <mesh position={[-1.0, -0.25, -0.1]}>
              <sphereGeometry args={[0.8, 14, 12]} />
              <meshStandardMaterial color="#f8fafc" roughness={1} transparent opacity={0.8} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Ground plane outside */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.32, 0]}>
        <circleGeometry args={[55, 48]} />
        <meshStandardMaterial color="#1e293b" roughness={0.95} />
      </mesh>

      {/* 3D City Skyline Buildings */}
      {CITY_BUILDINGS.map((b, idx) => (
        <group key={idx} position={[b.x, b.h / 2 - 1.3, b.z]}>
          <mesh>
            <boxGeometry args={[b.w, b.h, b.d]} />
            <meshStandardMaterial color={b.color} roughness={0.85} />
          </mesh>
          {/* Glowing window strips that light up in Evening/Night */}
          <mesh position={[0, 0.4, 0]}>
            <boxGeometry args={[b.w + 0.03, b.h * 0.72, b.d + 0.03]} />
            <meshStandardMaterial
              ref={(el) => {
                if (el) windowMatsRef.current.push(el);
              }}
              color="#0f172a"
              emissive="#fde68a"
              emissiveIntensity={0}
              roughness={0.4}
              wireframe
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function OfficeDeskSceneContent({ stage, displayYear, scrollProgress, reducedMotion }: DeskModelProps) {
  const lookAtRef = useRef(new THREE.Vector3(0, 0.1, 0));
  const desiredCamPos = useRef(new THREE.Vector3(1.5, 1.1, 3.3));
  const desiredLookAt = useRef(new THREE.Vector3(0, 0.1, 0));
  const headLabelRef = useRef<THREE.Group>(null);
  const skyColorRef = useRef<THREE.Color>(DAY_SKY.clone());
  const ambientLightRef = useRef<THREE.AmbientLight>(null);
  const sunLightRef = useRef<THREE.DirectionalLight>(null);

  const { scene } = useGLTF(MODEL_URL);
  const theme = STAGE_THEMES[stage];

  // Keep ONLY Desk_36 (table), Monitor_37 (computer), Office_Chair_38 (chair) and all their child meshes
  const { normalizedScene, chairBasePos, chairCenter, monitorCenter, screenSpec, deskTopY, unitScale, sceneOffset } = useMemo(() => {
    const clone = scene.clone(true);

    // Collect every kept furniture node AND all of its descendant meshes
    const keptObjects = new Set<THREE.Object3D>();
    clone.traverse((obj) => {
      if (KEEP_FURNITURE.has(obj.name)) {
        obj.traverse((descendant) => {
          keptObjects.add(descendant);
        });
      }
    });

    clone.traverse((obj) => {
      if (FURNITURE_PREFIX.test(obj.name) && !keptObjects.has(obj)) {
        obj.visible = false;
      }
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
      }
    });

    const box = new THREE.Box3().setFromObject(clone);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    const targetSize = 7.6;
    const scale = targetSize / maxDim;

    const offset = new THREE.Vector3(-center.x * scale, -box.min.y * scale - 1.25, -center.z * scale);
    clone.scale.setScalar(scale);
    clone.position.copy(offset);
    clone.updateMatrixWorld(true);

    const chairObj = clone.getObjectByName("Office_Chair_38");
    const monitorObj = clone.getObjectByName("Monitor_37");
    const deskObj = clone.getObjectByName("Desk_36");

    const cCenter = new THREE.Vector3(0, -0.7, 0.35);
    const cBase = new THREE.Vector3(0, -1.25, 0.35);
    if (chairObj) {
      const cBox = new THREE.Box3().setFromObject(chairObj);
      cBox.getCenter(cCenter);
      cBase.set(cCenter.x, cBox.min.y, cCenter.z);
    }

    const mCenter = new THREE.Vector3(cCenter.x, cCenter.y + 0.35, cCenter.z + 0.45);
    const screenInfo = {
      pos: new THREE.Vector3(mCenter.x, mCenter.y + 0.05, mCenter.z - 0.03),
      width: 0.536 * scale,
      height: 0.3008 * scale,
    };
    if (monitorObj) {
      // Monitor_37 has 2 primitives: [0] stand/bezel, [1] exact screen glass mesh
      const screenMesh = monitorObj.children[1] ?? monitorObj;
      const sBox = new THREE.Box3().setFromObject(screenMesh);
      const sCenter = new THREE.Vector3();
      const sSize = new THREE.Vector3();
      sBox.getCenter(sCenter);
      sBox.getSize(sSize);
      mCenter.copy(sCenter);
      screenInfo.pos.set(sCenter.x, sCenter.y, sBox.min.z - 0.003);
      screenInfo.width = Math.max(0.2, sSize.x * 0.98);
      screenInfo.height = Math.max(0.12, sSize.y * 0.98);
    }

    let tableTop = cBase.y + 0.74 * scale;
    if (deskObj) {
      const dBox = new THREE.Box3().setFromObject(deskObj);
      tableTop = dBox.max.y;
    }

    return {
      normalizedScene: clone,
      chairBasePos: cBase,
      chairCenter: cCenter,
      monitorCenter: mCenter,
      screenSpec: screenInfo,
      deskTopY: tableTop,
      unitScale: scale,
      sceneOffset: offset,
    };
  }, [scene]);

  const { dbScreenCanvas, dbScreenTexture } = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 320;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      drawDatabaseScreen(ctx, theme.accent, theme.company, 0);
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.needsUpdate = true;
    return { dbScreenCanvas: canvas, dbScreenTexture: texture };
  }, [theme.accent, theme.company]);

  const lastTickRef = useRef(-1);

  const wallLogoTexture = useMemo(() => createWallLogoTexture(stage), [stage]);

  useEffect(() => {
    return () => {
      dbScreenTexture.dispose();
    };
  }, [dbScreenTexture]);

  useEffect(() => {
    return () => {
      wallLogoTexture.dispose();
    };
  }, [wallLogoTexture]);

  useFrame((state, delta) => {
    const cam = state.camera;
    const p = scrollProgress && !reducedMotion ? scrollProgress.get() : 0;

    // Adapt camera distance smoothly for portrait mobile vs desktop screens
    const aspect = state.size.width / Math.max(1, state.size.height);
    const mobilePullback = aspect < 0.9 ? Math.min(1.65, 1.02 / Math.max(0.45, aspect)) : 1;

    // Phase 1 (0.0 -> 0.14): Smoothly zoom in onto the single chair, table, computer & worker
    // Phase 2 (0.14 -> 1.0): Slowly and smoothly perform 5 full 360-degree rotations
    const zoomT = smoothstep(0, 0.14, p);
    const orbitT = Math.min(1, Math.max(0, (p - 0.14) / 0.86));
    const orbitAngle = orbitT * Math.PI * 2 * 5;

    const overviewPos = new THREE.Vector3(
      chairCenter.x + 1.45 * mobilePullback,
      chairCenter.y + 1.55 * (0.9 + 0.1 * mobilePullback),
      chairCenter.z + 3.05 * mobilePullback,
    );
    const overviewLook = new THREE.Vector3(chairCenter.x, chairCenter.y + 0.28, chairCenter.z + 0.22);

    const orbitRadius = 1.55 * mobilePullback;
    const orbitHeight = chairCenter.y + 0.68 + Math.sin(orbitAngle * 0.5) * 0.1;
    const zoomedPos = new THREE.Vector3(
      chairCenter.x + Math.sin(orbitAngle) * orbitRadius,
      orbitHeight,
      chairCenter.z + Math.cos(orbitAngle) * orbitRadius,
    );
    const zoomedLook = new THREE.Vector3(chairCenter.x, chairCenter.y + 0.42, chairCenter.z + 0.18);

    desiredCamPos.current.lerpVectors(overviewPos, zoomedPos, zoomT);
    desiredLookAt.current.lerpVectors(overviewLook, zoomedLook, zoomT);

    // Gentle camera micro-sway for cinematic realism
    if (!reducedMotion) {
      const sway = state.clock.elapsedTime * 0.65;
      desiredCamPos.current.x += Math.sin(sway) * 0.015;
      desiredCamPos.current.y += Math.cos(sway * 0.8) * 0.01;
    }

    // Gentle damping factor so rotations feel slow, smooth, and unhurried
    const smoothFactor = Math.min(1, delta * 2.8);
    cam.position.lerp(desiredCamPos.current, smoothFactor);
    lookAtRef.current.lerp(desiredLookAt.current, smoothFactor);
    cam.lookAt(lookAtRef.current);

    // Animate live database console cursor & IOPS bars ~2x/sec
    if (!reducedMotion) {
      const tick = Math.floor(state.clock.elapsedTime * 2);
      if (tick !== lastTickRef.current) {
        lastTickRef.current = tick;
        const ctx = dbScreenCanvas.getContext("2d");
        if (ctx) {
          drawDatabaseScreen(ctx, theme.accent, theme.company, tick);
          dbScreenTexture.needsUpdate = true;
        }
      }
    }

    // Keep the 3D Year & Role cleanly above the head/chair, facing the camera, and sized to never overflow
    if (headLabelRef.current) {
      headLabelRef.current.lookAt(cam.position.x, headLabelRef.current.position.y, cam.position.z);
      const bob = reducedMotion ? 0 : Math.sin(state.clock.elapsedTime * 1.8) * 0.014;
      headLabelRef.current.position.y = chairBasePos.y + 1.58 * unitScale + bob;
      const dist = cam.position.distanceTo(headLabelRef.current.position);
      const s = THREE.MathUtils.clamp(dist * (aspect < 0.8 ? 0.26 : 0.32), 0.42, 1.05);
      headLabelRef.current.scale.setScalar(s);
    }

    // Day (0 -> 0.4) -> Evening Sunset (0.4 -> 0.72) -> Night (0.72 -> 1.0)
    if (p < 0.45) {
      const t = smoothstep(0.15, 0.45, p);
      skyColorRef.current.lerpColors(DAY_SKY, EVENING_SKY, t);
      if (sunLightRef.current) {
        sunLightRef.current.color.lerpColors(DAY_SUN, EVENING_SUN, t);
        sunLightRef.current.intensity = THREE.MathUtils.lerp(2.0, 1.35, t);
        sunLightRef.current.position.set(5 - t * 2, 8 - t * 4.5, 6);
      }
      if (ambientLightRef.current) {
        ambientLightRef.current.intensity = THREE.MathUtils.lerp(0.95, 0.62, t);
      }
    } else {
      const t = smoothstep(0.45, 0.85, p);
      skyColorRef.current.lerpColors(EVENING_SKY, NIGHT_SKY, t);
      if (sunLightRef.current) {
        sunLightRef.current.color.lerpColors(EVENING_SUN, NIGHT_MOON, t);
        sunLightRef.current.intensity = THREE.MathUtils.lerp(1.35, 0.55, t);
        sunLightRef.current.position.set(3 - t * 5, 3.5 + t * 3.5, 6);
      }
      if (ambientLightRef.current) {
        ambientLightRef.current.intensity = THREE.MathUtils.lerp(0.62, 0.36, t);
      }
    }
    state.scene.background = skyColorRef.current;
  });

  useEffect(() => {
    return () => {
      normalizedScene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          mesh.geometry?.dispose();
        }
      });
    };
  }, [normalizedScene]);

  return (
    <>
      {/* Procedural HDRI Studio/Office Reflections (no external CDN fetch) */}
      <Environment resolution={256} frames={1}>
        <Lightformer intensity={1.8} position={[0, 5, -2]} scale={[10, 4, 1]} rotation={[Math.PI / 2, 0, 0]} color="#f8fafc" />
        <Lightformer intensity={1.1} position={[6, 2, 4]} scale={[6, 4, 1]} rotation={[0, -Math.PI / 2, 0]} color="#e0f2fe" />
        <Lightformer intensity={0.8} position={[-6, 2, 2]} scale={[6, 4, 1]} rotation={[0, Math.PI / 2, 0]} color="#fef3c7" />
      </Environment>

      <ambientLight ref={ambientLightRef} intensity={0.95} />
      <directionalLight
        ref={sunLightRef}
        position={[5, 8, 6]}
        intensity={2.0}
        color="#fffbeb"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <directionalLight position={[-5, 4, -4]} intensity={0.75} color="#cbd5e1" />
      <pointLight
        position={[screenSpec.pos.x, screenSpec.pos.y, screenSpec.pos.z - 0.25]}
        intensity={0.95}
        distance={3.5}
        color="#cbd5e1"
      />

      <primitive object={normalizedScene} />

      {/* Realistic Outdoor Environment (Sky Dome, Sun/Moon, Clouds, Stars & City Skyline) */}
      <OutdoorEnvironment scrollProgress={scrollProgress} reducedMotion={reducedMotion} />

      {/* Company logo plaques mounted on the office walls */}
      <group position={sceneOffset} scale={unitScale}>
        {/* Back wall behind desk */}
        <mesh position={[-0.175, 2.05, 4.84]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[2.5, 0.84]} />
          <meshBasicMaterial map={wallLogoTexture} toneMapped={false} />
        </mesh>
        {/* Front wall behind chair */}
        <mesh position={[-0.175, 2.05, -4.64]}>
          <planeGeometry args={[2.5, 0.84]} />
          <meshBasicMaterial map={wallLogoTexture} toneMapped={false} />
        </mesh>
        {/* Left wall */}
        <mesh position={[-6.64, 2.05, 1.0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[2.5, 0.84]} />
          <meshBasicMaterial map={wallLogoTexture} toneMapped={false} />
        </mesh>
        {/* Right wall */}
        <mesh position={[6.84, 2.05, 1.0]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[2.5, 0.84]} />
          <meshBasicMaterial map={wallLogoTexture} toneMapped={false} />
        </mesh>
      </group>

      {/* Live Database Console flush on Monitor_37's screen glass */}
      <mesh
        position={[screenSpec.pos.x, screenSpec.pos.y, screenSpec.pos.z]}
        rotation={[0, Math.PI, 0]}
      >
        <planeGeometry args={[screenSpec.width, screenSpec.height]} />
        <meshBasicMaterial map={dbScreenTexture} toneMapped={false} />
      </mesh>

      {/* 3D Keyboard & Mouse centered cleanly on Desk_36 directly beneath the worker's hands */}
      <group position={[chairBasePos.x, deskTopY, chairBasePos.z + 0.47 * unitScale]} scale={unitScale}>
        {/* Desk mat */}
        <mesh position={[0.04, 0.002, 0]} receiveShadow>
          <boxGeometry args={[0.56, 0.004, 0.2]} />
          <meshStandardMaterial color="#111827" roughness={0.9} />
        </mesh>
        {/* Mechanical keyboard */}
        <mesh position={[-0.04, 0.011, -0.02]} castShadow receiveShadow>
          <boxGeometry args={[0.28, 0.016, 0.1]} />
          <meshStandardMaterial color="#1e293b" roughness={0.45} metalness={0.2} />
        </mesh>
        {/* Wireless mouse */}
        <mesh position={[0.18, 0.013, -0.02]} scale={[1, 0.65, 1.45]} castShadow>
          <sphereGeometry args={[0.028, 14, 12]} />
          <meshStandardMaterial color="#0f172a" roughness={0.35} metalness={0.25} />
        </mesh>
      </group>

      {/* Realistic Lived-In Desk Props (Articulated Desk Lamp, Coffee Mug + Steam, Notebook, Headphones, Succulent) */}
      <RealisticDeskProps
        position={[chairBasePos.x, deskTopY, chairBasePos.z + 0.50 * unitScale]}
        scale={unitScale}
        scrollProgress={scrollProgress}
        reducedMotion={reducedMotion}
      />

      {/* Realistic 3D man seated on the single chair, hands on keyboard and mouse */}
      <SeatedWorker
        chairPos={chairBasePos}
        monitorPos={monitorCenter}
        unitScale={unitScale}
        accent={theme.accent}
        reducedMotion={reducedMotion}
      />

      {/* Real 3D Year & Role floating cleanly above the worker's head */}
      <group
        ref={headLabelRef}
        position={[chairBasePos.x, chairBasePos.y + 1.58 * unitScale, chairBasePos.z]}
      >
        {/* 3D Year */}
        <Text
          position={[0, 0.11, 0]}
          font={serifFontUrl}
          fontSize={0.18}
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.007}
          outlineColor="#0b0e18"
        >
          {String(displayYear ?? theme.company)}
          <meshStandardMaterial
            color={theme.accent}
            emissive={theme.accent}
            emissiveIntensity={0.42}
            metalness={0.35}
            roughness={0.22}
          />
        </Text>

        {/* Subtle 3D glowing divider bar */}
        <mesh position={[0, -0.01, 0]}>
          <boxGeometry args={[0.48, 0.008, 0.01]} />
          <meshStandardMaterial
            color={theme.accent}
            emissive={theme.accent}
            emissiveIntensity={0.65}
            metalness={0.5}
            roughness={0.2}
          />
        </mesh>

        {/* 3D Role Title */}
        <Text
          position={[0, -0.09, 0]}
          font={serifFontUrl}
          fontSize={0.095}
          maxWidth={1.65}
          textAlign="center"
          anchorX="center"
          anchorY="middle"
          letterSpacing={0.02}
          outlineWidth={0.004}
          outlineColor="#0b0e18"
        >
          {theme.subtitle.split(" · ")[0]}
          <meshStandardMaterial
            color="#f8fafc"
            emissive="#cbd5e1"
            emissiveIntensity={0.18}
            metalness={0.25}
            roughness={0.28}
          />
        </Text>
      </group>

      {/* Subtle accent ring highlighting the single workstation */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[chairBasePos.x, chairBasePos.y + 0.015, chairBasePos.z + 0.22]}>
        <ringGeometry args={[0.74, 0.8, 72]} />
        <meshBasicMaterial color={theme.accent} transparent opacity={0.5} />
      </mesh>

      <ContactShadows frames={1} resolution={256} position={[0, -1.25, 0]} opacity={0.5} scale={14} blur={2.1} far={5} />
    </>
  );
}

class CanvasErrorBoundary extends Component<
  { children: ReactNode; stage: OfficeStageId },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      const theme = STAGE_THEMES[this.props.stage];
      return (
        <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center">
          <p className="font-mono text-xs uppercase tracking-widest" style={{ color: theme.accent }}>
            {theme.badge}
          </p>
          <p className="mt-2 font-serif text-3xl text-ivory">{theme.company}</p>
          <p className="mt-1 font-mono text-xs text-silver/80">{theme.subtitle}</p>
        </div>
      );
    }
    return this.props.children;
  }
}

export function OfficeModel3D({
  stage,
  displayYear,
  scrollProgress,
  fullScreen = false,
  reducedMotion = false,
}: {
  stage: OfficeStageId;
  displayYear?: number | "Present";
  scrollProgress?: MotionValue<number>;
  fullScreen?: boolean;
  reducedMotion?: boolean;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: "200px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const theme = STAGE_THEMES[stage];

  return (
    <div
      ref={containerRef}
      className={
        fullScreen
          ? "pointer-events-none absolute inset-0 h-full w-full overflow-hidden bg-[#0c0e1a]"
          : "relative aspect-[16/11] w-full overflow-hidden rounded-2xl border border-white/10 bg-[#0d101d] shadow-[0_30px_90px_-30px_rgba(0,0,0,0.85)]"
      }
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-30 transition-colors duration-500"
        style={{
          background: `radial-gradient(circle at 50% 48%, ${theme.accent}38 0%, transparent 65%)`,
        }}
      />

      <CanvasErrorBoundary stage={stage}>
        <Canvas
          frameloop={inView ? "always" : "never"}
          shadows
          dpr={[1, 1.5]}
          camera={{ position: [1.4, 1.0, 3.45], fov: 46 }}
          gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        >
          <Suspense fallback={null}>
            <OfficeDeskSceneContent
              stage={stage}
              displayYear={displayYear}
              scrollProgress={scrollProgress}
              reducedMotion={reducedMotion}
            />
          </Suspense>
        </Canvas>
      </CanvasErrorBoundary>

      {fullScreen && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0c0e1a]/45 via-transparent to-[#0c0e1a]/55"
        />
      )}
    </div>
  );
}

useGLTF.preload(MODEL_URL);
