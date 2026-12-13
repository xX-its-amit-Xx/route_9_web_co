"use client";

// Lightweight three.js scene: six procedural "floating objects", one per exit.
// The camera never moves; the whole group rotates/rises so the active object
// glides to the front. Blender slot: drop a GLB at /public/models/route9-hero.glb
// and it replaces the procedural sign (see loadOptionalModel below).
// Degrades: no WebGL -> returns quietly (CSS backdrop remains); reduced motion
// -> one static frame per change, no animation loop.

import { useEffect, useRef } from "react";
import * as THREE from "three";

const GREEN = 0x0f5c37;
const ORANGE = 0xd4682a;
const CREAM = 0xf3e9d5;
const STEP = 0.9; // vertical spacing between objects in the helix
const RADIUS = 4.2;

function labelTexture(draw: (c: CanvasRenderingContext2D, w: number, h: number) => void, w = 512, h = 320) {
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  const ctx = cv.getContext("2d")!;
  draw(ctx, w, h);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

const std = (color: number, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0.05, flatShading: true, ...extra });

function buildObjects(): THREE.Group[] {
  const out: THREE.Group[] = [];

  // 0 - highway sign
  {
    const g = new THREE.Group();
    const tex = labelTexture((c, w, h) => {
      c.fillStyle = "#0f5c37"; c.fillRect(0, 0, w, h);
      c.strokeStyle = "#fff"; c.lineWidth = 10; c.strokeRect(14, 14, w - 28, h - 28);
      c.fillStyle = "#fff"; c.textAlign = "center";
      c.font = "700 150px Arial, sans-serif"; c.fillText("ROUTE 9", w / 2, h / 2 + 30);
      c.font = "600 40px Arial, sans-serif"; c.fillText("NEXT EXIT: YOUR SHOP", w / 2, h - 50);
    });
    const face = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2, 0.14), [std(0xffffff), std(0xffffff), std(0xffffff), std(0xffffff), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 }), std(0x0a3d25)]);
    g.add(face);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 3.4, 8), std(0x9a9a9a, { metalness: 0.6 }));
    pole.position.y = -2.2; g.add(pole);
    out.push(g);
  }
  // 1 - price tag
  {
    const g = new THREE.Group();
    const tex = labelTexture((c, w, h) => {
      c.fillStyle = "#d4682a"; c.fillRect(0, 0, w, h);
      c.fillStyle = "#1c1209"; c.textAlign = "center";
      c.font = "800 230px Arial, sans-serif"; c.fillText("$", w / 2, h / 2 + 80);
    }, 256, 320);
    const tag = new THREE.Mesh(new THREE.BoxGeometry(1.7, 2.3, 0.12), [std(ORANGE), std(ORANGE), std(ORANGE), std(ORANGE), new THREE.MeshStandardMaterial({ map: tex }), std(ORANGE)]);
    g.add(tag);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.04, 8, 16), std(CREAM));
    ring.position.set(0, 0.95, 0.08); g.add(ring);
    g.rotation.z = -0.18;
    out.push(g);
  }
  // 2 - storefront
  {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.8, 1.6), std(CREAM));
    g.add(body);
    for (let i = 0; i < 6; i++) {
      const s = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.1, 1.0), std(i % 2 ? 0xffffff : GREEN));
      s.position.set(-1.1 + i * 0.44, 0.52, 1.1); s.rotation.x = 0.55; g.add(s);
    }
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.0, 0.05), std(ORANGE)); door.position.set(0.6, -0.4, 0.82); g.add(door);
    const win = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.8, 0.05), std(0x9fd3e6, { roughness: 0.2, metalness: 0.2 })); win.position.set(-0.6, -0.3, 0.82); g.add(win);
    g.rotation.y = -0.4;
    out.push(g);
  }
  // 3 - assistant bubble (agent-ready)
  {
    const g = new THREE.Group();
    const bubble = new THREE.Mesh(new THREE.SphereGeometry(1.2, 20, 14), std(0xffffff, { flatShading: false, roughness: 0.3 }));
    bubble.scale.set(1.35, 1, 0.7); g.add(bubble);
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.7, 4), std(0xffffff)); tail.position.set(-0.8, -1.05, 0); tail.rotation.z = 0.5; g.add(tail);
    for (let i = -1; i <= 1; i++) {
      const d = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 10), std(i === 0 ? ORANGE : GREEN)); d.position.set(i * 0.5, 0, 0.8); g.add(d);
    }
    out.push(g);
  }
  // 4 - calendar
  {
    const g = new THREE.Group();
    const page = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.4, 0.16), std(0xffffff)); g.add(page);
    const top = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.6, 0.2), std(ORANGE)); top.position.y = 0.9; g.add(top);
    for (let x = -1; x <= 1; x += 2) {
      const r = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.04, 8, 14), std(0x333333)); r.position.set(x * 0.6, 1.2, 0.1); g.add(r);
    }
    for (let i = 0; i < 12; i++) {
      const c = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.3, 0.05), std(i === 7 ? GREEN : 0xe6dcc8));
      c.position.set(-0.75 + (i % 4) * 0.5, 0.3 - Math.floor(i / 4) * 0.5, 0.11); g.add(c);
    }
    g.rotation.z = 0.1;
    out.push(g);
  }
  // 5 - mailbox (contact)
  {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1, 1.1), std(GREEN)); g.add(body);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 2.2, 14, 1, false, 0, Math.PI), std(GREEN));
    cap.rotation.z = Math.PI / 2; cap.rotation.y = Math.PI / 2; cap.position.y = 0.5; g.add(cap);
    const flag = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.8, 0.06), std(ORANGE)); flag.position.set(1.15, 0.5, 0.6); g.add(flag);
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.2, 2.2, 0.2), std(0x6b4a2b)); post.position.y = -1.6; g.add(post);
    g.rotation.y = 0.5;
    out.push(g);
  }
  return out;
}

