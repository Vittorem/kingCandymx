/**
 * King Candy — La Anatomía de nuestro Tiramisú (3D Procedural Three.js)
 * Contenedor Kraft completo 360° (estilo Bambino Plus) que permanece entero abajo
 * mientras las capas artesanales emergen suavemente hacia arriba:
 * Soletas en espresso, Mascarpone artesanal, Chocolate troceado, Soletas, Mascarpone liso,
 * Cacao 100% puro y la tapa Kraft sellada "Tiramisú".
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

  const grad = ctx.createLinearGradient(0, 0, s, s);
  grad.addColorStop(0, 'rgba(255, 240, 215, 0.14)');
  grad.addColorStop(0.5, 'rgba(175, 126, 76, 0.06)');
  grad.addColorStop(1, 'rgba(130, 88, 48, 0.12)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, s, s);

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

  // 2. Interior warm kraft paper
  const kraftInnerCanvas = createProceduralCanvas(128, (ctx, s) => {
    drawKraftGrain(ctx, s, '#DDB587');
  });
  const kraftInnerTex = new THREE.CanvasTexture(kraftInnerCanvas);
  kraftInnerTex.colorSpace = THREE.SRGBColorSpace;
  kraftInnerTex.wrapS = THREE.RepeatWrapping;
  kraftInnerTex.wrapT = THREE.RepeatWrapping;

  // 3. Stamped kraft lid ("Tiramisú" in dark espresso ink)
  const lidCanvas = createProceduralCanvas(512, (ctx, s) => {
    drawKraftGrain(ctx, s, '#D2A777');

    ctx.strokeStyle = 'rgba(122, 82, 44, 0.22)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(s / 2, s / 2, s * 0.45, 0, Math.PI * 2);
    ctx.stroke();

    ctx.save();
    ctx.translate(s / 2, s / 2);
    ctx.fillStyle = '#2B1911';
    ctx.font = '700 62px "Playfair Display", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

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

  // 4. Savoiardi soaked in espresso
  const biscuitCanvas = createProceduralCanvas(128, (ctx, s) => {
    const grad = ctx.createLinearGradient(0, 0, 0, s);
    grad.addColorStop(0, '#5A3119');
    grad.addColorStop(0.22, '#8F5831');
    grad.addColorStop(0.5, '#C48D56');
    grad.addColorStop(0.78, '#8B542E');
    grad.addColorStop(1, '#522B15');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, s, s);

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

  // 5. Artisanal mascarpone cream (warm vanilla-ivory)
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

  // 6. Warm velvety Dutch cocoa dusting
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

  // 7. Soft cocoa dust particle sprite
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
 * Builds a complete, watertight 360° tapered round kraft cup using LatheGeometry
 * (outer tapered wall, rolled paper lip, inner wall & recessed base).
 */
function createCompleteKraftCup(THREE, textures) {
  const cupGroup = new THREE.Group();

  const profile = [
    // Recessed underside
    new THREE.Vector2(0.0, 0.045),
    new THREE.Vector2(0.84, 0.045),
    new THREE.Vector2(0.875, 0.0),
    new THREE.Vector2(0.915, 0.0),
    new THREE.Vector2(0.925, 0.03),
    // Outer tapered wall ascending
    new THREE.Vector2(1.13, 1.2),
    // Thick rolled paper top rim
    new THREE.Vector2(1.168, 1.23),
    new THREE.Vector2(1.172, 1.265),
    new THREE.Vector2(1.142, 1.292),
    new THREE.Vector2(1.102, 1.286),
    new THREE.Vector2(1.076, 1.255),
    // Inner tapered wall descending
    new THREE.Vector2(0.868, 0.095),
    // Inner floor
    new THREE.Vector2(0.84, 0.09),
    new THREE.Vector2(0.0, 0.09),
  ];

  const cupGeo = new THREE.LatheGeometry(profile, 48);
  cupGeo.computeVertexNormals();

  const cupMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.kraftTex,
    bumpMap: textures.kraftTex,
    bumpScale: 0.012,
    roughness: 0.88,
    metalness: 0.0,
    side: THREE.DoubleSide,
  });

  const cupMesh = new THREE.Mesh(cupGeo, cupMat);
  cupGroup.add(cupMesh);

  // Subtle horizontal press seam near base (authentic paper tub detail)
  const seamGeo = new THREE.TorusGeometry(0.932, 0.008, 8, 48);
  seamGeo.rotateX(Math.PI / 2);
  const seamMat = new THREE.MeshStandardMaterial({
    color: 0xb68757,
    roughness: 0.92,
  });
  const seamMesh = new THREE.Mesh(seamGeo, seamMat);
  seamMesh.position.y = 0.065;
  cupGroup.add(seamMesh);

  // Soft ground shadow plane beneath the kraft tub
  const shadowGeo = new THREE.PlaneGeometry(3.05, 3.05);
  shadowGeo.rotateX(-Math.PI / 2);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: textures.shadowTex,
    transparent: true,
    depthWrite: false,
    opacity: 0.86,
  });
  const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
  shadowMesh.position.y = -0.015;
  cupGroup.add(shadowMesh);

  return { cupGroup, shadowMesh };
}

