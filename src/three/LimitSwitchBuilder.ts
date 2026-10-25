import * as THREE from 'three';

export interface LimitSwitchRig {
  rootGroup: THREE.Group;
  exportableSwitchGroup: THREE.Group;
  clickableMeshes: THREE.Object3D[];
  updateSimulation: (
    dt: number,
    elapsed: number,
    targetPress: number,
    targetXRayOpacity: number,
    targetExploded: number,
    robotAutoMode: boolean,
    onSnapChange?: (isSnappedToNO: boolean) => void
  ) => void;
  dispose: () => void;
}

// Reusable scratch objects at module scope (Zero GC in render loop)
const _dummyObj = new THREE.Object3D();
const _scratchVec = new THREE.Vector3();
const _colorNC = new THREE.Color(0x38bdf8); // Cerulean Sky for NC path
const _colorNO = new THREE.Color(0x10b981); // Emerald Green for NO path

function createCasingLabelTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Subtle molded border frame
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
  ctx.lineWidth = 4;
  ctx.strokeRect(36, 36, canvas.width - 72, canvas.height - 72);

  // Header specification text
  ctx.fillStyle = 'rgba(248, 250, 252, 0.85)';
  ctx.font = 'bold 34px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('LIMIT SWITCH KW12-3', 70, 96);

  ctx.fillStyle = 'rgba(148, 163, 184, 0.85)';
  ctx.font = '600 24px "JetBrains Mono", monospace';
  ctx.fillText('5A 125/250V AC · MICROSWITCH', 70, 134);

  // Molded schematic diagram on casing
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)';
  ctx.lineWidth = 6;
  ctx.beginPath();
  // Common line
  ctx.moveTo(150, 390);
  ctx.lineTo(150, 260);
  ctx.lineTo(340, 260);
  // Blade line pointing to NC
  ctx.lineTo(660, 200);
  ctx.stroke();

  // NC upper contact symbol
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.9)';
  ctx.beginPath();
  ctx.moveTo(660, 190);
  ctx.lineTo(840, 190);
  ctx.lineTo(840, 390);
  ctx.stroke();

  // NO lower contact symbol
  ctx.strokeStyle = 'rgba(16, 185, 129, 0.9)';
  ctx.beginPath();
  ctx.moveTo(520, 310);
  ctx.lineTo(520, 390);
  ctx.stroke();

  // Terminal labels at bottom of casing
  ctx.font = 'bold 44px "JetBrains Mono", monospace';
  ctx.fillStyle = '#F59E0B';
  ctx.fillText('C (COM)', 85, 455);

  ctx.fillStyle = '#10B981';
  ctx.fillText('NO', 485, 455);

  ctx.fillStyle = '#38BDF8';
  ctx.fillText('NC', 795, 455);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

