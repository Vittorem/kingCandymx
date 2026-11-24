/**
 * King Candy — La Anatomía de nuestro Tiramisú (3D Procedural Three.js)
 * Contenedor tipo Kraft (estilo Bambino / Bambino Plus) con tapa sellada "Tiramisú",
 * apertura en vista cortada (cutaway) y 6 capas artesanales con colores cálidos reales.
 * Módulo aislado: lazy-load vía CDN ES Modules + IntersectionObserver, sin .glb.
 */

const THREE_CDN_URL = 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function hash01(n) {
  return ((Math.sin(n) * 43758.5453123) % 1 + 1) % 1;
}

function createProceduralCanvas(size, drawFn) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  drawFn(ctx, size);
  return canvas;
}

function drawKraftGrain(ctx, s, baseHex = '#CFA372') {
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, s, s);

  // Subtle paper tone bands
  const grad = ctx.createLinearGradient(0, 0, s, s);
  grad.addColorStop(0, 'rgba(255, 240, 215, 0.14)');
  grad.addColorStop(0.5, 'rgba(175, 126, 76, 0.06)');
  grad.addColorStop(1, 'rgba(130, 88, 48, 0.12)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, s, s);

  // Fine organic kraft pulp fibers & speckles
  const speckCount = Math.floor(s * 6);
  for (let i = 0; i < speckCount; i++) {
    const x = hash01(i * 12.9898 + 1.3) * s;
    const y = hash01(i * 78.233 + 2.7) * s;
    const len = 1 + hash01(i * 37.17) * (s * 0.028);
    const angle = hash01(i * 53.71) * Math.PI * 2;
    ctx.strokeStyle =
      i % 3 === 0
        ? 'rgba(116, 76, 40, 0.18)'
        : i % 3 === 1
          ? 'rgba(242, 215, 178, 0.22)'
          : 'rgba(145, 98, 56, 0.14)';
    ctx.lineWidth = 0.7 + (i % 2) * 0.5;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(angle) * len, y + Math.sin(angle) * len);
    ctx.stroke();
  }
}

