import * as THREE from 'three';
import { StirrerViewMode } from '../data/educationData';

export interface StirrerProjectRig {
  rootGroup: THREE.Group;
  exportableProjectGroup: THREE.Group;
  clickableMeshes: THREE.Object3D[];
  updateSimulation: (
    dt: number,
    elapsedTime: number,
    viewMode: StirrerViewMode,
    isMainSwitchOn: boolean,
    isLidClosed: boolean,
    xRayOpacity: number,
    explodedAmount: number,
    onLidLimitSnap?: (isSwitchDepressed: boolean) => void
  ) => {
    isStirringActive: boolean;
    isLimitSwitchDepressed: boolean;
  };
  dispose: () => void;
}

export function buildStirrerProjectScene(renderer: THREE.WebGLRenderer): StirrerProjectRig {
  const rootGroup = new THREE.Group();
  const exportableProjectGroup = new THREE.Group();
  exportableProjectGroup.name = 'Mesin_Pengaduk_Otomatis_Project_3D';
  rootGroup.add(exportableProjectGroup);

  const clickableMeshes: THREE.Object3D[] = [];
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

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
    trackGeo(new THREE.CylinderGeometry(3.05, 3.25, 0.22, 48)),
    pedestalMat
  );
  pedestalMesh.position.set(-0.15, -1.56, 0);
  pedestalMesh.receiveShadow = true;
  rootGroup.add(pedestalMesh);

  const pedestalRim = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(3.1, 0.025, 12, 64)),
    pedestalRingMat
  );
  pedestalRim.rotation.x = Math.PI / 2;
  pedestalRim.position.set(-0.15, -1.45, 0);
  rootGroup.add(pedestalRim);

  // ============================================================================
  // 2. SHARED MATERIALS (Kayu Stik Es Krim, Sedotan, Tusuk Sate, X-Ray Komponen)
  // ============================================================================
  const popsicleWoodMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xe6be8a,
      roughness: 0.68,
      metalness: 0.04
    })
  );
  const popsicleWoodAltMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xdcb07a,
      roughness: 0.7,
      metalness: 0.04
    })
  );
  const bambooSkewerMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xc9975b,
      roughness: 0.58,
      metalness: 0.05
    })
  );
  const pinkStrawMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf43f5e,
      roughness: 0.28,
      metalness: 0.05
    })
  );
  const cyanStrawMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x06b6d4,
      roughness: 0.28,
      metalness: 0.05
    })
  );

  // X-Ray Translucent Materials for the 4 Electronic Components
  const yellowGearboxXRayMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xfacc15,
      roughness: 0.25,
      metalness: 0.05,
      transparent: true,
      opacity: 0.32,
      depthWrite: false,
      side: THREE.DoubleSide
    })
  );
  const darkSwitchXRayMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x1e293b,
      roughness: 0.28,
      metalness: 0.08,
      transparent: true,
      opacity: 0.32,
      depthWrite: false,
      side: THREE.DoubleSide
    })
  );
  const whiteTerminalXRayMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xf8fafc,
      roughness: 0.25,
      metalness: 0.04,
      transparent: true,
      opacity: 0.32,
      depthWrite: false,
      side: THREE.DoubleSide
    })
  );

  const whitePlasticSolidMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.24,
      metalness: 0.05
    })
  );
  const silverMetalMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      metalness: 0.9,
      roughness: 0.2
    })
  );
  const brassMetalMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      metalness: 0.88,
      roughness: 0.22
    })
  );
  const redWireMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xef4444,
      roughness: 0.38,
      metalness: 0.05
    })
  );
  const blackWireMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x334155,
      roughness: 0.42,
      metalness: 0.08
    })
  );

  // Helper to create an authentic rounded-end Popsicle Stick (Stik Es Krim Kayu)
  const createPopsicleStick = (
    length: number,
    width = 0.22,
    thickness = 0.045,
    useAltColor = false
  ): THREE.Group => {
    const stickGroup = new THREE.Group();
    const mat = useAltColor ? popsicleWoodAltMat : popsicleWoodMat;
    const straightLen = Math.max(0.1, length - width);
    const radius = width * 0.5;

    const centerPlank = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(straightLen, thickness, width)),
      mat
    );
    centerPlank.castShadow = true;
    centerPlank.receiveShadow = true;
    stickGroup.add(centerPlank);

    const endCapGeo = trackGeo(new THREE.CylinderGeometry(radius, radius, thickness, 16));
    const leftEnd = new THREE.Mesh(endCapGeo, mat);
    leftEnd.position.x = -straightLen * 0.5;
    leftEnd.castShadow = true;
    stickGroup.add(leftEnd);

    const rightEnd = new THREE.Mesh(endCapGeo, mat);
    rightEnd.position.x = straightLen * 0.5;
    rightEnd.castShadow = true;
    stickGroup.add(rightEnd);

    return stickGroup;
  };

  // ============================================================================
  // 3. KERANGKA DASAR VERTIKAL DARI STIK ES KRIM KAYU (POPSICLE STICK TOWER)
  // ============================================================================
  const frameGroup = new THREE.Group();
  frameGroup.name = 'Kerangka_Stik_Es_Krim';
  exportableProjectGroup.add(frameGroup);

  // Base Deck Platform (Alas Bawah Stik Es Krim untuk Gelas & Tempat Baterai)
  for (let i = -3; i <= 3; i++) {
    const baseStick = createPopsicleStick(3.35, 0.22, 0.05, i % 2 === 0);
    baseStick.position.set(-0.28, -1.38, i * 0.23);
    frameGroup.add(baseStick);
  }

  // Two base runner sticks underneath along Z
  [-1.72, -0.88, 0.88].forEach((xRunner) => {
    const runner = createPopsicleStick(1.85, 0.22, 0.05, true);
    runner.rotation.y = Math.PI / 2;
    runner.position.set(xRunner, -1.43, 0);
    frameGroup.add(runner);
  });

  // 4 Vertical Corner Columns (Kotak Panjang Vertikal dari Stik Es Krim)
  const cornerXZ: [number, number][] = [
    [-0.88, -0.76],
    [0.88, -0.76],
    [-0.88, 0.76],
    [0.88, 0.76]
  ];

  cornerXZ.forEach(([cx, cz], idx) => {
    // Front/back oriented vertical popsicle stick
    const vStick1 = createPopsicleStick(2.86, 0.22, 0.05, idx % 2 === 0);
    vStick1.rotation.z = Math.PI / 2;
    vStick1.position.set(cx, 0.0, cz);
    frameGroup.add(vStick1);

    // Side-oriented vertical reinforcement popsicle stick (L-beam column)
    const vStick2 = createPopsicleStick(2.86, 0.2, 0.045, idx % 2 !== 0);
    vStick2.rotation.z = Math.PI / 2;
    vStick2.rotation.y = Math.PI / 2;
    vStick2.position.set(cx + (cx > 0 ? 0.08 : -0.08), 0.0, cz + (cz > 0 ? -0.08 : 0.08));
    frameGroup.add(vStick2);
  });

  // Horizontal Cross-Braces (Bibir Atas, Sabuk Tengah, Sabuk Bawah)
  const braceHeights = [-1.15, 0.15, 1.32];
  braceHeights.forEach((yPos, hIdx) => {
    // Left & Right side braces (along Z)
    [-0.93, 0.93].forEach((xSide) => {
      const sideStick = createPopsicleStick(1.85, 0.2, 0.045, hIdx % 2 === 1);
      sideStick.rotation.y = Math.PI / 2;
      sideStick.position.set(xSide, yPos, 0);
      frameGroup.add(sideStick);
    });

    // Rear brace (along X)
    const rearStick = createPopsicleStick(2.05, 0.2, 0.045, hIdx % 2 === 0);
    rearStick.position.set(0, yPos, -0.82);
    frameGroup.add(rearStick);
  });

  // Front Top Lip Beam (Bibir Kerangka Atas tempat Limit Switch dipasang!)
  const frontTopLipStick = createPopsicleStick(2.05, 0.22, 0.05, false);
  frontTopLipStick.position.set(0, 1.28, 0.82);
  frameGroup.add(frontTopLipStick);

  // ============================================================================
  // 4. GELAS MINUMAN DI TENGAH KERANGKA (DENGAN PUSARAN CAIRAN JERUK)
  // ============================================================================
  const cupGroup = new THREE.Group();
  cupGroup.position.set(0, -0.78, 0);
  exportableProjectGroup.add(cupGroup);

  const clearGlassMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xe0f2fe,
      roughness: 0.12,
      transmission: 0.75,
      transparent: true,
      opacity: 0.35,
      depthWrite: false,
      side: THREE.DoubleSide
    })
  );
  const orangeJuiceMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xf97316,
      emissive: 0xea580c,
      emissiveIntensity: 0.15,
      roughness: 0.2,
      transparent: true,
      opacity: 0.82
    })
  );

  const cupWall = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.56, 0.44, 1.12, 32, 1, true)),
    clearGlassMat
  );
  cupGroup.add(cupWall);

  const cupBottom = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.44, 0.44, 0.06, 32)),
    clearGlassMat
  );
  cupBottom.position.y = -0.54;
  cupGroup.add(cupBottom);

  // Swirling Liquid Surface & Foam Bubbles (ikut berputar saat sendok mengaduk!)
  const liquidVortexPivot = new THREE.Group();
  liquidVortexPivot.position.y = -0.1;
  cupGroup.add(liquidVortexPivot);

  const liquidBody = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.5, 0.42, 0.78, 28)),
    orangeJuiceMat
  );
  liquidBody.position.y = -0.05;
  liquidVortexPivot.add(liquidBody);

  // White/yellow foam swirl dots on top of the orange drink
  const foamMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfef3c7,
      roughness: 0.4
    })
  );
  for (let i = 0; i < 10; i++) {
    const angle = (i / 10) * Math.PI * 2;
    const r = 0.14 + (i % 3) * 0.1;
    const bubble = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.032 + (i % 2) * 0.012, 10, 10)),
      foamMat
    );
    bubble.position.set(Math.cos(angle) * r, 0.35, Math.sin(angle) * r);
    bubble.scale.y = 0.4;
    liquidVortexPivot.add(bubble);
  }

  // ============================================================================
  // 5. KOMPONEN 1: BATTERY HOLDER (HITAM) + SAKLAR GESER UTAMA (isMainSwitchOn)
  // ============================================================================
  const batteryHolderGroup = new THREE.Group();
  batteryHolderGroup.name = 'Battery_Holder_Dan_Saklar';
  batteryHolderGroup.position.set(-1.42, -1.18, 0);
  exportableProjectGroup.add(batteryHolderGroup);

  // Black Battery Case Box (X-Ray capable)
  const holderBox = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.76, 0.34, 1.32)),
    darkSwitchXRayMat
  );
  holderBox.userData = { hotspotId: 'saklar-baterai-utama', action: 'toggleMainSwitch' };
  clickableMeshes.push(holderBox);
  batteryHolderGroup.add(holderBox);

  // 2x AA Batteries inside the holder (Gold & Dark Jacket)
  const aaGoldMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.65, roughness: 0.25 })
  );
  [-0.18, 0.18].forEach((xBat) => {
    const aaCell = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.13, 0.13, 1.05, 20)),
      aaGoldMat
    );
    aaCell.rotation.x = Math.PI / 2;
    aaCell.position.set(xBat, 0.0, -0.04);
    aaCell.userData = { hotspotId: 'saklar-baterai-utama', action: 'toggleMainSwitch' };
    clickableMeshes.push(aaCell);
    batteryHolderGroup.add(aaCell);
  });

  // Slide Switch Housing & Movable Slider Knob on top-front of Battery Holder
  const switchBasePlate = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.32, 0.06, 0.26)),
    silverMetalMat
  );
  switchBasePlate.position.set(0, 0.19, 0.46);
  switchBasePlate.userData = { hotspotId: 'saklar-baterai-utama', action: 'toggleMainSwitch' };
  clickableMeshes.push(switchBasePlate);
  batteryHolderGroup.add(switchBasePlate);

  const mainSwitchKnobMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x10b981,
      emissive: 0x059669,
      emissiveIntensity: 0.4,
      roughness: 0.25
    })
  );
  const mainSwitchKnob = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.14, 0.12, 0.14)),
    mainSwitchKnobMat
  );
  mainSwitchKnob.position.set(0.06, 0.24, 0.46);
  mainSwitchKnob.userData = { hotspotId: 'saklar-baterai-utama', action: 'toggleMainSwitch' };
  clickableMeshes.push(mainSwitchKnob);
  batteryHolderGroup.add(mainSwitchKnob);

  // ============================================================================
  // 6. KOMPONEN 2: LIMIT SWITCH DI BIBIR KERANGKA ATAS (TERTEKAN OLEH TUTUP!)
  // ============================================================================
  const limitSwitchGroup = new THREE.Group();
  limitSwitchGroup.name = 'Limit_Switch_Pengaman_Tutup';
  limitSwitchGroup.position.set(0.0, 1.32, 0.86);
  exportableProjectGroup.add(limitSwitchGroup);

  // Limit Switch Housing (X-Ray translucent)
  const lsBody = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.46, 0.28, 0.2)),
    darkSwitchXRayMat
  );
  lsBody.userData = { hotspotId: 'limit-switch-tutup', action: 'toggleLid' };
  clickableMeshes.push(lsBody);
  limitSwitchGroup.add(lsBody);

  // 3 Brass Terminals (C, NO, NC) sticking out the bottom of the Limit Switch
  [-0.15, 0.0, 0.15].forEach((xPin) => {
    const pin = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.04, 0.14, 0.02)),
      brassMetalMat
    );
    pin.position.set(xPin, -0.19, 0);
    limitSwitchGroup.add(pin);
  });

  // Internal Snap Spring Blade inside the Limit Switch (visible in X-Ray)
  const lsInternalBlade = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.32, 0.025, 0.08)),
    brassMetalMat
  );
  lsInternalBlade.position.set(-0.02, 0.0, 0);
  limitSwitchGroup.add(lsInternalBlade);

  // Red Plunger Pin + Hinged Metal Roller Lever on Top of the Limit Switch
  const lsPlunger = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.07, 0.08, 0.07)),
    redWireMat
  );
  lsPlunger.position.set(0.05, 0.15, 0);
  limitSwitchGroup.add(lsPlunger);

  const lsLeverPivot = new THREE.Group();
  lsLeverPivot.position.set(-0.2, 0.15, 0);
  limitSwitchGroup.add(lsLeverPivot);

  const lsLeverArm = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.46, 0.025, 0.12)),
    silverMetalMat
  );
  lsLeverArm.position.set(0.22, 0.06, 0);
  lsLeverArm.rotation.z = 0.16;
  lsLeverArm.userData = { hotspotId: 'limit-switch-tutup', action: 'toggleLid' };
  clickableMeshes.push(lsLeverArm);
  lsLeverPivot.add(lsLeverArm);

  const lsRollerWheel = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.055, 0.055, 0.13, 16)),
    silverMetalMat
  );
  lsRollerWheel.rotation.x = Math.PI / 2;
  lsRollerWheel.position.set(0.42, 0.11, 0);
  lsRollerWheel.userData = { hotspotId: 'limit-switch-tutup', action: 'toggleLid' };
  clickableMeshes.push(lsRollerWheel);
  lsLeverPivot.add(lsRollerWheel);

  // ============================================================================
  // 7. PENUTUP ATAS BERENGSEL SEDOTAN & TUSUK SATE + GEARBOX + SENDOK PLASTIK
  // ============================================================================
  // Stationary Straw Hinge Mounts on the top-rear frame lip (y = 1.42, z = -0.82)
  const hingeWorldY = 1.42;
  const hingeWorldZ = -0.82;

  // Long Bamboo Skewer Axle (Tusuk Sate Kayu dengan Ujung Runcing!)
  const skewerShaft = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.028, 0.028, 2.25, 16)),
    bambooSkewerMat
  );
  skewerShaft.rotation.z = Math.PI / 2;
  skewerShaft.position.set(0, hingeWorldY, hingeWorldZ);
  exportableProjectGroup.add(skewerShaft);

  const skewerPointedTip = new THREE.Mesh(
    trackGeo(new THREE.ConeGeometry(0.028, 0.18, 16)),
    bambooSkewerMat
  );
  skewerPointedTip.rotation.z = -Math.PI / 2;
  skewerPointedTip.position.set(1.21, hingeWorldY, hingeWorldZ);
  exportableProjectGroup.add(skewerPointedTip);

  // Outer Cyan Straw Sleeves glued to the stationary frame
  [-0.72, 0.72].forEach((xStraw) => {
    const outerStraw = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.062, 0.062, 0.36, 20)),
      cyanStrawMat
    );
    outerStraw.rotation.z = Math.PI / 2;
    outerStraw.position.set(xStraw, hingeWorldY, hingeWorldZ);
    exportableProjectGroup.add(outerStraw);
  });

  // Hinged Lid Pivot Group (Berputar saat penutup dibuka/ditutup: isLidClosed)
  const lidHingePivot = new THREE.Group();
  lidHingePivot.name = 'Penutup_Berengsel_Sedotan_Tusuk_Sate';
  lidHingePivot.position.set(0, hingeWorldY, hingeWorldZ);
  exportableProjectGroup.add(lidHingePivot);

  // Inner Pink Straw Sleeve glued to the hinged lid
  const centerPinkStraw = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.064, 0.064, 0.92, 20)),
    pinkStrawMat
  );
  centerPinkStraw.rotation.z = Math.PI / 2;
  centerPinkStraw.userData = { hotspotId: 'sendok-dan-gearbox', action: 'toggleLid' };
  clickableMeshes.push(centerPinkStraw);
  lidHingePivot.add(centerPinkStraw);

  // Lid Popsicle Stick Deck (Susunan Stik Es Krim Penutup Atas)
  // Note: Local Z goes from 0 (at rear hinge z=-0.82) to +1.68 (at front lip z=+0.86)
  const lidZOffsets = [0.12, 0.34, 0.56, 1.08, 1.3, 1.52, 1.68];
  lidZOffsets.forEach((localZ, idx) => {
    const lidStick = createPopsicleStick(1.98, 0.2, 0.048, idx % 2 === 1);
    lidStick.position.set(0, 0.05, localZ);
    lidStick.traverse((child) => {
      child.userData = { hotspotId: 'limit-switch-tutup', action: 'toggleLid' };
      if ((child as THREE.Mesh).isMesh) clickableMeshes.push(child);
    });
    lidHingePivot.add(lidStick);
  });

  // Left & Right binding popsicle sticks on the lid
  [-0.78, 0.78].forEach((localX) => {
    const bindStick = createPopsicleStick(1.75, 0.2, 0.048, true);
    bindStick.rotation.y = Math.PI / 2;
    bindStick.position.set(localX, 0.095, 0.88);
    bindStick.traverse((child) => {
      child.userData = { hotspotId: 'limit-switch-tutup', action: 'toggleLid' };
      if ((child as THREE.Mesh).isMesh) clickableMeshes.push(child);
    });
    lidHingePivot.add(bindStick);
  });

  // Small wooden presser block under the front edge of the lid (z = +1.68 -> world z = +0.86)
  // that directly presses the Limit Switch roller lever when the lid is closed!
  const lidPresserBlock = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.36, 0.06, 0.16)),
    popsicleWoodAltMat
  );
  lidPresserBlock.position.set(0, 0.01, 1.68);
  lidHingePivot.add(lidPresserBlock);

  // ============================================================================
  // 8. KOMPONEN 3: GEARBOX TT MOTOR (KUNING) + SENDOK PLASTIK PUTIH DI ATAS TUTUP
  // ============================================================================
  // Local center of lid is (0, y, 0.82) which corresponds to World (0, y, 0.0) when closed!
  const gearboxMountGroup = new THREE.Group();
  gearboxMountGroup.name = 'TT_Motor_Gearbox_Dan_Sendok';
  gearboxMountGroup.position.set(0, 0.34, 0.82);
  lidHingePivot.add(gearboxMountGroup);

  // Yellow Rectangular Gearbox Casing (Mode X-Ray capable)
  const yellowGearboxBox = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.56, 0.44, 0.96)),
    yellowGearboxXRayMat
  );
  yellowGearboxBox.position.set(0, 0, 0.12);
  yellowGearboxBox.userData = { hotspotId: 'sendok-dan-gearbox', action: 'toggleLid' };
  clickableMeshes.push(yellowGearboxBox);
  gearboxMountGroup.add(yellowGearboxBox);

  // Silver 130 DC Motor Cylinder at the rear of the yellow gearbox + black end-cap
  const dcMotorCan = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.2, 0.2, 0.52, 24)),
    silverMetalMat
  );
  dcMotorCan.rotation.x = Math.PI / 2;
  dcMotorCan.position.set(0, 0, -0.58);
  dcMotorCan.userData = { hotspotId: 'sendok-dan-gearbox', action: 'toggleLid' };
  clickableMeshes.push(dcMotorCan);
  gearboxMountGroup.add(dcMotorCan);

  // Internal White Gears inside the Yellow Gearbox (visible in X-Ray & spin when active!)
  const internalGears: THREE.Mesh[] = [];
  const gearPositions: [number, number, number, number][] = [
    [0, 0.02, -0.22, 0.11], // Small fast pinion gear
    [0, 0.02, 0.02, 0.16], // Middle reduction gear
    [0, -0.02, 0.32, 0.21] // Big slow high-torque output gear
  ];
  gearPositions.forEach(([gx, gy, gz, gr]) => {
    const gear = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(gr, gr, 0.1, 16)),
      whitePlasticSolidMat
    );
    gear.position.set(gx, gy, gz);
    gearboxMountGroup.add(gear);
    internalGears.push(gear);
  });

  // Rotating Output Shaft + White Plastic Spoon (Sendok Plastik Putih yang Menjuntai ke Bawah!)
  const spoonRotatePivot = new THREE.Group();
  spoonRotatePivot.name = 'Sendok_Plastik_Putih_Pivot';
  spoonRotatePivot.position.set(0, -0.22, 0.32); // Directly under the big output gear
  gearboxMountGroup.add(spoonRotatePivot);

  // White Output Shaft Coupling Collar
  const shaftCoupler = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.09, 0.09, 0.28, 16)),
    whitePlasticSolidMat
  );
  shaftCoupler.position.y = -0.08;
  spoonRotatePivot.add(shaftCoupler);

  // Spoon Handle Stem (Gagang Sendok Plastik Putih)
  const spoonHandle = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.11, 1.38, 0.032)),
    whitePlasticSolidMat
  );
  spoonHandle.position.set(0, -0.82, 0);
  spoonHandle.castShadow = true;
  spoonHandle.userData = { hotspotId: 'sendok-dan-gearbox' };
  clickableMeshes.push(spoonHandle);
  spoonRotatePivot.add(spoonHandle);

  // Curved neck of the plastic spoon
  const spoonNeck = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.14, 0.22, 0.035)),
    whitePlasticSolidMat
  );
  spoonNeck.position.set(0, -1.52, 0.02);
  spoonNeck.rotation.x = -0.22;
  spoonRotatePivot.add(spoonNeck);

  // Oval Spoon Bowl (Cekungan Sendok Plastik Putih di dalam gelas!)
  const spoonBowl = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.24, 24, 18)),
    whitePlasticSolidMat
  );
  spoonBowl.scale.set(0.82, 1.28, 0.32);
  spoonBowl.position.set(0, -1.78, 0.05);
  spoonBowl.castShadow = true;
  spoonBowl.userData = { hotspotId: 'sendok-dan-gearbox' };
  clickableMeshes.push(spoonBowl);
  spoonRotatePivot.add(spoonBowl);

  // ============================================================================
  // 9. KOMPONEN 4: 3 BUAH BLOK TERMINAL KABEL PUTIH DI TIANG SAMPING KANAN
  // ============================================================================
  const terminalsGroup = new THREE.Group();
  terminalsGroup.name = 'Tiga_Terminal_Kabel_Putih';
  exportableProjectGroup.add(terminalsGroup);

  const terminalHeights = [0.62, 0.25, -0.12];
  terminalHeights.forEach((yTerm) => {
    const tBlock = new THREE.Group();
    tBlock.position.set(1.02, yTerm, 0.58);
    terminalsGroup.add(tBlock);

    // Translucent White Terminal Housing
    const tBox = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.32, 0.22, 0.36)),
      whiteTerminalXRayMat
    );
    tBox.userData = { hotspotId: 'terminal-kabel-putih' };
    clickableMeshes.push(tBox);
    tBlock.add(tBox);

    // Internal Brass Clamping Bridge inside each Terminal Block
    const tBridge = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.18, 0.08, 0.32)),
      brassMetalMat
    );
    tBridge.userData = { hotspotId: 'terminal-kabel-putih' };
    clickableMeshes.push(tBridge);
    tBlock.add(tBridge);

    // 2 Small White Push Buttons on the outer face of each Terminal Block
    [-0.07, 0.07].forEach((dz) => {
      const pushTab = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.08, 0.16, 0.11)),
        whitePlasticSolidMat
      );
      pushTab.position.set(0.17, 0, dz);
      pushTab.userData = { hotspotId: 'terminal-kabel-putih' };
      clickableMeshes.push(pushTab);
      tBlock.add(pushTab);
    });
  });

  // ============================================================================
  // 10. KOMPONEN 5: ALUR KABEL LISTRIK REALISTIS (MERAH & HITAM) + PARTIKEL SERI
  // ============================================================================
  const wiresGroup = new THREE.Group();
  wiresGroup.name = 'Alur_Kabel_Rangkaian_Seri';
  exportableProjectGroup.add(wiresGroup);

  // Segment 1 (Red Wire): Battery Switch (-1.42, -1.0, 0.48) -> Under Base -> Terminal #1 (1.02, 0.62, 0.58) -> Limit Switch COM (-0.15, 1.15, 0.86)
  const redCurveSeg1 = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.42, -1.02, 0.48),
    new THREE.Vector3(-1.1, -1.28, 0.72),
    new THREE.Vector3(0.45, -1.28, 0.82),
    new THREE.Vector3(1.02, -0.45, 0.72),
    new THREE.Vector3(1.02, 0.62, 0.58),
    new THREE.Vector3(0.75, 1.12, 0.86),
    new THREE.Vector3(-0.15, 1.15, 0.86)
  ]);
  const redWireMesh1 = new THREE.Mesh(
    trackGeo(new THREE.TubeGeometry(redCurveSeg1, 44, 0.028, 10, false)),
    redWireMat
  );
  wiresGroup.add(redWireMesh1);

  // Segment 2 (Red Wire): Limit Switch NO (0.0, 1.15, 0.86) -> Terminal #2 (1.02, 0.25, 0.58) -> Rear Hinge -> Motor (+)
  const redCurveSeg2 = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.0, 1.15, 0.86),
    new THREE.Vector3(0.88, 0.95, 0.78),
    new THREE.Vector3(1.02, 0.25, 0.58),
    new THREE.Vector3(1.02, 0.85, 0.1),
    new THREE.Vector3(0.88, 1.42, -0.78),
    new THREE.Vector3(0.18, 1.65, -0.48)
  ]);
  const redWireMesh2 = new THREE.Mesh(
    trackGeo(new THREE.TubeGeometry(redCurveSeg2, 40, 0.028, 10, false)),
    redWireMat
  );
  wiresGroup.add(redWireMesh2);

  // Segment 3 (Black Return Wire): Motor (-) -> Rear Hinge -> Terminal #3 (1.02, -0.12, 0.58) -> Battery Holder (-)
  const blackCurveSeg3 = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.18, 1.65, -0.48),
    new THREE.Vector3(-0.75, 1.42, -0.78),
    new THREE.Vector3(0.95, 1.25, -0.55),
    new THREE.Vector3(1.02, -0.12, 0.58),
    new THREE.Vector3(0.85, -1.32, -0.65),
    new THREE.Vector3(-1.42, -1.22, -0.58)
  ]);
  const blackWireMesh3 = new THREE.Mesh(
    trackGeo(new THREE.TubeGeometry(blackCurveSeg3, 44, 0.028, 10, false)),
    blackWireMat
  );
  wiresGroup.add(blackWireMesh3);

  // Glowing Current Particles for Series Circuit Visualization
  const particleGeo = trackGeo(new THREE.SphereGeometry(0.052, 12, 12));
  const particlePosMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xf59e0b,
      emissiveIntensity: 2.2,
      roughness: 0.1
    })
  );
  const particleNegMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 2.0,
      roughness: 0.1
    })
  );

  const seg1Particles: THREE.Mesh[] = [];
  const seg2Particles: THREE.Mesh[] = [];
  const seg3Particles: THREE.Mesh[] = [];

  for (let i = 0; i < 10; i++) {
    const p1 = new THREE.Mesh(particleGeo, particlePosMat);
    rootGroup.add(p1);
    seg1Particles.push(p1);

    const p2 = new THREE.Mesh(particleGeo, particlePosMat);
    rootGroup.add(p2);
    seg2Particles.push(p2);

    const p3 = new THREE.Mesh(particleGeo, particleNegMat);
    rootGroup.add(p3);
    seg3Particles.push(p3);
  }

  // ============================================================================
  // 11. SIMULATION, 3 VIEW MODES (LAYERING), & SERIES CIRCUIT LOGIC LOOP
  // ============================================================================
  let currentLidAngle = 0.0; // 0.0 = Tertutup Rapat, -0.78 = Terbuka ke Atas
  let currentSwitchPos = 1.0; // 1.0 = ON, 0.0 = OFF
  let currentXRay = 0.32;
  let currentWoodOpacity = 1.0;
  let wasLimitSwitchDepressed = true;
  const _pt = new THREE.Vector3();

  const mechanicalMats: THREE.MeshStandardMaterial[] = [
    popsicleWoodMat,
    popsicleWoodAltMat,
    bambooSkewerMat,
    pinkStrawMat,
    cyanStrawMat
  ];

  const updateSimulation = (
    dt: number,
    elapsedTime: number,
    viewMode: StirrerViewMode,
    isMainSwitchOn: boolean,
    isLidClosed: boolean,
    xRayOpacity: number,
    explodedAmount: number,
    onLidLimitSnap?: (isSwitchDepressed: boolean) => void
  ) => {
    const clampedDt = Math.min(dt, 0.05);
    const smoothAlpha = 1 - Math.exp(-10 * clampedDt);

    // --------------------------------------------------------------------------
    // 0. 3 MODE TAMPILAN (LAYERING):
    // - 'mechanical-only' (Mode 1: Kerangka Saja): Hanya menampilkan struktur stik es krim vertikal,
    //   engsel (sedotan & tusuk sate), dan penutup atas. Semua komponen kelistrikan disembunyikan.
    // - 'wiring-only' (Mode 2: Skema Kelistrikan / Jalur Kabel): Kerangka kayu dibuat sangat
    //   transparan (opacity 0.1) dan gelas disembunyikan sehingga komponen kelistrikan tampak melayang.
    // - 'full-assembly' (Mode 3: Full Project / Rakitan Utuh): Menampilkan gabungan kerangka
    //   mekanik dan komponen kelistrikan secara utuh pada posisi aslinya.
    // --------------------------------------------------------------------------
    const showElectrical = viewMode !== 'mechanical-only';
    batteryHolderGroup.visible = showElectrical;
    limitSwitchGroup.visible = showElectrical;
    gearboxMountGroup.visible = showElectrical;
    terminalsGroup.visible = showElectrical;
    wiresGroup.visible = showElectrical;

    // In Mode 2 ('wiring-only'), fade the wooden popsicle stick frame & hinge to opacity 0.1
    const targetWoodOpacity = viewMode === 'wiring-only' ? 0.1 : 1.0;
    currentWoodOpacity = THREE.MathUtils.lerp(currentWoodOpacity, targetWoodOpacity, smoothAlpha);
    const isWoodTransparent = currentWoodOpacity < 0.96;

    for (let i = 0; i < mechanicalMats.length; i++) {
      const mat = mechanicalMats[i];
      if (mat.transparent !== isWoodTransparent) {
        mat.transparent = isWoodTransparent;
        mat.needsUpdate = true;
      }
      mat.opacity = currentWoodOpacity;
      mat.depthWrite = !isWoodTransparent;
    }

    // Hide the drink cup during Mode 2 ('wiring-only') so floating wires & spoon are unobstructed
    cupGroup.visible = viewMode !== 'wiring-only';

    // 1. Animate Hinged Lid Rotation around the Bamboo Skewer & Straw Hinge
    const targetLidAngle = isLidClosed ? 0.0 : -0.78;
    currentLidAngle = THREE.MathUtils.lerp(currentLidAngle, targetLidAngle, smoothAlpha);
    lidHingePivot.rotation.x = currentLidAngle - explodedAmount * 0.35;

    // 2. Check if the Lid is closed tightly enough to depress the Limit Switch on the top lip
    const isLimitSwitchDepressed = currentLidAngle > -0.12 && explodedAmount < 0.15;
    if (isLimitSwitchDepressed !== wasLimitSwitchDepressed) {
      wasLimitSwitchDepressed = isLimitSwitchDepressed;
      if (onLidLimitSnap) {
        onLidLimitSnap(isLimitSwitchDepressed);
      }
    }

    // Animate Limit Switch Lever, Plunger, and Internal Snap Blade
    const lsPressRatio = THREE.MathUtils.clamp((currentLidAngle + 0.25) / 0.25, 0, 1);
    lsLeverPivot.rotation.z = -lsPressRatio * 0.22;
    lsPlunger.position.y = 0.15 - lsPressRatio * 0.04;
    lsInternalBlade.rotation.z = isLimitSwitchDepressed ? -0.14 : 0.12;

    // 3. Animate Battery Holder Slide Switch Knob
    currentSwitchPos = THREE.MathUtils.lerp(
      currentSwitchPos,
      isMainSwitchOn ? 1.0 : 0.0,
      smoothAlpha
    );
    mainSwitchKnob.position.x = THREE.MathUtils.lerp(-0.06, 0.06, currentSwitchPos);
    mainSwitchKnobMat.color.setHex(isMainSwitchOn ? 0x10b981 : 0xf43f5e);
    mainSwitchKnobMat.emissive.setHex(isMainSwitchOn ? 0x059669 : 0xe11d48);

    // 4. Update X-Ray Opacity across all Electronic Casings
    currentXRay = THREE.MathUtils.lerp(currentXRay, xRayOpacity, smoothAlpha);
    yellowGearboxXRayMat.opacity = currentXRay;
    yellowGearboxXRayMat.depthWrite = currentXRay > 0.88;
    darkSwitchXRayMat.opacity = currentXRay;
    darkSwitchXRayMat.depthWrite = currentXRay > 0.88;
    whiteTerminalXRayMat.opacity = currentXRay;
    whiteTerminalXRayMat.depthWrite = currentXRay > 0.88;

    // 5. SERIES CIRCUIT CONDITION (Berlaku di Mode 2 & Mode 3):
    // Sendok pengaduk HANYA berputar berulang kali JIKA saklar utama (baterai) menyala
    // DAN penutup atas tertutup rapat (menekan Limit Switch)!
    const isStirringActive =
      showElectrical && isMainSwitchOn && isLidClosed && isLimitSwitchDepressed;

    if (isStirringActive) {
      // Spin internal reduction gears (fast pinion -> medium -> slow high-torque output)
      internalGears[0].rotation.y += clampedDt * 28.0;
      internalGears[1].rotation.y -= clampedDt * 12.0;
      internalGears[2].rotation.y += clampedDt * 8.5;

      // Spin the White Plastic Spoon & Swirl the Orange Drink Vortex!
      spoonRotatePivot.rotation.y += clampedDt * 8.5;
      liquidVortexPivot.rotation.y += clampedDt * 5.2;
      liquidVortexPivot.position.y = -0.1 + 0.015 * Math.sin(elapsedTime * 10.0);
    }

    // 6. Update Glowing Electricity Particles to teach Series Circuit Gatekeepers!
    // Gatekeeper 1: Battery Switch (controls Segment 1 up to the Limit Switch)
    // Gatekeeper 2: Lid Limit Switch (controls Segments 2 & 3 through the Motor!)
    for (let i = 0; i < 10; i++) {
      if (!showElectrical) {
        seg1Particles[i].visible = false;
        seg2Particles[i].visible = false;
        seg3Particles[i].visible = false;
        continue;
      }

      // Segment 1: Battery -> Limit Switch COM
      if (isMainSwitchOn) {
        seg1Particles[i].visible = true;
        // If lid is open, particles slow down and bunch up at the Limit Switch gate!
        const speed1 = isStirringActive ? 0.42 : 0.18;
        const t1 = (elapsedTime * speed1 + i / 10) % 1.0;
        redCurveSeg1.getPointAt(t1, _pt);
        seg1Particles[i].position.copy(_pt);
      } else {
        seg1Particles[i].visible = false;
      }

      // Segments 2 & 3: Limit Switch NO -> Motor -> Return to Battery (-)
      if (isStirringActive) {
        seg2Particles[i].visible = true;
        seg3Particles[i].visible = true;
        const t2 = (elapsedTime * 0.42 + i / 10) % 1.0;
        redCurveSeg2.getPointAt(t2, _pt);
        seg2Particles[i].position.copy(_pt);

        blackCurveSeg3.getPointAt(t2, _pt);
        seg3Particles[i].position.copy(_pt);
      } else {
        seg2Particles[i].visible = false;
        seg3Particles[i].visible = false;
      }
    }

    return {
      isStirringActive,
      isLimitSwitchDepressed
    };
  };

  const dispose = () => {
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
  };

  return {
    rootGroup,
    exportableProjectGroup,
    clickableMeshes,
    updateSimulation,
    dispose
  };
}
