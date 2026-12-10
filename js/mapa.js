/* =====================================================================
   MAPA 3D DE ARGENTINA — Three.js
   Argentina en puntos de luz, inclinada en perspectiva, con las
   provincias marcadas, rutas animadas desde el origen y marcadores.
   Script clásico (no módulo) para que la web funcione abriendo
   index.html con doble click; Three.js se carga desde CDN.
   Usa los contornos de js/argentina.js.
   ===================================================================== */
(function () {
  const THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
  const DEG = Math.PI / 180;

  // Proyección simple (equirectangular corregida) centrada en Argentina
  const LAT0 = -38.5, LON0 = -64.5;
  const K = 1 / 15; // unidades 3D por grado
  const COSL = Math.cos(LAT0 * DEG);
  const proj = (lon, lat) => [(lon - LON0) * COSL * K, (lat - LAT0) * K];

  function inRing(lon, lat, r) {
    let inside = false;
    for (let i = 0, k = r.length - 2; i < r.length; k = i, i += 2) {
      const xi = r[i], yi = r[i + 1], xk = r[k], yk = r[k + 1];
      if (yi > lat !== yk > lat && lon < ((xk - xi) * (lat - yi)) / (yk - yi) + xi) inside = !inside;
    }
    return inside;
  }

  async function init({ canvas, destinos, origen }) {
    const PROV = window.ARGENTINA;
    if (!PROV) return null;
    const THREE = await import(THREE_URL);

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch (e) {
      console.warn('WebGL no disponible', e);
      return null;
    }
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 200);
    const FOV_TAN = Math.tan((45 / 2) * DEG);

    // Estado controlable desde afuera (GSAP lo anima)
    const state = { offsetX: 0.42, offsetY: 0, scale: 1, draw: 0, zoom: 1, shiftY: 0 };

    // holder: posición en pantalla · pivot: inclinación/giro · map: el plano del mapa (con paneo)
    const holder = new THREE.Group();
    const pivot = new THREE.Group();
    const map = new THREE.Group();
    holder.add(pivot);
    pivot.add(map);
    scene.add(holder);

    /* ---------- Puntos de Argentina ---------- */
    let minLon = 0, maxLon = -180, minLat = 0, maxLat = -90;
    PROV.forEach((p) => p.anillos.forEach((r) => {
      for (let i = 0; i < r.length; i += 2) {
        minLon = Math.min(minLon, r[i]); maxLon = Math.max(maxLon, r[i]);
        minLat = Math.min(minLat, r[i + 1]); maxLat = Math.max(maxLat, r[i + 1]);
      }
    }));
    const pos = [], rnd = [], tint = [];
    const STEP_LAT = 0.3;
    const STEP_LON = STEP_LAT / COSL;
    const provTint = PROV.map((_, i) => ((i * 0.618) % 1));
    for (let lat = minLat; lat <= maxLat; lat += STEP_LAT) {
      const row = Math.round((lat - minLat) / STEP_LAT);
      for (let lon = minLon + (row % 2) * STEP_LON * 0.5; lon <= maxLon; lon += STEP_LON) {
        const pi = PROV.findIndex((p) => p.anillos.some((r) => inRing(lon, lat, r)));
        if (pi < 0) continue;
        const [x, y] = proj(lon, lat);
        pos.push(x, y, 0);
        rnd.push(Math.random());
        tint.push(provTint[pi]);
      }
    }
    const dotGeo = new THREE.BufferGeometry();
    dotGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    dotGeo.setAttribute('aRand', new THREE.Float32BufferAttribute(rnd, 1));
    dotGeo.setAttribute('aTint', new THREE.Float32BufferAttribute(tint, 1));
    const dotMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uSize: { value: 0.0125 },
        uScale: { value: 500 },
        uColA: { value: new THREE.Color('#38e1ff') },
        uColB: { value: new THREE.Color('#3a7bff') },
        uColC: { value: new THREE.Color('#ffb36b') },
      },
      vertexShader: `
        attribute float aRand; attribute float aTint;
        uniform float uSize; uniform float uScale; uniform float uTime;
        varying float vRand; varying float vTint;
        void main(){
          vRand = aRand; vTint = aTint;
          vec3 p = position;
          p.z += 0.006 * sin(uTime * 1.2 + aRand * 40.0);
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = uSize * uScale / -mv.z;
        }`,
      fragmentShader: `
        uniform float uTime; uniform vec3 uColA; uniform vec3 uColB; uniform vec3 uColC;
        varying float vRand; varying float vTint;
        void main(){
          vec2 c = gl_PointCoord - 0.5;
          float d = length(c);
          if (d > 0.5) discard;
          float a = smoothstep(0.5, 0.12, d);
          float tw = 0.72 + 0.28 * sin(uTime * 1.6 + vRand * 50.0);
          vec3 col = mix(uColA, uColB, vTint * 0.75);
          col = mix(col, uColC, smoothstep(0.9, 1.0, vRand));
          gl_FragColor = vec4(col * tw, a * 0.95);
        }`,
    });
    map.add(new THREE.Points(dotGeo, dotMat));

    /* ---------- Límites de provincias ---------- */
    const linePos = [];
    PROV.forEach((p) => p.anillos.forEach((r) => {
      for (let i = 0; i < r.length; i += 2) {
        const j = (i + 2) % r.length;
        const a = proj(r[i], r[i + 1]), b = proj(r[j], r[j + 1]);
        linePos.push(a[0], a[1], 0.002, b[0], b[1], 0.002);
      }
    }));
    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(linePos, 3));
    map.add(new THREE.LineSegments(lineGeo, new THREE.LineBasicMaterial({
      color: '#6fdcff', transparent: true, opacity: 0.32, depthWrite: false, blending: THREE.AdditiveBlending,
    })));

    /* ---------- Grilla de fondo y resplandor ---------- */
    const [gx0, gy0] = proj(-78, -58);
    const [gx1, gy1] = proj(-48, -18);
    const gridPos = [];
    for (let lon = -78; lon <= -48; lon += 5) { const [x] = proj(lon, 0); gridPos.push(x, gy0, -0.01, x, gy1, -0.01); }
    for (let lat = -58; lat <= -18; lat += 5) { const [, y] = proj(0, lat); gridPos.push(gx0, y, -0.01, gx1, y, -0.01); }
    const gridGeo = new THREE.BufferGeometry();
    gridGeo.setAttribute('position', new THREE.Float32BufferAttribute(gridPos, 3));
    map.add(new THREE.LineSegments(gridGeo, new THREE.LineBasicMaterial({ color: '#3a6bff', transparent: true, opacity: 0.08, depthWrite: false })));

    const glowCanvas = document.createElement('canvas');
    glowCanvas.width = glowCanvas.height = 128;
    const gctx = glowCanvas.getContext('2d');
    const gg = gctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    gg.addColorStop(0, 'rgba(58,120,255,0.55)');
    gg.addColorStop(0.5, 'rgba(58,120,255,0.18)');
    gg.addColorStop(1, 'rgba(58,120,255,0)');
    gctx.fillStyle = gg;
    gctx.fillRect(0, 0, 128, 128);
    const [mx0, my0] = proj(minLon, minLat);
    const [mx1, my1] = proj(maxLon, maxLat);
    const glow = new THREE.Mesh(
      new THREE.PlaneGeometry((mx1 - mx0) * 2.2, (my1 - my0) * 1.4),
      new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(glowCanvas), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })
    );
    glow.position.set((mx0 + mx1) / 2, (my0 + my1) / 2, -0.03);
    map.add(glow);
    // el mapa se centra en su caja
    const center = new THREE.Vector3((mx0 + mx1) / 2, (my0 + my1) / 2, 0);
    map.position.copy(center).multiplyScalar(-1);
    const mapBase = map.position.clone();

    /* ---------- Marcadores ---------- */
    const markers = {};
    const ringGeo = new THREE.RingGeometry(0.02, 0.027, 40);
    const coreGeo = new THREE.SphereGeometry(0.011, 16, 16);
    function addMarker(id, lat, lon, color, isOrigin) {
      const [x, y] = proj(lon, lat);
      const g = new THREE.Group();
      g.position.set(x, y, 0.004);
      const core = new THREE.Mesh(coreGeo, new THREE.MeshBasicMaterial({ color }));
      const ring = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color, transparent: true, side: THREE.DoubleSide, depthWrite: false }));
      g.add(core, ring);
      const h = isOrigin ? 0.2 : 0.13;
      const beam = new THREE.Mesh(
        new THREE.CylinderGeometry(0.0022, 0.0022, h, 8, 1, true),
        new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.85, depthWrite: false })
      );
      beam.rotation.x = Math.PI / 2;
      beam.position.z = h / 2;
      g.add(beam);
      map.add(g);
      markers[id] = { group: g, core, ring, beam, x, y, phase: Math.random() * 10, isOrigin };
    }
    addMarker('__origen', origen.lat, origen.lon, '#ff8a3d', true);
    destinos.forEach((d) => addMarker(d.id, d.lat, d.lon, '#45e3ff', false));

    /* ---------- Rutas (arcos de luz) ---------- */
    const arcs = {};
    const [ox, oy] = proj(origen.lon, origen.lat);
    const start = new THREE.Vector3(ox, oy, 0.004);
    destinos.forEach((d, idx) => {
      const [ex, ey] = proj(d.lon, d.lat);
      const end = new THREE.Vector3(ex, ey, 0.004);
      const dist = start.distanceTo(end);
      const lift = 0.05 + dist * 0.38;
      const c1 = start.clone().lerp(end, 0.25); c1.z = lift;
      const c2 = start.clone().lerp(end, 0.75); c2.z = lift;
      const curve = new THREE.CubicBezierCurve3(start, c1, c2, end);
      const mat = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uTime: { value: 0 },
          uOffset: { value: idx * 0.137 },
          uActive: { value: 0 },
          uDraw: { value: 0 },
          uColor: { value: new THREE.Color('#ff9a4a') },
          uHead: { value: new THREE.Color('#fff2c9') },
        },
        vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
        fragmentShader: `
          uniform float uTime; uniform float uOffset; uniform float uActive; uniform float uDraw;
          uniform vec3 uColor; uniform vec3 uHead;
          varying vec2 vUv;
          void main(){
            float t = vUv.x;
            if (t > uDraw) discard;
            float head = fract(uTime * 0.22 + uOffset) * 1.3 - 0.15;
            float d = t - head;
            float trail = smoothstep(-0.22, 0.0, d) * (1.0 - step(0.0, d));
            float base = 0.22 + 0.5 * uActive;
            float a = base + trail * (0.75 + 0.25 * uActive);
            a *= smoothstep(0.0, 0.04, t) * smoothstep(1.0, 0.96, t);
            vec3 col = mix(uColor, uHead, trail);
            gl_FragColor = vec4(col, a);
          }`,
      });
      map.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 80, 0.0035, 6, false), mat));
      arcs[d.id] = mat;
    });

    /* ---------- Estrellas ---------- */
    const starCanvas = document.createElement('canvas');
    starCanvas.width = starCanvas.height = 32;
    const sctx = starCanvas.getContext('2d');
    const grd = sctx.createRadialGradient(16, 16, 0, 16, 16, 16);
    grd.addColorStop(0, 'rgba(255,255,255,1)');
    grd.addColorStop(0.3, 'rgba(255,255,255,0.6)');
    grd.addColorStop(1, 'rgba(255,255,255,0)');
    sctx.fillStyle = grd;
    sctx.fillRect(0, 0, 32, 32);
    const starPos = [], starCol = [];
    const palette = [new THREE.Color('#ffffff'), new THREE.Color('#9fd8ff'), new THREE.Color('#ffd6a8')];
    for (let i = 0; i < 1800; i++) {
      const r = 14 + Math.random() * 30;
      const u = Math.random() * 2 - 1;
      const th = Math.random() * Math.PI * 2;
      const s = Math.sqrt(1 - u * u);
      starPos.push(r * s * Math.cos(th), r * u, r * s * Math.sin(th));
      const c = palette[Math.floor(Math.random() * palette.length)];
      starCol.push(c.r, c.g, c.b);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPos, 3));
    starGeo.setAttribute('color', new THREE.Float32BufferAttribute(starCol, 3));
    const stars = new THREE.Points(
      starGeo,
      new THREE.PointsMaterial({ size: 0.12, map: new THREE.CanvasTexture(starCanvas), transparent: true, depthWrite: false, vertexColors: true, opacity: 0.9 })
    );
    scene.add(stars);

    /* ---------- Orientación / foco ---------- */
    // En reposo el mapa está inclinado hacia atrás, como sobre una mesa, y se balancea apenas.
    const HOME_TILT = -0.78;
    const HOME_YAW = -0.22;
    const TILT_MIN = -1.25, TILT_MAX = -0.2, YAW_LIMIT = 0.9;
    let mode = 'home'; // 'home' | 'focus' | 'free'
    let releasedAt = 0;
    let active = null, hovered = null;
    let dragging = false, yawVel = 0, tiltVel = 0;
    let targetYaw = HOME_YAW, targetTilt = HOME_TILT;
    const pan = new THREE.Vector2(0, 0), targetPan = new THREE.Vector2(0, 0);
    pivot.rotation.x = HOME_TILT;
    pivot.rotation.y = HOME_YAW;

    function updateArcs() {
      Object.entries(arcs).forEach(([k, mat]) => (mat.userData.target = k === active ? 1 : k === hovered ? 0.6 : 0));
    }
    function goHome() {
      mode = 'home';
      targetTilt = HOME_TILT;
      targetPan.set(0, 0);
    }
    function focus(id) {
      const m = markers[id];
      if (!m) return;
      active = id;
      mode = 'focus';
      // acerca el destino al centro y endereza un poco el mapa
      targetPan.set(-(m.x - center.x) * 0.75, -(m.y - center.y) * 0.75);
      targetTilt = -0.6;
      targetYaw = HOME_YAW * 0.5;
      updateArcs();
    }
    function unfocus() {
      active = null;
      goHome();
      updateArcs();
    }
    function highlight(id) {
      hovered = id || null;
      updateArcs();
    }

    /* ---------- Arrastrar para girar ---------- */
    function dragStart() {
      dragging = true;
      mode = 'free';
      yawVel = tiltVel = 0;
    }
    function dragBy(dx, dy = 0) {
      yawVel = dx * 0.004;
      tiltVel = dy * 0.003;
      targetYaw = Math.max(-YAW_LIMIT, Math.min(YAW_LIMIT, targetYaw + yawVel));
      targetTilt = Math.max(TILT_MIN, Math.min(TILT_MAX, targetTilt + tiltVel));
    }
    function dragEnd() {
      dragging = false;
      releasedAt = clock.elapsedTime;
    }

    /* ---------- Proyección de marcadores a pantalla ---------- */
    const projected = [];
    const tmp = new THREE.Vector3();
    function projectMarkers() {
      projected.length = 0;
      Object.entries(markers).forEach(([id, m]) => {
        m.group.getWorldPosition(tmp);
        tmp.project(camera);
        projected.push({ id, x: (tmp.x * 0.5 + 0.5) * W, y: (-tmp.y * 0.5 + 0.5) * H, facing: 1 });
      });
      return projected;
    }
    let onFrame = null;

    /* ---------- Mouse parallax ---------- */
    const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
    window.addEventListener('pointermove', (e) => {
      mouse.x = e.clientX / window.innerWidth - 0.5;
      mouse.y = e.clientY / window.innerHeight - 0.5;
    });

    /* ---------- Resize ---------- */
    let W = 1, H = 1, baseDist = 4.2;
    function resize() {
      W = window.innerWidth;
      H = window.innerHeight;
      renderer.setSize(W, H, false);
      camera.aspect = W / H;
      const fitW = 1.3 / (FOV_TAN * camera.aspect);
      baseDist = Math.max(4.0, fitW);
      camera.updateProjectionMatrix();
      dotMat.uniforms.uScale.value = (H * dpr) / (2 * FOV_TAN);
    }
    window.addEventListener('resize', resize);
    resize();

    /* ---------- Loop ---------- */
    const clock = new THREE.Clock();
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let running = true;

    function frame() {
      requestAnimationFrame(frame);
      if (!running) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;

      // cámara y posición del mapa en pantalla
      const dist = baseDist / (state.scale * state.zoom);
      camera.position.set(0, 0, dist);
      camera.updateMatrixWorld();
      const halfH = FOV_TAN * dist;
      const halfW = halfH * camera.aspect;
      holder.position.set(state.offsetX * halfW, (state.offsetY + state.shiftY) * halfH, 0);

      // giro / inclinación
      if (mode === 'free' && !dragging) {
        if (t - releasedAt > 2.5) goHome();
      }
      if (mode === 'home' && !hovered) {
        targetYaw = HOME_YAW + (reduce ? 0 : Math.sin(t * 0.3) * 0.12);
      }
      const k = Math.min(1, dt * (dragging ? 12 : mode === 'focus' ? 2.6 : 1.6));
      pivot.rotation.y += (targetYaw + mouse.sx * 0.15 - pivot.rotation.y) * k;
      pivot.rotation.x += (targetTilt + mouse.sy * 0.12 - pivot.rotation.x) * k;
      mouse.sx += (mouse.x - mouse.sx) * dt * 2;
      mouse.sy += (mouse.y - mouse.sy) * dt * 2;

      // paneo hacia el destino enfocado + flotación suave
      pan.lerp(targetPan, Math.min(1, dt * 2.4));
      map.position.set(mapBase.x + pan.x, mapBase.y + pan.y, reduce ? 0 : Math.sin(t * 0.8) * 0.02);
      stars.rotation.y = t * 0.004 + mouse.sx * 0.15;
      stars.rotation.x = mouse.sy * 0.1;

      // shaders
      dotMat.uniforms.uTime.value = t;
      Object.values(arcs).forEach((mat) => {
        mat.uniforms.uTime.value = t;
        mat.uniforms.uDraw.value = state.draw;
        const tg = mat.userData.target || 0;
        mat.uniforms.uActive.value += (tg - mat.uniforms.uActive.value) * Math.min(1, dt * 4);
      });

      // marcadores
      Object.entries(markers).forEach(([id, m]) => {
        const isActive = id === active;
        const p = ((t * 0.7 + m.phase) % 1.6) / 1.6;
        m.ring.scale.setScalar(1 + p * (isActive ? 3.2 : 1.8));
        m.ring.material.opacity = (1 - p) * (isActive ? 1 : 0.7);
        const target = isActive ? 1.9 : 1;
        m.core.scale.setScalar(m.core.scale.x + (target - m.core.scale.x) * Math.min(1, dt * 6));
        m.beam.scale.y = 0.7 + 0.3 * Math.sin(t * 2 + m.phase) + (isActive ? 0.8 : 0);
      });

      renderer.render(scene, camera);

      // posiciones en pantalla para los puntos clickeables (HTML)
      if (onFrame) {
        holder.updateMatrixWorld();
        onFrame(projectMarkers(), active);
      }
    }
    frame();

    return {
      state,
      focus,
      unfocus,
      highlight,
      dragStart,
      dragBy,
      dragEnd,
      setOnFrame(fn) { onFrame = fn; },
      setRunning(v) {
        running = v;
        if (v) clock.getDelta();
      },
    };
  }

  window.Mapa3D = { init };
})();