function createKraftLid(THREE, textures) {
  const group = new THREE.Group();
  const outerR = 1.21;
  const innerR = 1.09;

  const sideMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.kraftTex,
    bumpMap: textures.kraftTex,
    bumpScale: 0.01,
    roughness: 0.88,
    metalness: 0.0,
    side: THREE.DoubleSide,
  });

  // Outer vertical rim skirt of lid (fits snugly over the 1.172 rolled rim)
  const skirtGeo = new THREE.CylinderGeometry(outerR, outerR + 0.012, 0.17, 48, 1, true);
  const skirtMesh = new THREE.Mesh(skirtGeo, sideMat);
  skirtMesh.position.y = 0.065;
  group.add(skirtMesh);

  // Thick rolled top border of the lid
  const topRimGeo = new THREE.TorusGeometry(outerR - 0.04, 0.052, 12, 48);
  topRimGeo.rotateX(Math.PI / 2);
  const topRimMesh = new THREE.Mesh(topRimGeo, sideMat);
  topRimMesh.position.y = 0.15;
  group.add(topRimMesh);

  // Recessed top disc stamped with "Tiramisú"
  const discGeo = new THREE.CircleGeometry(innerR + 0.045, 48);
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
  discMesh.position.y = 0.13;
  group.add(discMesh);

  // Underside of lid
  const underGeo = new THREE.CircleGeometry(outerR - 0.01, 40);
  underGeo.rotateX(Math.PI / 2);
  const underMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.kraftInnerTex,
    roughness: 0.9,
  });
  const underMesh = new THREE.Mesh(underGeo, underMat);
  underMesh.position.y = 0.11;
  group.add(underMesh);

  return group;
}

/**
 * Circular layer of plump Savoiardi ladyfingers trimmed to fit cleanly inside the kraft cup.
 */
function createCircularSavoiardiLayer(THREE, biscuitTex, maxRadius, rotate90 = false) {
  const group = new THREE.Group();
  const fingerRadius = 0.125;
  const spacing = 0.295;
  const count = 5;

  const tones = [0xfff2e4, 0xf7e4d0, 0xedd6be, 0xfbe9d6, 0xf2dec8];

  for (let i = 0; i < count; i++) {
    const offsetZ = (i - (count - 1) / 2) * spacing;
    const maxHalfChord = Math.sqrt(Math.max(0.06, maxRadius * maxRadius - offsetZ * offsetZ));
    const fingerLen = Math.max(0.32, maxHalfChord * 2 - 0.06);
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
    mesh.position.set(0, 0.095, offsetZ);
    mesh.rotation.y = (i % 2 === 0 ? 1 : -1) * 0.02;
    group.add(mesh);
  }

  // Thin espresso-soaked sponge bed uniting the Savoiardi
  const bedGeo = new THREE.CylinderGeometry(maxRadius * 0.94, maxRadius * 0.92, 0.04, 32);
  const bedMat = new THREE.MeshStandardMaterial({
    color: 0x62371d,
    roughness: 0.55,
    metalness: 0.04,
    transparent: true,
    opacity: 0.78,
  });
  const bedMesh = new THREE.Mesh(bedGeo, bedMat);
  bedMesh.position.y = 0.032;
  group.add(bedMesh);

  if (rotate90) {
    group.rotation.y = Math.PI / 2;
  }

  return group;
}

/**
 * Smooth, organic artisanal mascarpone cream cushion (no peaks/montañitas).
 */