function buildTextures(THREE) {
  // 1. Exterior natural kraft paper
  const kraftCanvas = createProceduralCanvas(256, (ctx, s) => {
    drawKraftGrain(ctx, s, '#CFA372');
  });
  const kraftTex = new THREE.CanvasTexture(kraftCanvas);
  kraftTex.colorSpace = THREE.SRGBColorSpace;
  kraftTex.wrapS = THREE.RepeatWrapping;
  kraftTex.wrapT = THREE.RepeatWrapping;

  // 2. Interior warm kraft paper (slightly lighter)
  const kraftInnerCanvas = createProceduralCanvas(128, (ctx, s) => {
    drawKraftGrain(ctx, s, '#DDB587');
  });
  const kraftInnerTex = new THREE.CanvasTexture(kraftInnerCanvas);
  kraftInnerTex.colorSpace = THREE.SRGBColorSpace;
  kraftInnerTex.wrapS = THREE.RepeatWrapping;
  kraftInnerTex.wrapT = THREE.RepeatWrapping;

  // 3. Stamped kraft lid ("Tiramisú" in dark espresso ink, inspired by Bambino Plus)
  const lidCanvas = createProceduralCanvas(512, (ctx, s) => {
    drawKraftGrain(ctx, s, '#D2A777');

    // Subtle concentric press ring
    ctx.strokeStyle = 'rgba(122, 82, 44, 0.22)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(s / 2, s / 2, s * 0.45, 0, Math.PI * 2);
    ctx.stroke();

    // Hand-stamped "Tiramisú" wordmark across center
    ctx.save();
    ctx.translate(s / 2, s / 2);
    ctx.fillStyle = '#2B1911';
    ctx.font = '700 62px "Playfair Display", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Subtle letter spacing to echo artisanal rubber stamp
    const word = 'Tiramisú';
    const chars = Array.from(word);
    const tracking = 5;
    const widths = chars.map((ch) => ctx.measureText(ch).width);
    const totalW = widths.reduce((acc, w) => acc + w, 0) + tracking * (chars.length - 1);
    let cursorX = -totalW / 2;

    chars.forEach((ch, idx) => {
      const w = widths[idx];
      ctx.globalAlpha = 0.86 + hash01(idx * 19.3) * 0.12;
      ctx.fillText(ch, cursorX + w / 2, 0);
      cursorX += w + tracking;
    });
    ctx.restore();
  });
  const lidTex = new THREE.CanvasTexture(lidCanvas);
  lidTex.colorSpace = THREE.SRGBColorSpace;
  lidTex.anisotropy = 4;

  // 4. Savoiardi soaked in espresso (warm golden-sponge center + roasted espresso rims)
  const biscuitCanvas = createProceduralCanvas(128, (ctx, s) => {
    const grad = ctx.createLinearGradient(0, 0, 0, s);
    grad.addColorStop(0, '#5A3119');
    grad.addColorStop(0.22, '#8F5831');
    grad.addColorStop(0.5, '#C48D56');
    grad.addColorStop(0.78, '#8B542E');
    grad.addColorStop(1, '#522B15');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, s, s);

    // Porous baked biscuit crumb + espresso absorption spots
    for (let i = 0; i < 650; i++) {
      const x = hash01(i * 12.9898) * s;
      const y = hash01(i * 78.233) * s;
      const r = 0.6 + (i % 4) * 0.5;
      ctx.fillStyle =
        i % 3 === 0
          ? 'rgba(66, 33, 15, 0.34)'
          : i % 3 === 1
            ? 'rgba(235, 194, 142, 0.34)'
            : 'rgba(130, 76, 38, 0.25)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  const biscuitTex = new THREE.CanvasTexture(biscuitCanvas);
  biscuitTex.colorSpace = THREE.SRGBColorSpace;
  biscuitTex.wrapS = THREE.RepeatWrapping;
  biscuitTex.wrapT = THREE.RepeatWrapping;

  // 5. Artisanal mascarpone cream (warm vanilla-ivory zabaglione hue)
  const creamCanvas = createProceduralCanvas(128, (ctx, s) => {
    ctx.fillStyle = '#FFF3DA';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 420; i++) {
      const x = hash01(i * 45.164) * s;
      const y = hash01(i * 93.719) * s;
      const r = 1 + (i % 5) * 0.85;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(242, 222, 184, 0.26)' : 'rgba(255, 252, 244, 0.4)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  const creamTex = new THREE.CanvasTexture(creamCanvas);
  creamTex.colorSpace = THREE.SRGBColorSpace;
  creamTex.wrapS = THREE.RepeatWrapping;
  creamTex.wrapT = THREE.RepeatWrapping;

  // 6. Warm velvety Dutch cocoa dusting (matching King Candy Mediano photo)
  const cocoaCanvas = createProceduralCanvas(128, (ctx, s) => {
    ctx.fillStyle = '#7C4525';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 1200; i++) {
      const x = hash01(i * 17.31) * s;
      const y = hash01(i * 61.17) * s;
      const r = 0.5 + (i % 3) * 0.6;
      ctx.fillStyle =
        i % 3 === 0
          ? 'rgba(84, 43, 21, 0.45)'
          : i % 3 === 1
            ? 'rgba(158, 96, 56, 0.42)'
            : 'rgba(116, 65, 35, 0.35)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  const cocoaTex = new THREE.CanvasTexture(cocoaCanvas);
  cocoaTex.colorSpace = THREE.SRGBColorSpace;
  cocoaTex.wrapS = THREE.RepeatWrapping;
  cocoaTex.wrapT = THREE.RepeatWrapping;

  // 7. Soft cocoa dust particle sprite (warm roasted cocoa)
  const particleCanvas = createProceduralCanvas(32, (ctx, s) => {
    const grad = ctx.createRadialGradient(s / 2, s / 2, 1, s / 2, s / 2, s / 2);
    grad.addColorStop(0, 'rgba(112, 60, 31, 0.95)');
    grad.addColorStop(0.55, 'rgba(136, 78, 44, 0.55)');
    grad.addColorStop(1, 'rgba(112, 60, 31, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, s, s);
  });
  const particleTex = new THREE.CanvasTexture(particleCanvas);
  particleTex.colorSpace = THREE.SRGBColorSpace;

  // 8. Soft contact shadow under kraft cup
  const shadowCanvas = createProceduralCanvas(128, (ctx, s) => {
    const grad = ctx.createRadialGradient(s / 2, s / 2, s * 0.08, s / 2, s / 2, s * 0.48);
    grad.addColorStop(0, 'rgba(61, 38, 22, 0.28)');
    grad.addColorStop(0.55, 'rgba(61, 38, 22, 0.12)');
    grad.addColorStop(1, 'rgba(61, 38, 22, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, s, s);
  });
  const shadowTex = new THREE.CanvasTexture(shadowCanvas);

  return {
    kraftTex,
    kraftInnerTex,
    lidTex,
    biscuitTex,
    creamTex,
    cocoaTex,
    particleTex,
    shadowTex,
  };
}

/**
 * Builds a thick-walled tapered cylindrical arc (with outer wall, inner wall,
 * top/bottom rims, and solid cutaway vertical end-caps).
 */
function createThickTaperedArcGeometry(
  THREE,
  rBotInner,
  rBotOuter,
  rTopInner,
  rTopOuter,
  height,
  thetaStart,
  thetaLength,
  segments = 32
) {
  const positions = [];
  const uvs = [];

  function pushTri(a, b, c, uva, uvb, uvc) {
    positions.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
    uvs.push(uva[0], uva[1], uvb[0], uvb[1], uvc[0], uvc[1]);
  }

  function pushQuad(a, b, c, d, uva, uvb, uvc, uvd) {
    pushTri(a, b, c, uva, uvb, uvc);
    pushTri(a, c, d, uva, uvc, uvd);
  }

  const pt = (r, y, a) => [Math.sin(a) * r, y, Math.cos(a) * r];


  // Cutaway end-caps (solid cardboard cross-section edges)
  if (thetaLength < Math.PI * 2 - 0.001) {
    const aStart = thetaStart;
    const aEnd = thetaStart + thetaLength;

    pushQuad(
      pt(rBotInner, 0, aStart),
      pt(rBotOuter, 0, aStart),
      pt(rTopOuter, height, aStart),
      pt(rTopInner, height, aStart),
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1]
    );

    pushQuad(
      pt(rBotOuter, 0, aEnd),
      pt(rBotInner, 0, aEnd),
      pt(rTopInner, height, aEnd),
      pt(rTopOuter, height, aEnd),
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1]
    );
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.computeVertexNormals();
  return geo;
}

/**
 * Creates a rounded rolled paper rim matching the exact sin/cos arc of the kraft cup.
 */
function createRolledRimArc(THREE, radius, tubeRadius, thetaStart, thetaLength, material) {
  class ArcCurve extends THREE.Curve {
    getPoint(t, optionalTarget = new THREE.Vector3()) {
      const a = thetaStart + t * thetaLength;
      return optionalTarget.set(Math.sin(a) * radius, 0, Math.cos(a) * radius);
    }
  }
  const tubularSegs = Math.max(16, Math.round((thetaLength / (Math.PI * 2)) * 48));
  const tubeGeo = new THREE.TubeGeometry(new ArcCurve(), tubularSegs, tubeRadius, 10, false);
  return new THREE.Mesh(tubeGeo, material);
}

function createKraftCup(THREE, textures) {
  const height = 1.24;
  const wallThickness = 0.055;
  const rBotOuter = 0.9;
  const rBotInner = rBotOuter - wallThickness;
  const rTopOuter = 1.13;
  const rTopInner = rTopOuter - wallThickness;

  // Front cutaway window = 128° centered at +Z (angle 0)
  const frontHalfAngle = Math.PI * 0.355;
  const frontStart = -frontHalfAngle;
  const frontLen = frontHalfAngle * 2;
  const backStart = frontHalfAngle;
  const backLen = Math.PI * 2 - frontLen;

  const kraftOuterMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.kraftTex,
    bumpMap: textures.kraftTex,
    bumpScale: 0.012,
    roughness: 0.88,
    metalness: 0.0,
  });

  const kraftFrontMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.kraftTex,
    bumpMap: textures.kraftTex,
    bumpScale: 0.012,
    roughness: 0.88,
    metalness: 0.0,
    transparent: true,
    opacity: 1,
  });

  const cupGroup = new THREE.Group();

  // Persistent back 232° kraft shell (forms the cutaway showcase when exploded)
  const backWallGeo = createThickTaperedArcGeometry(
    THREE,
    rBotInner,
    rBotOuter,
    rTopInner,
    rTopOuter,
    height,
    backStart,
    backLen,
    36
  );
  const backWall = new THREE.Mesh(backWallGeo, kraftOuterMat);
  cupGroup.add(backWall);

  // Rolled lip on back arc
  const backRim = createRolledRimArc(THREE, rTopOuter - 0.015, 0.036, backStart, backLen, kraftOuterMat);
  backRim.position.y = height;
  cupGroup.add(backRim);

  // Solid bottom kraft disc (slightly recessed like a real paper tub)
  const bottomGeo = new THREE.CylinderGeometry(rBotInner + 0.015, rBotInner + 0.015, 0.045, 36);
  const bottomMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.kraftInnerTex,
    roughness: 0.9,
    metalness: 0.0,
  });
  const bottomMesh = new THREE.Mesh(bottomGeo, bottomMat);
  bottomMesh.position.y = 0.04;
  cupGroup.add(bottomMesh);

  // Front 128° cutaway door (seals the tub seamlessly at 0%, glides forward & fades on explode)
  const frontCutawayGroup = new THREE.Group();
  const frontWallGeo = createThickTaperedArcGeometry(
    THREE,
    rBotInner,
    rBotOuter,
    rTopInner,
    rTopOuter,
    height,
    frontStart,
    frontLen,
    22
  );
  const frontWall = new THREE.Mesh(frontWallGeo, kraftFrontMat);
  frontCutawayGroup.add(frontWall);

  const frontRim = createRolledRimArc(THREE, rTopOuter - 0.015, 0.036, frontStart, frontLen, kraftFrontMat);
  frontRim.position.y = height;
  frontCutawayGroup.add(frontRim);
  cupGroup.add(frontCutawayGroup);

  // Soft ground shadow plane beneath the kraft tub
  const shadowGeo = new THREE.PlaneGeometry(3.0, 3.0);
  shadowGeo.rotateX(-Math.PI / 2);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: textures.shadowTex,
    transparent: true,
    depthWrite: false,
    opacity: 0.85,
  });
  const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
  shadowMesh.position.y = -0.015;
  cupGroup.add(shadowMesh);

  return { cupGroup, frontCutawayGroup, kraftFrontMat, shadowMesh };
}