function createPinBadgeTexture(
  label: string,
  subLabel: string,
  accentHex: string,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#0F172A';
  ctx.beginPath();
  ctx.roundRect(4, 4, 248, 120, 20);
  ctx.fill();

  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(4, 4, 248, 120, 20);
  ctx.stroke();

  ctx.fillStyle = '#F8FAFC';
  ctx.font = 'bold 46px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(label, 128, 62);

  ctx.fillStyle = accentHex;
  ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(subLabel, 128, 100);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

function createRadialContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 120);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.65)');
  grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.25)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildLimitSwitchScene(renderer: THREE.WebGLRenderer): LimitSwitchRig {
  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  const geometriesToDispose: THREE.BufferGeometry[] = [];
  const materialsToDispose: THREE.Material[] = [];
  const texturesToDispose: THREE.Texture[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometriesToDispose.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materialsToDispose.push(m);
    return m;
  };
  const trackTex = <T extends THREE.Texture>(t: T): T => {
    texturesToDispose.push(t);
    return t;
  };

  const rootGroup = new THREE.Group();
  rootGroup.name = 'MuseumExhibitRoot';

  // Group specifically containing the Limit Switch for clean .GLB export
  const exportableSwitchGroup = new THREE.Group();
  exportableSwitchGroup.name = 'LimitSwitch_Microswitch_3D';
  rootGroup.add(exportableSwitchGroup);

  const clickableMeshes: THREE.Object3D[] = [];

  // ==========================================================================
  // 1. STUDIO PBR MATERIALS
  // ==========================================================================
  const casingFrontLabelTex = trackTex(createCasingLabelTexture(maxAniso));

  // Main thermoplastic housing material (supports X-Ray transparency)
  const casingMaterial = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x1e2530,
      roughness: 0.26,
      metalness: 0.06,
      clearcoat: 0.35,
      clearcoatRoughness: 0.25,
      transparent: true,
      opacity: 0.28, // Starts in X-Ray mode so kids see inside immediately!
      depthWrite: false,
      side: THREE.DoubleSide
    })
  );

  const casingLabelMaterial = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: casingFrontLabelTex,
      roughness: 0.3,
      metalness: 0.05,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1
    })
  );

  // Back internal cavity wall (slightly more opaque so internal bronze parts pop)
  const backWallMaterial = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x131922,
      roughness: 0.55,
      metalness: 0.1,
      transparent: true,
      opacity: 0.55,
      depthWrite: false
    })
  );

  // Brushed stainless steel for the roller lever arm
  const stainlessSteelMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xe2e8f0,
      metalness: 0.92,
      roughness: 0.2,
      anisotropy: 0.7,
      clearcoat: 0.2
    })
  );

  // Dark hardened steel roller wheel at tip of lever
  const rollerWheelMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x334155,
      metalness: 0.65,
      roughness: 0.32
    })
  );

  // Silver-plated brass for the 3 legs (C, NO, NC)
  const silverTerminalMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf1f5f9,
      metalness: 0.88,
      roughness: 0.22
    })
  );

  // Beryllium-copper conductive spring plate (Pelat Logam Pegas)
  const copperBladeMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xf59e0b,
      metalness: 0.86,
      roughness: 0.24,
      clearcoat: 0.15,
      emissive: 0x78350f,
      emissiveIntensity: 0.15
    })
  );

  // Flexible omega ribbon spring material
  const phosphorBronzeSpringMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      metalness: 0.9,
      roughness: 0.28
    })
  );

  // Red actuator pin plunger (Tombol Penekan Merah)
  const redPlungerMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xef4444,
      roughness: 0.32,
      metalness: 0.05,
      clearcoat: 0.5
    })
  );

  // Silver bimetal contacts (NC upper & NO lower)
  const contactNCMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      metalness: 0.75,
      roughness: 0.2,
      emissive: 0x0284c7,
      emissiveIntensity: 0.4
    })
  );

  const contactNOMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x10b981,
      metalness: 0.75,
      roughness: 0.2,
      emissive: 0x059669,
      emissiveIntensity: 0.1
    })
  );

  // ==========================================================================
  // 2. MUSEUM PEDESTAL & LIVE LED CIRCUIT BOARD BASE
  // ==========================================================================
  const pedestalGroup = new THREE.Group();
  pedestalGroup.position.set(0, -2.05, 0);
  rootGroup.add(pedestalGroup);

  // Contact shadow plane on ground
  const shadowTex = trackTex(createRadialContactShadowTexture());
  const shadowPlane = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(7.5, 7.5)),
    trackMat(
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.6
      })
    )
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = -0.34;
  pedestalGroup.add(shadowPlane);

  // Pedestal base cylinder
  const baseDisc = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(2.7, 2.95, 0.32, 48)),
    trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x0f172a,
        roughness: 0.65,
        metalness: 0.25
      })
    )
  );
  baseDisc.position.y = -0.18;
  baseDisc.receiveShadow = true;
  pedestalGroup.add(baseDisc);

  // Upper PCB dark emerald/slate socket platform
  const pcbBoard = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(3.8, 0.12, 1.9)),
    trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x1e293b,
        roughness: 0.45,
        metalness: 0.3
      })
    )
  );
  pcbBoard.position.y = 0.02;
  pcbBoard.receiveShadow = true;
  pedestalGroup.add(pcbBoard);

  // Two miniature LED indicator domes on the pedestal showing which path gets power!
  const ledGeo = trackGeo(new THREE.SphereGeometry(0.13, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2));
  const ledNCMaterial = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0ea5e9,
      emissiveIntensity: 1.4,
      roughness: 0.15
    })
  );
  const ledNOMaterial = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x10b981,
      emissive: 0x059669,
      emissiveIntensity: 0.05,
      roughness: 0.15
    })
  );

  const ledNCMesh = new THREE.Mesh(ledGeo, ledNCMaterial);
  ledNCMesh.position.set(1.08, 0.08, 0.62);
  pedestalGroup.add(ledNCMesh);

  const ledNOMesh = new THREE.Mesh(ledGeo, ledNOMaterial);
  ledNOMesh.position.set(0.08, 0.08, 0.62);
  pedestalGroup.add(ledNOMesh);

  // ==========================================================================
  // 3. THREE TERMINAL LEGS: C (COMMON), NO, NC (WITH SOLDER EYELETS)
  // ==========================================================================
  const terminalsGroup = new THREE.Group();
  terminalsGroup.name = 'Terminals_C_NO_NC';
  exportableSwitchGroup.add(terminalsGroup);

  function createTerminalLegWithHole(): THREE.ExtrudeGeometry {
    const shape = new THREE.Shape();
    const w = 0.19;
    const h = 0.95;
    shape.moveTo(-w, -h);
    shape.lineTo(w, -h);
    shape.lineTo(w, 0.15);
    shape.lineTo(-w, 0.15);
    shape.closePath();

    // Solder hole near bottom of terminal blade
    const hole = new THREE.Path();
    hole.absarc(0, -0.58, 0.085, 0, Math.PI * 2, false);
    shape.holes.push(hole);

    return trackGeo(
      new THREE.ExtrudeGeometry(shape, {
        depth: 0.07,
        bevelEnabled: true,
        bevelThickness: 0.015,
        bevelSize: 0.015,
        bevelSegments: 2
      })
    );
  }

  const terminalLegGeo = createTerminalLegWithHole();
  terminalLegGeo.center();

  // --- KAKI C (COMMON) at left [-1.08, -1.25, 0] ---
  const legCGroup = new THREE.Group();
  legCGroup.position.set(-1.08, -1.25, 0);
  legCGroup.userData = { hotspotId: 'kaki-com-no' };
  const legCMesh = new THREE.Mesh(terminalLegGeo, silverTerminalMat);
  legCMesh.rotation.y = Math.PI / 2;
  legCMesh.castShadow = true;
  legCMesh.userData = { hotspotId: 'kaki-com-no' };
  legCGroup.add(legCMesh);

  // Internal post rising from Kaki C into the cavity anchor at [-1.02, 0.05, 0]
  const cInternalPost = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.14, 1.38, 0.36)),
    silverTerminalMat
  );
  cInternalPost.position.set(0.04, 0.78, 0);
  legCGroup.add(cInternalPost);

  // Pin Badge C (COM)
  const badgeCTex = trackTex(createPinBadgeTexture('C (COM)', 'Gerbang Masuk', '#F59E0B', maxAniso));
  const badgeCMesh = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(0.72, 0.36)),
    trackMat(new THREE.MeshBasicMaterial({ map: badgeCTex, transparent: true }))
  );
  badgeCMesh.position.set(0, -0.35, 0.42);
  badgeCMesh.userData = { hotspotId: 'kaki-com-no' };
  legCGroup.add(badgeCMesh);
  terminalsGroup.add(legCGroup);
  clickableMeshes.push(legCMesh, badgeCMesh);

  // --- KAKI NO (NORMALLY OPEN) at center [0.08, -1.25, 0] ---
  const legNOGroup = new THREE.Group();
  legNOGroup.position.set(0.08, -1.25, 0);
  legNOGroup.userData = { hotspotId: 'kaki-com-no' };
  const legNOMesh = new THREE.Mesh(terminalLegGeo, silverTerminalMat);
  legNOMesh.rotation.y = Math.PI / 2;
  legNOMesh.castShadow = true;
  legNOMesh.userData = { hotspotId: 'kaki-com-no' };
  legNOGroup.add(legNOMesh);

  // Internal post rising from Kaki NO and bending right to form Lower Stationary Contact at [0.85, -0.22, 0]
  const noVerticalStem = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.12, 1.0, 0.34)),
    silverTerminalMat
  );
  noVerticalStem.position.set(0, 0.56, 0);
  legNOGroup.add(noVerticalStem);

  const noHorizontalArm = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.88, 0.09, 0.34)),
    silverTerminalMat
  );
  noHorizontalArm.position.set(0.38, 1.01, 0);
  legNOGroup.add(noHorizontalArm);

  // Lower NO Stationary Contact Rivet
  const contactRivetGeo = trackGeo(new THREE.CylinderGeometry(0.13, 0.15, 0.09, 24));
  const noContactRivet = new THREE.Mesh(contactRivetGeo, contactNOMat);
  noContactRivet.position.set(0.74, 1.07, 0); // World: x = 0.82, y = -0.18
  legNOGroup.add(noContactRivet);

  // Pin Badge NO
  const badgeNOTex = trackTex(createPinBadgeTexture('NO', 'Jalur Ditekan', '#10B981', maxAniso));
  const badgeNOMesh = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(0.72, 0.36)),
    trackMat(new THREE.MeshBasicMaterial({ map: badgeNOTex, transparent: true }))
  );
  badgeNOMesh.position.set(0, -0.35, 0.42);
  badgeNOMesh.userData = { hotspotId: 'kaki-com-no' };
  legNOGroup.add(badgeNOMesh);
  terminalsGroup.add(legNOGroup);
  clickableMeshes.push(legNOMesh, badgeNOMesh);

  // --- KAKI NC (NORMALLY CLOSED) at right [1.08, -1.25, 0] ---
  const legNCGroup = new THREE.Group();
  legNCGroup.position.set(1.08, -1.25, 0);
  legNCGroup.userData = { hotspotId: 'kaki-nc' };
  const legNCMesh = new THREE.Mesh(terminalLegGeo, silverTerminalMat);
  legNCMesh.rotation.y = Math.PI / 2;
  legNCMesh.castShadow = true;
  legNCMesh.userData = { hotspotId: 'kaki-nc' };
  legNCGroup.add(legNCMesh);

  // Internal post rising from Kaki NC up to Upper Stationary Contact at [0.82, +0.34, 0]
  const ncVerticalStem = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.12, 1.66, 0.34)),
    silverTerminalMat
  );
  ncVerticalStem.position.set(0.04, 0.88, 0);
  legNCGroup.add(ncVerticalStem);

  const ncUpperOverhang = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.42, 0.09, 0.34)),
    silverTerminalMat
  );
  ncUpperOverhang.position.set(-0.14, 1.68, 0);
  legNCGroup.add(ncUpperOverhang);

  // Upper NC Stationary Contact Rivet (faces downward)
  const ncContactRivet = new THREE.Mesh(contactRivetGeo, contactNCMat);
  ncContactRivet.position.set(-0.26, 1.61, 0); // World: x = 0.82, y = +0.36
  legNCGroup.add(ncContactRivet);

  // Pin Badge NC
  const badgeNCTex = trackTex(createPinBadgeTexture('NC', 'Jalur Normal', '#38BDF8', maxAniso));
  const badgeNCMesh = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(0.72, 0.36)),
    trackMat(new THREE.MeshBasicMaterial({ map: badgeNCTex, transparent: true }))
  );
  badgeNCMesh.position.set(0, -0.35, 0.42);
  badgeNCMesh.userData = { hotspotId: 'kaki-nc' };
  legNCGroup.add(badgeNCMesh);
  terminalsGroup.add(legNCGroup);
  clickableMeshes.push(legNCMesh, badgeNCMesh);

  // ==========================================================================
  // 4. INTERNAL SNAP-ACTION SPRING MECHANISM (PELAT LOGAM PEGAS C -> NC / NO)
  // ==========================================================================
  const internalMechanismGroup = new THREE.Group();
  internalMechanismGroup.name = 'SnapAction_SpringMechanism';
  exportableSwitchGroup.add(internalMechanismGroup);

  // Moving Contact Blade Pivot at Common Post [-1.02, 0.08, 0]
  const movingBladePivot = new THREE.Group();
  movingBladePivot.position.set(-1.02, 0.08, 0);
  internalMechanismGroup.add(movingBladePivot);

  // Main Conductive Copper Blade (Pelat Logam Utama)
  const bladeLength = 1.92;
  const bladeMesh = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(bladeLength, 0.065, 0.36)),
    copperBladeMat
  );
  bladeMesh.position.set(bladeLength / 2, 0, 0);
  bladeMesh.userData = { hotspotId: 'pelat-pegas' };
  movingBladePivot.add(bladeMesh);
  clickableMeshes.push(bladeMesh);

  // Double-sided Bimetal Contact Tip on the right end of the moving blade
  const movingContactTip = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.13, 0.13, 0.14, 24)),
    silverTerminalMat
  );
  movingContactTip.position.set(1.84, 0, 0);
  movingBladePivot.add(movingContactTip);

  // Curved Omega Over-Center Compression Spring (Pegas Lengkung Snap-Action)
  // Connects from an anchor hook at [-0.65, -0.25, 0] to the moving blade at [0.45, y, 0]
  const springCurvePoints = [
    new THREE.Vector3(-0.72, -0.24, 0),
    new THREE.Vector3(-0.35, 0.32, 0),
    new THREE.Vector3(0.12, 0.28, 0),
    new THREE.Vector3(0.48, 0.14, 0)
  ];
  const springCurve = new THREE.CatmullRomCurve3(springCurvePoints);
  const omegaSpringMesh = new THREE.Mesh(
    trackGeo(new THREE.TubeGeometry(springCurve, 28, 0.038, 12, false)),
    phosphorBronzeSpringMat
  );
  omegaSpringMesh.userData = { hotspotId: 'pelat-pegas' };
  internalMechanismGroup.add(omegaSpringMesh);
  clickableMeshes.push(omegaSpringMesh);

  // Momentary Electric Contact Spark / Flash Ring when snapping between NC and NO
  const sparkMaterial = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xfef08a,
      transparent: true,
      opacity: 0.0,
      depthWrite: false
    })
  );
  const sparkMesh = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.24, 16, 16)),
    sparkMaterial
  );
  sparkMesh.position.set(0.82, 0.08, 0);
  internalMechanismGroup.add(sparkMesh);

  // ==========================================================================
  // 5. RED PIN PLUNGER & HINGED STAINLESS STEEL ROLLER LEVER (TUAS LOGAM)
  // ==========================================================================
  const actuatorGroup = new THREE.Group();
  actuatorGroup.name = 'Actuator_Lever_And_Plunger';
  exportableSwitchGroup.add(actuatorGroup);

  // Red Pin Plunger (Tombol Penekan Merah) protruding through top of housing
  const plungerGroup = new THREE.Group();
  plungerGroup.position.set(-0.22, 0.82, 0);
  actuatorGroup.add(plungerGroup);

  const plungerCap = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.36, 0.36, 0.38)),
    redPlungerMat
  );
  plungerCap.position.y = 0.12;
  plungerCap.userData = { hotspotId: 'tuas-logam' };
  plungerGroup.add(plungerCap);

  // Internal plunger push rod pressing down on the copper spring blade
  const plungerPushRod = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.07, 0.07, 0.58, 16)),
    redPlungerMat
  );
  plungerPushRod.position.y = -0.32;
  plungerGroup.add(plungerPushRod);

  // Return spiral coil around plunger rod
  const plungerReturnSpring = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.14, 0.14, 0.28, 16, 4, true)),
     trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x94a3b8,
        metalness: 0.85,
        roughness: 0.3,
        wireframe: true
      })
    )
  );
  plungerReturnSpring.position.y = -0.18;
  plungerGroup.add(plungerReturnSpring);

  // Stainless Steel Hinge Bracket on Top-Left of Casing [-1.32, 0.92, 0]
  const hingeBracket = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.28, 0.38, 0.62)),
    stainlessSteelMat
  );
  hingeBracket.position.set(-1.3, 0.92, 0);
  actuatorGroup.add(hingeBracket);

  const hingePin = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.06, 0.06, 0.68, 16)),
    stainlessSteelMat
  );
  hingePin.rotation.x = Math.PI / 2;
  hingePin.position.set(-1.3, 1.04, 0);
  actuatorGroup.add(hingePin);

  // Articulated Lever Arm Pivot (Tuas Logam)
  const leverPivot = new THREE.Group();
  leverPivot.position.set(-1.3, 1.04, 0);
  actuatorGroup.add(leverPivot);

  // Main angled stainless steel lever beam
  const leverBeamLength = 2.85;
  const leverBeam = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(leverBeamLength, 0.08, 0.52)),
    stainlessSteelMat
  );
  leverBeam.position.set(1.36, 0.28, 0);
  leverBeam.rotation.z = 0.19;
  leverBeam.castShadow = true;
  leverBeam.userData = { hotspotId: 'tuas-logam' };
  leverPivot.add(leverBeam);

  // Side reinforcement flanges on lever arm
  const flangeGeo = trackGeo(new THREE.BoxGeometry(2.5, 0.16, 0.05));
  const flangeFront = new THREE.Mesh(flangeGeo, stainlessSteelMat);
  flangeFront.position.set(1.25, 0.25, 0.24);
  flangeFront.rotation.z = 0.19;
  leverPivot.add(flangeFront);

  const flangeBack = new THREE.Mesh(flangeGeo, stainlessSteelMat);
  flangeBack.position.set(1.25, 0.25, -0.24);
  flangeBack.rotation.z = 0.19;
  leverPivot.add(flangeBack);

  // Roller Wheel at the tip of the lever (Roda Pemutar)
  const rollerWheel = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.26, 0.26, 0.34, 32)),
    rollerWheelMat
  );
  rollerWheel.rotation.x = Math.PI / 2;
  rollerWheel.position.set(2.68, 0.56, 0);
  rollerWheel.castShadow = true;
  rollerWheel.userData = { hotspotId: 'tuas-logam' };
  leverPivot.add(rollerWheel);

  const rollerAxle = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.07, 0.07, 0.58, 16)),
    stainlessSteelMat
  );
  rollerAxle.rotation.x = Math.PI / 2;
  rollerAxle.position.set(2.68, 0.56, 0);
  leverPivot.add(rollerAxle);

  clickableMeshes.push(leverBeam, rollerWheel, plungerCap);

  // ==========================================================================
  // 6. MAIN THERMOPLASTIC CASING WITH MOUNTING HOLES & X-RAY TRANSPARENCY
  // ==========================================================================
  const casingGroup = new THREE.Group();
  casingGroup.name = 'PlasticHousing_XRay';
  exportableSwitchGroup.add(casingGroup);

  function createHousingProfileWithMountingHoles(depth: number): THREE.ExtrudeGeometry {
    const w = 1.48;
    const h = 0.86;
    const r = 0.12;
    const shape = new THREE.Shape();

    shape.moveTo(-w + r, -h);
    shape.lineTo(w - r, -h);
    shape.quadraticCurveTo(w, -h, w, -h + r);
    shape.lineTo(w, h - r);
    shape.quadraticCurveTo(w, h, w - r, h);
    shape.lineTo(-w + r, h);
    shape.quadraticCurveTo(-w, h, -w, h - r);
    shape.lineTo(-w, -h + r);
    shape.quadraticCurveTo(-w, -h, -w + r, -h);

    // Two M3 mounting screw through-holes at bottom-left and bottom-right
    const holeLeft = new THREE.Path();
    holeLeft.absarc(-1.05, -0.52, 0.14, 0, Math.PI * 2, false);
    shape.holes.push(holeLeft);

    const holeRight = new THREE.Path();
    holeRight.absarc(1.05, -0.52, 0.14, 0, Math.PI * 2, false);
    shape.holes.push(holeRight);

    return trackGeo(
      new THREE.ExtrudeGeometry(shape, {
        depth,
        bevelEnabled: true,
        bevelThickness: 0.04,
        bevelSize: 0.04,
        bevelSegments: 3
      })
    );
  }

  // Back housing half
  const backHalfGeo = createHousingProfileWithMountingHoles(0.44);
  const backHousingMesh = new THREE.Mesh(backHalfGeo, backWallMaterial);
  backHousingMesh.position.set(0, 0, -0.48);
  backHousingMesh.renderOrder = 8;
  casingGroup.add(backHousingMesh);

  // Front removable/X-Ray housing cover
  const frontCoverGroup = new THREE.Group();
  casingGroup.add(frontCoverGroup);

  const frontHalfGeo = createHousingProfileWithMountingHoles(0.44);
  const frontHousingMesh = new THREE.Mesh(frontHalfGeo, casingMaterial);
  frontHousingMesh.position.set(0, 0, 0.04);
  frontHousingMesh.renderOrder = 11;
  frontCoverGroup.add(frontHousingMesh);

  // Printed white/cyan schematic & C/NO/NC markings decal on front cover
  const frontDecalPlane = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(2.76, 1.56)),
    casingLabelMaterial
  );
  frontDecalPlane.position.set(0, 0, 0.525);
  frontDecalPlane.renderOrder = 12;
  frontCoverGroup.add(frontDecalPlane);

  // Top molded cap cover
  const topCapMesh = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(2.96, 0.16, 0.98)),
    casingMaterial
  );
  topCapMesh.position.set(0, 0.88, 0);
  topCapMesh.renderOrder = 11;
  casingGroup.add(topCapMesh);

  // Subtle wireframe edge highlight so even at 15% X-Ray opacity the switch silhouette is crisp
  const casingEdges = new THREE.LineSegments(
    trackGeo(new THREE.EdgesGeometry(new THREE.BoxGeometry(2.96, 1.72, 0.98))),
    trackMat(
      new THREE.LineBasicMaterial({
        color: 0x64748b,
        transparent: true,
        opacity: 0.38
      })
    )
  );
  casingGroup.add(casingEdges);

  // ==========================================================================
  // 7. ANIMATED ELECTRIC CURRENT PARTICLES (ALIRAN LISTRIK C -> NC / NO)
  // ==========================================================================
  const PARTICLE_COUNT = 26;
  const particleSphereGeo = trackGeo(new THREE.SphereGeometry(0.068, 12, 12));
  const particleMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xffffff
    })
  );
  const currentParticles = new THREE.InstancedMesh(
    particleSphereGeo,
    particleMat,
    PARTICLE_COUNT
  );
  currentParticles.frustumCulled = false;
  currentParticles.renderOrder = 15;
  rootGroup.add(currentParticles);

  // Initialize instance colors
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    currentParticles.setColorAt(i, _colorNC);
  }
  if (currentParticles.instanceColor) {
    currentParticles.instanceColor.needsUpdate = true;
  }

  // ==========================================================================
  // 8. MINIATURE ROBOT BUMPER / WALL PRESSER (FOR KID ANALOGY DEMO)
  // ==========================================================================
  const robotPressorGroup = new THREE.Group();
  robotPressorGroup.position.set(1.38, 2.35, 0);
  rootGroup.add(robotPressorGroup);

  const bumperBlock = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.95, 0.34, 0.72)),
    trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xf97316,
        roughness: 0.35,
        metalness: 0.2
      })
    )
  );
  bumperBlock.castShadow = true;
  robotPressorGroup.add(bumperBlock);

  const bumperStripe = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.97, 0.1, 0.74)),
    trackMat(new THREE.MeshBasicMaterial({ color: 0xfef08a }))
  );
  bumperStripe.position.y = -0.06;
  robotPressorGroup.add(bumperStripe);

  // ==========================================================================
  // 9. REAL-TIME KINEMATICS & SNAP-ACTION SPRING SIMULATION LOOP
  // ==========================================================================
  let currentPress = 0;
  let currentXRayOpacity = 0.28;
  let currentExploded = 0;
  let currentBladeAngle = 0.145; // +0.145 rad = touching NC (Upper), -0.155 rad = touching NO (Lower)
  let bladeVelocity = 0;
  let wasSnappedToNO = false;
  let sparkTimer = 0;

  function samplePathPoint(t: number, isNOActive: boolean, bladeAngle: number, out: THREE.Vector3) {
    // t in [0, 1] traces from bottom of Kaki C -> C Anchor -> Moving Blade -> Contact -> Exit Leg (NC or NO)
    const tipY = 0.08 + Math.sin(bladeAngle) * 1.84;
    if (t < 0.28) {
      // Up Kaki C
      const u = t / 0.28;
      out.set(-1.05, THREE.MathUtils.lerp(-1.75, 0.08, u), 0);
    } else if (t < 0.65) {
      // Across Moving Copper Spring Blade
      const u = (t - 0.28) / 0.37;
      out.set(
        THREE.MathUtils.lerp(-1.02, 0.82, u),
        THREE.MathUtils.lerp(0.08, tipY, u),
        0
      );
    } else {
      // Down through active stationary contact and out the active leg (NC or NO)
      const u = (t - 0.65) / 0.35;
      if (isNOActive) {
        // From NO contact [0.82, -0.18, 0] -> [0.08, -0.24, 0] -> down Kaki NO [0.08, -1.75, 0]
        if (u < 0.35) {
          const v = u / 0.35;
          out.set(THREE.MathUtils.lerp(0.82, 0.08, v), -0.21, 0);
        } else {
          const v = (u - 0.35) / 0.65;
          out.set(0.08, THREE.MathUtils.lerp(-0.21, -1.75, v), 0);
        }
      } else {
        // From NC contact [0.82, 0.36, 0] -> [1.10, 0.36, 0] -> down Kaki NC [1.10, -1.75, 0]
        if (u < 0.25) {
          const v = u / 0.25;
          out.set(THREE.MathUtils.lerp(0.82, 1.1, v), 0.38, 0);
        } else {
          const v = (u - 0.25) / 0.75;
          out.set(1.1, THREE.MathUtils.lerp(0.38, -1.75, v), 0);
        }
      }
    }
  }

  function updateSimulation(
    dt: number,
    elapsed: number,
    targetPress: number,
    targetXRayOpacity: number,
    targetExploded: number,
    robotAutoMode: boolean,
    onSnapChange?: (isSnappedToNO: boolean) => void
  ) {
    const safeDt = Math.min(dt, 0.05);

    // If Robot Auto-Simulation mode is enabled, oscillate press smoothly like a robot bumping wall
    const effectiveTargetPress = robotAutoMode
      ? Math.max(0, Math.min(1, Math.sin(elapsed * 2.1) * 1.15 + 0.25))
      : targetPress;

    currentPress = THREE.MathUtils.damp(currentPress, effectiveTargetPress, 14, safeDt);
    currentXRayOpacity = THREE.MathUtils.damp(currentXRayOpacity, targetXRayOpacity, 10, safeDt);
    currentExploded = THREE.MathUtils.damp(currentExploded, targetExploded, 8, safeDt);

    // 1. Update Casing X-Ray Opacity & Exploded Separation
    casingMaterial.opacity = currentXRayOpacity;
    casingMaterial.depthWrite = currentXRayOpacity > 0.92;
    casingLabelMaterial.opacity = Math.min(0.95, currentXRayOpacity * 1.45);
    backWallMaterial.opacity = Math.min(0.95, currentXRayOpacity + 0.22);

    frontCoverGroup.position.z = currentExploded * 1.25;
    topCapMesh.position.y = 0.88 + currentExploded * 0.55;
    backHousingMesh.position.z = -0.48 - currentExploded * 0.65;

    // 2. Lever Arm, Roller Wheel & Red Plunger Depression
    leverPivot.rotation.z = -currentPress * 0.21;
    rollerWheel.rotation.z = currentPress * 1.8;
    plungerGroup.position.y = 0.82 - currentPress * 0.24;
    plungerReturnSpring.scale.y = 1 - currentPress * 0.35;

    // Robot bumper block visibility and height
    robotPressorGroup.visible = robotAutoMode || currentPress > 0.02;
    robotPressorGroup.position.y = 2.12 - currentPress * 0.42;

    // 3. Snap-Action Spring Mechanism ("Menjepret" at threshold 0.52)
    // Hysteresis: snaps down to NO at 0.55, snaps back up to NC at 0.42
    const isSnappedToNO = wasSnappedToNO ? currentPress >= 0.42 : currentPress >= 0.55;
    if (isSnappedToNO !== wasSnappedToNO) {
      wasSnappedToNO = isSnappedToNO;
      sparkTimer = 1.0; // Trigger contact flash
      if (onSnapChange) {
        onSnapChange(isSnappedToNO);
      }
    }

    // Second-order fast snap spring physics for the internal metal blade
    const targetBladeAngle = isSnappedToNO ? -0.155 : 0.145;
    const springStiffness = 480;
    const springDamping = 24;
    const force = (targetBladeAngle - currentBladeAngle) * springStiffness;
    bladeVelocity = (bladeVelocity + force * safeDt) * Math.exp(-springDamping * safeDt);
    currentBladeAngle += bladeVelocity * safeDt;
    movingBladePivot.rotation.z = currentBladeAngle;

    // Flex the omega spring mesh slightly to match compression
    omegaSpringMesh.position.y = -currentPress * 0.08;
    omegaSpringMesh.scale.y = 1.0 - currentPress * 0.22;

    // 4. Update Contact Spark & Active LED Indicators
    if (sparkTimer > 0) {
      sparkTimer = Math.max(0, sparkTimer - safeDt * 6.5);
      sparkMesh.position.set(0.82, isSnappedToNO ? -0.16 : 0.32, 0);
      sparkMaterial.opacity = sparkTimer * 0.85;
      sparkMesh.scale.setScalar(0.6 + (1 - sparkTimer) * 1.1);
    } else {
      sparkMaterial.opacity = 0;
    }

    // Highlight active contact and pedestal LED
    contactNCMat.emissiveIntensity = isSnappedToNO ? 0.08 : 0.65;
    contactNOMat.emissiveIntensity = isSnappedToNO ? 0.75 : 0.08;
    ledNCMaterial.emissiveIntensity = isSnappedToNO ? 0.06 : 1.6;
    ledNOMaterial.emissiveIntensity = isSnappedToNO ? 1.6 : 0.06;

    // 5. Update 26 Flowing Electric Current Particles along Active Path (C -> NC or C -> NO)
    const activeColor = isSnappedToNO ? _colorNO : _colorNC;
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const phase = ((i / PARTICLE_COUNT) + elapsed * 0.55) % 1.0;
      samplePathPoint(phase, isSnappedToNO, currentBladeAngle, _scratchVec);
      _dummyObj.position.copy(_scratchVec);
      // Slight scale taper at entry/exit
      const edgeFade = Math.sin(phase * Math.PI);
      _dummyObj.scale.setScalar(0.65 + 0.55 * edgeFade);
      _dummyObj.updateMatrix();
      currentParticles.setMatrixAt(i, _dummyObj.matrix);
      currentParticles.setColorAt(i, activeColor);
    }
    currentParticles.instanceMatrix.needsUpdate = true;
    if (currentParticles.instanceColor) {
      currentParticles.instanceColor.needsUpdate = true;
    }
  }

  function dispose() {
    geometriesToDispose.forEach((g) => g.dispose());
    materialsToDispose.forEach((m) => m.dispose());
    texturesToDispose.forEach((t) => t.dispose());
  }

  return {
    rootGroup,
    exportableSwitchGroup,
    clickableMeshes,
    updateSimulation,
    dispose
  };
}