function createCircularCreamLayer(THREE, creamTex, rBottom, rTop, height, seed = 0) {
  const group = new THREE.Group();

  const bevel = 0.042;
  const profile = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(rBottom - bevel, 0),
    new THREE.Vector2(rBottom, bevel),
    new THREE.Vector2(lerp(rBottom, rTop, 0.5) + 0.015, height * 0.5),
    new THREE.Vector2(rTop, height - bevel),
    new THREE.Vector2(rTop - bevel, height),
    new THREE.Vector2(0, height),
  ];
  const creamGeo = new THREE.LatheGeometry(profile, 36);

  // Gentle hand-leveled organic ripple along edge and top
  const pos = creamGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const rad = Math.hypot(x, z);
    if (rad > rBottom * 0.72) {
      const ang = Math.atan2(z, x);
      const wave = Math.sin(ang * 7 + seed) * 0.012;
      pos.setY(i, y + wave * 0.6);
      pos.setX(i, x * (1 + wave * 0.45));
      pos.setZ(i, z * (1 + wave * 0.45));
    } else if (y > height * 0.8) {
      const softTop = Math.sin(x * 3.2 + seed) * Math.cos(z * 3.2 - seed) * 0.008;
      pos.setY(i, y + softTop);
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

  return group;
}

/**
 * Artisanal chopped dark chocolate chunks & shards ("chocolate troceado") in the middle.
 */
function createChocolateChunksLayer(THREE, radius) {
  const group = new THREE.Group();

  // 3 irregular angular couverture chocolate chunk geometries
  const shardGeos = [
    new THREE.DodecahedronGeometry(0.085, 0),
    new THREE.BoxGeometry(0.14, 0.055, 0.11),
    new THREE.OctahedronGeometry(0.082, 0),
  ];

  // Subtle organic bevel/jitter on faceted chunks
  shardGeos.forEach((geo, idx) => {
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const vy = pos.getY(i);
      const vz = pos.getZ(i);
      const j = 0.85 + hash01(i * 17.3 + idx * 91.1) * 0.32;
      pos.setXYZ(i, vx * j, vy * (0.55 + hash01(i * 11.7) * 0.35), vz * j);
    }
    geo.computeVertexNormals();
  });

  const chocolateMats = [
    new THREE.MeshStandardMaterial({ color: 0x3b1f12, roughness: 0.32, metalness: 0.05 }),
    new THREE.MeshStandardMaterial({ color: 0x4d2a19, roughness: 0.28, metalness: 0.06 }),
    new THREE.MeshStandardMaterial({ color: 0x2c150b, roughness: 0.36, metalness: 0.04 }),
  ];

  const chunkCount = 46;
  const chunkMeta = [];

  for (let i = 0; i < chunkCount; i++) {
    // Golden-angle Vogel spiral distribution for natural even coverage across the disc
    const frac = (i + 0.5) / chunkCount;
    const r = Math.sqrt(frac) * (radius * 0.92);
    const angle = i * 2.3999632 + hash01(i * 7.13) * 0.25;

    const geo = shardGeos[i % shardGeos.length];
    const mat = chocolateMats[i % chocolateMats.length];
    const chunk = new THREE.Mesh(geo, mat);

    const sx = 0.72 + hash01(i * 13.7) * 0.85;
    const sy = 0.65 + hash01(i * 29.3) * 0.75;
    const sz = 0.72 + hash01(i * 43.1) * 0.85;
    chunk.scale.set(sx, sy, sz);

    const baseY = 0.035 + (hash01(i * 61.9) - 0.5) * 0.035;
    chunk.position.set(Math.cos(angle) * r, baseY, Math.sin(angle) * r);
    chunk.rotation.set(
      (hash01(i * 19.1) - 0.5) * 0.9,
      hash01(i * 31.7) * Math.PI * 2,
      (hash01(i * 53.3) - 0.5) * 0.9
    );

    group.add(chunk);
    chunkMeta.push({
      mesh: chunk,
      baseY,
      floatOffset: (hash01(i * 83.7) - 0.5) * 0.09,
    });
  }

  return { group, chunkMeta };
}

/**
 * Smooth, velvety flat-dusted cocoa top layer + warm floating cocoa particles.
 */