function createKraftLid(THREE, textures) {
  const group = new THREE.Group();
  const outerR = 1.19;
  const innerR = 1.07;

  const sideMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.kraftTex,
    bumpMap: textures.kraftTex,
    bumpScale: 0.01,
    roughness: 0.88,
    metalness: 0.0,
  });

  // Outer vertical rim skirt of lid
  const skirtGeo = new THREE.CylinderGeometry(outerR, outerR + 0.01, 0.16, 40, 1, true);
  const skirtMesh = new THREE.Mesh(skirtGeo, sideMat);
  skirtMesh.position.y = 0.05;
  group.add(skirtMesh);

  // Thick rolled top border of the lid (matching Bambino Plus reference)
  const topRimGeo = new THREE.TorusGeometry(outerR - 0.04, 0.052, 12, 44);
  topRimGeo.rotateX(Math.PI / 2);
  const topRimMesh = new THREE.Mesh(topRimGeo, sideMat);
  topRimMesh.position.y = 0.135;
  group.add(topRimMesh);

  // Recessed top disc stamped with "Tiramisú"
  const discGeo = new THREE.CircleGeometry(innerR + 0.04, 44);
  discGeo.rotateX(-Math.PI / 2);
  const discMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.lidTex,
    bumpMap: textures.kraftTex,
    bumpScale: 0.008,
    roughness: 0.86,
    metalness: 0.0,
  });
  const discMesh = new THREE.Mesh(discGeo, discMat);
  discMesh.position.y = 0.115;
  group.add(discMesh);

  // Underside of lid
  const underGeo = new THREE.CircleGeometry(outerR - 0.01, 36);
  underGeo.rotateX(Math.PI / 2);
  const underMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.kraftInnerTex,
    roughness: 0.9,
  });
  const underMesh = new THREE.Mesh(underGeo, underMat);
  underMesh.position.y = 0.095;
  group.add(underMesh);

  return group;
}

