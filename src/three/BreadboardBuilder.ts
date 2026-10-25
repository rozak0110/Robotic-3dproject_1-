import * as THREE from 'three';

export interface BreadboardStripInfo {
  stripId: string;
  label: string;
  subLabel: string;
  stripType: 'power-pos' | 'power-neg' | 'terminal';
  holeCount: number;
}

export interface BreadboardRig {
  rootGroup: THREE.Group;
  exportableBreadboardGroup: THREE.Group;
  clickableMeshes: THREE.Object3D[];
  hoverTargets: THREE.Object3D[];
  setHoveredStrip: (stripId: string | null, holeCode?: string | null) => BreadboardStripInfo | null;
  updateSimulation: (
    dt: number,
    elapsedTime: number,
    xRayOpacity: number,
    explodedAmount: number,
    autoDemoTour: boolean,
    showDemoCircuit: boolean
  ) => void;
  dispose: () => void;
}

interface InternalStripRecord {
  info: BreadboardStripInfo;
  material: THREE.MeshStandardMaterial;
  baseColorHex: number;
  glowColorHex: number;
  meshGroup: THREE.Group;
  holeHighlightBeacons: THREE.Mesh[];
  pulseOrb: THREE.Mesh;
  axis: 'x' | 'z';
  minCoord: number;
  maxCoord: number;
  fixedX: number;
  fixedZ: number;
}

/** Creates high-resolution procedural texture for the Half-Size Breadboard top surface */
function createBreadboardTopTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 1280;
  const ctx = canvas.getContext('2d')!;

  // Clean white ABS plastic base
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle molded central ravine shadow
  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(100, 595, canvas.width - 200, 90);
  ctx.fillStyle = '#CBD5E1';
  ctx.fillRect(100, 622, canvas.width - 200, 36);

  // Subtle power rail divider grooves
  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(80, 224, canvas.width - 160, 10);
  ctx.fillRect(80, 1046, canvas.width - 160, 10);

  // Red (+) and Blue (-) Power Rail lines (Top & Bottom)
  // Top Red (+) line
  ctx.fillStyle = '#EF4444';
  ctx.fillRect(185, 58, canvas.width - 370, 14);
  // Top Blue (-) line
  ctx.fillStyle = '#2563EB';
  ctx.fillRect(185, 198, canvas.width - 370, 14);

  // Bottom Red (+) line
  ctx.fillStyle = '#EF4444';
  ctx.fillRect(185, 1068, canvas.width - 370, 14);
  // Bottom Blue (-) line
  ctx.fillStyle = '#2563EB';
  ctx.fillRect(185, 1208, canvas.width - 370, 14);

  // "+" and "-" symbols at both ends
  ctx.font = 'bold 48px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.fillStyle = '#DC2626';
  ctx.fillText('+', 135, 92);
  ctx.fillText('+', canvas.width - 135, 92);
  ctx.fillText('+', 135, 1102);
  ctx.fillText('+', canvas.width - 135, 1102);

  ctx.fillStyle = '#1D4ED8';
  ctx.fillText('-', 135, 168);
  ctx.fillText('-', canvas.width - 135, 168);
  ctx.fillText('-', 135, 1178);
  ctx.fillText('-', canvas.width - 135, 1178);

  // Row letters a,b,c,d,e and f,g,h,i,j
  const topRows = ['a', 'b', 'c', 'd', 'e'];
  const botRows = ['f', 'g', 'h', 'i', 'j'];
  ctx.fillStyle = '#475569';
  ctx.font = 'bold 34px "JetBrains Mono", monospace';

  // Map Z coordinates (-1.33 .. +1.33) to canvas Y (0 .. 1280)
  const zToCanvasY = (z: number) => ((z + 1.33) / 2.66) * canvas.height;
  // Map X coordinates (-2.10 .. +2.10) to canvas X (0 .. 2048)
  const xToCanvasX = (x: number) => ((x + 2.1) / 4.2) * canvas.width;

  const topRowZ = [-0.76, -0.60, -0.44, -0.28, -0.12];
  const botRowZ = [0.12, 0.28, 0.44, 0.60, 0.76];

  topRows.forEach((letter, idx) => {
    const cy = zToCanvasY(topRowZ[idx]);
    ctx.fillText(letter, xToCanvasX(-1.86), cy);
    ctx.fillText(letter, xToCanvasX(1.86), cy);
  });

  botRows.forEach((letter, idx) => {
    const cy = zToCanvasY(botRowZ[idx]);
    ctx.fillText(letter, xToCanvasX(-1.86), cy);
    ctx.fillText(letter, xToCanvasX(1.86), cy);
  });

  // Column numbers 1 .. 15
  ctx.font = 'bold 28px "JetBrains Mono", monospace';
  ctx.fillStyle = '#334155';
  for (let col = 1; col <= 15; col++) {
    const xWorld = -1.68 + (col - 1) * 0.24;
    const cx = xToCanvasX(xWorld);
    ctx.fillText(String(col), cx, zToCanvasY(-0.85));
    ctx.fillText(String(col), cx, zToCanvasY(0.85));
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  return tex;
}

