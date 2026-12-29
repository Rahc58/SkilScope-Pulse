import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

function clipPoly(poly, ux, uy, c) {
  const out = [];
  for (let k = 0; k < poly.length; k++) {
    const a = poly[k];
    const b = poly[(k + 1) % poly.length];
    const da = a[0] * ux + a[1] * uy - c;
    const db = b[0] * ux + b[1] * uy - c;
    if (da <= 0) out.push(a);
    if (da * db < 0) {
      const t = da / (da - db);
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    }
  }
  return out;
}

function insetPoly(poly, d) {
  const c = poly.reduce(
    (a, p) => [a[0] + p[0] / poly.length, a[1] + p[1] / poly.length],
    [0, 0]
  );
  let out = poly;
  for (let k = 0; k < poly.length; k++) {
    const a = poly[k];
    const b = poly[(k + 1) % poly.length];
    let nx = b[1] - a[1];
    let ny = -(b[0] - a[0]);
    const l = Math.hypot(nx, ny);
    if (l < 1e-6) continue;
    nx /= l;
    ny /= l;
    if ((c[0] - a[0]) * nx + (c[1] - a[1]) * ny > 0) {
      nx = -nx;
      ny = -ny;
    }
    out = clipPoly(out, nx, ny, a[0] * nx + a[1] * ny - d);
  }
  return out;
}

function roundedShape(poly, cx, cy, r) {
  const P = poly.slice();
  for (let changed = true; changed && P.length > 2; ) {
    changed = false;
    for (let i = 0; i < P.length; i++) {
      const q = P[(i + 1) % P.length];
      if (Math.hypot(P[i][0] - q[0], P[i][1] - q[1]) < 1) {
        P.splice(i, 1);
        changed = true;
        break;
      }
    }
  }
  const sh = new THREE.Shape();
  const n = P.length;
  const v = (p) => [p[0] - cx, -(p[1] - cy)];
  for (let i = 0; i < n; i++) {
    const p0 = v(P[(i - 1 + n) % n]);
    const p1 = v(P[i]);
    const p2 = v(P[(i + 1) % n]);
    const l1 = Math.hypot(p0[0] - p1[0], p0[1] - p1[1]);
    const l2 = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
    const rr2 = Math.min(r, l1 * 0.45, l2 * 0.45);
    const a = [
      p1[0] + ((p0[0] - p1[0]) / (l1 || 1)) * rr2,
      p1[1] + ((p0[1] - p1[1]) / (l1 || 1)) * rr2,
    ];
    const b = [
      p1[0] + ((p2[0] - p1[0]) / (l2 || 1)) * rr2,
      p1[1] + ((p2[1] - p1[1]) / (l2 || 1)) * rr2,
    ];
    if (i === 0) sh.moveTo(a[0], a[1]);
    else sh.lineTo(a[0], a[1]);
    sh.quadraticCurveTo(p1[0], p1[1], b[0], b[1]);
  }
  sh.closePath();
  return sh;
}