/**
 * Circular layer of plump Savoiardi ladyfingers trimmed to fit inside the round kraft cup.
 */
function createCircularSavoiardiLayer(THREE, biscuitTex, maxRadius, rotate90 = false) {
  const group = new THREE.Group();
  const fingerRadius = 0.135;
  const spacing = 0.31;
  const count = 5;

  const tones = [0xfff2e4, 0xf7e4d0, 0xedd6be, 0xfbe9d6, 0xf2dec8];

  for (let i = 0; i < count; i++) {
    const offsetZ = (i - (count - 1) / 2) * spacing;
    const maxHalfChord = Math.sqrt(Math.max(0.08, maxRadius * maxRadius - offsetZ * offsetZ));
    const fingerLen = Math.max(0.35, maxHalfChord * 2 - 0.06);
    const straightLen = Math.max(0.05, fingerLen - fingerRadius * 2);

    const fingerGeo = new THREE.CapsuleGeometry(fingerRadius, straightLen, 6, 12);
    fingerGeo.rotateZ(Math.PI / 2);
    fingerGeo.scale(1, 0.72, 1.02);

    const mat = new THREE.MeshStandardMaterial({
      color: tones[i % tones.length],
      map: biscuitTex,
      bumpMap: biscuitTex,
      bumpScale: 0.025,
      roughness: 0.84,
      metalness: 0.02,
    });

    const mesh = new THREE.Mesh(fingerGeo, mat);
    mesh.position.set(0, 0.1, offsetZ);
    mesh.rotation.y = (i % 2 === 0 ? 1 : -1) * 0.02;
    group.add(mesh);
  }

  // Thin espresso-soaked sponge bed uniting the Savoiardi inside the circular footprint
  const bedGeo = new THREE.CylinderGeometry(maxRadius * 0.94, maxRadius * 0.92, 0.045, 32);
  const bedMat = new THREE.MeshStandardMaterial({
    color: 0x62371d,
    roughness: 0.55,
    metalness: 0.04,
    transparent: true,
    opacity: 0.78,
  });
  const bedMesh = new THREE.Mesh(bedGeo, bedMat);
  bedMesh.position.y = 0.035;
  group.add(bedMesh);

  if (rotate90) {
    group.rotation.y = Math.PI / 2;
  }

  return group;
}

/**
 * Soft organic cylindrical cushion of artisanal mascarpone cream.
 */
function createCircularCreamLayer(THREE, creamTex, rBottom, rTop, height, seed = 0, withPeaks = false) {
  const group = new THREE.Group();

  // Slightly rounded cylindrical mascarpone cushion via LatheGeometry
  const bevel = 0.045;
  const profile = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(rBottom - bevel, 0),
    new THREE.Vector2(rBottom, bevel),
    new THREE.Vector2(lerp(rBottom, rTop, 0.5) + 0.018, height * 0.5),
    new THREE.Vector2(rTop, height - bevel),
    new THREE.Vector2(rTop - bevel, height),
    new THREE.Vector2(0, height),
  ];
  const creamGeo = new THREE.LatheGeometry(profile, 36);

  // Subtle organic hand-spread wave on perimeter
  const pos = creamGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const rad = Math.hypot(x, z);
    if (rad > rBottom * 0.7) {
      const ang = Math.atan2(z, x);
      const wave = Math.sin(ang * 7 + seed) * 0.014;
      pos.setY(i, y + wave * 0.7);
      pos.setX(i, x * (1 + wave * 0.55));
      pos.setZ(i, z * (1 + wave * 0.55));
    }
  }
  creamGeo.computeVertexNormals();

  const creamMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: creamTex,
    bumpMap: creamTex,
    bumpScale: 0.009,
    roughness: 0.38,
    metalness: 0.0,
  });

  const cushion = new THREE.Mesh(creamGeo, creamMat);
  group.add(cushion);

  // Soft piped mascarpone peaks on the top cream layer
  if (withPeaks) {
    const pts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.22, 0.0),
      new THREE.Vector2(0.225, 0.05),
      new THREE.Vector2(0.18, 0.11),
      new THREE.Vector2(0.11, 0.155),
      new THREE.Vector2(0.04, 0.19),
      new THREE.Vector2(0.0, 0.21),
    ];
    const peakGeo = new THREE.LatheGeometry(pts, 14);
    const peakMat = new THREE.MeshStandardMaterial({
      color: 0xfff8ea,
      map: creamTex,
      roughness: 0.36,
      metalness: 0.0,
    });

    // Center dollop + outer ring of 8 artisanal piped peaks
    const centerPeak = new THREE.Mesh(peakGeo, peakMat);
    centerPeak.position.set(0, height - 0.015, 0);
    centerPeak.scale.set(1.15, 1.05, 1.15);
    group.add(centerPeak);

    const ringCount = 8;
    const ringR = rTop * 0.58;
    for (let i = 0; i < ringCount; i++) {
      const angle = (i / ringCount) * Math.PI * 2;
      const peak = new THREE.Mesh(peakGeo, peakMat);
      peak.position.set(Math.cos(angle) * ringR, height - 0.015, Math.sin(angle) * ringR);
      const sy = 0.92 + (i % 3) * 0.07;
      peak.scale.set(1.0, sy, 1.0);
      group.add(peak);
    }
  }

  return group;
}

