"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

const VIOLET = 0x6d4aff;
const TEAL = 0x14b8a6;
const MARIGOLD = 0xffb020;
const BLUSH = 0xff7aa8;

// Decorative WebGL scene for the landing hero: glossy shapes and falling confetti
export default function HeroScene() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return; // No WebGL: the CSS fallback behind the canvas stays visible
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envMap = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envMap;

    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
    camera.position.set(0, 0, 14);

    scene.add(new THREE.AmbientLight(0xffffff, 0.5));
    const key = new THREE.DirectionalLight(0xffffff, 1.6);
    key.position.set(4, 6, 8);
    scene.add(key);
    const rim = new THREE.PointLight(TEAL, 30, 30);
    rim.position.set(-6, -3, 4);
    scene.add(rim);

    const glossy = (color: number, extra: Partial<THREE.MeshPhysicalMaterialParameters> = {}) =>
      new THREE.MeshPhysicalMaterial({
        color,
        roughness: 0.18,
        metalness: 0.1,
        clearcoat: 1,
        clearcoatRoughness: 0.08,
        ...extra,
      });

    const rig = new THREE.Group();
    scene.add(rig);

    // Hero ring
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(2.3, 0.62, 64, 160),
      glossy(VIOLET, { metalness: 0.25 })
    );
    ring.rotation.set(0.9, -0.4, 0.2);
    rig.add(ring);

    // Glass orb in the middle of the ring
    const glass = new THREE.Mesh(
      new THREE.SphereGeometry(1.15, 64, 64),
      new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        roughness: 0.05,
        transmission: 1,
        thickness: 1.4,
        ior: 1.4,
        iridescence: 1,
        iridescenceIOR: 1.3,
      })
    );
    rig.add(glass);

    // Satellites: each floats on its own phase
    type Floater = { mesh: THREE.Mesh; base: THREE.Vector3; speed: number; phase: number; spin: THREE.Vector3 };
    const floaters: Floater[] = [];
    const addFloater = (geo: THREE.BufferGeometry, mat: THREE.Material, pos: [number, number, number], scale = 1) => {
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(...pos);
      mesh.scale.setScalar(scale);
      rig.add(mesh);
      floaters.push({
        mesh,
        base: mesh.position.clone(),
        speed: 0.5 + Math.random() * 0.5,
        phase: Math.random() * Math.PI * 2,
        spin: new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(0.8),
      });
    };

    addFloater(new THREE.IcosahedronGeometry(0.85, 0), glossy(TEAL, { flatShading: true }), [3.6, 1.9, -0.5]);
    addFloater(new THREE.SphereGeometry(0.6, 48, 48), glossy(MARIGOLD), [-3.5, 2.1, 0.4]);
    addFloater(new THREE.OctahedronGeometry(0.7, 0), glossy(BLUSH, { flatShading: true }), [-3.2, -2.2, 0.8]);
    addFloater(new THREE.TorusGeometry(0.5, 0.18, 32, 64), glossy(MARIGOLD), [3.1, -2.3, 1]);
    addFloater(new THREE.SphereGeometry(0.32, 32, 32), glossy(VIOLET), [1.6, 3.1, 1.4]);
    addFloater(new THREE.SphereGeometry(0.24, 32, 32), glossy(TEAL), [-1.5, -3.1, 1.6]);
    addFloater(new THREE.TetrahedronGeometry(0.5, 0), glossy(VIOLET, { flatShading: true }), [-4.6, 0.1, -1.2]);
    addFloater(new THREE.CapsuleGeometry(0.22, 0.7, 8, 24), glossy(BLUSH), [4.7, 0.1, -0.8]);

    // Confetti: one instanced mesh, recycled from top to bottom
    const CONFETTI = reduceMotion ? 0 : 140;
    const confetti = new THREE.InstancedMesh(
      new THREE.PlaneGeometry(0.12, 0.22),
      new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.5, metalness: 0.2 }),
      CONFETTI
    );
    const palette = [VIOLET, TEAL, MARIGOLD, BLUSH].map((c) => new THREE.Color(c));
    const bits = Array.from({ length: CONFETTI }, (_, i) => {
      confetti.setColorAt(i, palette[i % palette.length]);
      return {
        pos: new THREE.Vector3((Math.random() - 0.5) * 14, Math.random() * 10 - 5, (Math.random() - 0.5) * 6 - 1),
        rot: new THREE.Euler(Math.random() * 6, Math.random() * 6, Math.random() * 6),
        fall: 0.4 + Math.random() * 0.7,
        sway: Math.random() * Math.PI * 2,
        tumble: 1 + Math.random() * 2,
      };
    });
    scene.add(confetti);
    const dummy = new THREE.Object3D();

    // Sizing
    const resize = () => {
      const { clientWidth: w, clientHeight: h } = mount;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      // Pull back on narrow screens so the scene still fits
      camera.position.z = w / h < 1 ? 19 : 14;
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(mount);
    resize();

    // Pointer parallax
    const pointer = { x: 0, y: 0 };
    const onPointer = (e: PointerEvent) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onPointer, { passive: true });

    const clock = new THREE.Clock();
    let frame = 0;
    let visible = true;

    const render = () => {
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;

      rig.rotation.y += (pointer.x * 0.35 - rig.rotation.y) * 0.04;
      rig.rotation.x += (pointer.y * 0.2 - rig.rotation.x) * 0.04;

      ring.rotation.z = t * 0.25;
      ring.rotation.x = 0.9 + Math.sin(t * 0.4) * 0.12;
      glass.position.y = Math.sin(t * 0.8) * 0.12;

      for (const f of floaters) {
        f.mesh.position.y = f.base.y + Math.sin(t * f.speed + f.phase) * 0.28;
        f.mesh.position.x = f.base.x + Math.cos(t * f.speed * 0.7 + f.phase) * 0.12;
        f.mesh.rotation.x += f.spin.x * dt;
        f.mesh.rotation.y += f.spin.y * dt;
        f.mesh.rotation.z += f.spin.z * dt;
      }

      bits.forEach((b, i) => {
        b.pos.y -= b.fall * dt;
        b.pos.x += Math.sin(t + b.sway) * 0.15 * dt;
        if (b.pos.y < -6) b.pos.y = 6;
        b.rot.x += b.tumble * dt;
        b.rot.y += b.tumble * 0.6 * dt;
        dummy.position.copy(b.pos);
        dummy.rotation.copy(b.rot);
        dummy.updateMatrix();
        confetti.setMatrixAt(i, dummy.matrix);
      });
      confetti.instanceMatrix.needsUpdate = true;

      renderer.render(scene, camera);
    };

    const loop = () => {
      render();
      if (visible) frame = requestAnimationFrame(loop);
    };

    let io: IntersectionObserver | undefined;
    if (reduceMotion) {
      render();
    } else {
      // Stop rendering when the hero scrolls out of view
      io = new IntersectionObserver(([entry]) => {
        const was = visible;
        visible = entry.isIntersecting;
        if (visible && !was) {
          clock.getDelta();
          frame = requestAnimationFrame(loop);
        }
      });
      io.observe(mount);
      frame = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(frame);
      visible = false;
      io?.disconnect();
      ro.disconnect();
      window.removeEventListener("pointermove", onPointer);
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          (Array.isArray(obj.material) ? obj.material : [obj.material]).forEach((m) => m.dispose());
        }
      });
      envMap.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={mountRef} aria-hidden="true" className="hero-canvas" />;
}