function drawRoundedRect(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

export default function FacetGlassHero({ onStartAnalyze, theme = "light" }) {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const panelLayerRef = useRef(null);
  const termsRef = useRef(null);
  const backBtnRef = useRef(null);
  const [noGl, setNoGl] = useState(false);

  const actionsRef = useRef({ onStartAnalyze });
  actionsRef.current = { onStartAnalyze };

  const themeRef = useRef(theme);
  themeRef.current = theme;
  const themeUpdateRef = useRef(null);

  useEffect(() => {
    themeUpdateRef.current?.(theme);
  }, [theme]);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
    } catch {
      setNoGl(true);
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(30, 1, 10, 20000);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;

    const pm = new THREE.PMREMGenerator(renderer);
    const envRT = pm.fromScene(new RoomEnvironment(), 0.03);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.48;

    const key = new THREE.DirectionalLight(0xe6eeff, 0.6);
    key.position.set(-900, 1400, 1600);
    scene.add(key);

    const root = new THREE.Group();
    scene.add(root);

    let VW = wrap.clientWidth || 960;
    let VH = wrap.clientHeight || 560;
    let S = 1;
    let BW = 860;
    let GAP = 10;
    let PW = 860;
    let PH = 490;
    let R = 18;
    let T = 11;
    let BEV = 2.2;
    let panelTop = 245;

    function layout() {
      VW = Math.max(320, wrap.clientWidth);
      VH = Math.max(400, wrap.clientHeight);
      const mx = VW < 640 ? 14 : Math.max(20, VW * 0.045);
      const my = VW < 640 ? 16 : Math.max(20, VH * 0.06);
      BW = VW - 2 * mx;
      const BH = VH - 2 * my;
      S = BW / 1180;
      GAP = Math.max(8, 12 * S);
      PW = BW;
      PH = BH; // Full height used for the 5 glass Voronoi cells (top nav bar removed)
      R = Math.max(10, 18 * S);
      T = Math.max(7, 12 * S);
      BEV = Math.max(1.8, 2.4 * S);
      panelTop = BH / 2;

      const dist = VH / 2 / Math.tan(THREE.MathUtils.degToRad(15));
      camera.aspect = VW / VH;
      camera.position.set(0, 0, dist);
      camera.near = dist / 20;
      camera.far = dist * 10;
      camera.updateProjectionMatrix();
      renderer.setSize(VW, VH, false);
    }

    const DPR = Math.min(2, Math.max(1.5, window.devicePixelRatio || 1));
    const pageCv = document.createElement("canvas");
    const pageTex = new THREE.CanvasTexture(pageCv);
    pageTex.colorSpace = THREE.SRGBColorSpace;
    pageTex.anisotropy = 8;

    const hov = { open: false, read: false };

    function getMetrics() {
      const M = VW < 640;
      const f = M ? PW / 520 : PW / 1120;
      const x0 = (M ? 24 : 56) * f;
      const h1 = Math.round(Math.min(PW * (M ? 0.115 : 0.072), PH * 0.18));
      const subSize = Math.max(11.5, 15 * f);
      const subLh = Math.max(17, 23 * f);
      const subLines = M
        ? ["Analyze writing, ATS structure,", "and live job matches right in", "your browser."]
        : [
            "Analyze writing quality, ATS readability, and live job matches",
            "in the browser. Transparent guidance, real opportunities.",
          ];
      const subY = PH * 0.21 + h1 * 1.02 * 2 + h1 * 0.24;
      const btnY = subY + subLh * subLines.length + 28 * f;
      const btnW = Math.max(122, 150 * f);
      const btnH = Math.max(36, 42 * f);
      return {
        f,
        eyebrow: { x: x0, y: PH * 0.12, s: Math.max(9.5, 11 * f) },
        h1: { x: x0 - h1 * 0.02, y: PH * 0.2, s: h1, lh: h1 * 1.02 },
        sub: { x: x0, y: subY, s: subSize, lh: subLh, lines: subLines },
        btn: { x: x0, y: btnY, w: btnW, h: btnH, s: Math.max(11.5, 13.5 * f) },
        foot: { x: x0, y: PH - (M ? 24 : 30) * f, s: Math.max(9.5, 11 * f) },
        label: { x: PW - (M ? 24 : 52) * f, y: PH - (M ? 24 : 30) * f, s: Math.max(9.5, 11 * f) },
      };
    }

    const bl = (y, s, lh = s) => y + (lh - 1.21 * s) / 2 + 0.96 * s;

    function drawPage() {
      const isDark = themeRef.current === "dark";
      pageCv.width = Math.round(PW * DPR);
      pageCv.height = Math.round(PH * DPR);
      const c = pageCv.getContext("2d");
      c.setTransform(DPR, 0, 0, DPR, 0, 0);
      c.clearRect(0, 0, PW, PH);

      const l = getMetrics();
      c.textBaseline = "alphabetic";
      c.font = `600 ${l.eyebrow.s}px "Geist Variable", Inter, system-ui, sans-serif`;
      c.fillStyle = isDark ? "rgba(255,255,255,0.48)" : "rgba(15,23,42,0.55)";
      c.fillText("SKILSCOP PULSEAI · RESUME STUDIO", l.eyebrow.x, bl(l.eyebrow.y, l.eyebrow.s));

      c.font = `600 ${l.h1.s}px "Geist Variable", Inter, system-ui, sans-serif`;
      const g = c.createLinearGradient(0, l.h1.y, 0, l.h1.y + l.h1.lh * 2);
      if (isDark) {
        g.addColorStop(0, "#ffffff");
        g.addColorStop(1, "#a1a1aa");
      } else {
        g.addColorStop(0, "#09090b");
        g.addColorStop(1, "#3f3f46");
      }
      c.fillStyle = g;
      c.fillText("Know what weakens", l.h1.x, bl(l.h1.y, l.h1.s, l.h1.lh));
      c.fillText("your resume.", l.h1.x, bl(l.h1.y + l.h1.lh, l.h1.s, l.h1.lh));

      c.font = `400 ${l.sub.s}px "Geist Variable", Inter, system-ui, sans-serif`;
      c.fillStyle = isDark ? "rgba(255,255,255,0.65)" : "rgba(24,24,27,0.72)";
      l.sub.lines.forEach((t, i) =>
        c.fillText(t, l.sub.x, bl(l.sub.y + l.sub.lh * i, l.sub.s, l.sub.lh))
      );

      const b = l.btn;
      c.fillStyle = hov.open
        ? "#10b981"
        : isDark
        ? "#ffffff"
        : "#09090b";
      drawRoundedRect(c, b.x, b.y, b.w, b.h, 8 * Math.max(0.7, l.f));
      c.fill();

      c.font = `600 ${b.s}px "Geist Variable", Inter, system-ui, sans-serif`;
      c.fillStyle = hov.open
        ? "#ffffff"
        : isDark
        ? "#09090b"
        : "#ffffff";
      c.textBaseline = "middle";
      c.textAlign = "center";
      c.fillText("Analyze resume", b.x + b.w / 2, b.y + b.h / 2 + 0.5);

      const readX = b.x + b.w + 24 * l.f;
      c.textAlign = "left";
      c.fillStyle = hov.read
        ? isDark
          ? "#ffffff"
          : "#2563eb"
        : isDark
        ? "rgba(255,255,255,0.88)"
        : "rgba(9,9,11,0.86)";
      c.fillText("Read 5 checks →", readX, b.y + b.h / 2 + 0.5);
      if (hov.read) {
        const w = c.measureText("Read 5 checks →").width;
        c.fillRect(readX, b.y + b.h / 2 + b.s * 0.72, w, 1.2);
      }

      c.textBaseline = "alphabetic";
      c.font = `400 ${l.foot.s}px "Geist Variable", Inter, system-ui, sans-serif`;
      c.fillStyle = isDark ? "rgba(255,255,255,0.42)" : "rgba(24,24,27,0.52)";
      c.fillText("Guest scan ready · No account required", l.foot.x, bl(l.foot.y, l.foot.s));
      c.textAlign = "right";
      c.fillText("PDF · DOCX · Photo · Drive", l.label.x, bl(l.label.y, l.label.s));
      c.textAlign = "left";
      pageTex.needsUpdate = true;
    }

    function placeDom() {
      const l = getMetrics();
      const P = panelLayerRef.current;
      if (!P) return;

      P.style.width = `${PW}px`;
      P.style.height = `${PH}px`;
      const btn = P.querySelector('[data-role="open"]');
      const read = P.querySelector('[data-role="read"]');
      if (btn) {
        Object.assign(btn.style, {
          left: `${l.btn.x}px`,
          top: `${l.btn.y}px`,
          width: `${l.btn.w}px`,
          height: `${l.btn.h}px`,
        });
      }
      if (read) {
        const rx = l.btn.x + l.btn.w + 20 * l.f;
        Object.assign(read.style, {
          left: `${rx}px`,
          top: `${l.btn.y}px`,
          width: `${l.btn.s * 10.5}px`,
          height: `${l.btn.h}px`,
        });
      }
    }

    function mapLayer(el, w, h, P) {
      if (!el) return;
      const [p0, p1, p2, p3] = P;
      const dx1 = p1.x - p2.x;
      const dx2 = p3.x - p2.x;
      const dx3 = p0.x - p1.x + p2.x - p3.x;
      const dy1 = p1.y - p2.y;
      const dy2 = p3.y - p2.y;
      const dy3 = p0.y - p1.y + p2.y - p3.y;
      const den = dx1 * dy2 - dx2 * dy1;
      if (Math.abs(den) < 1e-5) return;
      const g = (dx3 * dy2 - dx2 * dy3) / den;
      const hh = (dx1 * dy3 - dx3 * dy1) / den;
      const a = p1.x - p0.x + g * p1.x;
      const b = p3.x - p0.x + hh * p3.x;
      const d = p1.y - p0.y + g * p1.y;
      const e = p3.y - p0.y + hh * p3.y;
      el.style.transform = `matrix3d(${a / w},${d / w},0,${g / w},${b / h},${e / h},0,${hh / h},0,0,1,0,${p0.x},${p0.y},0,1)`;
    }

    const _v = new THREE.Vector3();
    function toScreen(x, y, z, obj) {
      _v.set(x, y, z);
      obj.localToWorld(_v);
      _v.project(camera);
      return { x: ((_v.x + 1) / 2) * VW, y: ((1 - _v.y) / 2) * VH };
    }

    const PTS = {
      tAB: [0.22, 0, "x"],
      tBC: [0.515, 0, "x"],
      tCE: [0.84, 0, "x"],
      bAD: [0.34, 1, "x"],
      bDE: [0.865, 1, "x"],
      J0: [0.385, 0.72, "xy"],
      J1: [0.48, 0.62, "xy"],
      J2: [0.716, 0.49, "xy"],
    };
    const pts = Object.fromEntries(
      Object.entries(PTS).map(([k, [x, y, m]], i) => [
        k,
        { bx: x, by: y, x, y, m, ph: i * 1.37, f: 0.05 + i * 0.011 },
      ])
    );
    const CELLS = [
      ["00", "tAB", "J0", "bAD", "01"],
      ["tAB", "tBC", "J1", "J0"],
      ["tBC", "tCE", "J2", "J1"],
      ["J0", "J1", "J2", "bDE", "bAD"],
      ["tCE", "10", "11", "bDE", "J2"],
    ];

    function cellPolys() {
      const W = PW;
      const H = PH;
      const tr = H > W;
      const P = (k) => {
        const [u, v] =
          k.length === 2 && !pts[k] ? [+k[0], +k[1]] : [pts[k].x, pts[k].y];
        return tr ? [v * W, u * H] : [u * W, v * H];
      };
      return CELLS.map((c) => {
        let q = c.map(P);
        if (tr) q = q.reverse();
        return insetPoly(q, GAP / 2);
      });
    }

    const glowU = {
      uGlowPos: { value: new THREE.Vector3() },
      uGlowI: { value: 0 },
      uGlowR: { value: 260 },
      uGlowCol: { value: new THREE.Vector3(0.42, 0.37, 0.62) },
    };

    const baseGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0x17171b,
      roughness: 0.36,
      metalness: 0,
      clearcoat: 0.7,
      clearcoatRoughness: 0.12,
      iridescence: 0.55,
      iridescenceIOR: 1.3,
      iridescenceThicknessRange: [250, 650],
      specularIntensity: 0.7,
      envMapIntensity: 1,
    });
    baseGlassMat.onBeforeCompile = (sh) => {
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
          "#include <emissivemap_fragment>\nfloat gd = length(vWPos.xy - uGlowPos.xy) / uGlowR; totalEmissiveRadiance += uGlowCol * uGlowI * exp(-gd * gd * 1.6);"
        );
    };

    const printMat = new THREE.MeshBasicMaterial({
      map: pageTex,
      transparent: true,
      depthWrite: false,
      toneMapped: false,
    });

    function mkPiece(mat) {
      const g = new THREE.Group();
      const m = baseGlassMat.clone();
      m.onBeforeCompile = baseGlassMat.onBeforeCompile;
      m.customProgramCacheKey = () => "glass";
      const glass = new THREE.Mesh(new THREE.BufferGeometry(), m);
      g.add(glass);
      let print = null;
      if (mat) {
        print = new THREE.Mesh(new THREE.BufferGeometry(), mat);
        print.renderOrder = 2;
        g.add(print);
      }
      root.add(g);
      return {
        g,
        glass,
        print,
        cx: 0,
        cy: 0,
        lift: 0,
        liftv: 0,
        rx: 0,
        rxv: 0,
        ry: 0,
        ryv: 0,
        hv: 0,
        ex: null,
        base: { x: 0, y: 0 },
      };
    }

    const cells = CELLS.map(() => mkPiece(printMat));
    const backPiece = mkPiece(null);

    function applyThemeColors(nextTheme) {
      const isDark = nextTheme === "dark";
      scene.background = new THREE.Color(isDark ? 0x050507 : 0xeef5ff);
      scene.environmentIntensity = isDark ? 0.48 : 0.78;
      const glassHex = isDark ? 0x17171b : 0xdbeafe;
      for (const p of [...cells, backPiece]) {
        p.glass.material.color.setHex(glassHex);
        p.glass.material.roughness = isDark ? 0.36 : 0.22;
      }
      glowU.uGlowCol.value.set(
        isDark ? 0.42 : 0.25,
        isDark ? 0.37 : 0.58,
        isDark ? 0.62 : 1.0
      );
      drawPage();
      drawBackLabel();
    }

    themeUpdateRef.current = (t) => {
      applyThemeColors(t);
    };

    function setGeom(p, poly, uvW, uvH, oy) {
      const ins = insetPoly(poly, BEV);
      const c = ins.reduce(
        (a, q) => [a[0] + q[0] / ins.length, a[1] + q[1] / ins.length],
        [0, 0]
      );
      p.cx = c[0];
      p.cy = c[1];
      const sh = roundedShape(ins, c[0], c[1], Math.max(2, R - BEV));
      p.glass.geometry.dispose();
      p.glass.geometry = new THREE.ExtrudeGeometry(sh, {
        depth: T,
        bevelEnabled: true,
        bevelThickness: BEV * 1.1,
        bevelSize: BEV,
        bevelSegments: 3,
        curveSegments: 5,
      });
      if (p.print) {
        const sh2 = roundedShape(
          insetPoly(poly, Math.max(1, BEV * 0.6)),
          c[0],
          c[1],
          Math.max(2, R - BEV * 0.6)
        );
        const pg = new THREE.ShapeGeometry(sh2, 5);
        const pos = pg.attributes.position;
        const uv = pg.attributes.uv;
        for (let i = 0; i < pos.count; i++) {
          const X = pos.getX(i) + c[0];
          const Y = -pos.getY(i) + c[1];
          uv.setXY(i, X / uvW, 1 - Y / uvH);
        }
        uv.needsUpdate = true;
        p.print.geometry.dispose();
        p.print.geometry = pg;
        p.print.position.z = T + BEV * 1.1 + 0.4;
      }
      p.base = { x: -PW / 2 + c[0], y: oy - c[1] };
    }

    const BACK_POLY = [
      [0.06, 0.2],
      [0.19, 0.12],
      [0.22, 0.26],
      [0.07, 0.24],
    ];
    let backHover = false;

    function drawBackLabel() {
      const isDark = themeRef.current === "dark";
      const fs = Math.max(11, VW * 0.011);
      const w = fs * 6;
      const h = fs * 2;
      const cv =
        backPiece.labelCv || (backPiece.labelCv = document.createElement("canvas"));
      cv.width = Math.round(w * 2);
      cv.height = Math.round(h * 2);
      const c = cv.getContext("2d");
      c.setTransform(2, 0, 0, 2, 0, 0);
      c.font = `600 ${fs}px "Geist Variable", Inter, system-ui, sans-serif`;
      c.fillStyle = backHover
        ? isDark
          ? "#b9abff"
          : "#2563eb"
        : isDark
        ? "#ffffff"
        : "#09090b";
      c.textBaseline = "middle";
      c.textAlign = "center";
      c.fillText("← Back", w / 2, h / 2 + 0.5);

      if (!backPiece.label) {
        backPiece.labelTex = new THREE.CanvasTexture(cv);
        backPiece.labelTex.colorSpace = THREE.SRGBColorSpace;
        backPiece.label = new THREE.Mesh(
          new THREE.PlaneGeometry(1, 1),
          new THREE.MeshBasicMaterial({
            map: backPiece.labelTex,
            transparent: true,
            depthWrite: false,
            toneMapped: false,
          })
        );
        backPiece.label.renderOrder = 3;
        backPiece.g.add(backPiece.label);
      }
      backPiece.label.scale.set(w, h, 1);
      backPiece.labelTex.needsUpdate = true;
    }

    function rebuildBack() {
      const poly = BACK_POLY.map(([x, y]) => [x * VW, y * VH]);
      const k = VW / 1180;
      const bev = Math.max(1.5, 2.4 * k);
      const ins = insetPoly(poly, bev);
      const c = ins.reduce(
        (a, q) => [a[0] + q[0] / ins.length, a[1] + q[1] / ins.length],
        [0, 0]
      );
      backPiece.glass.geometry.dispose();
      backPiece.glass.geometry = new THREE.ExtrudeGeometry(
        roundedShape(ins, c[0], c[1], Math.max(6, 14 * k)),
        {
          depth: Math.max(6, 10 * k),
          bevelEnabled: true,
          bevelThickness: bev * 1.1,
          bevelSize: bev,
          bevelSegments: 3,
          curveSegments: 6,
        }
      );
      backPiece.glass.material.iridescence = 0.45;
      backPiece.glass.material.envMapIntensity = 0.9;
      backPiece.c = c;
      drawBackLabel();
      backPiece.label.position.set(
        0.142 * VW - c[0],
        -(0.205 * VH - c[1]),
        Math.max(6, 10 * k) + bev * 1.1 + 0.6
      );
      if (backBtnRef.current) {
        Object.assign(backBtnRef.current.style, {
          left: `${0.06 * VW}px`,
          top: `${0.12 * VH}px`,
          width: `${0.16 * VW}px`,
          height: `${0.15 * VH}px`,
        });
      }
    }

    function rebuild() {
      const polys = cellPolys();
      cells.forEach((p, i) => setGeom(p, polys[i], PW, PH, panelTop));
    }

    let mode = prefersReduced ? "idle" : "in";
    let modeT = 0;
    const ptr = { has: false, sx: VW / 2, sy: VH / 2 };
    const tilt = { x: 0, y: 0 };
    let hovered = -1;
    let time = 0;
    let glowI = 0;
    let termsO = 0;
    const hitPt = new THREE.Vector3();
    const ray = new THREE.Raycaster();
    const ndc = new THREE.Vector2();

    function seedExplode() {
      cells.forEach((p, i) => {
        const dx = p.base.x / (PW / 2 || 1);
        const dy = p.base.y / (PH / 2 || 1);
        p.ex = {
          vx: dx * 760 * S + (Math.random() - 0.5) * 320 * S,
          vy: dy * 380 * S - 240 * S - Math.random() * 220 * S,
          vz: (400 + Math.random() * 340) * S,
          ax: new THREE.Vector3(
            Math.random() - 0.5,
            Math.random() - 0.5,
            (Math.random() - 0.5) * 0.4
          ).normalize(),
          ang: (2.0 + Math.random() * 1.4) * (Math.random() < 0.5 ? -1 : 1),
          delay: 0.03 * i,
        };
      });
    }

    function handleResize() {
      layout();
      applyThemeColors(themeRef.current);
      placeDom();
      rebuild();
      rebuildBack();
    }

    handleResize();
    if (!prefersReduced) seedExplode();

    const ro = new ResizeObserver(() => handleResize());
    ro.observe(wrap);

    const onPointerMove = (e) => {
      const rect = wrap.getBoundingClientRect();
      ptr.sx = e.clientX - rect.left;
      ptr.sy = e.clientY - rect.top;
      ptr.has = true;
    };
    const onPointerLeave = () => {
      ptr.has = false;
    };
    wrap.addEventListener("pointermove", onPointerMove, { passive: true });
    wrap.addEventListener("pointerleave", onPointerLeave);

    function go(nextMode) {
      if (nextMode === "out" && mode !== "idle") return;
      if (nextMode === "back" && mode !== "terms") return;
      mode = nextMode;
      modeT = 0;
      if (nextMode === "out") {
        seedExplode();
        hov.read = false;
        drawPage();
        termsRef.current?.classList.add("pointer-events-auto");
      }
      if (nextMode === "back") {
        termsRef.current?.classList.remove("pointer-events-auto");
        backBtnRef.current?.classList.add("hidden");
      }
    }

    const P = panelLayerRef.current;
    const btnOpen = P?.querySelector('[data-role="open"]');
    const btnRead = P?.querySelector('[data-role="read"]');
    const btnBack = backBtnRef.current;

    const cleanups = [];
    const bindHover = (el, keyName) => {
      if (!el) return;
      const onEnter = () => {
        hov[keyName] = true;
        drawPage();
      };
      const onLeave = () => {
        hov[keyName] = false;
        drawPage();
      };
      el.addEventListener("pointerenter", onEnter);
      el.addEventListener("pointerleave", onLeave);
      cleanups.push(() => {
        el.removeEventListener("pointerenter", onEnter);
        el.removeEventListener("pointerleave", onLeave);
      });
    };

    bindHover(btnOpen, "open");
    bindHover(btnRead, "read");
    const onOpenClick = () => actionsRef.current.onStartAnalyze?.();
    const onReadClick = () => go("out");
    const onBackClick = () => go("back");

    btnOpen?.addEventListener("click", onOpenClick);
    btnRead?.addEventListener("click", onReadClick);
    btnBack?.addEventListener("click", onBackClick);
    cleanups.push(() => {
      btnOpen?.removeEventListener("click", onOpenClick);
      btnRead?.removeEventListener("click", onReadClick);
      btnBack?.removeEventListener("click", onBackClick);
    });

    const easeFns = {
      inCubic: (t) => t * t * t,
      outBack: (t) => {
        const c1 = 1.25;
        const c3 = c1 + 1;
        return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
      },
      outCubic: (t) => 1 - Math.pow(1 - t, 3),
    };

    function spring(p, prop, target, dt, stiff = 170, damp = 19) {
      const v = prop + "v";
      p[v] += (-(p[prop] - target) * stiff - p[v] * damp) * dt;
      p[prop] += p[v] * dt;
    }

    function panelPoint() {
      ndc.set((ptr.sx / VW) * 2 - 1, -((ptr.sy / VH) * 2 - 1));
      ray.setFromCamera(ndc, camera);
      const pl = new THREE.Plane(new THREE.Vector3(0, 0, 1), -T).applyMatrix4(
        root.matrixWorld
      );
      const hit = new THREE.Vector3();
      if (!ray.ray.intersectPlane(pl, hit)) return null;
      root.worldToLocal(hit);
      return { x: (hit.x + PW / 2) / PW, y: (panelTop - hit.y) / PH };
    }

    function screenToWorld(x, y) {
      ndc.set((x / VW) * 2 - 1, -((y / VH) * 2 - 1));
      ray.setFromCamera(ndc, camera);
      const t = -camera.position.z / (ray.ray.direction.z || -1);
      return camera.position.clone().add(ray.ray.direction.clone().multiplyScalar(t));
    }

    let lastRebuild = -1;
    function step(dt) {
      time += dt;
      modeT += dt;

      if (!prefersReduced) {
        const pn = ptr.has && mode === "idle" ? panelPoint() : null;
        for (const q of Object.values(pts)) {
          let tx = q.bx + Math.sin(time * q.f * 6.283 + q.ph) * 0.025;
          let ty =
            q.by + (q.m === "xy" ? Math.cos(time * q.f * 5.1 + q.ph * 1.3) * 0.04 : 0);
          if (pn) {
            const dx = ((q.bx - pn.x) * PW) / (PH || 1);
            const dy = q.by - pn.y;
            const d = Math.hypot(dx, dy);
            if (d < 0.6) {
              const f = 0.05 * (1 - d / 0.6);
              tx += (dx / (d + 1e-3)) * f * (PH / (PW || 1));
              if (q.m === "xy") ty += (dy / (d + 1e-3)) * f;
            }
          }
          q.x += (tx - q.x) * Math.min(1, dt * 2.5);
          q.y += (ty - q.y) * Math.min(1, dt * 2.5);
        }
        if (time - lastRebuild > 1 / 45) {
          const polys = cellPolys();
          cells.forEach((p, i) => setGeom(p, polys[i], PW, PH, panelTop));
          lastRebuild = time;
        }
      }

      const nx = ptr.has ? (ptr.sx / VW) * 2 - 1 : 0;
      const ny = ptr.has ? -((ptr.sy / VH) * 2 - 1) : 0;
      const k = 1 - Math.exp(-dt / 0.3);
      tilt.y += ((nx * 7 - 1.2) * (Math.PI / 180) - tilt.y) * k;
      tilt.x += ((-ny * 5.5 + 0.8) * (Math.PI / 180) - tilt.x) * k;
      root.rotation.set(tilt.x, tilt.y, 0);

      hovered = -1;
      if (ptr.has && mode === "idle") {
        ndc.set((ptr.sx / VW) * 2 - 1, -((ptr.sy / VH) * 2 - 1));
        ray.setFromCamera(ndc, camera);
        const hit = ray.intersectObjects(
          cells.map((c) => c.glass),
          false
        )[0];
        if (hit) {
          hovered = cells.findIndex((p) => p.glass === hit.object);
          hitPt.copy(hit.point);
        }
      }

      cells.forEach((p, i) => {
        let lift = 0;
        let rx = 0;
        let ry = 0;
        if (i === hovered) {
          lift = 44 * S;
          const lp = root.worldToLocal(hitPt.clone());
          lp.x -= p.base.x;
          lp.y -= p.base.y;
          const hx = THREE.MathUtils.clamp(lp.x / (PW * 0.14), -1, 1);
          const hy = THREE.MathUtils.clamp(lp.y / (PH * 0.22), -1, 1);
          ry = -hx * 0.22;
          rx = hy * 0.22;
        }
        spring(p, "lift", lift, dt);
        p.hv += ((i === hovered ? 1 : 0) - p.hv) * Math.min(1, dt * 7);
        p.glass.material.iridescence = 0.5 + p.hv * 0.5;
        p.glass.material.envMapIntensity = 1 + p.hv * 0.9;
        spring(p, "rx", rx, dt, 150, 17);
        spring(p, "ry", ry, dt, 150, 17);

        let ox = 0;
        let oy = 0;
        let oz = 0;
        let ang = 0;
        let vis = true;
        if (p.ex && (mode === "out" || mode === "terms" || mode === "in" || mode === "back")) {
          let u;
          if (mode === "out") {
            u = easeFns.inCubic(THREE.MathUtils.clamp((modeT - p.ex.delay) / 0.72, 0, 1));
          } else if (mode === "terms") {
            u = 1;
          } else {
            const d = 0.05 + 0.03 * i + (mode === "back" ? 0.02 : 0.1);
            u = 1 - easeFns.outBack(THREE.MathUtils.clamp((modeT - d) / 0.72, 0, 1));
          }
          const tt = u * 1.4;
          ox = p.ex.vx * tt;
          oy = p.ex.vy * tt - 420 * S * tt * tt;
          oz = p.ex.vz * tt;
          ang = p.ex.ang * u;
          vis = u < 0.999;
        }
        p.g.visible = vis;
        p.g.position.set(p.base.x + ox, p.base.y + oy, p.lift + oz);
        p.g.quaternion.setFromAxisAngle(
          p.ex ? p.ex.ax : new THREE.Vector3(0, 0, 1),
          ang
        );
        p.g.quaternion.multiply(
          new THREE.Quaternion().setFromEuler(new THREE.Euler(p.rx, p.ry, 0))
        );
      });

      if (mode === "out" && modeT > 1.0) {
        mode = "terms";
        modeT = 0;
        backBtnRef.current?.classList.remove("hidden");
      }
      if ((mode === "in" || mode === "back") && modeT > 1.12) {
        mode = "idle";
        modeT = 0;
      }

      const showBack =
        mode === "terms" ||
        (mode === "out" && modeT > 0.3) ||
        (mode === "back" && modeT < 0.3);
      const bs =
        mode === "back"
          ? 1 - easeFns.outCubic(Math.min(1, modeT / 0.3))
          : mode === "out"
          ? easeFns.outCubic(Math.min(1, (modeT - 0.3) / 0.45))
          : 1;
      backPiece.g.visible = !!showBack;
      if (showBack && backPiece.c) {
        if (backPiece.g.parent !== scene) scene.attach(backPiece.g);
        backPiece.g.position.set(backPiece.c[0] - VW / 2, VH / 2 - backPiece.c[1], 0);
        backPiece.g.scale.setScalar(Math.max(0.001, 0.55 + 0.45 * bs));
        const bx = 0.142 * VW;
        const by = 0.2 * VH;
        const hw = 0.08 * VW;
        const hh = 0.07 * VH;
        const bh =
          mode === "terms" &&
          ptr.has &&
          Math.abs(ptr.sx - bx) < hw &&
          Math.abs(ptr.sy - by) < hh;
        if (bh !== backHover) {
          backHover = bh;
          drawBackLabel();
        }
        spring(backPiece, "rx", bh ? ((ptr.sy - by) / hh) * 0.12 : 0, dt, 120, 14);
        spring(backPiece, "ry", bh ? ((ptr.sx - bx) / hw) * 0.14 : 0, dt, 120, 14);
        const wob = mode === "out" ? (1 - bs) * 1.2 : 0;
        backPiece.g.rotation.set(
          0.08 + Math.sin(time * 1.3) * 0.03 + backPiece.rx + wob * 0.6,
          -0.16 + Math.cos(time * 1.05) * 0.04 + backPiece.ry - wob,
          Math.sin(time * 0.9) * 0.012
        );
      }

      const tTarget =
        mode === "terms"
          ? 1
          : mode === "out"
          ? THREE.MathUtils.clamp((modeT - 0.28) / 0.4, 0, 1)
          : 0;
      termsO = mode === "back" ? Math.max(0, termsO - dt / 0.25) : tTarget;
      if (termsRef.current) termsRef.current.style.opacity = termsO.toFixed(3);

      glowI += (((ptr.has && mode === "idle") ? 1 : 0) - glowI) * k;
      const gp = screenToWorld(ptr.sx, ptr.sy);
      glowU.uGlowPos.value.copy(gp);
      glowU.uGlowI.value = glowI * (themeRef.current === "dark" ? 0.18 : 0.34);
      glowU.uGlowR.value = 260 * S;

      mapLayer(panelLayerRef.current, PW, PH, [
        toScreen(-PW / 2, panelTop, T, root),
        toScreen(PW / 2, panelTop, T, root),
        toScreen(PW / 2, panelTop - PH, T, root),
        toScreen(-PW / 2, panelTop - PH, T, root),
      ]);

      if (panelLayerRef.current) {
        panelLayerRef.current.style.visibility = mode !== "idle" ? "hidden" : "visible";
      }
    }

    let rafId = 0;
    let last = performance.now();
    if (prefersReduced) {
      step(0.016);
      renderer.render(scene, camera);
    } else {
      const loop = (now) => {
        const dt = Math.min(1 / 30, (now - last) / 1000);
        last = now;
        if (!document.hidden) {
          step(dt);
          renderer.render(scene, camera);
        }
        rafId = requestAnimationFrame(loop);
      };
      rafId = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      wrap.removeEventListener("pointermove", onPointerMove);
      wrap.removeEventListener("pointerleave", onPointerLeave);
      cleanups.forEach((fn) => fn());
      [...cells, backPiece].forEach((p) => {
        p.glass.geometry.dispose();
        p.glass.material.dispose();
        if (p.print) p.print.geometry.dispose();
      });
      pageTex.dispose();
      printMat.dispose();
      envRT.dispose();
      pm.dispose();
      renderer.dispose();
    };
  }, []);

  if (noGl) {
    return (
      <div className="bg-white dark:bg-[#181818] text-zinc-950 dark:text-white rounded-2xl border border-zinc-200 dark:border-[#272727] p-8 space-y-4">
        <p className="caption-3 text-emerald-600 dark:text-emerald-400">
          SKILSCOP PULSEAI · RESUME STUDIO
        </p>
        <h1 className="heading-1">Know what weakens your resume.</h1>
        <p className="body-3 text-zinc-600 dark:text-zinc-400 max-w-xl">
          Analyze writing quality, ATS readability, and live job matches in the browser.
        </p>
        <button
          type="button"
          onClick={onStartAnalyze}
          className="bg-zinc-950 dark:bg-white text-white dark:text-black px-4 py-2 rounded-lg button-sm"
        >
          Analyze resume
        </button>
      </div>
    );
  }

  return (
    <div
      ref={wrapRef}
      className="relative w-full h-[500px] sm:h-[560px] lg:h-[600px] rounded-2xl overflow-hidden bg-[#eef5ff] dark:bg-[#050507] border border-blue-200 dark:border-[#272727] shadow-sm select-none transition-colors duration-500"
    >
      <canvas ref={canvasRef} className="block w-full h-full" aria-hidden="true" />

      {/* Interactive Transparent Hit Layer: Hero Panel */}
      <div
        ref={panelLayerRef}
        className="absolute left-0 top-0 origin-top-left pointer-events-none"
      >
        <button
          type="button"
          data-role="open"
          aria-label="Analyze resume"
          className="absolute bg-transparent border-0 cursor-pointer pointer-events-auto"
        />
        <button
          type="button"
          data-role="read"
          aria-label="Read five core checks"
          className="absolute bg-transparent border-0 cursor-pointer pointer-events-auto"
        />
      </div>

      {/* Shatter Second View: Five Core Checks (Theme-Adaptive & Mobile-Safe) */}
      <div
        ref={termsRef}
        className="absolute inset-0 pointer-events-none flex items-start sm:items-center justify-center pt-28 pb-6 px-5 sm:p-12 overflow-y-auto"
        style={{ opacity: 0 }}
      >
        <div className="max-w-lg mx-auto sm:ml-[26%] space-y-2.5 sm:space-y-3 text-zinc-950 dark:text-white">
          <h2 className="heading-5">Real time resume review, in five checks.</h2>
          <p className="caption-2 text-zinc-600 dark:text-zinc-400">
            <strong className="text-zinc-950 dark:text-white">Content and relevance</strong> — evaluates skills,
            project evidence, and role alignment without inventing facts.
          </p>
          <p className="caption-2 text-zinc-600 dark:text-zinc-400">
            <strong className="text-zinc-950 dark:text-white">ATS readability</strong> — inspects headings, date
            consistency, and text extraction order reliably.
          </p>
          <p className="caption-2 text-zinc-600 dark:text-zinc-400">
            <strong className="text-zinc-950 dark:text-white">Language quality</strong> — detects grammar, spelling,
            and phrasing issues with clear replacement suggestions.
          </p>
          <p className="caption-2 text-zinc-600 dark:text-zinc-400">
            <strong className="text-zinc-950 dark:text-white">Achievements and impact</strong> — flags duty only
            bullets and inserts verified metric placeholders.
          </p>
          <p className="caption-2 text-zinc-600 dark:text-zinc-400">
            <strong className="text-zinc-950 dark:text-white">Live job match</strong> — connects your verified
            skills with active internships and career openings.
          </p>
        </div>
      </div>

      {/* Floating Back Shard Hit Area */}
      <button
        ref={backBtnRef}
        type="button"
        aria-label="Back to glass hero"
        className="hidden absolute bg-transparent border-0 cursor-pointer z-20"
      />
    </div>
  );
}