/**
 * Circular contoured velvet cocoa dusting layer + warm floating cocoa particles.
 */
function createCircularCocoaLayer(THREE, cocoaTex, particleTex, radius) {
  const group = new THREE.Group();

  // Contoured circular blanket matching the center + 8-peak ring beneath
  const discGeo = new THREE.CircleGeometry(radius, 36);
  // Build subdivided radial disc so vertices conform smoothly to the piped peaks
  const radialSegs = 28;
  const ringSegs = 12;
  const positions = [];
  const uvs = [];
  const indices = [];

  const ringR = radius * 0.56;
  const peakCenters = [[0, 0]];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    peakCenters.push([Math.cos(a) * ringR, Math.sin(a) * ringR]);
  }

  function peakHeight(x, z) {
    let h = 0;
    for (let p = 0; p < peakCenters.length; p++) {
      const dx = x - peakCenters[p][0];
      const dz = z - peakCenters[p][1];
      h = Math.max(h, 0.16 * Math.exp(-(dx * dx + dz * dz) * 20));
    }
    return h;
  }

  for (let r = 0; r <= ringSegs; r++) {
    const fracR = r / ringSegs;
    const curR = fracR * radius;
    for (let s = 0; s <= radialSegs; s++) {
      const a = (s / radialSegs) * Math.PI * 2;
      const x = Math.cos(a) * curR;
      const z = Math.sin(a) * curR;
      const edgeTaper = fracR > 0.85 ? (fracR - 0.85) * 0.25 : 0;
      const y = peakHeight(x, z) - edgeTaper;
      positions.push(x, y, z);
      uvs.push(0.5 + (x / (radius * 2)), 0.5 + (z / (radius * 2)));
    }
  }

  const stride = radialSegs + 1;
  for (let r = 0; r < ringSegs; r++) {
    for (let s = 0; s < radialSegs; s++) {
      const i0 = r * stride + s;
      const i1 = i0 + 1;
      const i2 = i0 + stride;
      const i3 = i2 + 1;
      indices.push(i0, i2, i1, i1, i2, i3);
    }
  }

  discGeo.dispose();
  const blanketGeo = new THREE.BufferGeometry();
  blanketGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  blanketGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  blanketGeo.setIndex(indices);
  blanketGeo.computeVertexNormals();

  // Soft feathered circular alpha mask
  const maskCanvas = createProceduralCanvas(128, (ctx, s) => {
    const grad = ctx.createRadialGradient(s / 2, s / 2, s * 0.36, s / 2, s / 2, s * 0.49);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.85, 'rgba(255,255,255,0.95)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, s, s);
  });
  const alphaMap = new THREE.CanvasTexture(maskCanvas);

  const blanketMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: cocoaTex,
    bumpMap: cocoaTex,
    bumpScale: 0.032,
    alphaMap,
    transparent: true,
    opacity: 0.97,
    roughness: 0.94,
    metalness: 0.0,
    side: THREE.DoubleSide,
  });

  const blanket = new THREE.Mesh(blanketGeo, blanketMat);
  blanket.position.y = 0.03;
  group.add(blanket);

  // Fine warm cocoa powder particles dusted above
  const particleCount = 320;
  const pPositions = new Float32Array(particleCount * 3);
  const baseOffsets = new Float32Array(particleCount);
  const colors = new Float32Array(particleCount * 3);

  const cocoaPalette = [
    new THREE.Color(0x7c4525),
    new THREE.Color(0x965833),
    new THREE.Color(0x633319),
    new THREE.Color(0xab6940),
  ];

  for (let i = 0; i < particleCount; i++) {
    const ang = hash01(i * 19.19) * Math.PI * 2;
    const rad = Math.sqrt(hash01(i * 73.13)) * (radius * 0.96);
    const py = 0.1 + hash01(i * 41.77) * 0.22;

    pPositions[i * 3] = Math.cos(ang) * rad;
    pPositions[i * 3 + 1] = py;
    pPositions[i * 3 + 2] = Math.sin(ang) * rad;
    baseOffsets[i] = py;

    const c = cocoaPalette[i % cocoaPalette.length];
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }

  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
  pGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const pMat = new THREE.PointsMaterial({
    size: 0.056,
    map: particleTex,
    vertexColors: true,
    transparent: true,
    opacity: 0.88,
    depthWrite: false,
  });

  const dustPoints = new THREE.Points(pGeo, pMat);
  dustPoints.visible = false;
  dustPoints.userData = { baseOffsets };
  group.add(dustPoints);

  return { group, dustPoints };
}

