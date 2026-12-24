import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import type * as ThreeModule from 'three';

import { AppText } from '@/components/AppText';
import type { BodySide, MuscleBodyProps } from '@/components/muscleBody.types';
import { BODY_GROUPS, type BodyMesh, muscleShapes, type MuscleShapes, sculptBody } from '@/components/body3d/sculpt';
import { colors, fonts } from '@/theme/tokens';

type Three = typeof ThreeModule;

let webgl: boolean | undefined;
/** WebGL 2 is on every phone browser we target (iOS 15+), but fall back to the flat map if it is not. */
export function supports3D(): boolean {
  if (webgl === undefined) {
    try {
      const canvas = document.createElement('canvas');
      webgl = !!canvas.getContext('webgl2');
    } catch {
      webgl = false;
    }
  }
  return webgl;
}

const BACK_GROUPS = new Set(['Costas']);
/** Untrained muscles: a step lighter than the body so the anatomy still reads. */
const UNLIT = '#4a515c';

/** GLSL that finds how far the pixel is inside each group's muscles (1 = on the muscle surface). */
function coverCode(shapes: MuscleShapes) {
  return shapes.ranges
    .map(
      ([from, to], g) => `float s${g} = 10.0;
for (int i = ${from}; i < ${to}; i++) {
  vec3 l = vec3(dot(uMuscle[i * 3].xyz, vObjPos) - uMuscle[i * 3].w,
                dot(uMuscle[i * 3 + 1].xyz, vObjPos) - uMuscle[i * 3 + 1].w,
                dot(uMuscle[i * 3 + 2].xyz, vObjPos) - uMuscle[i * 3 + 2].w);
  s${g} = min(s${g}, length(l));
}
float w${g} = ${to > from ? `1.0 - smoothstep(1.2 - max(fwidth(s${g}), 0.008), 1.2 + max(fwidth(s${g}), 0.008), s${g})` : '0.0'};`,
    )
    .join('\n');
}