export function FloatingScene({ active, reduced }: { active: number; reduced: boolean }) {
  const mount = useRef<HTMLDivElement>(null);
  const activeRef = useRef(active);
  const apiRef = useRef<{ poke: () => void } | null>(null);
  activeRef.current = active;

  useEffect(() => {
    apiRef.current?.poke();
  }, [active, reduced]);

  useEffect(() => {
    const host = mount.current;
    if (!host) return;
    let renderer: THREE.WebGLRenderer;
    try {
      const probe = document.createElement("canvas");
      if (!(probe.getContext("webgl2") || probe.getContext("webgl"))) return;
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
    } catch {
      return; // no WebGL: CSS backdrop stays
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.domElement.setAttribute("aria-hidden", "true");
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 60);
    camera.position.set(0, 0, 12);
    scene.add(new THREE.HemisphereLight(0xfff3e0, 0x0a2a1a, 1.1));
    const sun = new THREE.DirectionalLight(0xffffff, 2.2); sun.position.set(4, 6, 8); scene.add(sun);

    const world = new THREE.Group(); scene.add(world);
    const objs = buildObjects();
    objs.forEach((o, i) => {
      const a = (i / objs.length) * Math.PI * 2;
      o.position.set(Math.sin(a) * RADIUS, -i * STEP, Math.cos(a) * RADIUS);
      o.userData = { a, seed: i * 1.7 };
      world.add(o);
    });

    // dust: tiny floating points, one draw call
    const n = 140, pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { pos[i * 3] = (Math.random() - 0.5) * 22; pos[i * 3 + 1] = (Math.random() - 0.5) * 14; pos[i * 3 + 2] = (Math.random() - 0.5) * 10 - 2; }
    const dustGeo = new THREE.BufferGeometry(); dustGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ color: 0xf3e9d5, size: 0.05, transparent: true, opacity: 0.55 }));
    scene.add(dust);

    let wide = true;
    const resize = () => {
      const w = host.clientWidth || window.innerWidth, h = host.clientHeight || window.innerHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h; camera.updateProjectionMatrix();
      wide = w / h > 1.1;
    };
    resize();

    const pointer = { x: 0, y: 0 };
    const onMove = (e: PointerEvent) => { pointer.x = (e.clientX / window.innerWidth - 0.5) * 2; pointer.y = (e.clientY / window.innerHeight - 0.5) * 2; };
    if (!reduced) window.addEventListener("pointermove", onMove, { passive: true });

    // current/target pose of the world group
    let rotY = 0, posX = 0, posY = 0;
    const target = () => {
      const i = Math.min(activeRef.current, objs.length - 1);
      const a = objs[i].userData.a as number;
      return { rotY: -a, posX: wide ? 3.2 : 0, posY: i * STEP + (wide ? 0 : 3.1) , z: -RADIUS + (wide ? 0 : -2.5) };
    };
    const apply = (t: number) => {
      const tg = target();
      world.rotation.y = rotY; world.position.set(posX, posY, tg.z);
      objs.forEach((o) => {
        const s = o.userData.seed as number;
        o.rotation.y += 0; // keep authored yaw; bob only
        o.position.y = -objs.indexOf(o) * STEP + (reduced ? 0 : Math.sin(t * 0.0012 + s) * 0.12);
      });
      dust.rotation.y = reduced ? 0 : t * 0.00004;
      camera.position.x = reduced ? 0 : pointer.x * 0.5;
      camera.position.y = reduced ? 0 : -pointer.y * 0.3;
      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);
    };

    let raf = 0, running = false;
    const frame = (t: number) => {
      const tg = target();
      rotY += (tg.rotY - rotY) * 0.07; posX += (tg.posX - posX) * 0.07; posY += (tg.posY - posY) * 0.07;
      apply(t);
      raf = requestAnimationFrame(frame);
    };
    const start = () => { if (!running && !reduced) { running = true; raf = requestAnimationFrame(frame); } };
    const stop = () => { running = false; cancelAnimationFrame(raf); };
    const staticFrame = () => { const tg = target(); rotY = tg.rotY; posX = tg.posX; posY = tg.posY; apply(0); };

    apiRef.current = { poke: () => (reduced ? staticFrame() : start()) };
    if (reduced) staticFrame(); else start();

    const onVis = () => (document.hidden ? stop() : start());
    document.addEventListener("visibilitychange", onVis);
    const ro = new ResizeObserver(() => { resize(); if (reduced) staticFrame(); });
    ro.observe(host);

    // Blender slot: optional GLB replaces the procedural sign if the file exists.
    let disposed = false;
    (async () => {
      try {
        const head = await fetch("/models/route9-hero.glb", { method: "HEAD" });
        if (!head.ok || disposed) return;
        const { GLTFLoader } = await import("three/examples/jsm/loaders/GLTFLoader.js");
        new GLTFLoader().load("/models/route9-hero.glb", (gltf) => {
          if (disposed) return;
          const old = objs[0]; const slot = gltf.scene;
          slot.position.copy(old.position); world.remove(old); world.add(slot); objs[0] = slot as unknown as THREE.Group;
          slot.userData = old.userData;
          if (reduced) staticFrame();
        });
      } catch { /* no GLB yet: procedural sign stays */ }
    })();

    return () => {
      disposed = true; stop();
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pointermove", onMove);
      ro.disconnect();
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose?.();
        const mat = m.material as THREE.Material | THREE.Material[] | undefined;
        (Array.isArray(mat) ? mat : mat ? [mat] : []).forEach((x) => { (x as THREE.MeshStandardMaterial).map?.dispose(); x.dispose(); });
      });
      renderer.dispose();
      renderer.domElement.remove();
      apiRef.current = null;
    };
  }, [reduced]);

  return <div ref={mount} className="pointer-events-none fixed inset-0 z-0" aria-hidden="true" />;
}