function buildTiramisuModel(THREE, textures) {
  const root = new THREE.Group();

  // 1. Contenedor Kraft con ventana frontal cutaway
  const { cupGroup, frontCutawayGroup, kraftFrontMat, shadowMesh } = createKraftCup(THREE, textures);

  // 2. Primera capa de soletas (Savoiardi) en espresso (fondo del vaso)
  const savoiardi1 = createCircularSavoiardiLayer(THREE, textures.biscuitTex, 0.85, false);

  // 3. Primera capa de crema de mascarpone artesanal
  const mascarpone1 = createCircularCreamLayer(THREE, textures.creamTex, 0.88, 0.93, 0.24, 1.4, false);

  // 4. Segunda capa de soletas en espresso (perpendicular 90°)
  const savoiardi2 = createCircularSavoiardiLayer(THREE, textures.biscuitTex, 0.94, true);

  // 5. Segunda capa de mascarpone artesanal con picos suaves
  const mascarpone2 = createCircularCreamLayer(THREE, textures.creamTex, 0.96, 1.03, 0.22, 3.8, true);

  // 6. Capa superior de cacao amargo espolvoreado + partículas
  const { group: cocoaTop, dustPoints } = createCircularCocoaLayer(
    THREE,
    textures.cocoaTex,
    textures.particleTex,
    1.03
  );

  // Tapa Kraft sellada con "Tiramisú"
  const kraftLid = createKraftLid(THREE, textures);

  // Assembled (inside the closed kraft cup) vs Exploded (cutaway view) Y positions
  const layers = [
    { key: 'cup', group: cupGroup, assembledY: 0.0, explodedY: -0.45 },
    { key: 'savoiardi1', group: savoiardi1, assembledY: 0.09, explodedY: -0.14 },
    { key: 'mascarpone1', group: mascarpone1, assembledY: 0.29, explodedY: 0.34 },
    { key: 'savoiardi2', group: savoiardi2, assembledY: 0.54, explodedY: 0.84 },
    { key: 'mascarpone2', group: mascarpone2, assembledY: 0.74, explodedY: 1.32 },
    { key: 'cocoa', group: cocoaTop, assembledY: 0.98, explodedY: 1.96 },
    { key: 'lid', group: kraftLid, assembledY: 1.15, explodedY: 2.66 },
  ];

  layers.forEach((layer) => {
    layer.group.position.y = layer.assembledY;
    root.add(layer.group);
  });

  return {
    root,
    layers,
    frontCutawayGroup,
    kraftFrontMat,
    kraftLid,
    dustPoints,
    shadowMesh,
  };
}

