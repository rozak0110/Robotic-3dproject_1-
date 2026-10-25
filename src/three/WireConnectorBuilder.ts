import * as THREE from 'three';

export interface WireConnectorRig {
  rootGroup: THREE.Group;
  exportableConnectorGroup: THREE.Group;
  clickableMeshes: THREE.Object3D[];
  updateSimulation: (
    dt: number,
    elapsedTime: number,
    targetButtonPress: number,
    targetWireInserted: number,
    xRayOpacity: number,
    explodedAmount: number,
    autoDemoCycle: boolean
  ) => {
    isMouthOpen: boolean;
    isWireClamped: boolean;
    effectivePress: number;
    effectiveSlide: number;
  };
  dispose: () => void;
}

interface ChannelAnimRig {
  topButtonGroup: THREE.Group;
  leftJawPivot: THREE.Group;
  rightJawPivot: THREE.Group;
  leftJawMesh: THREE.Mesh;
  rightJawMesh: THREE.Mesh;
  bridgeMesh: THREE.Mesh;
  leftWireAssembly: THREE.Group;
  rightWireAssembly: THREE.Group;
  leftCopperTipGroup: THREE.Group;
  rightCopperTipGroup: THREE.Group;
}

export function buildWireConnectorScene(renderer: THREE.WebGLRenderer): WireConnectorRig {
  const rootGroup = new THREE.Group();
  const exportableConnectorGroup = new THREE.Group();
  exportableConnectorGroup.name = 'CH2_Quick_Wire_Connector_3D';
  rootGroup.add(exportableConnectorGroup);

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
    trackGeo(new THREE.CylinderGeometry(2.75, 2.95, 0.2, 48)),
    pedestalMat
  );
  pedestalMesh.position.set(0, -0.68, 0);
  pedestalMesh.receiveShadow = true;
  rootGroup.add(pedestalMesh);

  const pedestalRim = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(2.8, 0.025, 12, 64)),
    pedestalRingMat
  );
  pedestalRim.rotation.x = Math.PI / 2;
  pedestalRim.position.set(0, -0.58, 0);
  rootGroup.add(pedestalRim);

  // ============================================================================
  // 2. MATERIALS FOR CH-2 PUSH-TYPE WIRE CONNECTOR
  // ============================================================================
  // Translucent White Plastic Housing (Mode X-Ray Default Opacity 0.20)
  const xRayHousingMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xf8fafc,
      roughness: 0.24,
      metalness: 0.02,
      transmission: 0.18,
      transparent: true,
      opacity: 0.2,
      depthWrite: false,
      side: THREE.DoubleSide
    })
  );

  // Opaque/Crisp White Molded Push Button Material (Tombol Tekan Pipih Atas)
  const pushButtonMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.28,
      metalness: 0.04
    })
  );

  // Internal Conductive Brass/Copper Bridge Bar (Jembatan Penghantar)
  const conductiveBridgeMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xeab308,
      metalness: 0.88,
      roughness: 0.2,
      emissive: 0x000000,
      emissiveIntensity: 0.0
    })
  );

  // Internal Spring-Steel Clamping Blade (Pisau / Pegas Logam Penjepit)
  const springBladeMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      metalness: 0.94,
      roughness: 0.16,
      emissive: 0x000000,
      emissiveIntensity: 0.0
    })
  );

  // Multi-strand Bare Copper Wire Tip (Serabut Tembaga)
  const bareCopperStrandMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xd97706,
      metalness: 0.9,
      roughness: 0.18,
      emissive: 0x7c2d12,
      emissiveIntensity: 0.15
    })
  );

  // Red & Yellow PVC Wire Insulation (Kabel Merah & Kabel Kuning seperti di Foto!)
  const redWireJacketMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xef4444,
      roughness: 0.35,
      metalness: 0.05
    })
  );
  const yellowWireJacketMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      roughness: 0.35,
      metalness: 0.05
    })
  );

  // ============================================================================
  // 3. WHITE PLASTIC TERMINAL BLOCK HOUSING (CASING PUTIH 2 JALUR + LUBANG TENGAH)
  // ============================================================================
  const housingShellGroup = new THREE.Group();
  housingShellGroup.name = 'White_Plastic_Housing_XRay';
  exportableConnectorGroup.add(housingShellGroup);

  const channelZPositions = [-0.58, 0.58]; // Z = -0.58 (Jalur Kabel Merah), Z = +0.58 (Jalur Kabel Kuning)

  channelZPositions.forEach((zPos) => {
    // Bottom floor of tunnel
    const floorWall = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(2.36, 0.08, 0.78)),
      xRayHousingMat
    );
    floorWall.position.set(0, -0.34, zPos);
    floorWall.userData = { hotspotId: 'besi-penjepit-dalam' };
    clickableMeshes.push(floorWall);
    housingShellGroup.add(floorWall);

    // Outer & inner side walls of tunnel (along X)
    const frontWall = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(2.36, 0.74, 0.075)),
      xRayHousingMat
    );
    frontWall.position.set(0, 0.0, zPos + 0.355);
    frontWall.userData = { hotspotId: 'besi-penjepit-dalam' };
    clickableMeshes.push(frontWall);
    housingShellGroup.add(frontWall);

    const backWall = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(2.36, 0.74, 0.075)),
      xRayHousingMat
    );
    backWall.position.set(0, 0.0, zPos - 0.355);
    backWall.userData = { hotspotId: 'besi-penjepit-dalam' };
    clickableMeshes.push(backWall);
    housingShellGroup.add(backWall);

    // Top ceiling plates (with slots for the button actuator legs)
    const topCenterRoof = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.55, 0.09, 0.78)),
      xRayHousingMat
    );
    topCenterRoof.position.set(0, 0.33, zPos);
    housingShellGroup.add(topCenterRoof);

    const topLeftCap = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.32, 0.14, 0.78)),
      xRayHousingMat
    );
    topLeftCap.position.set(-1.02, 0.3, zPos);
    topLeftCap.userData = { hotspotId: 'lubang-samping-kabel' };
    clickableMeshes.push(topLeftCap);
    housingShellGroup.add(topLeftCap);

    const topRightCap = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.32, 0.14, 0.78)),
      xRayHousingMat
    );
    topRightCap.position.set(1.02, 0.3, zPos);
    topRightCap.userData = { hotspotId: 'lubang-samping-kabel' };
    clickableMeshes.push(topRightCap);
    housingShellGroup.add(topRightCap);

    // Lower lip under wire entry mouths on Left (-1.12) and Right (+1.12)
    const leftLowerLip = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.14, 0.16, 0.64)),
      xRayHousingMat
    );
    leftLowerLip.position.set(-1.11, -0.22, zPos);
    leftLowerLip.userData = { hotspotId: 'lubang-samping-kabel' };
    clickableMeshes.push(leftLowerLip);
    housingShellGroup.add(leftLowerLip);

    const rightLowerLip = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.14, 0.16, 0.64)),
      xRayHousingMat
    );
    rightLowerLip.position.set(1.11, -0.22, zPos);
    rightLowerLip.userData = { hotspotId: 'lubang-samping-kabel' };
    clickableMeshes.push(rightLowerLip);
    housingShellGroup.add(rightLowerLip);
  });

  // Central H-Bridge connecting the 2 channels with the signature circular screw hole (persis foto!)
  const bridgeOuterRing = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.34, 0.34, 0.56, 28, 1, true)),
    xRayHousingMat
  );
  bridgeOuterRing.position.set(0, -0.05, 0);
  housingShellGroup.add(bridgeOuterRing);

  const bridgeInnerHoleTube = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.16, 0.16, 0.56, 24, 1, true)),
    xRayHousingMat
  );
  bridgeInnerHoleTube.position.set(0, -0.05, 0);
  housingShellGroup.add(bridgeInnerHoleTube);

  const bridgeTopRing = new THREE.Mesh(
    trackGeo(new THREE.RingGeometry(0.16, 0.34, 28)),
    xRayHousingMat
  );
  bridgeTopRing.rotation.x = -Math.PI / 2;
  bridgeTopRing.position.set(0, 0.23, 0);
  housingShellGroup.add(bridgeTopRing);

  const bridgeBotRing = new THREE.Mesh(
    trackGeo(new THREE.RingGeometry(0.16, 0.34, 28)),
    xRayHousingMat
  );
  bridgeBotRing.rotation.x = Math.PI / 2;
  bridgeBotRing.position.set(0, -0.33, 0);
  housingShellGroup.add(bridgeBotRing);

  // ============================================================================
  // 4. INTERNAL METAL CLAMPING MECHANISM & TOP PUSH BUTTONS + WIRES (2 CHANNELS)
  // ============================================================================
  const channelRigs: ChannelAnimRig[] = [];

  // Helper to build a realistic peanut/figure-8 shaped CH-2 top push button (Tombol Pipih Atas)
  const buildPeanutPushButton = (zPos: number): THREE.Group => {
    const btnGroup = new THREE.Group();
    btnGroup.position.set(0, 0.48, zPos);

    // Center waist plate of the figure-8 paddle
    const waistPlate = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(1.12, 0.13, 0.48)),
      pushButtonMat
    );
    waistPlate.castShadow = true;
    waistPlate.userData = { hotspotId: 'tombol-tekan-atas' };
    clickableMeshes.push(waistPlate);
    btnGroup.add(waistPlate);

    // Left & Right rounded lobes of the figure-8 paddle (matching photo!)
    [-0.56, 0.56].forEach((xLobe) => {
      const lobeCyl = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.35, 0.34, 0.13, 28)),
        pushButtonMat
      );
      lobeCyl.position.set(xLobe, 0, 0);
      lobeCyl.castShadow = true;
      lobeCyl.userData = { hotspotId: 'tombol-tekan-atas' };
      clickableMeshes.push(lobeCyl);
      btnGroup.add(lobeCyl);

      // Anti-slip finger grip ridges on each lobe (3 raised ribs just like the photo!)
      [-0.12, 0.0, 0.12].forEach((dx) => {
        const rib = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(0.032, 0.025, 0.44)),
          pushButtonMat
        );
        rib.position.set(xLobe + dx, 0.075, 0);
        rib.userData = { hotspotId: 'tombol-tekan-atas' };
        clickableMeshes.push(rib);
        btnGroup.add(rib);
      });

      // Vertical push-post legs underneath each lobe that press down on the internal spring blade
      const actuatorPost = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.22, 0.36, 0.36)),
        pushButtonMat
      );
      actuatorPost.position.set(xLobe, -0.22, 0);
      actuatorPost.userData = { hotspotId: 'tombol-tekan-atas' };
      clickableMeshes.push(actuatorPost);
      btnGroup.add(actuatorPost);
    });

    return btnGroup;
  };

  // Helper to build a wire with a stripped multi-strand copper tip (Serabut Tembaga)
  const buildWireWithCopperStrands = (
    side: -1 | 1,
    zPos: number,
    jacketMat: THREE.Material
  ): { wireGroup: THREE.Group; copperTipGroup: THREE.Group } => {
    const wireGroup = new THREE.Group();
    wireGroup.position.set(0, 0.07, zPos);

    // Multi-strand bare copper tip (7 bundled copper strands that get pinched by the blade!)
    const copperTipGroup = new THREE.Group();
    // Tip spans from x = -0.35*side to x = -1.08*side when fully inserted
    copperTipGroup.position.set(side * 0.72, 0, 0);
    wireGroup.add(copperTipGroup);

    const strandOffsets: [number, number][] = [
      [0, 0],
      [0, 0.036],
      [0, -0.036],
      [0.032, 0.018],
      [0.032, -0.018],
      [-0.032, 0.018],
      [-0.032, -0.018]
    ];

    strandOffsets.forEach(([dy, dz], sIdx) => {
      const strand = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.017, 0.017, 0.68, 8)),
        bareCopperStrandMat
      );
      strand.rotation.z = Math.PI / 2;
      strand.position.set(0, dy, dz);
      // Slight realistic helical twist on outer strands
      strand.rotation.y = (sIdx % 2 === 0 ? 1 : -1) * 0.06;
      strand.userData = { hotspotId: 'lubang-samping-kabel' };
      clickableMeshes.push(strand);
      copperTipGroup.add(strand);
    });

    // Coloured PVC insulation jacket extending outward from x = ±1.06 to x = ±3.15
    const straightJacket = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.145, 0.145, 2.15, 20)),
      jacketMat
    );
    straightJacket.rotation.z = Math.PI / 2;
    straightJacket.position.set(side * 2.12, 0, 0);
    straightJacket.castShadow = true;
    straightJacket.userData = { hotspotId: 'kabel-merah-kuning' };
    clickableMeshes.push(straightJacket);
    wireGroup.add(straightJacket);

    // Stripped insulation collar bevel where copper strands emerge
    const stripCollar = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.11, 0.145, 0.08, 20)),
      jacketMat
    );
    stripCollar.rotation.z = side === 1 ? Math.PI / 2 : -Math.PI / 2;
    stripCollar.position.set(side * 1.04, 0, 0);
    stripCollar.userData = { hotspotId: 'lubang-samping-kabel' };
    clickableMeshes.push(stripCollar);
    wireGroup.add(stripCollar);

    return { wireGroup, copperTipGroup };
  };

  channelZPositions.forEach((zPos, idx) => {
    const isRedChannel = idx === 0;
    const wireMat = isRedChannel ? redWireJacketMat : yellowWireJacketMat;

    // 1. Internal Conductive Upper Clamping Ceiling & Bridge Bar (Jembatan Besi Penghubung Kiri ↔ Kanan)
    const bridgeGroup = new THREE.Group();
    exportableConnectorGroup.add(bridgeGroup);

    // Upper stationary conductive clamping bar (serabut kabel dijepit di antara bar atas ini dan pegas bawah!)
    const upperConductiveCeiling = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(2.08, 0.048, 0.44)),
      conductiveBridgeMat
    );
    upperConductiveCeiling.position.set(0, 0.155, zPos);
    upperConductiveCeiling.userData = { hotspotId: 'besi-penjepit-dalam' };
    clickableMeshes.push(upperConductiveCeiling);
    bridgeGroup.add(upperConductiveCeiling);

    // Left and right entry guide mouths on the metal cage (terlihat dari lubang samping seperti di foto!)
    [-1.02, 1.02].forEach((xMouth) => {
      const mouthFrameTop = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.12, 0.035, 0.48)),
        springBladeMat
      );
      mouthFrameTop.position.set(xMouth, 0.165, zPos);
      bridgeGroup.add(mouthFrameTop);

      const mouthFrameBot = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.12, 0.035, 0.48)),
        springBladeMat
      );
      mouthFrameBot.position.set(xMouth, -0.145, zPos);
      bridgeGroup.add(mouthFrameBot);
    });

    // Lower spring base support bar + central fulcrum arch
    const lowerSpringBase = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(2.04, 0.042, 0.42)),
      conductiveBridgeMat
    );
    lowerSpringBase.position.set(0, -0.22, zPos);
    lowerSpringBase.userData = { hotspotId: 'besi-penjepit-dalam' };
    clickableMeshes.push(lowerSpringBase);
    bridgeGroup.add(lowerSpringBase);

    const centerFulcrumPillar = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.28, 0.36, 0.42)),
      conductiveBridgeMat
    );
    centerFulcrumPillar.position.set(0, -0.03, zPos);
    centerFulcrumPillar.userData = { hotspotId: 'besi-penjepit-dalam' };
    clickableMeshes.push(centerFulcrumPillar);
    bridgeGroup.add(centerFulcrumPillar);

    // 2. Left & Right Spring-Steel Clamping Blades (Pisau / Pegas Logam yang Merenggang & Menjepit!)
    const leftJawPivot = new THREE.Group();
    leftJawPivot.position.set(-0.14, -0.06, zPos);
    exportableConnectorGroup.add(leftJawPivot);

    const leftJawMesh = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.78, 0.038, 0.4)),
      springBladeMat
    );
    leftJawMesh.position.set(-0.38, 0.08, 0);
    leftJawMesh.userData = { hotspotId: 'besi-penjepit-dalam' };
    clickableMeshes.push(leftJawMesh);
    leftJawPivot.add(leftJawMesh);

    // Sharp clamping tooth at the tip of the left spring blade
    const leftTooth = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.06, 0.075, 0.4)),
      springBladeMat
    );
    leftTooth.position.set(-0.72, 0.11, 0);
    leftTooth.rotation.z = -0.25;
    leftJawPivot.add(leftTooth);

    const rightJawPivot = new THREE.Group();
    rightJawPivot.position.set(0.14, -0.06, zPos);
    exportableConnectorGroup.add(rightJawPivot);

    const rightJawMesh = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.78, 0.038, 0.4)),
      springBladeMat
    );
    rightJawMesh.position.set(0.38, 0.08, 0);
    rightJawMesh.userData = { hotspotId: 'besi-penjepit-dalam' };
    clickableMeshes.push(rightJawMesh);
    rightJawPivot.add(rightJawMesh);

    // Sharp clamping tooth at the tip of the right spring blade
    const rightTooth = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.06, 0.075, 0.4)),
      springBladeMat
    );
    rightTooth.position.set(0.72, 0.11, 0);
    rightTooth.rotation.z = 0.25;
    rightJawPivot.add(rightTooth);

    // 3. Top Peanut/Figure-8 Push Button
    const topButtonGroup = buildPeanutPushButton(zPos);
    exportableConnectorGroup.add(topButtonGroup);

    // 4. Virtual Wires (Left & Right) that slide into the side holes
    const leftWire = buildWireWithCopperStrands(-1, zPos, wireMat);
    exportableConnectorGroup.add(leftWire.wireGroup);

    const rightWire = buildWireWithCopperStrands(1, zPos, wireMat);
    exportableConnectorGroup.add(rightWire.wireGroup);

    channelRigs.push({
      topButtonGroup,
      leftJawPivot,
      rightJawPivot,
      leftJawMesh,
      rightJawMesh,
      bridgeMesh: upperConductiveCeiling,
      leftWireAssembly: leftWire.wireGroup,
      rightWireAssembly: rightWire.wireGroup,
      leftCopperTipGroup: leftWire.copperTipGroup,
      rightCopperTipGroup: rightWire.copperTipGroup
    });
  });

  // ============================================================================
  // 5. GLOWING CURRENT PARTICLES ACROSS THE BRIDGE WHEN WIRES ARE CLAMPED
  // ============================================================================
  const particlesGroup = new THREE.Group();
  particlesGroup.name = 'Clamped_Bridge_Current_Particles';
  rootGroup.add(particlesGroup);

  const particleGeo = trackGeo(new THREE.SphereGeometry(0.046, 12, 12));
  const redChannelParticleMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xf59e0b,
      emissiveIntensity: 2.2,
      roughness: 0.1
    })
  );
  const yellowChannelParticleMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x67e8f9,
      emissive: 0x06b6d4,
      emissiveIntensity: 2.2,
      roughness: 0.1
    })
  );

  const particlesPerChannel = 12;
  const redParticles: THREE.Mesh[] = [];
  const yellowParticles: THREE.Mesh[] = [];

  for (let i = 0; i < particlesPerChannel; i++) {
    const pRed = new THREE.Mesh(particleGeo, redChannelParticleMat);
    particlesGroup.add(pRed);
    redParticles.push(pRed);

    const pYel = new THREE.Mesh(particleGeo, yellowChannelParticleMat);
    particlesGroup.add(pYel);
    yellowParticles.push(pYel);
  }

  // ============================================================================
  // 6. SIMULATION & INTERACTIVE ANIMATION LOOP
  // ============================================================================
  let currentPress = 0; // 0 = Dilepas (Menutup & Menjepit), 1 = Ditekan (Pegas Merenggang / Terbuka)
  let currentWireSlide = 1; // 0 = Kabel di Luar Lubang, 1 = Kabel Masuk di Dalam Lubang Terminal
  let currentXRay = 0.2;
  let currentExploded = 0;

  const updateSimulation = (
    dt: number,
    elapsedTime: number,
    targetButtonPress: number,
    targetWireInserted: number,
    xRayOpacity: number,
    explodedAmount: number,
    autoDemoCycle: boolean
  ) => {
    const clampedDt = Math.min(dt, 0.05);
    const fastLerp = 1 - Math.exp(-12 * clampedDt);
    const mediumLerp = 1 - Math.exp(-7.5 * clampedDt);

    let desiredPress = targetButtonPress;
    let desiredSlide = targetWireInserted;

    // Optional Automatic Demo Cycle showing the full sequence:
    // 1. Tekan Tombol (Pegas Merenggang) -> 2. Kabel Meluncur Masuk -> 3. Lepas Tombol (Pegas Menjepit Serabut!) -> 4. Listrik Mengalir!
    if (autoDemoCycle) {
      const cyclePeriod = 6.0;
      const phase = (elapsedTime % cyclePeriod) / cyclePeriod;
      if (phase < 0.22) {
        // Step 1: Button presses down, jaws open, wires are outside preparing to slide in
        desiredPress = 1.0;
        desiredSlide = 0.0;
      } else if (phase < 0.48) {
        // Step 2: While button is held down (jaws open), virtual wires slide smoothly into the holes!
        desiredPress = 1.0;
        desiredSlide = 1.0;
      } else if (phase < 0.85) {
        // Step 3: Button is released! Spring jaws snap shut and bite the copper wire strands tightly!
        desiredPress = 0.0;
        desiredSlide = 1.0;
      } else {
        // Step 4: Button presses down to release wires out again
        desiredPress = 1.0;
        desiredSlide = 0.0;
      }
    }

    currentPress = THREE.MathUtils.lerp(currentPress, desiredPress, fastLerp);
    currentWireSlide = THREE.MathUtils.lerp(currentWireSlide, desiredSlide, mediumLerp);
    currentXRay = THREE.MathUtils.lerp(currentXRay, xRayOpacity, fastLerp);
    currentExploded = THREE.MathUtils.lerp(currentExploded, explodedAmount, fastLerp);

    // Update White Plastic Casing X-Ray Opacity (default 0.20)
    xRayHousingMat.opacity = currentXRay;
    xRayHousingMat.depthWrite = currentXRay > 0.88;

    // Exploded view: Lift plastic housing shell slightly to expose internal blades
    housingShellGroup.position.y = currentExploded * 0.85;

    const isMouthOpen = currentPress > 0.45;
    const isWireClamped = currentWireSlide > 0.75 && currentPress < 0.35;

    // Subtle metallic glow on the clamping blades & bridge when biting the copper strands
    if (isWireClamped) {
      conductiveBridgeMat.emissive.setHex(0xd97706);
      conductiveBridgeMat.emissiveIntensity = 0.28 + 0.12 * Math.sin(elapsedTime * 5.0);
      springBladeMat.emissive.setHex(0x10b981);
      springBladeMat.emissiveIntensity = 0.32 + 0.15 * Math.sin(elapsedTime * 5.0);
    } else if (isMouthOpen) {
      conductiveBridgeMat.emissive.setHex(0x000000);
      conductiveBridgeMat.emissiveIntensity = 0.0;
      springBladeMat.emissive.setHex(0x0284c7);
      springBladeMat.emissiveIntensity = 0.22;
    } else {
      conductiveBridgeMat.emissive.setHex(0x000000);
      conductiveBridgeMat.emissiveIntensity = 0.0;
      springBladeMat.emissive.setHex(0x000000);
      springBladeMat.emissiveIntensity = 0.0;
    }

    // Update both channels (Red Wire Channel & Yellow Wire Channel)
    channelRigs.forEach((rig) => {
      // 1. Top flat push button presses down when clicked/pressed
      rig.topButtonGroup.position.y =
        0.48 - currentPress * 0.15 + currentExploded * 0.95;

      // 2. Internal Spring-Steel Blades (Pisau / Pegas Logam):
      // When released (currentPress = 0): angled upward (+0.08 / -0.08 rad) clamping against the upper bridge ceiling!
      // When pressed (currentPress = 1): pushed downward (-0.34 / +0.34 rad) opening the clamping mouth wide!
      const openAngle = currentPress * 0.42;
      rig.leftJawPivot.rotation.z = -0.06 + openAngle;
      rig.rightJawPivot.rotation.z = 0.06 - openAngle;

      // 3. Virtual Wires slide in/out of the side holes:
      // slideOffset = 0 (inside hole at x=0) to 0.95 (pulled outward outside the hole)
      const pullOutDist = (1.0 - currentWireSlide) * 0.92;
      rig.leftWireAssembly.position.x = -pullOutDist;
      rig.rightWireAssembly.position.x = pullOutDist;

      // 4. Copper strands slightly compress/flatten when the spring blade bites them!
      const pinchSquash = isWireClamped ? 0.84 : 1.0;
      rig.leftCopperTipGroup.scale.y = pinchSquash;
      rig.rightCopperTipGroup.scale.y = pinchSquash;
    });

    // 5. Animate glowing current particles crossing the internal metal bridge when clamped
    particlesGroup.visible = isWireClamped;
    if (isWireClamped) {
      for (let i = 0; i < particlesPerChannel; i++) {
        const phase = (elapsedTime * 0.55 + i / particlesPerChannel) % 1.0;
        const xPos = THREE.MathUtils.lerp(-2.4, 2.4, phase);
        const pulseScale = 0.85 + 0.25 * Math.sin(elapsedTime * 8.0 + i);

        // Red Wire Channel (Z = -0.58): Left -> Bridge -> Right
        redParticles[i].position.set(xPos, 0.11, -0.58);
        redParticles[i].scale.setScalar(pulseScale);

        // Yellow Wire Channel (Z = +0.58): Right -> Bridge -> Left
        yellowParticles[i].position.set(-xPos, 0.11, 0.58);
        yellowParticles[i].scale.setScalar(pulseScale);
      }
    }

    return {
      isMouthOpen,
      isWireClamped,
      effectivePress: currentPress,
      effectiveSlide: currentWireSlide
    };
  };

  const dispose = () => {
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
  };

  return {
    rootGroup,
    exportableConnectorGroup,
    clickableMeshes,
    updateSimulation,
    dispose
  };
}