function createCircularCocoaLayer(THREE, cocoaTex, particleTex, radius) {
  const group = new THREE.Group();

  const radialSegs = 32;
  const ringSegs = 8;
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let r = 0; r <= ringSegs; r++) {
    const fracR = r / ringSegs;
    const curR = fracR * radius;
    for (let s = 0; s <= radialSegs; s++) {
      const a = (s / radialSegs) * Math.PI * 2;
      const x = Math.cos(a) * curR;
      const z = Math.sin(a) * curR;
      // Soft natural hand-sifted velvet micro-undulation (flat artisanal style)
      const gentleRoll =
        (Math.sin(x * 4.2) * Math.cos(z * 4.2) + Math.sin((x + z) * 2.8)) * 0.012;
      const edgeTaper = fracR > 0.82 ? (fracR - 0.82) * 0.16 : 0;
      const y = gentleRoll - edgeTaper;
      positions.push(x, y, z);
      uvs.push(0.5 + x / (radius * 2), 0.5 + z / (radius * 2));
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

  const blanketGeo = new THREE.BufferGeometry();
  blanketGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  blanketGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  blanketGeo.setIndex(indices);
  blanketGeo.computeVertexNormals();

  const maskCanvas = createProceduralCanvas(128, (ctx, s) => {
    const grad = ctx.createRadialGradient(s / 2, s / 2, s * 0.38, s / 2, s / 2, s * 0.49);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.86, 'rgba(255,255,255,0.95)');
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
    roughness: 0.95,
    metalness: 0.0,
    side: THREE.DoubleSide,
  });

  const blanket = new THREE.Mesh(blanketGeo, blanketMat);
  blanket.position.y = 0.025;
  group.add(blanket);

  // Fine warm cocoa powder particles dusted above (only revealed when lid opens)
  const particleCount = 300;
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
    const py = 0.06 + hash01(i * 41.77) * 0.18;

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
    size: 0.054,
    map: particleTex,
    vertexColors: true,
    transparent: true,
    opacity: 0,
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

  // 1. Contenedor Kraft completo 360° (se queda entero abajo)
  const { cupGroup, shadowMesh } = createCompleteKraftCup(THREE, textures);

  // 2. Primera capa de soletas (Savoiardi) en espresso (radios acotados dentro del vaso)
  const savoiardi1 = createCircularSavoiardiLayer(THREE, textures.biscuitTex, 0.78, false);

  // 3. Primera capa de crema de mascarpone artesanal
  const mascarpone1 = createCircularCreamLayer(THREE, textures.creamTex, 0.82, 0.86, 0.21, 1.4);

  // 4. Chocolate troceado artesanal (en medio)
  const { group: chocolateChunks, chunkMeta } = createChocolateChunksLayer(THREE, 0.88);

  // 5. Segunda capa de soletas en espresso (perpendicular 90°)
  const savoiardi2 = createCircularSavoiardiLayer(THREE, textures.biscuitTex, 0.88, true);

  // 6. Segunda capa de mascarpone artesanal (lisa, sin montañitas)
  const mascarpone2 = createCircularCreamLayer(THREE, textures.creamTex, 0.91, 0.96, 0.22, 3.8);

  // 7. Capa superior de cacao amargo espolvoreado + partículas finas
  const { group: cocoaTop, dustPoints } = createCircularCocoaLayer(
    THREE,
    textures.cocoaTex,
    textures.particleTex,
    0.96
  );

  // 8. Tapa Kraft sellada con "Tiramisú"
  const kraftLid = createKraftLid(THREE, textures);

  // Assembled: todas las capas ocultas dentro del vaso kraft cerrado.
  // Exploded: el vaso completo permanece abajo y todas las capas emergen limpiamente encima del borde.
  const layers = [
    { key: 'cup', group: cupGroup, assembledY: 0.0, explodedY: -0.95 },
    { key: 'savoiardi1', group: savoiardi1, assembledY: 0.13, explodedY: 0.62 },
    { key: 'mascarpone1', group: mascarpone1, assembledY: 0.31, explodedY: 1.0 },
    { key: 'chocolate', group: chocolateChunks, assembledY: 0.52, explodedY: 1.44 },
    { key: 'savoiardi2', group: savoiardi2, assembledY: 0.58, explodedY: 1.72 },
    { key: 'mascarpone2', group: mascarpone2, assembledY: 0.77, explodedY: 2.12 },
    { key: 'cocoa', group: cocoaTop, assembledY: 1.01, explodedY: 2.62 },
    { key: 'lid', group: kraftLid, assembledY: 1.15, explodedY: 3.16 },
  ];

  layers.forEach((layer) => {
    layer.group.position.y = layer.assembledY;
    root.add(layer.group);
  });

  return {
    root,
    layers,
    kraftLid,
    chunkMeta,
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
    chocolate: section.querySelector('[data-layer-label="chocolate"]'),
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
  let userRotationY = 0.15;
  let rotationVelocity = 0;
  let isDragging = false;
  let dragDecided = false;
  let isHorizontalDrag = false;
  let startX = 0;
  let startY = 0;
  let lastX = 0;
  let hasInteracted = false;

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
    btnExploded.addEventListener('click', () => setExplodeTarget(1));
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
      { key: 'cocoa', layerIdx: 6, offsetY: 0.08 },
      { key: 'mascarpone', layerIdx: 5, offsetY: 0.1 },
      { key: 'chocolate', layerIdx: 3, offsetY: 0.05 },
      { key: 'savoiardi', layerIdx: 1, offsetY: 0.08 },
    ];

    const projected = anchors.map((a) => {
      const layer = model.layers[a.layerIdx];
      const worldPos = new THREE_REF.Vector3(0, layer.group.position.y + a.offsetY, 0);
      worldPos.project(camera);
      const yPct = clamp((1 - worldPos.y) * 50, 14, 88);
      return { key: a.key, yPct };
    });

    const minGap = isDesktop ? 18.5 : 20;
    for (let i = 1; i < projected.length; i++) {
      if (projected[i].yPct < projected[i - 1].yPct + minGap) {
        projected[i].yPct = Math.min(90, projected[i - 1].yPct + minGap);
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

    // Gentle continuous Y auto-rotation (user can drag horizontally anytime)
    if (!isDragging) {
      if (Math.abs(rotationVelocity) > 0.0002) {
        userRotationY += rotationVelocity;
        rotationVelocity *= Math.pow(0.92, dt * 60);
      } else if (!prefersReducedMotion) {
        userRotationY += dt * 0.22;
      }
    }

    const floatBreath = prefersReducedMotion ? 0 : Math.sin(now * 0.0014) * 0.016;
    model.root.rotation.y = userRotationY;

    // Smoothly emerge all edible layers out of the intact kraft cup
    model.layers.forEach((layer, idx) => {
      const baseY = lerp(layer.assembledY, layer.explodedY, currentExplode);
      const subtleFloat = idx === 0 ? 0 : floatBreath * (0.25 + idx * 0.1);
      layer.group.position.y = baseY + subtleFloat;
    });

    // Subtle organic floating separation of chopped chocolate chunks when exploded
    if (model.chunkMeta) {
      for (let i = 0; i < model.chunkMeta.length; i++) {
        const item = model.chunkMeta[i];
        item.mesh.position.y = item.baseY + item.floatOffset * currentExplode;
      }
    }

    // Tilt the stamped "Tiramisú" lid gently forward as it lifts so the stamp stays legible
    if (model.kraftLid) {
      model.kraftLid.rotation.x = lerp(0, 0.34, currentExplode);
      model.kraftLid.position.z = lerp(0, -0.05, currentExplode);
    }

    // Reveal & animate warm cocoa dust cloud only as the lid lifts
    if (model.dustPoints && model.dustPoints.geometry) {
      const dustVis = clamp((currentExplode - 0.14) / 0.35, 0, 1);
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
      model.shadowMesh.material.opacity = lerp(0.86, 0.62, currentExplode);
    }

    // Adaptive camera framing from assembled Bambino cup to full vertical exploded stack
    const isNarrow = stage.clientWidth < 540;
    const camZ = lerp(isNarrow ? 5.15 : 4.55, isNarrow ? 9.65 : 8.55, currentExplode);
    const camY = lerp(2.55, 2.95, currentExplode);
    const lookY = lerp(0.68, 1.18, currentExplode);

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
      const height = stage.clientHeight || 380;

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
        'Modelo 3D interactivo del Tiramisú King Candy en contenedor kraft con sus capas artesanales'
      );

      scene = new THREE.Scene();

      camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 40);
      camera.position.set(0, 2.55, width < 540 ? 5.15 : 4.55);
      camera.lookAt(0, 0.68, 0);

      // Warm bright & airy studio lighting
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
