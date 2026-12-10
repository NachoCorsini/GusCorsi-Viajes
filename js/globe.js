/* =====================================================================
   GLOBO 3D — Three.js
   Continentes en puntos + atmósfera + rutas animadas + marcadores.
   Script clásico (no módulo) para que la web funcione abriendo
   index.html con doble click; Three.js se carga desde CDN.
   ===================================================================== */
(function () {
  const THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
  const DEG = Math.PI / 180;

  function latLonToVec(THREE, lat, lon, r = 1) {
    const phi = (90 - lat) * DEG;
    const theta = (lon + 180) * DEG;
    return new THREE.Vector3(
      -r * Math.sin(phi) * Math.cos(theta),
      r * Math.cos(phi),
      r * Math.sin(phi) * Math.sin(theta)
    );
  }

  function buildLandLookup() {
    const m = window.LAND_MASK;
    if (!m) return () => false;
    const nibs = new Uint8Array(m.data.length);
    for (let i = 0; i < m.data.length; i++) nibs[i] = parseInt(m.data[i], 16);
    return (lat, lon) => {
      let i = Math.floor(90 - lat);
      let j = Math.floor(lon + 180);
      i = Math.min(m.h - 1, Math.max(0, i));
      j = ((j % m.w) + m.w) % m.w;
      const bit = i * m.w + j;
      return (nibs[bit >> 2] >> (3 - (bit & 3))) & 1;
    };
  }

  async function init({ canvas, destinos, origen }) {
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
    // zoom y shiftY se suman a scale/offsetY (para enfocar una ciudad sin pelear con el scroll)
    const state = { offsetX: 0.42, offsetY: 0, scale: 1, draw: 0, zoom: 1, shiftY: 0 };

    const tilt = new THREE.Group();
    const spin = new THREE.Group();
    tilt.add(spin);
    scene.add(tilt);

    /* ---------- Esfera base (oculta los puntos de atrás) ---------- */
    const sphereMat = new THREE.ShaderMaterial({
      uniforms: { uBase: { value: new THREE.Color('#070c24') }, uRim: { value: new THREE.Color('#1e6fff') } },
      vertexShader: `
        varying vec3 vN; varying vec3 vV;
        void main(){
          vec4 mv = modelViewMatrix * vec4(position,1.0);
          vN = normalize(normalMatrix * normal);
          vV = normalize(-mv.xyz);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: `
        uniform vec3 uBase; uniform vec3 uRim;
        varying vec3 vN; varying vec3 vV;
        void main(){
          float f = pow(1.0 - max(dot(vN, vV), 0.0), 3.0);
          gl_FragColor = vec4(uBase + uRim * f * 0.55, 1.0);
        }`,
    });
    spin.add(new THREE.Mesh(new THREE.SphereGeometry(0.995, 64, 64), sphereMat));

    /* ---------- Continentes en puntos ---------- */
    const isLand = buildLandLookup();
    const pos = [];
    const rnd = [];
    const STEP = 1.05;
    for (let lat = -86; lat <= 86; lat += STEP) {
      const count = Math.max(1, Math.floor((360 * Math.cos(lat * DEG)) / STEP));
      const off = Math.random() * (360 / count);
      for (let k = 0; k < count; k++) {
        const lon = -180 + off + (k * 360) / count;
        if (!isLand(lat, lon)) continue;
        const v = latLonToVec(THREE, lat, lon, 1.0);
        pos.push(v.x, v.y, v.z);
        rnd.push(Math.random());
      }
    }
    const dotGeo = new THREE.BufferGeometry();
    dotGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    dotGeo.setAttribute('aRand', new THREE.Float32BufferAttribute(rnd, 1));
    const dotMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uSize: { value: 0.0125 },
        uScale: { value: 500 },
        uColA: { value: new THREE.Color('#38e1ff') },
        uColB: { value: new THREE.Color('#ffb36b') },
      },
      vertexShader: `
        attribute float aRand;
        uniform float uSize; uniform float uScale;
        varying float vFacing; varying float vRand;
        void main(){
          vec4 mv = modelViewMatrix * vec4(position,1.0);
          vec3 n = normalize(normalMatrix * position);
          vFacing = dot(n, normalize(-mv.xyz));
          vRand = aRand;
          gl_Position = projectionMatrix * mv;
          gl_PointSize = uSize * uScale / -mv.z;
        }`,
      fragmentShader: `
        uniform float uTime; uniform vec3 uColA; uniform vec3 uColB;
        varying float vFacing; varying float vRand;
        void main(){
          vec2 c = gl_PointCoord - 0.5;
          float d = length(c);
          if (d > 0.5) discard;
          float a = smoothstep(0.5, 0.15, d);
          float tw = 0.7 + 0.3 * sin(uTime * 1.6 + vRand * 50.0);
          vec3 col = mix(uColA, uColB, smoothstep(0.82, 1.0, vRand));
          float f = smoothstep(-0.05, 0.55, vFacing);
          gl_FragColor = vec4(col * tw, a * f);
        }`,
    });
    spin.add(new THREE.Points(dotGeo, dotMat));

    /* ---------- Atmósfera ---------- */
    const ATM_R = 1.16;
    const atmMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      uniforms: { uColor: { value: new THREE.Color('#3aa0ff') } },
      vertexShader: `
        varying vec3 vN; varying vec3 vV;
        void main(){
          vec4 mv = modelViewMatrix * vec4(position,1.0);
          vN = normalize(normalMatrix * normal);
          vV = normalize(-mv.xyz);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: `
        uniform vec3 uColor;
        varying vec3 vN; varying vec3 vV;
        void main(){
          float d = abs(dot(vN, vV));
          float i = pow(clamp(d / 0.5, 0.0, 1.0), 3.0);
          gl_FragColor = vec4(uColor, i * 0.9);
        }`,
    });
    tilt.add(new THREE.Mesh(new THREE.SphereGeometry(ATM_R, 64, 64), atmMat));

    /* ---------- Marcadores ---------- */
    const markers = {};
    // tamaños pensados para ver Argentina de cerca
    const ringGeo = new THREE.RingGeometry(0.009, 0.0125, 40);
    const coreGeo = new THREE.SphereGeometry(0.0055, 16, 16);
    const Z = new THREE.Vector3(0, 0, 1);
    const Y = new THREE.Vector3(0, 1, 0);

    function addMarker(id, lat, lon, color, isOrigin) {
      const n = latLonToVec(THREE, lat, lon, 1).normalize();
      const g = new THREE.Group();
      g.position.copy(n.clone().multiplyScalar(1.003));
      g.quaternion.setFromUnitVectors(Z, n);

      const core = new THREE.Mesh(coreGeo, new THREE.MeshBasicMaterial({ color }));
      const ring = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color, transparent: true, side: THREE.DoubleSide, depthWrite: false }));
      g.add(core, ring);
      spin.add(g);

      // haz de luz vertical
      const h = isOrigin ? 0.07 : 0.045;
      const beam = new THREE.Mesh(
        new THREE.CylinderGeometry(0.0012, 0.0012, h, 8, 1, true),
        new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.85, depthWrite: false })
      );
      beam.position.copy(n.clone().multiplyScalar(1 + h / 2));
      beam.quaternion.setFromUnitVectors(Y, n);
      spin.add(beam);

      markers[id] = { group: g, core, ring, beam, n, lat, lon, phase: Math.random() * 10, color: new THREE.Color(color), isOrigin };
    }

    addMarker('__origen', origen.lat, origen.lon, '#ff8a3d', true);
    destinos.forEach((d) => addMarker(d.id, d.lat, d.lon, '#45e3ff', false));

    /* ---------- Rutas (arcos) ---------- */
    const arcs = {};
    const start = latLonToVec(THREE, origen.lat, origen.lon, 1.003);
    destinos.forEach((d, idx) => {
      const end = latLonToVec(THREE, d.lat, d.lon, 1.003);
      const dist = start.distanceTo(end);
      const lift = 1 + Math.max(0.02, dist * 0.4);
      const c1 = start.clone().lerp(end, 0.25).normalize().multiplyScalar(lift);
      const c2 = start.clone().lerp(end, 0.75).normalize().multiplyScalar(lift);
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
            float base = 0.16 + 0.5 * uActive;
            float a = base + trail * (0.75 + 0.25 * uActive);
            a *= smoothstep(0.0, 0.04, t) * smoothstep(1.0, 0.96, t);
            vec3 col = mix(uColor, uHead, trail);
            gl_FragColor = vec4(col, a);
          }`,
      });
      const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 96, 0.0018, 6, false), mat);
      spin.add(mesh);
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
    const starPos = [];
    const starCol = [];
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
    // El globo descansa mirando a Argentina. Se puede arrastrar,
    // y al soltarlo vuelve solo a su lugar.
    const HOME = { lat: -38, lon: -65 };
    const h0 = latLonToVec(THREE, HOME.lat, HOME.lon);
    const HOME_SPIN = -Math.atan2(h0.x, h0.z);
    const HOME_TILT = HOME.lat * DEG;
    let mode = 'home'; // 'home' | 'focus' | 'free'
    let releasedAt = 0;
    let active = null;
    let hovered = null;
    let targetSpin = null;
    let dragging = false;
    let dragVel = 0;
    let targetTilt = HOME_TILT;
    spin.rotation.y = HOME_SPIN;
    tilt.rotation.x = HOME_TILT;

    function goHome() {
      mode = 'home';
      targetSpin = null;
      targetTilt = HOME_TILT;
    }

    function nearestAngle(current, target) {
      const TWO = Math.PI * 2;
      let d = (target - current) % TWO;
      if (d > Math.PI) d -= TWO;
      if (d < -Math.PI) d += TWO;
      return current + d;
    }

    function updateArcs() {
      Object.entries(arcs).forEach(([k, mat]) => (mat.userData.target = k === active ? 1 : k === hovered ? 0.6 : 0));
    }

    function focus(id) {
      const m = markers[id];
      if (!m) return;
      active = id;
      mode = 'focus';
      dragVel = 0;
      targetSpin = nearestAngle(spin.rotation.y, -Math.atan2(m.n.x, m.n.z));
      targetTilt = Math.max(-0.9, Math.min(0.9, m.lat * DEG));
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
    const TILT_LIMIT = 1.2; // ~70°: deja ver los polos sin dar vuelta el globo
    let tiltVel = 0;
    function dragStart() {
      dragging = true;
      mode = 'free';
      dragVel = 0;
      tiltVel = 0;
      targetSpin = null;
      // arranca desde la inclinación actual (sin saltos)
      targetTilt = tilt.rotation.x - mouse.sy * 0.25;
    }
    function dragBy(dx, dy = 0) {
      const a = dx * 0.0055;
      spin.rotation.y += a;
      dragVel = a;
      const b = dy * 0.0055;
      targetTilt = Math.max(-TILT_LIMIT, Math.min(TILT_LIMIT, targetTilt + b));
      tiltVel = b;
    }
    function dragEnd() {
      dragging = false;
      releasedAt = clock.elapsedTime;
    }

    /* ---------- Proyección de marcadores a pantalla ---------- */
    const projected = [];
    function projectMarkers() {
      projected.length = 0;
      tilt.getWorldPosition(tmp2);
      Object.entries(markers).forEach(([id, m]) => {
        m.group.getWorldPosition(tmp);
        const normal = tmp3.copy(tmp).sub(tmp2).normalize();
        const facing = normal.dot(tmp4.copy(camera.position).sub(tmp).normalize());
        tmp.project(camera);
        projected.push({ id, x: (tmp.x * 0.5 + 0.5) * W, y: (-tmp.y * 0.5 + 0.5) * H, facing });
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
    const tmp = new THREE.Vector3();
    const tmp2 = new THREE.Vector3();
    const tmp3 = new THREE.Vector3();
    const tmp4 = new THREE.Vector3();
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let running = true;

    function frame() {
      requestAnimationFrame(frame);
      if (!running) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;

      // cámara y posición del globo
      const dist = baseDist / (state.scale * state.zoom);
      camera.position.set(0, 0, dist);
      camera.updateMatrixWorld();
      const halfH = FOV_TAN * dist;
      const halfW = halfH * camera.aspect;
      tilt.position.set(state.offsetX * halfW, (state.offsetY + state.shiftY) * halfH, 0);

      // rotación
      if (dragging || (hovered && mode !== 'focus')) {
        // la mueve el usuario, o está apuntando a una ciudad: quieto
        dragVel = 0;
      } else if (mode === 'free') {
        // inercia al soltar y, después de un momento, vuelve a Argentina
        spin.rotation.y += dragVel;
        dragVel *= 0.93;
        if (Math.abs(tiltVel) > 0.0001) {
          targetTilt = Math.max(-TILT_LIMIT, Math.min(TILT_LIMIT, targetTilt + tiltVel));
          tiltVel *= 0.9;
        }
        if (t - releasedAt > 2.5) goHome();
      } else {
        // en reposo se balancea apenas sobre Argentina
        const sway = reduce ? 0 : Math.sin(t * 0.25) * 0.1;
        const goal = mode === 'focus' ? targetSpin : nearestAngle(spin.rotation.y, HOME_SPIN + sway);
        spin.rotation.y += (goal - spin.rotation.y) * Math.min(1, dt * (mode === 'focus' ? 2.6 : 1.4));
      }
      mouse.sx += (mouse.x - mouse.sx) * dt * 2;
      mouse.sy += (mouse.y - mouse.sy) * dt * 2;
      const tTarget = targetTilt + mouse.sy * 0.25;
      // mientras se arrastra sigue al dedo/mouse más de cerca
      tilt.rotation.x += (tTarget - tilt.rotation.x) * Math.min(1, dt * (dragging ? 12 : 2.6));
      tilt.rotation.z = -mouse.sx * 0.08;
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
        const sc = 1 + p * (isActive ? 3.2 : 1.8);
        m.ring.scale.setScalar(sc);
        m.ring.material.opacity = (1 - p) * (isActive ? 1 : 0.7);
        const target = isActive ? 1.9 : 1;
        const s = m.core.scale.x + (target - m.core.scale.x) * Math.min(1, dt * 6);
        m.core.scale.setScalar(s);
        m.beam.scale.y = 0.7 + 0.3 * Math.sin(t * 2 + m.phase) + (isActive ? 0.8 : 0);
      });

      renderer.render(scene, camera);

      // posiciones en pantalla para los puntos clickeables (HTML)
      if (onFrame) {
        tilt.updateMatrixWorld();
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

  window.Globe = { init };
})();