export function initTiramisuAnatomy() {
  const section = document.getElementById('anatomia');
  if (!section) return;

  const stage = section.querySelector('#tiramisuStage');
  const loader = section.querySelector('#tiramisuLoader');
  const fallbackEl = section.querySelector('#tiramisuFallback');
  const dragHint = section.querySelector('#tiramisuDragHint');
  const btnAssembled = section.querySelector('#tiramisuBtnAssembled');
  const btnExploded = section.querySelector('#tiramisuBtnExploded');
  const slider = section.querySelector('#tiramisuExplodeSlider');
  const percentBadge = section.querySelector('#tiramisuExplodePercent');
  const labelsContainer = section.querySelector('#tiramisuLabels');

  const labelEls = {
    cocoa: section.querySelector('[data-layer-label="cocoa"]'),
    mascarpone: section.querySelector('[data-layer-label="mascarpone"]'),
    savoiardi: section.querySelector('[data-layer-label="savoiardi"]'),
  };

  if (!stage) return;

  let initialized = false;
  let initializing = false;
  let isInViewport = false;
  let rafId = null;

  let targetExplode = 0;
  let currentExplode = 0;

  let renderer = null;
  let scene = null;
  let camera = null;
  let model = null;
  let THREE_REF = null;

  // Rotation / drag state (horizontal-only so vertical scroll is never hijacked)
  let userRotationY = 0.22;
  let rotationVelocity = 0;
  let isDragging = false;
  let dragDecided = false;
  let isHorizontalDrag = false;
  let startX = 0;
  let startY = 0;
  let lastX = 0;
  let hasInteracted = false;
  let userHasDragged = false;

  const prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function syncControlsUI(val) {
    const clamped = clamp(val, 0, 1);
    if (slider) {
      slider.value = String(Math.round(clamped * 100));
    }
    if (percentBadge) {
      percentBadge.textContent = `${Math.round(clamped * 100)}%`;
    }
    const isExplodedMode = clamped >= 0.5;
    if (btnAssembled && btnExploded) {
      btnAssembled.setAttribute('aria-pressed', String(!isExplodedMode));
      btnExploded.setAttribute('aria-pressed', String(isExplodedMode));
      btnAssembled.classList.toggle('is-active', !isExplodedMode);
      btnExploded.classList.toggle('is-active', isExplodedMode);
    }
    if (labelsContainer) {
      labelsContainer.classList.toggle('is-exploded', clamped > 0.35);
    }
  }

  function setExplodeTarget(val) {
    targetExplode = clamp(val, 0, 1);
    syncControlsUI(targetExplode);
  }

  if (btnAssembled) {
    btnAssembled.addEventListener('click', () => setExplodeTarget(0));
  }
  if (btnExploded) {
    btnExploded.addEventListener('click', () => {
      // Gently reset auto-alignment toward cutaway front if user hasn't dragged manually
      if (!userHasDragged) {
        // Normalize angle to shortest path near front cutaway (0.18 rad)
        const twoPi = Math.PI * 2;
        userRotationY = ((userRotationY % twoPi) + twoPi) % twoPi;
        if (userRotationY > Math.PI) userRotationY -= twoPi;
      }
      setExplodeTarget(1);
    });
  }
  if (slider) {
    slider.addEventListener('input', (e) => {
      const pct = Number(e.target.value) / 100;
      setExplodeTarget(pct);
    });
  }

  syncControlsUI(0);

  function showFallback() {
    if (loader) loader.classList.add('hidden');
    if (fallbackEl) fallbackEl.classList.remove('hidden');
  }

  function bindPointerEvents(canvas) {
    canvas.addEventListener(
      'pointerdown',
      (e) => {
        if (e.button !== 0 && e.pointerType === 'mouse') return;
        isDragging = true;
        dragDecided = false;
        isHorizontalDrag = false;
        startX = e.clientX;
        startY = e.clientY;
        lastX = e.clientX;
        rotationVelocity = 0;
      },
      { passive: true }
    );

    canvas.addEventListener(
      'pointermove',
      (e) => {
        if (!isDragging) return;
        const dxTotal = e.clientX - startX;
        const dyTotal = e.clientY - startY;

        if (!dragDecided) {
          if (Math.abs(dxTotal) < 5 && Math.abs(dyTotal) < 5) return;
          dragDecided = true;
          isHorizontalDrag = Math.abs(dxTotal) >= Math.abs(dyTotal);
          if (!isHorizontalDrag) {
            isDragging = false;
            return;
          }
          userHasDragged = true;
          if (!hasInteracted) {
            hasInteracted = true;
            if (dragHint) dragHint.classList.add('opacity-0');
          }
        }

        if (isHorizontalDrag) {
          const deltaX = e.clientX - lastX;
          lastX = e.clientX;
          const rotStep = deltaX * 0.0085;
          userRotationY += rotStep;
          rotationVelocity = rotStep;
        }
      },
      { passive: true }
    );

    const endDrag = () => {
      isDragging = false;
      dragDecided = false;
      isHorizontalDrag = false;
    };

    window.addEventListener('pointerup', endDrag, { passive: true });
    window.addEventListener('pointercancel', endDrag, { passive: true });
  }

  function updateLabelPositions() {
    if (!camera || !model || !THREE_REF || !labelsContainer) return;

    const visibility = clamp((currentExplode - 0.28) / 0.42, 0, 1);
    const isDesktop = stage.clientWidth >= 640;

    const anchors = [
      { key: 'cocoa', layerIdx: 5, offsetY: 0.16 },
      { key: 'mascarpone', layerIdx: 4, offsetY: 0.15 },
      { key: 'savoiardi', layerIdx: 3, offsetY: 0.08 },
    ];

    const projected = anchors.map((a) => {
      const layer = model.layers[a.layerIdx];
      const worldPos = new THREE_REF.Vector3(0, layer.group.position.y + a.offsetY, 0);
      worldPos.project(camera);
      const yPct = clamp((1 - worldPos.y) * 50, 14, 86);
      return { key: a.key, yPct };
    });

    const minGap = isDesktop ? 19 : 20;
    for (let i = 1; i < projected.length; i++) {
      if (projected[i].yPct < projected[i - 1].yPct + minGap) {
        projected[i].yPct = Math.min(88, projected[i - 1].yPct + minGap);
      }
    }

    projected.forEach(({ key, yPct }) => {
      const el = labelEls[key];
      if (!el) return;
      el.style.opacity = visibility.toFixed(3);
      if (isDesktop) {
        el.style.top = `${yPct.toFixed(1)}%`;
        el.style.transform = `translate3d(${((1 - visibility) * 14).toFixed(1)}px, -50%, 0)`;
      } else {
        el.style.top = '';
        el.style.transform = `translate3d(0, ${((1 - visibility) * 8).toFixed(1)}px, 0)`;
      }
    });
  }

  let lastTime = 0;

  function renderLoop(now) {
    if (!isInViewport || document.visibilityState === 'hidden') {
      rafId = null;
      return;
    }

    rafId = requestAnimationFrame(renderLoop);

    const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.05) : 0.016;
    lastTime = now;

    // Smooth easing (lerp) toward target explode factor
    const easeFactor = prefersReducedMotion ? 1 : 1 - Math.exp(-6.2 * dt);
    currentExplode = lerp(currentExplode, targetExplode, easeFactor);

    // Gentle auto-rotation: rotates slowly when closed; settles cleanly toward cutaway front when exploded
    if (!isDragging) {
      if (Math.abs(rotationVelocity) > 0.0002) {
        userRotationY += rotationVelocity;
        rotationVelocity *= Math.pow(0.92, dt * 60);
      } else if (!prefersReducedMotion) {
        if (targetExplode > 0.35 && !userHasDragged) {
          // Gentle living sway centered on the front cutaway showcase
          const targetAngle = Math.sin(now * 0.0006) * 0.24;
          userRotationY = lerp(userRotationY, targetAngle, 1 - Math.exp(-3.5 * dt));
        } else {
          userRotationY += dt * 0.24;
        }
      }
    }

    const floatBreath = prefersReducedMotion ? 0 : Math.sin(now * 0.0014) * 0.018;
    model.root.rotation.y = userRotationY;

    // Position all layers (cup, 5 edible layers, and stamped kraft lid)
    model.layers.forEach((layer, idx) => {
      const baseY = lerp(layer.assembledY, layer.explodedY, currentExplode);
      const subtleFloat = idx === 0 ? 0 : floatBreath * (0.3 + idx * 0.11);
      layer.group.position.y = baseY + subtleFloat;
    });

    // Smoothly open front kraft wall into cutaway view as it explodes
    const cutawayProgress = clamp(currentExplode / 0.42, 0, 1);
    const cutawayEase = cutawayProgress * cutawayProgress * (3 - 2 * cutawayProgress);
    if (model.frontCutawayGroup && model.kraftFrontMat) {
      model.frontCutawayGroup.position.z = cutawayEase * 0.48;
      model.frontCutawayGroup.position.y = -cutawayEase * 0.08;
      model.kraftFrontMat.opacity = 1 - cutawayEase;
      model.frontCutawayGroup.visible = cutawayEase < 0.99;
    }

    // Tilt the stamped "Tiramisú" lid gently forward as it lifts so the stamp stays clearly legible
    if (model.kraftLid) {
      model.kraftLid.rotation.x = lerp(0, 0.34, currentExplode);
      model.kraftLid.position.z = lerp(0, -0.06, currentExplode);
    }

    // Softly reveal & animate warm cocoa dust cloud only as the lid lifts
    if (model.dustPoints && model.dustPoints.geometry) {
      const dustVis = clamp((currentExplode - 0.12) / 0.35, 0, 1);
      model.dustPoints.visible = dustVis > 0.01;
      model.dustPoints.material.opacity = dustVis * 0.88;
      if (model.dustPoints.visible) {
        const posAttr = model.dustPoints.geometry.attributes.position;
        const baseOffsets = model.dustPoints.userData.baseOffsets;
        const lift = currentExplode * 0.14;
        for (let i = 0; i < posAttr.count; i++) {
          const drift = prefersReducedMotion
            ? 0
            : Math.sin(now * 0.0018 + i * 0.7) * 0.012 * currentExplode;
          posAttr.setY(i, baseOffsets[i] + lift + drift);
        }
        posAttr.needsUpdate = true;
      }
    }

    if (model.shadowMesh) {
      model.shadowMesh.material.opacity = lerp(0.86, 0.56, currentExplode);
    }

    // Adaptive camera framing from assembled Bambino cup to full cutaway exploded stack
    const isNarrow = stage.clientWidth < 540;
    const camZ = lerp(isNarrow ? 5.15 : 4.6, isNarrow ? 7.95 : 7.25, currentExplode);
    const camY = lerp(2.55, 2.45, currentExplode);
    const lookY = lerp(0.68, 1.12, currentExplode);

    camera.position.set(0, camY, camZ);
    camera.lookAt(0, lookY, 0);

    renderer.render(scene, camera);
    updateLabelPositions();
  }

  function startLoop() {
    if (!initialized || rafId !== null || document.visibilityState === 'hidden') return;
    lastTime = 0;
    rafId = requestAnimationFrame(renderLoop);
  }

  function stopLoop() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  async function initScene() {
    if (initialized || initializing) return;
    initializing = true;

    try {
      const THREE = await import(THREE_CDN_URL);
      THREE_REF = THREE;

      const width = stage.clientWidth || 320;
      const height = stage.clientHeight || 360;

      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setSize(width, height, false);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.08;

      renderer.domElement.className = 'anatomy-canvas';
      renderer.domElement.setAttribute(
        'aria-label',
        'Modelo 3D interactivo del Tiramisú King Candy en contenedor kraft con vista cortada por capas'
      );

      scene = new THREE.Scene();

      camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 35);
      camera.position.set(0, 2.55, width < 540 ? 5.15 : 4.6);
      camera.lookAt(0, 0.68, 0);

      // Warm bright & airy studio lighting (preserves warm kraft, ivory cream & roasted cocoa hues)
      const hemiLight = new THREE.HemisphereLight(0xfffaf2, 0xe6ccb0, 1.45);
      hemiLight.position.set(0, 6, 0);
      scene.add(hemiLight);

      const keyLight = new THREE.DirectionalLight(0xfff5e6, 1.72);
      keyLight.position.set(4.2, 7.2, 5.4);
      scene.add(keyLight);

      const fillLight = new THREE.DirectionalLight(0xffeed6, 0.85);
      fillLight.position.set(-4.8, 3.2, 3.8);
      scene.add(fillLight);

      const rimLight = new THREE.DirectionalLight(0xffe6bf, 0.72);
      rimLight.position.set(-1.2, 4.8, -5.2);
      scene.add(rimLight);

      const textures = buildTextures(THREE);
      model = buildTiramisuModel(THREE, textures);
      scene.add(model.root);

      stage.appendChild(renderer.domElement);
      bindPointerEvents(renderer.domElement);

      if (loader) {
        loader.classList.add('opacity-0', 'pointer-events-none');
        setTimeout(() => loader.remove(), 350);
      }

      const handleResize = () => {
        if (!renderer || !camera || !stage) return;
        const w = stage.clientWidth;
        const h = stage.clientHeight;
        if (w <= 0 || h <= 0) return;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
        renderer.setSize(w, h, false);
        if (rafId === null) {
          renderer.render(scene, camera);
          updateLabelPositions();
        }
      };

      if ('ResizeObserver' in window) {
        const ro = new ResizeObserver(handleResize);
        ro.observe(stage);
      } else {
        window.addEventListener('resize', handleResize, { passive: true });
      }

      renderer.domElement.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
        stopLoop();
      });
      renderer.domElement.addEventListener('webglcontextrestored', () => {
        if (isInViewport) startLoop();
      });

      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'hidden') {
          stopLoop();
        } else if (isInViewport) {
          startLoop();
        }
      });

      initialized = true;
      initializing = false;

      renderer.render(scene, camera);
      updateLabelPositions();

      if (isInViewport) {
        startLoop();
      }
    } catch (err) {
      initializing = false;
      console.warn('[Tiramisu3D] WebGL/Three.js fallback activado:', err);
      showFallback();
    }
  }

  if ('IntersectionObserver' in window) {
    const lazyObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            initScene();
            lazyObserver.disconnect();
          }
        });
      },
      { rootMargin: '240px 0px' }
    );
    lazyObserver.observe(section);

    const visibilityObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          isInViewport = entry.isIntersecting;
          if (isInViewport) {
            if (!initialized && !initializing) {
              initScene();
            } else {
              startLoop();
            }
          } else {
            stopLoop();
          }
        });
      },
      { threshold: 0.05 }
    );
    visibilityObserver.observe(section);
  } else {
    isInViewport = true;
    initScene();
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initTiramisuAnatomy, { once: true });
} else {
  initTiramisuAnatomy();
}