export function buildBreadboardScene(renderer: THREE.WebGLRenderer): BreadboardRig {
  const rootGroup = new THREE.Group();
  const exportableBreadboardGroup = new THREE.Group();
  exportableBreadboardGroup.name = 'Breadboard_HalfSize_3D';
  rootGroup.add(exportableBreadboardGroup);

  const clickableMeshes: THREE.Object3D[] = [];
  const hoverTargets: THREE.Object3D[] = [];
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };
  const trackTex = <T extends THREE.Texture>(t: T): T => {
    textures.push(t);
    return t;
  };

  const maxAniso = renderer.capabilities.getMaxAnisotropy();

  // ============================================================================
  // 1. STUDIO PEDESTAL BASE (Museum Display Stand)
  // ============================================================================
  const pedestalMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x131c2e,
      roughness: 0.72,
      metalness: 0.22
    })
  );
  const pedestalRingMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      roughness: 0.3,
      metalness: 0.8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.3
    })
  );

  const pedestalMesh = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(2.95, 3.15, 0.2, 48)),
    pedestalMat
  );
  pedestalMesh.position.set(0, -0.52, 0);
  pedestalMesh.receiveShadow = true;
  rootGroup.add(pedestalMesh);

  const pedestalRim = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(3.0, 0.025, 12, 64)),
    pedestalRingMat
  );
  pedestalRim.rotation.x = Math.PI / 2;
  pedestalRim.position.set(0, -0.42, 0);
  rootGroup.add(pedestalRim);

  // ============================================================================
  // 2. YELLOW PEEL-OFF FOAM BACKING PAD (Bantalan Perekat Bawah Breadboard)
  // ============================================================================
  const backingGroup = new THREE.Group();
  backingGroup.name = 'Yellow_Adhesive_Backing';
  exportableBreadboardGroup.add(backingGroup);

  const yellowFoamMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      roughness: 0.65,
      metalness: 0.05
    })
  );
  const darkInsulatorMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.55,
      metalness: 0.1
    })
  );

  const foamPadMesh = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(4.14, 0.055, 2.60)),
    yellowFoamMat
  );
  foamPadMesh.position.set(0, -0.21, 0);
  foamPadMesh.castShadow = true;
  foamPadMesh.receiveShadow = true;
  backingGroup.add(foamPadMesh);

  // Thin dark tray supporting the metal strips from underneath
  const traySupportMesh = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(4.16, 0.035, 2.62)),
    darkInsulatorMat
  );
  traySupportMesh.position.set(0, -0.165, 0);
  traySupportMesh.receiveShadow = true;
  backingGroup.add(traySupportMesh);

  // ============================================================================
  // 3. INTERNAL CONDUCTIVE METAL STRIPS (PELAT LOGAM PANJANG & PENDEK)
  // ============================================================================
  const metalStripsRoot = new THREE.Group();
  metalStripsRoot.name = 'Internal_Conductive_Strips';
  exportableBreadboardGroup.add(metalStripsRoot);

  const stripRecords = new Map<string, InternalStripRecord>();

  // Shared geometries for metal clips & hole beacons
  const clipJawGeo = trackGeo(new THREE.BoxGeometry(0.085, 0.135, 0.022));
  const holeSocketBevelGeo = trackGeo(new THREE.BoxGeometry(0.095, 0.03, 0.095));
  const holeBeaconGeo = trackGeo(new THREE.SphereGeometry(0.044, 14, 14));
  const pulseOrbGeo = trackGeo(new THREE.SphereGeometry(0.055, 16, 16));
  const holeHitCylinderGeo = trackGeo(new THREE.CylinderGeometry(0.072, 0.072, 0.34, 12));

  const holeDarkMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.85,
      metalness: 0.1
    })
  );

  const invisibleHitMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.0,
      depthWrite: false
    })
  );

  const xColumns: number[] = [];
  for (let col = 1; col <= 15; col++) {
    xColumns.push(Number((-1.68 + (col - 1) * 0.24).toFixed(2)));
  }

  // Helper to build one long horizontal Power Rail strip (+ or -)
  const buildPowerRailStrip = (
    stripId: string,
    zPos: number,
    isPositive: boolean,
    sideLabel: 'Atas' | 'Bawah',
    hotspotId: string
  ) => {
    const baseHex = isPositive ? 0xf59e0b : 0x94a3b8; // Warm copper-gold for (+), silver-nickel for (-)
    const glowHex = isPositive ? 0xf43f5e : 0x38bdf8; // Vivid rose-red for (+), sky-blue for (-)

    const mat = trackMat(
      new THREE.MeshStandardMaterial({
        color: baseHex,
        metalness: 0.88,
        roughness: 0.2,
        emissive: 0x000000,
        emissiveIntensity: 0.0
      })
    );

    const group = new THREE.Group();
    group.name = stripId;
    metalStripsRoot.add(group);

    // Continuous long metal bus bar along X (-1.72 to +1.72)
    const railBaseBar = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(3.52, 0.045, 0.085)),
      mat
    );
    railBaseBar.position.set(0, -0.11, zPos);
    railBaseBar.castShadow = true;
    railBaseBar.userData = { hotspotId, stripId };
    clickableMeshes.push(railBaseBar);
    group.add(railBaseBar);

    // Side spine wall of the power bus bar
    const railSpine = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(3.52, 0.13, 0.024)),
      mat
    );
    railSpine.position.set(0, -0.065, zPos + (isPositive ? -0.032 : 0.032));
    railSpine.userData = { hotspotId, stripId };
    clickableMeshes.push(railSpine);
    group.add(railSpine);

    const beacons: THREE.Mesh[] = [];
    const beaconMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: glowHex,
        emissive: glowHex,
        emissiveIntensity: 1.8,
        roughness: 0.15,
        metalness: 0.1
      })
    );

    // 15 pinch clips along the long power rail
    xColumns.forEach((xPos, idx) => {
      const jawFront = new THREE.Mesh(clipJawGeo, mat);
      jawFront.position.set(xPos, -0.055, zPos - 0.025);
      jawFront.rotation.x = 0.12;
      group.add(jawFront);

      const jawBack = new THREE.Mesh(clipJawGeo, mat);
      jawBack.position.set(xPos, -0.055, zPos + 0.025);
      jawBack.rotation.x = -0.12;
      group.add(jawBack);

      // Glowing beacon sphere inside each hole when hovered
      const beacon = new THREE.Mesh(holeBeaconGeo, beaconMat);
      beacon.position.set(xPos, 0.13, zPos);
      beacon.visible = false;
      group.add(beacon);
      beacons.push(beacon);

      // Invisible hit target for hovering this specific hole
      const hitCyl = new THREE.Mesh(holeHitCylinderGeo, invisibleHitMat);
      hitCyl.position.set(xPos, 0.05, zPos);
      const holeCode = `${isPositive ? '+' : '-'}${sideLabel[0]}${idx + 1}`;
      hitCyl.userData = {
        stripId,
        holeCode,
        hotspotId
      };
      hoverTargets.push(hitCyl);
      clickableMeshes.push(hitCyl);
      group.add(hitCyl);
    });

    const pulseOrb = new THREE.Mesh(pulseOrbGeo, beaconMat);
    pulseOrb.position.set(0, 0.04, zPos);
    pulseOrb.visible = false;
    group.add(pulseOrb);

    const info: BreadboardStripInfo = {
      stripId,
      label: isPositive
        ? `Jalur Pinggir Positif (+) ${sideLabel} — Garis Merah`
        : `Jalur Pinggir Negatif (-) ${sideLabel} — Garis Biru`,
      subLabel: `15 Lubang Terhubung Lurus dari Ujung Kiri ke Kanan! (Jalan Tol Utama Baterai)`,
      stripType: isPositive ? 'power-pos' : 'power-neg',
      holeCount: 15
    };

    stripRecords.set(stripId, {
      info,
      material: mat,
      baseColorHex: baseHex,
      glowColorHex: glowHex,
      meshGroup: group,
      holeHighlightBeacons: beacons,
      pulseOrb,
      axis: 'x',
      minCoord: -1.68,
      maxCoord: 1.68,
      fixedX: 0,
      fixedZ: zPos
    });
  };

  // Build the 4 long Power Rails (Top +, Top -, Bottom +, Bottom -)
  buildPowerRailStrip('power-top-pos', -1.14, true, 'Atas', 'jalur-pinggir');
  buildPowerRailStrip('power-top-neg', -0.94, false, 'Atas', 'jalur-pinggir');
  buildPowerRailStrip('power-bot-pos', 0.94, true, 'Bawah', 'jalur-pinggir');
  buildPowerRailStrip('power-bot-neg', 1.14, false, 'Bawah', 'jalur-pinggir');

  // Helper to build the 30 Short 5-Hole Vertical Terminal Strips (Columns 1..15, Top a-e & Bottom f-j)
  const topHoleZ = [-0.76, -0.60, -0.44, -0.28, -0.12];
  const botHoleZ = [0.12, 0.28, 0.44, 0.60, 0.76];
  const topRowNames = ['a', 'b', 'c', 'd', 'e'];
  const botRowNames = ['f', 'g', 'h', 'i', 'j'];

  const terminalBeaconMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x10b981,
      emissive: 0x10b981,
      emissiveIntensity: 1.9,
      roughness: 0.15,
      metalness: 0.1
    })
  );

  const buildTerminalStrip = (colNumber: number, xPos: number, isTopHalf: boolean) => {
    const stripId = `term-${isTopHalf ? 'top' : 'bot'}-col-${colNumber}`;
    const zCoords = isTopHalf ? topHoleZ : botHoleZ;
    const rowLetters = isTopHalf ? topRowNames : botRowNames;
    const zCenter = isTopHalf ? -0.44 : 0.44;

    // Alternating subtle nickel/brass tint so adjacent strips are visually crisp
    const baseHex = colNumber % 2 === 0 ? 0xd4d4d8 : 0xe2e8f0;
    const glowHex = 0x10b981; // Bright Emerald Green when hovered

    const mat = trackMat(
      new THREE.MeshStandardMaterial({
        color: baseHex,
        metalness: 0.9,
        roughness: 0.2,
        emissive: 0x000000,
        emissiveIntensity: 0.0
      })
    );

    const group = new THREE.Group();
    group.name = stripId;
    metalStripsRoot.add(group);

    const hotspotId = isTopHalf ? 'jalur-tengah' : 'parit-tengah';

    // Short vertical 5-hole metal base bar (length 0.74 along Z)
    const baseBar = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.105, 0.045, 0.74)),
      mat
    );
    baseBar.position.set(xPos, -0.11, zCenter);
    baseBar.castShadow = true;
    baseBar.userData = { hotspotId: 'jalur-tengah', stripId };
    clickableMeshes.push(baseBar);
    group.add(baseBar);

    const beacons: THREE.Mesh[] = [];

    zCoords.forEach((zPos, rIdx) => {
      // Left and right spring pinch jaws for each of the 5 holes
      const jawLeft = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.022, 0.135, 0.088)),
        mat
      );
      jawLeft.position.set(xPos - 0.026, -0.055, zPos);
      jawLeft.rotation.z = -0.12;
      group.add(jawLeft);

      const jawRight = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.022, 0.135, 0.088)),
        mat
      );
      jawRight.position.set(xPos + 0.026, -0.055, zPos);
      jawRight.rotation.z = 0.12;
      group.add(jawRight);

      // Glowing beacon sphere inside each of the 5 connected holes
      const beacon = new THREE.Mesh(holeBeaconGeo, terminalBeaconMat);
      beacon.position.set(xPos, 0.13, zPos);
      beacon.visible = false;
      group.add(beacon);
      beacons.push(beacon);

      // Invisible hit target cylinder for hovering this specific hole
      const hitCyl = new THREE.Mesh(holeHitCylinderGeo, invisibleHitMat);
      hitCyl.position.set(xPos, 0.05, zPos);
      const holeCode = `${rowLetters[rIdx]}${colNumber}`;
      hitCyl.userData = {
        stripId,
        holeCode,
        hotspotId
      };
      hoverTargets.push(hitCyl);
      clickableMeshes.push(hitCyl);
      group.add(hitCyl);
    });

    const pulseOrb = new THREE.Mesh(pulseOrbGeo, terminalBeaconMat);
    pulseOrb.position.set(xPos, 0.04, zCenter);
    pulseOrb.visible = false;
    group.add(pulseOrb);

    const holesList = rowLetters.map((l) => `${l}${colNumber}`).join(', ');
    const info: BreadboardStripInfo = {
      stripId,
      label: `Jalur Tengah Kolom ${colNumber} (${isTopHalf ? 'Baris a–e' : 'Baris f–j'})`,
      subLabel: `5 Lubang Saling Nyambung: [${holesList}] — Terpisah dari kolom lain & seberang parit!`,
      stripType: 'terminal',
      holeCount: 5
    };

    stripRecords.set(stripId, {
      info,
      material: mat,
      baseColorHex: baseHex,
      glowColorHex: glowHex,
      meshGroup: group,
      holeHighlightBeacons: beacons,
      pulseOrb,
      axis: 'z',
      minCoord: zCoords[0],
      maxCoord: zCoords[zCoords.length - 1],
      fixedX: xPos,
      fixedZ: zCenter
    });
  };

  xColumns.forEach((xPos, idx) => {
    const colNum = idx + 1;
    buildTerminalStrip(colNum, xPos, true);
    buildTerminalStrip(colNum, xPos, false);
  });

  // ============================================================================
  // 4. WHITE PLASTIC BREADBOARD SHELL (CASING PUTIH TRANSPARAN / MODE X-RAY)
  // ============================================================================
  const plasticShellGroup = new THREE.Group();
  plasticShellGroup.name = 'White_Plastic_Casing_XRay';
  exportableBreadboardGroup.add(plasticShellGroup);

  const topPrintedTex = trackTex(createBreadboardTopTexture(maxAniso));

  const xRayShellMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xf8fafc,
      roughness: 0.25,
      metalness: 0.02,
      transparent: true,
      opacity: 0.16,
      transmission: 0.15,
      depthWrite: false,
      side: THREE.DoubleSide
    })
  );

  const topLabelPlaneMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: topPrintedTex,
      roughness: 0.35,
      metalness: 0.02,
      transparent: true,
      opacity: 0.32,
      depthWrite: false
    })
  );

  // Upper terminal block (rows a-e)
  const upperBlock = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(4.2, 0.25, 0.78)),
    xRayShellMat
  );
  upperBlock.position.set(0, 0.0, -0.45);
  upperBlock.userData = { hotspotId: 'lubang-grid' };
  clickableMeshes.push(upperBlock);
  plasticShellGroup.add(upperBlock);

  // Lower terminal block (rows f-j)
  const lowerBlock = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(4.2, 0.25, 0.78)),
    xRayShellMat
  );
  lowerBlock.position.set(0, 0.0, 0.45);
  lowerBlock.userData = { hotspotId: 'lubang-grid' };
  clickableMeshes.push(lowerBlock);
  plasticShellGroup.add(lowerBlock);

  // Center ravine floor bridge (Parit Pemisah Tengah)
  const ravineFloor = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(4.2, 0.12, 0.16)),
    xRayShellMat
  );
  ravineFloor.position.set(0, -0.065, 0.0);
  ravineFloor.userData = { hotspotId: 'parit-tengah' };
  clickableMeshes.push(ravineFloor);
  plasticShellGroup.add(ravineFloor);

  // Top Power Rail block (+ / -)
  const topRailPlastic = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(4.2, 0.25, 0.46)),
    xRayShellMat
  );
  topRailPlastic.position.set(0, 0.0, -1.08);
  topRailPlastic.userData = { hotspotId: 'jalur-pinggir' };
  clickableMeshes.push(topRailPlastic);
  plasticShellGroup.add(topRailPlastic);

  // Bottom Power Rail block (+ / -)
  const botRailPlastic = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(4.2, 0.25, 0.46)),
    xRayShellMat
  );
  botRailPlastic.position.set(0, 0.0, 1.08);
  botRailPlastic.userData = { hotspotId: 'jalur-pinggir' };
  clickableMeshes.push(botRailPlastic);
  plasticShellGroup.add(botRailPlastic);

  // Side interlocking dovetail tabs (ciri khas Breadboard!)
  [-0.75, 0.0, 0.75].forEach((zTab) => {
    const leftTab = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.08, 0.18, 0.18)),
      xRayShellMat
    );
    leftTab.position.set(-2.14, 0.0, zTab);
    plasticShellGroup.add(leftTab);

    const rightTab = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.08, 0.18, 0.18)),
      xRayShellMat
    );
    rightTab.position.set(2.14, 0.0, zTab);
    plasticShellGroup.add(rightTab);
  });

  // Top printed surface overlay with red/blue lines, a-j letters, and 1-15 column numbers
  const topGraphicPlane = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(4.2, 2.66)),
    topLabelPlaneMat
  );
  topGraphicPlane.rotation.x = -Math.PI / 2;
  topGraphicPlane.position.set(0, 0.126, 0);
  plasticShellGroup.add(topGraphicPlane);

  // Molded square socket holes on the top surface (210 holes total via InstancedMesh for 1 draw call!)
  const totalHoles = 4 * 15 + 30 * 5; // 60 + 150 = 210 holes
  const holeSocketsInstanced = new THREE.InstancedMesh(
    holeSocketBevelGeo,
    holeDarkMat,
    totalHoles
  );
  holeSocketsInstanced.position.set(0, 0.122, 0);
  plasticShellGroup.add(holeSocketsInstanced);

  const dummy = new THREE.Object3D();
  let holeInstanceIdx = 0;

  // Power rail holes
  [-1.14, -0.94, 0.94, 1.14].forEach((zPos) => {
    xColumns.forEach((xPos) => {
      dummy.position.set(xPos, 0, zPos);
      dummy.updateMatrix();
      holeSocketsInstanced.setMatrixAt(holeInstanceIdx++, dummy.matrix);
    });
  });

  // Terminal strip holes (a-e and f-j)
  xColumns.forEach((xPos) => {
    topHoleZ.forEach((zPos) => {
      dummy.position.set(xPos, 0, zPos);
      dummy.updateMatrix();
      holeSocketsInstanced.setMatrixAt(holeInstanceIdx++, dummy.matrix);
    });
    botHoleZ.forEach((zPos) => {
      dummy.position.set(xPos, 0, zPos);
      dummy.updateMatrix();
      holeSocketsInstanced.setMatrixAt(holeInstanceIdx++, dummy.matrix);
    });
  });
  holeSocketsInstanced.instanceMatrix.needsUpdate = true;

  // ============================================================================
  // 5. OPTIONAL DEMO COMPONENTS (CONTOH LAMPU LED & KABEL JUMPER DI ATAS PAPAN)
  // ============================================================================
  const demoCircuitGroup = new THREE.Group();
  demoCircuitGroup.name = 'Demo_LED_And_Jumper_Wires';
  exportableBreadboardGroup.add(demoCircuitGroup);

  const ledBulbMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x10b981,
      emissive: 0x10b981,
      emissiveIntensity: 1.4,
      roughness: 0.15,
      transmission: 0.6,
      transparent: true,
      opacity: 0.92
    })
  );
  const metalLeadMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      metalness: 0.92,
      roughness: 0.18
    })
  );
  const redJumperMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xef4444,
      roughness: 0.4,
      metalness: 0.1
    })
  );
  const blueJumperMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x3b82f6,
      roughness: 0.4,
      metalness: 0.1
    })
  );

  // Demo LED plugged across Column 7 (anode in a7) and Column 8 (cathode in a8)
  const xCol7 = xColumns[6]; // -0.24
  const xCol8 = xColumns[7]; // 0.00
  const xMidLed = (xCol7 + xCol8) * 0.5;

  const ledDome = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.11, 0.11, 0.22, 20)),
    ledBulbMat
  );
  ledDome.position.set(xMidLed, 0.52, -0.44);
  demoCircuitGroup.add(ledDome);

  const ledTopSphere = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.11, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2)),
    ledBulbMat
  );
  ledTopSphere.position.set(xMidLed, 0.63, -0.44);
  demoCircuitGroup.add(ledTopSphere);

  // LED metal legs going down into holes c7 and c8
  const legLeft = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.014, 0.014, 0.48, 8)),
    metalLeadMat
  );
  legLeft.position.set(xCol7, 0.22, -0.44);
  demoCircuitGroup.add(legLeft);

  const legRight = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.014, 0.014, 0.48, 8)),
    metalLeadMat
  );
  legRight.position.set(xCol8, 0.22, -0.44);
  demoCircuitGroup.add(legRight);

  // Red Jumper arch from Top Positive Rail (+7) to hole a7
  const redJumperCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(xCol7, 0.05, -1.14),
    new THREE.Vector3(xCol7, 0.34, -1.05),
    new THREE.Vector3(xCol7, 0.34, -0.85),
    new THREE.Vector3(xCol7, 0.05, -0.76)
  ]);
  const redJumperMesh = new THREE.Mesh(
    trackGeo(new THREE.TubeGeometry(redJumperCurve, 20, 0.024, 10, false)),
    redJumperMat
  );
  demoCircuitGroup.add(redJumperMesh);

  // Blue Jumper arch from Top Negative Rail (-8) to hole b8
  const blueJumperCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(xCol8, 0.05, -0.94),
    new THREE.Vector3(xCol8, 0.32, -0.82),
    new THREE.Vector3(xCol8, 0.32, -0.68),
    new THREE.Vector3(xCol8, 0.05, -0.60)
  ]);
  const blueJumperMesh = new THREE.Mesh(
    trackGeo(new THREE.TubeGeometry(blueJumperCurve, 20, 0.024, 10, false)),
    blueJumperMat
  );
  demoCircuitGroup.add(blueJumperMesh);

  // ============================================================================
  // 6. HOVER & ANIMATION STATE CONTROLLER
  // ============================================================================
  let activeStripId: string | null = 'term-top-col-7'; // Default highlighted strip so kids immediately see a glowing 5-hole path!
  let currentXRayOpacity = 0.15;
  let currentExploded = 0;

  const applyHighlightToStrip = (targetStripId: string | null) => {
    activeStripId = targetStripId;
    stripRecords.forEach((rec, id) => {
      const isMatch = id === targetStripId;
      if (isMatch) {
        rec.material.color.setHex(rec.glowColorHex);
        rec.material.emissive.setHex(rec.glowColorHex);
        rec.material.emissiveIntensity = 1.15;
        rec.meshGroup.position.y = 0.025;
        rec.pulseOrb.visible = true;
        rec.holeHighlightBeacons.forEach((b) => {
          b.visible = true;
        });
      } else {
        rec.material.color.setHex(rec.baseColorHex);
        rec.material.emissive.setHex(0x000000);
        rec.material.emissiveIntensity = 0.0;
        rec.meshGroup.position.y = 0.0;
        rec.pulseOrb.visible = false;
        rec.holeHighlightBeacons.forEach((b) => {
          b.visible = false;
        });
      }
    });
  };

  // Initialize default highlight on Column 7 (where the demo LED is connected)
  applyHighlightToStrip(activeStripId);

  const setHoveredStrip = (
    stripId: string | null,
    holeCode?: string | null
  ): BreadboardStripInfo | null => {
    if (!stripId) {
      return activeStripId ? stripRecords.get(activeStripId)?.info || null : null;
    }
    if (stripId !== activeStripId) {
      applyHighlightToStrip(stripId);
    }
    const rec = stripRecords.get(stripId);
    if (!rec) return null;
    if (holeCode) {
      return {
        ...rec.info,
        label: `Lubang [${holeCode}] → ${rec.info.label}`
      };
    }
    return rec.info;
  };

  const tourSequence = [
    'power-top-pos',
    'term-top-col-7',
    'term-top-col-8',
    'power-top-neg',
    'term-bot-col-5',
    'power-bot-pos'
  ];

  const updateSimulation = (
    dt: number,
    elapsedTime: number,
    xRayOpacity: number,
    explodedAmount: number,
    autoDemoTour: boolean,
    showDemoCircuit: boolean
  ) => {
    const clampedDt = Math.min(dt, 0.05);
    const lerpAlpha = 1 - Math.exp(-10 * clampedDt);

    currentXRayOpacity = THREE.MathUtils.lerp(currentXRayOpacity, xRayOpacity, lerpAlpha);
    currentExploded = THREE.MathUtils.lerp(currentExploded, explodedAmount, lerpAlpha);

    // Update White Plastic Casing X-Ray Opacity
    xRayShellMat.opacity = currentXRayOpacity;
    xRayShellMat.depthWrite = currentXRayOpacity > 0.88;

    // Top printed graphic stays legible but fades nicely in X-Ray mode
    topLabelPlaneMat.opacity = THREE.MathUtils.clamp(currentXRayOpacity * 1.35, 0.18, 1.0);
    topLabelPlaneMat.depthWrite = currentXRayOpacity > 0.88;

    // Exploded view: Lift white plastic housing up & drop yellow adhesive pad down
    plasticShellGroup.position.y = currentExploded * 1.05;
    backingGroup.position.y = -currentExploded * 0.45;
    demoCircuitGroup.position.y = currentExploded * 1.15;
    demoCircuitGroup.visible = showDemoCircuit;

    // Optional Auto-Tour cycling through power rails and 5-hole vertical strips
    if (autoDemoTour) {
      const idx = Math.floor(elapsedTime * 0.65) % tourSequence.length;
      const desiredId = tourSequence[idx];
      if (desiredId !== activeStripId) {
        applyHighlightToStrip(desiredId);
      }
    }

    // Animate glowing pulse & beacons along the currently highlighted metal strip
    if (activeStripId) {
      const rec = stripRecords.get(activeStripId);
      if (rec) {
        const pulseWave = 0.95 + 0.45 * Math.sin(elapsedTime * 6.0);
        rec.material.emissiveIntensity = pulseWave;

        // Ping-pong glowing energy orb along the connected metal clip
        const t = (Math.sin(elapsedTime * 3.5) + 1) * 0.5;
        const coord = THREE.MathUtils.lerp(rec.minCoord, rec.maxCoord, t);
        if (rec.axis === 'x') {
          rec.pulseOrb.position.set(coord, 0.04, rec.fixedZ);
        } else {
          rec.pulseOrb.position.set(rec.fixedX, 0.04, coord);
        }

        // Subtle bob on hole beacons
        rec.holeHighlightBeacons.forEach((b, bIdx) => {
          const s = 0.88 + 0.22 * Math.sin(elapsedTime * 7.0 + bIdx * 0.6);
          b.scale.setScalar(s);
          b.position.y = 0.13 + plasticShellGroup.position.y;
        });
      }
    }
  };

  const dispose = () => {
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
    textures.forEach((t) => t.dispose());
  };

  return {
    rootGroup,
    exportableBreadboardGroup,
    clickableMeshes,
    hoverTargets,
    setHoveredStrip,
    updateSimulation,
    dispose
  };
}
