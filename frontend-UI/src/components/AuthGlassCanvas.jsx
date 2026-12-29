import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export default function AuthGlassCanvas({ theme = "light" }) {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const matRef = useRef(null);
  const glowRef = useRef(null);

  useEffect(() => {
    const isDark = theme === "dark";
    if (matRef.current) {
      matRef.current.color.setHex(isDark ? 0x17171b : 0xdbeafe);
      matRef.current.roughness = isDark ? 0.3 : 0.2;
    }
    if (glowRef.current) {
      glowRef.current.uGlowCol.value.set(
        isDark ? 0.45 : 0.25,
        isDark ? 0.4 : 0.58,
        isDark ? 0.72 : 1.0
      );
    }
  }, [theme]);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    } catch {
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, 1, 1, 2000);
    camera.position.z = 520;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;

    const pm = new THREE.PMREMGenerator(renderer);
    const envRT = pm.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.65;

    const light = new THREE.DirectionalLight(0xe0e7ff, 0.8);
    light.position.set(-200, 300, 400);
    scene.add(light);

    const glowU = {
      uGlowPos: { value: new THREE.Vector3() },
      uGlowI: { value: 0.28 },
      uGlowR: { value: 260 },
      uGlowCol: {
        value: new THREE.Vector3(
          theme === "dark" ? 0.45 : 0.25,
          theme === "dark" ? 0.4 : 0.58,
          theme === "dark" ? 0.72 : 1.0
        ),
      },
    };
    glowRef.current = glowU;

    const mat = new THREE.MeshPhysicalMaterial({
      color: theme === "dark" ? 0x17171b : 0xdbeafe,
      roughness: theme === "dark" ? 0.3 : 0.2,
      metalness: 0.05,
      clearcoat: 0.8,
      clearcoatRoughness: 0.1,
      iridescence: 0.85,
      iridescenceIOR: 1.35,
      iridescenceThicknessRange: [220, 680],
      specularIntensity: 0.85,
      envMapIntensity: 1.2,
    });
    matRef.current = mat;
    mat.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, glowU);
      sh.vertexShader = sh.vertexShader
        .replace("#include <common>", "#include <common>\nvarying vec3 vWPos;")
        .replace(
          "#include <worldpos_vertex>",
          "#include <worldpos_vertex>\nvWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;"
        );
      sh.fragmentShader = sh.fragmentShader
        .replace(
          "#include <common>",
          "#include <common>\nvarying vec3 vWPos; uniform vec3 uGlowPos; uniform float uGlowI; uniform float uGlowR; uniform vec3 uGlowCol;"
        )
        .replace(
          "#include <emissivemap_fragment>",
          "#include <emissivemap_fragment>\nfloat gd = length(vWPos.xy - uGlowPos.xy) / uGlowR; totalEmissiveRadiance += uGlowCol * uGlowI * exp(-gd * gd * 1.5);"
        );
    };

    const shardConfigs = [
      { pts: [[-70, -45], [55, -60], [80, 35], [-45, 55]], pos: [-260, 120, -40], rot: [0.3, 0.4, 0.1], f: 0.45 },
      { pts: [[-60, -35], [75, -45], [50, 60], [-75, 40]], pos: [270, 110, -20], rot: [-0.2, -0.5, 0.2], f: 0.38 },
      { pts: [[-80, -40], [60, -55], [75, 45], [-50, 60]], pos: [-250, -135, -30], rot: [0.4, -0.3, -0.15], f: 0.5 },
      { pts: [[-65, -50], [70, -30], [55, 55], [-75, 35]], pos: [260, -130, -50], rot: [-0.35, 0.35, 0.2], f: 0.42 },
    ];

    const shards = shardConfigs.map((cfg) => {
      const sh = new THREE.Shape();
      cfg.pts.forEach(([x, y], idx) => {
        if (idx === 0) sh.moveTo(x, y);
        else sh.lineTo(x, y);
      });
      sh.closePath();

      const geo = new THREE.ExtrudeGeometry(sh, {
        depth: 10,
        bevelEnabled: true,
        bevelThickness: 2.5,
        bevelSize: 2.5,
        bevelSegments: 3,
      });
      geo.center();
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(...cfg.pos);
      mesh.rotation.set(...cfg.rot);
      scene.add(mesh);
      return { mesh, cfg };
    });

    const ptr = { x: 0, y: 0, active: false };
    const resize = () => {
      const w = Math.max(300, wrap.clientWidth);
      const h = Math.max(300, wrap.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    const onMove = (e) => {
      const rect = wrap.getBoundingClientRect();
      ptr.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      ptr.y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      ptr.active = true;
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    let rafId = 0;
    let time = 0;
    let last = performance.now();

    const renderFrame = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!prefersReduced) {
        time += dt;
        shards.forEach(({ mesh, cfg }, idx) => {
          mesh.position.y = cfg.pos[1] + Math.sin(time * cfg.f + idx * 1.4) * 14;
          mesh.rotation.x = cfg.rot[0] + Math.sin(time * 0.4 + idx) * 0.12 + ptr.y * 0.2;
          mesh.rotation.y = cfg.rot[1] + Math.cos(time * 0.35 + idx) * 0.14 + ptr.x * 0.22;
        });
      }
      glowU.uGlowPos.value.set(ptr.x * 280, ptr.y * 180, 0);
      glowU.uGlowI.value = ptr.active ? 0.35 : 0.16;
      renderer.render(scene, camera);
      if (!prefersReduced) rafId = requestAnimationFrame(renderFrame);
    };

    if (prefersReduced) {
      renderer.render(scene, camera);
    } else {
      rafId = requestAnimationFrame(renderFrame);
    }

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
      shards.forEach(({ mesh }) => mesh.geometry.dispose());
      mat.dispose();
      envRT.dispose();
      pm.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden rounded-2xl bg-[#eef5ff] dark:bg-[#050507] transition-colors duration-500"
    >
      <canvas ref={canvasRef} className="w-full h-full block" />
    </div>
  );
}