/** The sculpted body as one mesh; the shader colours each muscle group from its exact shape, per pixel. */
function buildBody(three: Three, body: BodyMesh) {
  const geometry = new three.BufferGeometry();
  geometry.setAttribute('position', new three.BufferAttribute(body.positions, 3));
  geometry.setAttribute('normal', new three.BufferAttribute(body.normals, 3));
  geometry.setIndex(new three.BufferAttribute(body.indices, 1));
  geometry.computeBoundingSphere();

  const shapes = muscleShapes();
  const muscleRows: ThreeModule.Vector4[] = [];
  for (let i = 0; i < shapes.rows.length; i += 4) {
    muscleRows.push(new three.Vector4(shapes.rows[i], shapes.rows[i + 1], shapes.rows[i + 2], shapes.rows[i + 3]));
  }

  const uniforms = {
    uTint: { value: BODY_GROUPS.map(() => new three.Color(UNLIT)) },
    uGlow: { value: BODY_GROUPS.map(() => 0) },
    uEdgeGlow: { value: BODY_GROUPS.map(() => 0) },
    uGlowColor: { value: new three.Color(colors.volt) },
    uRim: { value: new three.Color('#93a6c9') },
    uMuscle: { value: muscleRows },
  };
  const material = new three.MeshStandardMaterial({ color: '#363c45', roughness: 0.5, metalness: 0.1 });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vObjPos;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvObjPos = position;');
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec3 vObjPos;
uniform vec4 uMuscle[${muscleRows.length}];
uniform vec3 uTint[5];
uniform float uGlow[5];
uniform float uEdgeGlow[5];
uniform vec3 uGlowColor;
uniform vec3 uRim;`,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
${coverCode(shapes)}
float wSum = w0 + w1 + w2 + w3 + w4;
float wNorm = max(wSum, 1.0);
float cover = min(wSum, 1.0);
vec3 tint = (uTint[0] * w0 + uTint[1] * w1 + uTint[2] * w2 + uTint[3] * w3 + uTint[4] * w4) / max(wSum, 1e-4);
float glow = (uGlow[0] * w0 + uGlow[1] * w1 + uGlow[2] * w2 + uGlow[3] * w3 + uGlow[4] * w4) / wNorm;
float edgeGlow = (uEdgeGlow[0] * w0 + uEdgeGlow[1] * w1 + uEdgeGlow[2] * w2 + uEdgeGlow[3] * w3 + uEdgeGlow[4] * w4) / wNorm;
diffuseColor.rgb = mix(diffuseColor.rgb, tint, cover);`,
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
float edge = 1.0 - abs(dot(normal, normalize(vViewPosition)));
totalEmissiveRadiance += uGlowColor * (glow + edgeGlow * pow(edge, 2.2)) + uRim * pow(edge, 3.0) * 0.32 * (1.0 - cover);`,
      );
  };

  const figure = new three.Mesh(geometry, material);
  return { figure, uniforms, disposables: [geometry, material] as { dispose: () => void }[] };
}

/** Muscle group under a ray hit, from the weights of the triangle's corners. */
function groupAt(body: BodyMesh, face: { a: number; b: number; c: number } | null | undefined): string | null {
  if (!face) return null;
  const totals = [0, 0, 0, 0, 0];
  for (const v of [face.a, face.b, face.c]) {
    for (let g = 0; g < 4; g++) totals[g] += body.w1[v * 4 + g];
    totals[4] += body.w2[v];
  }
  let best = 0;
  for (let g = 1; g < 5; g++) if (totals[g] > totals[best]) best = g;
  return totals[best] / 3 > 0.3 ? BODY_GROUPS[best] : null;
}

/** A soft round glow texture for the floor under the feet. */
function glowTexture(three: Three, inner: string, outer: string) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const gradient = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  gradient.addColorStop(0, inner);
  gradient.addColorStop(1, outer);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 256, 256);
  const texture = new three.CanvasTexture(canvas);
  texture.colorSpace = three.SRGBColorSpace;
  return texture;
}

/** Angle equal to `base` (mod a full turn) nearest to `current`, so the body never spins the long way. */
const nearestTurn = (current: number, base: number) =>
  base + Math.round((current - base) / (Math.PI * 2)) * Math.PI * 2;

type SceneApi = {
  setVolume: (sets: Map<string, number>) => void;
  setSelected: (group: string | null) => void;
  face: (side: BodySide) => void;
};

/** Weekly volume on a 3D body: drag to turn it, tap a muscle to see its sets. */
export function MuscleBody3D({ sets, height, selected, onSelect, accessibilityLabel }: MuscleBodyProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const api = useRef<SceneApi | null>(null);
  const onSelectRef = useRef(onSelect);
  const initial = useRef({ sets, selected });
  const [side, setSide] = useState<BodySide>('front');
  const [touched, setTouched] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);

  useEffect(() => {
    api.current?.setVolume(sets);
  }, [sets]);

  useEffect(() => {
    api.current?.setSelected(selected);
    if (selected) api.current?.face(BACK_GROUPS.has(selected) ? 'back' : 'front');
  }, [selected]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let disposed = false;
    let cleanup = () => {};

    Promise.all([import('three'), import('three/examples/jsm/objects/MarchingCubes.js')]).then(([three, tables]) => {
      if (disposed) return;
      const body = sculptBody(tables.edgeTable, tables.triTable);
      const renderer = new three.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: 'low-power',
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.outputColorSpace = three.SRGBColorSpace;
      renderer.toneMapping = three.NeutralToneMapping;
      renderer.toneMappingExposure = 1.12;

      const scene = new three.Scene();
      const camera = new three.PerspectiveCamera(28, 1, 0.1, 20);
      camera.position.set(0, 1.0, 4.0);
      camera.lookAt(0, 0.8, 0);

      scene.add(new three.HemisphereLight('#dfe6ef', '#0b0d10', 1.15));
      const key = new three.DirectionalLight('#ffffff', 2.3);
      key.position.set(1.6, 2.6, 3);
      scene.add(key);
      const fill = new three.DirectionalLight('#9fb6d9', 0.55);
      fill.position.set(-2.4, 1.2, 1.6);
      scene.add(fill);
      const rimCool = new three.DirectionalLight('#a9bad8', 1.5);
      rimCool.position.set(-2.6, 2.2, -2.8);
      scene.add(rimCool);
      const rimVolt = new three.DirectionalLight(colors.volt, 0.9);
      rimVolt.position.set(2.8, 1.4, -2.4);
      scene.add(rimVolt);

      const { figure, uniforms, disposables } = buildBody(three, body);
      scene.add(figure);

      // Floor: a dark contact shadow, a faint Volt glow and a thin ring.
      const shadowTexture = glowTexture(three, 'rgba(0,0,0,0.85)', 'rgba(0,0,0,0)');
      const glow = glowTexture(three, 'rgba(212,255,0,0.22)', 'rgba(212,255,0,0)');
      const floorGeometry = new three.PlaneGeometry(1, 1);
      const shadowMaterial = new three.MeshBasicMaterial({
        map: shadowTexture,
        transparent: true,
        depthWrite: false,
      });
      const glowMaterial = new three.MeshBasicMaterial({
        map: glow,
        transparent: true,
        depthWrite: false,
      });
      const shadow = new three.Mesh(floorGeometry, shadowMaterial);
      shadow.rotation.x = -Math.PI / 2;
      shadow.scale.set(0.62, 0.42, 1);
      shadow.position.y = 0.002;
      const floorGlow = new three.Mesh(floorGeometry, glowMaterial);
      floorGlow.rotation.x = -Math.PI / 2;
      floorGlow.scale.setScalar(1.5);
      const ringGeometry = new three.RingGeometry(0.47, 0.476, 96);
      const ringMaterial = new three.MeshBasicMaterial({
        color: colors.volt,
        transparent: true,
        opacity: 0.28,
        depthWrite: false,
      });
      const ring = new three.Mesh(ringGeometry, ringMaterial);
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.001;
      scene.add(floorGlow, shadow, ring);
      disposables.push(shadowTexture, glow, floorGeometry, shadowMaterial, glowMaterial, ringGeometry, ringMaterial);

      // Muscle colours: unlit graphite up to full Volt for the most worked group.
      const unlit = new three.Color(UNLIT);
      const volt = new three.Color(colors.volt);
      const glowBase = BODY_GROUPS.map(() => 0);
      const edgeBase = BODY_GROUPS.map(() => 0);
      let selectedGroup: string | null = initial.current.selected;
      // Trained muscles keep their shading: a muted Volt surface with a brighter Volt edge.
      const setVolume = (next: Map<string, number>) => {
        const max = Math.max(0, ...next.values());
        BODY_GROUPS.forEach((group, i) => {
          const ratio = max > 0 ? (next.get(group) ?? 0) / max : 0;
          uniforms.uTint.value[i].copy(unlit).lerp(volt, ratio > 0 ? 0.25 + 0.45 * ratio ** 1.2 : 0);
          glowBase[i] = ratio > 0 ? 0.015 + 0.05 * ratio : 0;
          edgeBase[i] = ratio > 0 ? 0.25 + 0.65 * ratio : 0;
          uniforms.uGlow.value[i] = glowBase[i];
          uniforms.uEdgeGlow.value[i] = edgeBase[i];
        });
      };
      setVolume(initial.current.sets);

      // Turning: drag, a little momentum, then a slow idle spin.
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      let angle = -0.42;
      let velocity = 0;
      let target: number | null = null;
      let lastTouch = -Infinity;
      let currentSide: BodySide = 'front';
      const IDLE_AFTER = 3500;

      const raycaster = new three.Raycaster();
      const pointer = new three.Vector2();
      let down: {
        x: number;
        y: number;
        time: number;
        dragging: boolean;
      } | null = null;
      let lastMove = { x: 0, time: 0 };

      const onDown = (e: PointerEvent) => {
        down = {
          x: e.clientX,
          y: e.clientY,
          time: performance.now(),
          dragging: false,
        };
        lastMove = { x: e.clientX, time: performance.now() };
        velocity = 0;
        target = null;
        lastTouch = performance.now();
      };
      const onMove = (e: PointerEvent) => {
        if (!down) return;
        const dx = e.clientX - down.x;
        const dy = e.clientY - down.y;
        if (!down.dragging && Math.abs(dx) > 6 && Math.abs(dx) > Math.abs(dy)) {
          down.dragging = true;
          canvas.setPointerCapture(e.pointerId);
          setTouched(true);
        }
        if (down.dragging) {
          const now = performance.now();
          const step = (e.clientX - lastMove.x) * 0.012;
          angle += step;
          velocity = step / Math.max(0.008, (now - lastMove.time) / 1000);
          lastMove = { x: e.clientX, time: now };
          lastTouch = now;
        }
      };
      const onUp = (e: PointerEvent) => {
        if (!down) return;
        const tap = !down.dragging && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 8;
        if (down.dragging && performance.now() - lastMove.time > 80) velocity = 0;
        down = null;
        lastTouch = performance.now();
        if (!tap) return;
        const rect = canvas.getBoundingClientRect();
        pointer.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
        raycaster.setFromCamera(pointer, camera);
        const group = groupAt(body, raycaster.intersectObject(figure, false)[0]?.face);
        setTouched(true);
        onSelectRef.current(group === selectedGroup ? null : group);
      };
      const onCancel = () => {
        down = null;
      };
      canvas.addEventListener('pointerdown', onDown);
      canvas.addEventListener('pointermove', onMove);
      canvas.addEventListener('pointerup', onUp);
      canvas.addEventListener('pointercancel', onCancel);

      api.current = {
        setVolume,
        setSelected: (group) => {
          selectedGroup = group;
          BODY_GROUPS.forEach((_, i) => {
            uniforms.uGlow.value[i] = glowBase[i];
            uniforms.uEdgeGlow.value[i] = edgeBase[i];
          });
        },
        face: (to) => {
          target = nearestTurn(angle, to === 'back' ? Math.PI : 0);
          velocity = 0;
          lastTouch = performance.now();
        },
      };

      const resize = () => {
        const { clientWidth, clientHeight } = canvas;
        if (clientWidth === 0 || clientHeight === 0) return;
        renderer.setSize(clientWidth, clientHeight, false);
        camera.aspect = clientWidth / clientHeight;
        camera.updateProjectionMatrix();
      };
      const resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(canvas);
      resize();

      // Only draw while the card is on screen and the app is in front.
      let visible = true;
      let frame = 0;
      let last = performance.now();
      const tick = (now: number) => {
        frame = requestAnimationFrame(tick);
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        if (!down?.dragging) {
          if (target !== null) {
            angle += (target - angle) * Math.min(1, dt * 7);
            if (Math.abs(target - angle) < 0.002) {
              angle = target;
              target = null;
            }
          } else {
            angle += velocity * dt;
            velocity *= Math.exp(-dt * 3.5);
            if (!reduceMotion && !selectedGroup && now - lastTouch > IDLE_AFTER) {
              const ease = Math.min(1, (now - lastTouch - IDLE_AFTER) / 1500);
              angle += 0.32 * ease * dt;
            }
          }
        }
        figure.rotation.y = angle;
        const facing: BodySide = Math.cos(angle) >= 0 ? 'front' : 'back';
        if (facing !== currentSide) {
          currentSide = facing;
          setSide(facing);
        }
        const picked = selectedGroup ? BODY_GROUPS.indexOf(selectedGroup as (typeof BODY_GROUPS)[number]) : -1;
        if (picked >= 0) {
          const pulse = 0.5 + 0.5 * Math.sin(now / 260);
          uniforms.uGlow.value[picked] = glowBase[picked] + 0.04 + 0.1 * pulse;
          uniforms.uEdgeGlow.value[picked] = edgeBase[picked] + 0.4 + 0.5 * pulse;
        }
        ringMaterial.opacity = 0.2 + 0.1 * Math.sin(now / 900);
        renderer.render(scene, camera);
      };
      const start = () => {
        if (frame || !visible || document.hidden) return;
        last = performance.now();
        frame = requestAnimationFrame(tick);
      };
      const stop = () => {
        cancelAnimationFrame(frame);
        frame = 0;
      };
      const intersection = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (visible) start();
        else stop();
      });
      intersection.observe(canvas);
      const onVisibility = () => (document.hidden ? stop() : start());
      document.addEventListener('visibilitychange', onVisibility);
      start();
      setReady(true);

      cleanup = () => {
        stop();
        intersection.disconnect();
        resizeObserver.disconnect();
        document.removeEventListener('visibilitychange', onVisibility);
        canvas.removeEventListener('pointerdown', onDown);
        canvas.removeEventListener('pointermove', onMove);
        canvas.removeEventListener('pointerup', onUp);
        canvas.removeEventListener('pointercancel', onCancel);
        for (const d of disposables) d.dispose();
        renderer.dispose();
        // iOS caps live WebGL contexts, so hand this one back straight away.
        renderer.forceContextLoss();
        api.current = null;
      };
    });

    return () => {
      disposed = true;
      cleanup();
    };
  }, []);

  const picked = selected ? (sets.get(selected) ?? 0) : null;

  return (
    <View
      style={[styles.viewport, { height }]}
      accessible
      accessibilityRole="image"
      accessibilityLabel={accessibilityLabel}
    >
      <canvas
        ref={canvasRef}
        style={{
          width: '100%',
          height: '100%',
          display: 'block',
          touchAction: 'pan-y',
          opacity: ready ? 1 : 0,
          transition: 'opacity 400ms ease',
          background:
            'radial-gradient(120% 70% at 50% 38%, rgba(212,255,0,0.07) 0%, rgba(20,24,25,0) 55%), radial-gradient(90% 60% at 50% 100%, rgba(143,168,255,0.06) 0%, rgba(20,24,25,0) 70%)',
        }}
      />

      <View style={styles.sides} pointerEvents="box-none">
        {(['front', 'back'] as const).map((s) => (
          <Pressable
            key={s}
            onPress={() => {
              setTouched(true);
              api.current?.face(s);
            }}
            style={[styles.side, side === s && styles.sideOn]}
            accessibilityRole="button"
            accessibilityState={{ selected: side === s }}
          >
            <AppText style={[styles.sideText, side === s && styles.sideTextOn]}>
              {s === 'front' ? 'Frente' : 'Costas'}
            </AppText>
          </Pressable>
        ))}
      </View>

      {selected ? (
        <View style={styles.picked} pointerEvents="none">
          <View
            style={[
              styles.pickedDot,
              picked === 0 && {
                backgroundColor: colors.textFaint,
              },
            ]}
          />
          <AppText style={styles.pickedName}>{selected}</AppText>
          <AppText style={styles.pickedSets}>
            {picked === 0 ? 'sem séries' : `${picked} ${picked === 1 ? 'série' : 'séries'}`}
          </AppText>
        </View>
      ) : null}

      <View style={styles.footer} pointerEvents="none">
        <AppText variant="caption" tone="faint" style={{ opacity: touched ? 0 : 1 }}>
          Arrasta para rodar · toca num músculo
        </AppText>
        <View style={styles.legend}>
          <AppText style={styles.legendText}>Menos</AppText>
          <div
            style={{
              width: 44,
              height: 5,
              borderRadius: 3,
              background: `linear-gradient(90deg, ${colors.placeholder}, ${colors.volt})`,
            }}
          />
          <AppText style={styles.legendText}>Mais</AppText>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  viewport: { position: 'relative', overflow: 'hidden' },
  sides: {
    position: 'absolute',
    top: 10,
    right: 12,
    flexDirection: 'row',
    padding: 3,
    gap: 2,
    borderRadius: 999,
    backgroundColor: 'rgba(0,0,0,0.35)',
    borderWidth: 1,
    borderColor: colors.glassBorder,
  },
  side: { paddingHorizontal: 11, paddingVertical: 5, borderRadius: 999 },
  sideOn: { backgroundColor: colors.surfaceRaised },
  sideText: {
    fontFamily: fonts.uiMedium,
    fontSize: 12,
    color: colors.textMuted,
  },
  sideTextOn: { color: colors.text },
  picked: {
    position: 'absolute',
    top: 10,
    left: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: 'rgba(0,0,0,0.45)',
    borderWidth: 1,
    borderColor: colors.voltBorderSoft,
  },
  pickedDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: colors.volt,
  },
  pickedName: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 13,
    color: colors.text,
  },
  pickedSets: {
    fontFamily: fonts.mono,
    fontSize: 12,
    color: colors.textSoft,
  },
  footer: {
    position: 'absolute',
    left: 14,
    right: 14,
    bottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  legend: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendText: { fontFamily: fonts.ui, fontSize: 10, color: colors.textFaint },
});
