import * as THREE from 'three';

export interface TTMotorRig {
  rootGroup: THREE.Group;
  exportableMotorGroup: THREE.Group;
  clickableMeshes: THREE.Object3D[];
  updateSimulation: (
    dt: number,
    elapsed: number,
    isPlaying: boolean,
    speedMultiplier: number,
    targetXRayOpacity: number,
    targetExploded: number,
    showRobotWheel: boolean
  ) => void;
  dispose: () => void;
}

const _dummyObj = new THREE.Object3D();
const _vec3 = new THREE.Vector3();

function createToothedGearShape(
  teethCount: number,
  outerRadius: number,
  rootRadius: number,
  boreRadius: number,
  withWeightHoles: boolean = false
): THREE.Shape {
  const shape = new THREE.Shape();
  const step = (Math.PI * 2) / teethCount;

  for (let i = 0; i < teethCount; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.18;
    const a2 = a0 + step * 0.32;
    const a3 = a0 + step * 0.58;
    const a4 = a0 + step * 0.72;

    const x0 = Math.cos(a0) * rootRadius;
    const y0 = Math.sin(a0) * rootRadius;
    const x1 = Math.cos(a1) * rootRadius;
    const y1 = Math.sin(a1) * rootRadius;
    const x2 = Math.cos(a2) * outerRadius;
    const y2 = Math.sin(a2) * outerRadius;
    const x3 = Math.cos(a3) * outerRadius;
    const y3 = Math.sin(a3) * outerRadius;
    const x4 = Math.cos(a4) * rootRadius;
    const y4 = Math.sin(a4) * rootRadius;

    if (i === 0) {
      shape.moveTo(x0, y0);
    } else {
      shape.lineTo(x0, y0);
    }
    shape.lineTo(x1, y1);
    shape.lineTo(x2, y2);
    shape.lineTo(x3, y3);
    shape.lineTo(x4, y4);
  }
  shape.closePath();

  if (boreRadius > 0) {
    const centerHole = new THREE.Path();
    centerHole.absarc(0, 0, boreRadius, 0, Math.PI * 2, false);
    shape.holes.push(centerHole);
  }

  if (withWeightHoles) {
    const holeCount = 4;
    const holeDist = (rootRadius + boreRadius) * 0.52;
    const holeR = (rootRadius - boreRadius) * 0.2;
    for (let k = 0; k < holeCount; k++) {
      const ang = (k * Math.PI * 2) / holeCount;
      const h = new THREE.Path();
      h.absarc(Math.cos(ang) * holeDist, Math.sin(ang) * holeDist, holeR, 0, Math.PI * 2, false);
      shape.holes.push(h);
    }
  }

  return shape;
}

/**
 * Creates the authentic double-flat (D-profile) white output shaft cross-section
 * matching the real TT Motor white axle in the reference photo.
 */
function createDoubleFlatShaftShape(radius: number, flatHalfWidth: number): THREE.Shape {
  const shape = new THREE.Shape();
  const angle = Math.acos(flatHalfWidth / radius);
  // Top arc
  shape.absarc(0, 0, radius, angle, Math.PI - angle, false);
  // Left flat side down to bottom arc
  shape.absarc(0, 0, radius, Math.PI + angle, Math.PI * 2 - angle, false);
  shape.closePath();
  return shape;
}

/**
 * Creates the flat-sided cylindrical cross-section of a standard 130 DC Motor
 */
function create130MotorProfileShape(radius: number, flatHalfWidth: number): THREE.Shape {
  const shape = new THREE.Shape();
  const angle = Math.acos(flatHalfWidth / radius);
  shape.absarc(0, 0, radius, angle, Math.PI - angle, false);
  shape.absarc(0, 0, radius, Math.PI + angle, Math.PI * 2 - angle, false);
  shape.closePath();
  return shape;
}

function createRadialContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 128, 14, 128, 128, 120);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.65)');
  grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.25)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBrushedMetalBumpTexture(maxAniso: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 400; i++) {
    const y = Math.random() * 256;
    const shade = 110 + Math.floor(Math.random() * 35);
    ctx.strokeStyle = `rgb(${shade},${shade},${shade})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = maxAniso;
  tex.needsUpdate = true;
  return tex;
}

export function buildTTMotorScene(renderer: THREE.WebGLRenderer): TTMotorRig {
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
  rootGroup.name = 'TTMotorMuseumExhibitRoot';

  const exportableMotorGroup = new THREE.Group();
  exportableMotorGroup.name = 'TT_Motor_Gearbox_3D';
  rootGroup.add(exportableMotorGroup);

  const clickableMeshes: THREE.Object3D[] = [];

  // ==========================================================================
  // 1. STUDIO PBR MATERIALS MATCHING REFERENCE PHOTO (image_dbcc4091.png)
  // ==========================================================================
  // Iconic Bright Yellow ABS Plastic Casing (supports X-Ray opacity 0.30 -> 1.0)
  const yellowCasingFrontMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xffd000, // Authentic bright yellow TT motor plastic
      roughness: 0.28,
      metalness: 0.02,
      clearcoat: 0.25,
      clearcoatRoughness: 0.22,
      transparent: true,
      opacity: 0.3, // Default 0.30 X-Ray opacity per Tugas 1
      depthWrite: false,
      side: THREE.DoubleSide
    })
  );

  const yellowCasingBackMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xf5c400,
      roughness: 0.32,
      metalness: 0.02,
      clearcoat: 0.2,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      side: THREE.DoubleSide
    })
  );

  // Solid Yellow Material for the small side locking lugs & internal bosses
  const solidYellowLugMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffd000,
      roughness: 0.3,
      metalness: 0.02
    })
  );

  // Clear / Translucent Polycarbonate Retaining Strap around the DC motor
  const clearPlasticStrapMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xf8fafc,
      roughness: 0.15,
      metalness: 0.05,
      clearcoat: 0.9,
      transparent: true,
      opacity: 0.52,
      depthWrite: false,
      side: THREE.DoubleSide
    })
  );

  // White POM / Nylon Material for the Output Shaft & Internal Gears
  const whiteNylonShaftMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xfafaf9,
      roughness: 0.32,
      metalness: 0.02,
      clearcoat: 0.2
    })
  );

  const whiteGearMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.3,
      metalness: 0.05
    })
  );

  const warmWhiteGearMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.36,
      metalness: 0.08
    })
  );

  // Brushed Galvanized Steel for the 130 DC Motor Can
  const brushedBumpTex = trackTex(createBrushedMetalBumpTexture(maxAniso));
  const brushedSteelMotorMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xd1d5db,
      metalness: 0.88,
      roughness: 0.28,
      bumpMap: brushedBumpTex,
      bumpScale: 0.008,
      anisotropy: 0.55,
      clearcoat: 0.15
    })
  );

  // Semi-transparent window on front half of motor can so kids can see internal rotor spin
  const motorCanWindowMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xd1d5db,
      metalness: 0.85,
      roughness: 0.28,
      transparent: true,
      opacity: 0.72,
      depthWrite: false
    })
  );

  // Molded Black Plastic Rear End-Cap of the 130 DC Motor
  const blackEndCapMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x111827,
      roughness: 0.38,
      metalness: 0.08
    })
  );

  // Copper / Brass Solder Terminals & Internal Worm Pinion
  const copperBrassMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xd97706,
      metalness: 0.9,
      roughness: 0.22
    })
  );

  // Rotational visual stripes on the gears so kids can easily see fast vs slow rotation
  const fastGearStripeMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x0284c7,
      emissive: 0x0369a1,
      emissiveIntensity: 0.35,
      roughness: 0.3
    })
  );

  const slowTorqueStripeMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x059669,
      emissive: 0x047857,
      emissiveIntensity: 0.35,
      roughness: 0.3
    })
  );

  // ==========================================================================
  // 2. GROUND CONTACT SHADOW (CLEAN, NO CLUTTER UNDER THE MOTOR)
  // ==========================================================================
  const shadowTex = trackTex(createRadialContactShadowTexture());
  const shadowPlane = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(7.5, 4.5)),
    trackMat(
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.58
      })
    )
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.set(-0.15, -1.05, 0);
  rootGroup.add(shadowPlane);

  // ==========================================================================
  // 3. RECTANGULAR YELLOW GEARBOX HOUSING (BAGIAN DEPAN KOTAK KUNING MEMANJANG)
  //    Exact boxy rectangular silhouette from reference image_dbcc4091.png!
  //    Spans X from -0.78 to +1.76 (length 2.54), Y from -0.74 to +0.74 (height 1.48),
  //    Z from -0.54 to +0.54 (width 1.08).
  // ==========================================================================
  const yellowHousingGroup = new THREE.Group();
  yellowHousingGroup.name = 'Yellow_Gearbox_Housing';
  exportableMotorGroup.add(yellowHousingGroup);

  function createRectangularGearboxHalfGeo(depthZ: number): THREE.BufferGeometry {
    const shape = new THREE.Shape();
    const xMin = -0.78;
    const xMax = 1.76;
    const yMin = -0.74;
    const yMax = 0.74;
    const r = 0.09; // Crisp rounded box corners matching the photo

    shape.moveTo(xMin + r, yMin);
    shape.lineTo(xMax - r, yMin);
    shape.quadraticCurveTo(xMax, yMin, xMax, yMin + r);
    shape.lineTo(xMax, yMax - r);
    shape.quadraticCurveTo(xMax, yMax, xMax - r, yMax);
    shape.lineTo(xMin + r, yMax);
    shape.quadraticCurveTo(xMin, yMax, xMin, yMax - r);
    shape.lineTo(xMin, yMin + r);
    shape.quadraticCurveTo(xMin, yMin, xMin + r, yMin);

    // Small front mounting screw hole near front bottom-center (standard TT motor hole)
    const frontHole = new THREE.Path();
    frontHole.absarc(1.52, -0.46, 0.085, 0, Math.PI * 2, false);
    shape.holes.push(frontHole);

    const frontTopHole = new THREE.Path();
    frontTopHole.absarc(1.52, 0.46, 0.085, 0, Math.PI * 2, false);
    shape.holes.push(frontTopHole);

    return trackGeo(
      new THREE.ExtrudeGeometry(shape, {
        depth: depthZ,
        bevelEnabled: true,
        bevelThickness: 0.025,
        bevelSize: 0.025,
        bevelSegments: 2
      })
    );
  }

  // Left/Back Half of the Rectangular Yellow Box (z = -0.52 to -0.02)
  const backBoxHalfGroup = new THREE.Group();
  yellowHousingGroup.add(backBoxHalfGroup);

  const backBoxGeo = createRectangularGearboxHalfGeo(0.5);
  const backBoxMesh = new THREE.Mesh(backBoxGeo, yellowCasingBackMat);
  backBoxMesh.position.set(0, 0, -0.52);
  backBoxMesh.renderOrder = 8;
  backBoxHalfGroup.add(backBoxMesh);

  // Right/Front Half of the Rectangular Yellow Box (z = +0.02 to +0.52)
  const frontBoxHalfGroup = new THREE.Group();
  yellowHousingGroup.add(frontBoxHalfGroup);

  const frontBoxGeo = createRectangularGearboxHalfGeo(0.5);
  const frontBoxMesh = new THREE.Mesh(frontBoxGeo, yellowCasingFrontMat);
  frontBoxMesh.position.set(0, 0, 0.02);
  frontBoxMesh.renderOrder = 11;
  frontBoxHalfGroup.add(frontBoxMesh);

  // Characteristic Twin Circular Recessed Screw Dimples at Top-Rear and Bottom-Rear
  // (Clearly visible on the side of the yellow box in image_dbcc4091.png!)
  const dimpleGeo = trackGeo(new THREE.CylinderGeometry(0.085, 0.085, 0.12, 16));
  const dimpleCoords: Array<[number, number]> = [
    [-0.6, 0.56],
    [-0.38, 0.56],
    [-0.6, -0.56],
    [-0.38, -0.56]
  ];
  dimpleCoords.forEach(([dx, dy]) => {
    const dimpleFront = new THREE.Mesh(dimpleGeo, yellowCasingBackMat);
    dimpleFront.rotation.x = Math.PI / 2;
    dimpleFront.position.set(dx, dy, 0.49);
    dimpleFront.renderOrder = 12;
    frontBoxHalfGroup.add(dimpleFront);

    const dimpleBack = new THREE.Mesh(dimpleGeo, yellowCasingBackMat);
    dimpleBack.rotation.x = Math.PI / 2;
    dimpleBack.position.set(dx, dy, -0.49);
    dimpleBack.renderOrder = 9;
    backBoxHalfGroup.add(dimpleBack);
  });

  // Molded Round Boss Collar on both sides where the White Axle exits at [1.18, -0.02, ±0.54]
  const axleBossGeo = trackGeo(new THREE.CylinderGeometry(0.24, 0.24, 0.08, 24));
  const frontAxleBoss = new THREE.Mesh(axleBossGeo, yellowCasingFrontMat);
  frontAxleBoss.rotation.x = Math.PI / 2;
  frontAxleBoss.position.set(1.18, -0.02, 0.55);
  frontAxleBoss.renderOrder = 12;
  frontBoxHalfGroup.add(frontAxleBoss);

  const backAxleBoss = new THREE.Mesh(axleBossGeo, yellowCasingBackMat);
  backAxleBoss.rotation.x = Math.PI / 2;
  backAxleBoss.position.set(1.18, -0.02, -0.55);
  backAxleBoss.renderOrder = 9;
  backBoxHalfGroup.add(backAxleBoss);

  // ==========================================================================
  // 4. YELLOW SEMI-CYLINDRICAL MOTOR NECK COLLAR & SIDE LOCKING LUGS
  //    (Bagian leher kuning penyangga dinamo + tonjolan pengunci kait di samping)
  // ==========================================================================
  const motorNeckShape = create130MotorProfileShape(0.68, 0.52);
  const motorNeckGeo = trackGeo(
    new THREE.ExtrudeGeometry(motorNeckShape, {
      depth: 0.68,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.02,
      bevelSegments: 2
    })
  );
  const motorNeckMesh = new THREE.Mesh(motorNeckGeo, yellowCasingFrontMat);
  motorNeckMesh.rotation.y = Math.PI / 2;
  motorNeckMesh.position.set(-1.46, 0, 0);
  motorNeckMesh.renderOrder = 10;
  yellowHousingGroup.add(motorNeckMesh);

  // Two Protruding Yellow Rectangular Locking Lugs on the sides (z = ±0.56, x = -1.18)
  // that the clear plastic strap hooks onto (exact detail from image_dbcc4091.png!)
  const lugGeo = trackGeo(new THREE.BoxGeometry(0.24, 0.24, 0.14));
  const lugFront = new THREE.Mesh(lugGeo, solidYellowLugMat);
  lugFront.position.set(-1.18, -0.08, 0.56);
  yellowHousingGroup.add(lugFront);

  const lugBack = new THREE.Mesh(lugGeo, solidYellowLugMat);
  lugBack.position.set(-1.18, -0.08, -0.56);
  yellowHousingGroup.add(lugBack);

  // Subtle edge outline on the rectangular yellow housing so its boxy shape is always sharp
  const boxEdgeLines = new THREE.LineSegments(
    trackGeo(new THREE.EdgesGeometry(frontBoxGeo, 25)),
    trackMat(
      new THREE.LineBasicMaterial({
        color: 0xfef08a,
        transparent: true,
        opacity: 0.45
      })
    )
  );
  boxEdgeLines.position.set(0, 0, 0.02);
  frontBoxHalfGroup.add(boxEdgeLines);

  // ==========================================================================
  // 5. REAR 130 BRUSHED DC MOTOR + BLACK END-CAP + CLEAR RETAINING STRAP
  //    (Dinamo Kecil Belakang persis seperti foto referensi)
  // ==========================================================================
  const dcMotorGroup = new THREE.Group();
  dcMotorGroup.name = 'Rear_130_DC_Motor';
  exportableMotorGroup.add(dcMotorGroup);

  // Flat-sided 130 DC Motor Metallic Body (x = -2.18 to -0.82)
  const motorCanShape = create130MotorProfileShape(0.62, 0.48);
  // Inner hollow cavity so we can see the spinning copper rotor inside!
  const motorCanHollow = new THREE.Path();
  motorCanHollow.absarc(0, 0, 0.43, 0, Math.PI * 2, false);
  motorCanShape.holes.push(motorCanHollow);

  const motorCanGeo = trackGeo(
    new THREE.ExtrudeGeometry(motorCanShape, {
      depth: 1.28,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.02,
      bevelSegments: 2
    })
  );
  const motorCanMesh = new THREE.Mesh(motorCanGeo, motorCanWindowMat);
  motorCanMesh.rotation.y = Math.PI / 2;
  motorCanMesh.position.set(-2.1, 0, 0);
  motorCanMesh.castShadow = true;
  motorCanMesh.userData = { hotspotId: 'dinamo-belakang' };
  dcMotorGroup.add(motorCanMesh);
  clickableMeshes.push(motorCanMesh);

  // Molded Black Plastic Rear Brush End-Cap (Tutup Hitam di Belakang Dinamo) at x = -2.28 to -2.06
  const endCapGroup = new THREE.Group();
  endCapGroup.position.set(-2.16, 0, 0);
  dcMotorGroup.add(endCapGroup);

  const blackCapBaseGeo = trackGeo(
    new THREE.ExtrudeGeometry(create130MotorProfileShape(0.6, 0.46), {
      depth: 0.24,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.03,
      bevelSegments: 2
    })
  );
  const blackCapBase = new THREE.Mesh(blackCapBaseGeo, blackEndCapMat);
  blackCapBase.rotation.y = Math.PI / 2;
  blackCapBase.position.x = -0.12;
  blackCapBase.userData = { hotspotId: 'dinamo-belakang' };
  endCapGroup.add(blackCapBase);

  // Sculpted top & bottom black protective shoulders on the rear end-cap (as seen in photo)
  const shoulderGeo = trackGeo(new THREE.BoxGeometry(0.22, 0.34, 0.68));
  const topShoulder = new THREE.Mesh(shoulderGeo, blackEndCapMat);
  topShoulder.position.set(-0.12, 0.38, 0);
  endCapGroup.add(topShoulder);

  const bottomShoulder = new THREE.Mesh(shoulderGeo, blackEndCapMat);
  bottomShoulder.position.set(-0.12, -0.38, 0);
  endCapGroup.add(bottomShoulder);

  // Central black rear bearing boss + exposed silver motor shaft tip
  const rearBearingBoss = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.24, 0.24, 0.16, 24)),
    blackEndCapMat
  );
  rearBearingBoss.rotation.z = Math.PI / 2;
  rearBearingBoss.position.set(-0.18, 0, 0);
  endCapGroup.add(rearBearingBoss);

  // Two Copper / Brass Solder Terminal Tabs with Eyelet Holes (Telinga Tembaga Dinamo)
  function createSolderTabGeo(): THREE.ExtrudeGeometry {
    const s = new THREE.Shape();
    s.moveTo(-0.14, -0.09);
    s.lineTo(0.14, -0.09);
    s.lineTo(0.14, 0.09);
    s.lineTo(-0.14, 0.09);
    s.closePath();
    const h = new THREE.Path();
    h.absarc(0.03, 0, 0.045, 0, Math.PI * 2, false);
    s.holes.push(h);
    return trackGeo(new THREE.ExtrudeGeometry(s, { depth: 0.025, bevelEnabled: false }));
  }
  const solderTabGeo = createSolderTabGeo();

  const solderTabFront = new THREE.Mesh(solderTabGeo, copperBrassMat);
  solderTabFront.position.set(-0.08, -0.18, 0.49);
  solderTabFront.rotation.y = 0.25;
  endCapGroup.add(solderTabFront);

  const solderTabBack = new THREE.Mesh(solderTabGeo, copperBrassMat);
  solderTabBack.position.set(-0.08, -0.18, -0.51);
  solderTabBack.rotation.y = -0.25;
  endCapGroup.add(solderTabBack);

  clickableMeshes.push(blackCapBase, rearBearingBoss);

  // Iconic Clear / Translucent U-Shaped Plastic Retaining Strap wrapping the DC Motor
  // (Sabuk pengikat plastik bening di bagian belakang dinamo pada foto image_dbcc4091.png!)
  const clearStrapGroup = new THREE.Group();
  clearStrapGroup.name = 'Clear_Motor_Retaining_Strap';
  dcMotorGroup.add(clearStrapGroup);

  function createStrapSideArmGeo(): THREE.ExtrudeGeometry {
    const s = new THREE.Shape();
    // Extends from x = -2.42 (back of motor) to x = -0.98 (over the yellow lug)
    s.moveTo(-2.42, -0.26);
    s.lineTo(-0.98, -0.26);
    s.lineTo(-0.98, 0.14);
    s.lineTo(-2.42, 0.14);
    s.closePath();

    // Rectangular cutout hole at x = -1.18, y = -0.08 that latches onto the yellow lug!
    const latchHole = new THREE.Path();
    latchHole.moveTo(-1.32, -0.21);
    latchHole.lineTo(-1.04, -0.21);
    latchHole.lineTo(-1.04, 0.05);
    latchHole.lineTo(-1.32, 0.05);
    latchHole.closePath();
    s.holes.push(latchHole);

    return trackGeo(
      new THREE.ExtrudeGeometry(s, {
        depth: 0.045,
        bevelEnabled: true,
        bevelThickness: 0.01,
        bevelSize: 0.01,
        bevelSegments: 2
      })
    );
  }

  const strapArmGeo = createStrapSideArmGeo();
  const strapArmFront = new THREE.Mesh(strapArmGeo, clearPlasticStrapMat);
  strapArmFront.position.z = 0.52;
  strapArmFront.renderOrder = 14;
  clearStrapGroup.add(strapArmFront);

  const strapArmBack = new THREE.Mesh(strapArmGeo, clearPlasticStrapMat);
  strapArmBack.position.z = -0.565;
  strapArmBack.renderOrder = 14;
  clearStrapGroup.add(strapArmBack);

  // Rear curved bridge of the clear strap with center hole for the black bearing boss
  const strapRearShape = new THREE.Shape();
  strapRearShape.absarc(0, -0.06, 0.56, 0, Math.PI * 2, false);
  const strapCenterHole = new THREE.Path();
  strapCenterHole.absarc(0, 0, 0.28, 0, Math.PI * 2, false);
  strapRearShape.holes.push(strapCenterHole);

  const strapRearBridge = new THREE.Mesh(
    trackGeo(
      new THREE.ExtrudeGeometry(strapRearShape, {
        depth: 0.05,
        bevelEnabled: true,
        bevelThickness: 0.01,
        bevelSize: 0.01,
        bevelSegments: 2
      })
    ),
    clearPlasticStrapMat
  );
  strapRearBridge.rotation.y = Math.PI / 2;
  strapRearBridge.position.set(-2.42, 0, 0);
  strapRearBridge.renderOrder = 14;
  clearStrapGroup.add(strapRearBridge);

  // ==========================================================================
  // 6. SPINNING MOTOR ROTOR & INTERNAL WHITE GEAR TRAIN
  //    (100% cleanly contained inside the rectangular yellow housing!)
  // ==========================================================================
  const motorRotorGroup = new THREE.Group();
  motorRotorGroup.position.set(-1.5, 0, 0);
  dcMotorGroup.add(motorRotorGroup);

  // Central steel motor shaft extending from back bearing tip [-0.92] into gearbox [-0.66]
  const motorSteelShaft = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.055, 0.055, 1.88, 16)),
    brushedSteelMotorMat
  );
  motorSteelShaft.rotation.z = Math.PI / 2;
  motorSteelShaft.position.x = 0.04;
  motorRotorGroup.add(motorSteelShaft);

  // Tiny rear shaft indicator bar at the very back so you can see the rear shaft tip spinning
  const rearTipIndicator = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.06, 0.16, 0.05)),
    fastGearStripeMat
  );
  rearTipIndicator.position.x = -0.89;
  motorRotorGroup.add(rearTipIndicator);

  // 3-Pole Copper Armature Rotor inside the 130 DC Motor Can
  for (let p = 0; p < 3; p++) {
    const pole = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.75, 0.22, 0.72)),
      copperBrassMat
    );
    pole.rotation.x = (p * Math.PI * 2) / 3;
    pole.position.x = -0.02;
    motorRotorGroup.add(pole);
  }

  // Brass Motor Drive Pinion at the front tip of the motor shaft (x = -0.62 in world)
  const brassDrivePinion = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.11, 0.09, 0.26, 12)),
    copperBrassMat
  );
  brassDrivePinion.rotation.z = Math.PI / 2;
  brassDrivePinion.position.x = 0.85;
  motorRotorGroup.add(brassDrivePinion);

  // --- INTERNAL WHITE GEAR TRAIN (Inside x ∈ [-0.68, +1.68], y ∈ [-0.62, +0.62]) ---
  const gearTrainGroup = new THREE.Group();
  gearTrainGroup.name = 'Internal_White_Gears';
  exportableMotorGroup.add(gearTrainGroup);

  // 1) GIGI KECIL (DEKAT DINAMO) at [-0.42, 0.0, 0.0] — Spins VERY FAST!
  const gear1Group = new THREE.Group();
  gear1Group.position.set(-0.42, 0.0, 0.0);
  gearTrainGroup.add(gear1Group);

  const gear1Geo = trackGeo(
    new THREE.ExtrudeGeometry(createToothedGearShape(12, 0.23, 0.16, 0.045, false), {
      depth: 0.26,
      bevelEnabled: true,
      bevelThickness: 0.01,
      bevelSize: 0.01,
      bevelSegments: 2
    })
  );
  gear1Geo.center();
  const gear1Mesh = new THREE.Mesh(gear1Geo, whiteGearMat);
  gear1Mesh.userData = { hotspotId: 'gigi-kecil' };
  gear1Group.add(gear1Mesh);
  clickableMeshes.push(gear1Mesh);

  const gear1FastStripe = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.32, 0.07, 0.29)),
    fastGearStripeMat
  );
  gear1FastStripe.userData = { hotspotId: 'gigi-kecil' };
  gear1Group.add(gear1FastStripe);

  const axlePinGeo = trackGeo(new THREE.CylinderGeometry(0.042, 0.042, 0.92, 14));
  const axle1Pin = new THREE.Mesh(axlePinGeo, brushedSteelMotorMat);
  axle1Pin.rotation.x = Math.PI / 2;
  axle1Pin.position.set(-0.42, 0.0, 0);
  gearTrainGroup.add(axle1Pin);

  // 2) RODA GIGI PERANTARA 1 (Compound White Gear) at [0.04, 0.21, 0.0]
  const gear2Group = new THREE.Group();
  gear2Group.position.set(0.04, 0.21, 0.0);
  gearTrainGroup.add(gear2Group);

  const gear2WheelGeo = trackGeo(
    new THREE.ExtrudeGeometry(createToothedGearShape(22, 0.36, 0.29, 0.045, true), {
      depth: 0.16,
      bevelEnabled: true,
      bevelThickness: 0.01,
      bevelSize: 0.01,
      bevelSegments: 2
    })
  );
  gear2WheelGeo.center();
  const gear2Wheel = new THREE.Mesh(gear2WheelGeo, warmWhiteGearMat);
  gear2Wheel.position.z = -0.07;
  gear2Wheel.userData = { hotspotId: 'gigi-kecil' };
  gear2Group.add(gear2Wheel);

  const gear2PinionGeo = trackGeo(
    new THREE.ExtrudeGeometry(createToothedGearShape(10, 0.18, 0.12, 0.045, false), {
      depth: 0.2,
      bevelEnabled: false
    })
  );
  gear2PinionGeo.center();
  const gear2Pinion = new THREE.Mesh(gear2PinionGeo, whiteGearMat);
  gear2Pinion.position.z = 0.1;
  gear2Group.add(gear2Pinion);

  const gear2Stripe = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.5, 0.055, 0.19)),
    fastGearStripeMat
  );
  gear2Stripe.position.z = -0.07;
  gear2Group.add(gear2Stripe);

  const axle2Pin = new THREE.Mesh(axlePinGeo, brushedSteelMotorMat);
  axle2Pin.rotation.x = Math.PI / 2;
  axle2Pin.position.set(0.04, 0.21, 0);
  gearTrainGroup.add(axle2Pin);

  // 3) RODA GIGI PERANTARA 2 (Compound White Gear) at [0.56, -0.18, 0.0]
  const gear3Group = new THREE.Group();
  gear3Group.position.set(0.56, -0.18, 0.0);
  gearTrainGroup.add(gear3Group);

  const gear3WheelGeo = trackGeo(
    new THREE.ExtrudeGeometry(createToothedGearShape(24, 0.39, 0.32, 0.045, true), {
      depth: 0.16,
      bevelEnabled: true,
      bevelThickness: 0.01,
      bevelSize: 0.01,
      bevelSegments: 2
    })
  );
  gear3WheelGeo.center();
  const gear3Wheel = new THREE.Mesh(gear3WheelGeo, whiteGearMat);
  gear3Wheel.position.z = 0.1;
  gear3Wheel.userData = { hotspotId: 'gigi-besar' };
  gear3Group.add(gear3Wheel);

  const gear3PinionGeo = trackGeo(
    new THREE.ExtrudeGeometry(createToothedGearShape(10, 0.19, 0.13, 0.045, false), {
      depth: 0.22,
      bevelEnabled: false
    })
  );
  gear3PinionGeo.center();
  const gear3Pinion = new THREE.Mesh(gear3PinionGeo, warmWhiteGearMat);
  gear3Pinion.position.z = -0.08;
  gear3Group.add(gear3Pinion);

  const axle3Pin = new THREE.Mesh(axlePinGeo, brushedSteelMotorMat);
  axle3Pin.rotation.x = Math.PI / 2;
  axle3Pin.position.set(0.56, -0.18, 0);
  gearTrainGroup.add(axle3Pin);

  // 4) GIGI BESAR UTAMA (BULL GEAR) & POROS (AS RODA) PUTIH at [1.18, -0.02, 0.0]
  const gear4OutputGroup = new THREE.Group();
  gear4OutputGroup.position.set(1.18, -0.02, 0.0);
  gearTrainGroup.add(gear4OutputGroup);

  const gear4Geo = trackGeo(
    new THREE.ExtrudeGeometry(createToothedGearShape(28, 0.51, 0.43, 0.14, true), {
      depth: 0.26,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.015,
      bevelSegments: 2
    })
  );
  gear4Geo.center();
  const gear4Mesh = new THREE.Mesh(gear4Geo, whiteGearMat);
  gear4Mesh.position.z = -0.06;
  gear4Mesh.userData = { hotspotId: 'gigi-besar' };
  gear4OutputGroup.add(gear4Mesh);
  clickableMeshes.push(gear4Mesh);

  // Emerald cross-markers on Gigi Besar so kids can clearly track its slow, steady, powerful rotation
  const torqueCross1 = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.76, 0.075, 0.29)),
    slowTorqueStripeMat
  );
  torqueCross1.position.z = -0.06;
  torqueCross1.userData = { hotspotId: 'gigi-besar' };
  gear4OutputGroup.add(torqueCross1);

  const torqueCross2 = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.075, 0.76, 0.29)),
    slowTorqueStripeMat
  );
  torqueCross2.position.z = -0.06;
  torqueCross2.userData = { hotspotId: 'gigi-besar' };
  gear4OutputGroup.add(torqueCross2);

  // ==========================================================================
  // 7. AUTHENTIC WHITE DOUBLE-FLAT OUTPUT SHAFT (POROS AS RODA PUTIH)
  //    Protrudes perpendicularly out both sides of the front yellow box
  //    with round base collar + flattened D-sides + side dimple as in the photo!
  // ==========================================================================
  const doubleFlatShape = createDoubleFlatShaftShape(0.185, 0.125);
  // Center screw hole inside the white axle
  const axleScrewHole = new THREE.Path();
  axleScrewHole.absarc(0, 0, 0.055, 0, Math.PI * 2, false);
  doubleFlatShape.holes.push(axleScrewHole);

  const whiteShaftGeo = trackGeo(
    new THREE.ExtrudeGeometry(doubleFlatShape, {
      depth: 2.68, // Protrudes cleanly out both sides (from z = -1.34 to +1.34)
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.02,
      bevelSegments: 2
    })
  );
  whiteShaftGeo.center();
  const whiteShaftMesh = new THREE.Mesh(whiteShaftGeo, whiteNylonShaftMat);
  whiteShaftMesh.castShadow = true;
  whiteShaftMesh.userData = { hotspotId: 'poros-putih' };
  gear4OutputGroup.add(whiteShaftMesh);

  // Round cylindrical base collars on the white shaft right where it exits the yellow box
  const whiteCollarGeo = trackGeo(new THREE.CylinderGeometry(0.21, 0.21, 1.24, 24));
  const whiteCollarMesh = new THREE.Mesh(whiteCollarGeo, whiteNylonShaftMat);
  whiteCollarMesh.rotation.x = Math.PI / 2;
  whiteCollarMesh.userData = { hotspotId: 'poros-putih' };
  gear4OutputGroup.add(whiteCollarMesh);

  // Subtle side dimples on the flat face of the protruding white shaft (exact detail from photo!)
  const shaftDimpleGeo = trackGeo(new THREE.CylinderGeometry(0.045, 0.045, 0.27, 16));
  const shaftDimpleMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.4 })
  );
  const shaftDimpleFront = new THREE.Mesh(shaftDimpleGeo, shaftDimpleMat);
  shaftDimpleFront.rotation.z = Math.PI / 2;
  shaftDimpleFront.position.set(0, 0, 0.85);
  gear4OutputGroup.add(shaftDimpleFront);

  const shaftDimpleBack = new THREE.Mesh(shaftDimpleGeo, shaftDimpleMat);
  shaftDimpleBack.rotation.z = Math.PI / 2;
  shaftDimpleBack.position.set(0, 0, -0.85);
  gear4OutputGroup.add(shaftDimpleBack);

  clickableMeshes.push(whiteShaftMesh, whiteCollarMesh);

  // Optional Demo Robot Wheel on the rear protruding white shaft
  const demoWheelGroup = new THREE.Group();
  demoWheelGroup.position.z = -1.12;
  gear4OutputGroup.add(demoWheelGroup);

  const tireMesh = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.95, 0.22, 16, 36)),
    trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x1e293b,
        roughness: 0.75,
        metalness: 0.1,
        transparent: true,
        opacity: 0.85
      })
    )
  );
  demoWheelGroup.add(tireMesh);

  for (let s = 0; s < 6; s++) {
    const spoke = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(1.75, 0.12, 0.12)),
      solidYellowLugMat
    );
    spoke.rotation.z = (s * Math.PI) / 6;
    demoWheelGroup.add(spoke);
  }

  // ==========================================================================
  // 8. ANIMATED ENERGY FLOW PARTICLES (DINAMO -> GIGI KECIL -> GIGI BESAR)
  // ==========================================================================
  const PARTICLE_COUNT = 20;
  const particleGeo = trackGeo(new THREE.SphereGeometry(0.052, 12, 12));
  const particleMat = trackMat(new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
  const energyParticles = new THREE.InstancedMesh(particleGeo, particleMat, PARTICLE_COUNT);
  energyParticles.frustumCulled = false;
  energyParticles.renderOrder = 15;
  rootGroup.add(energyParticles);

  // ==========================================================================
  // 9. REAL-TIME KINEMATICS & GEAR REDUCTION SIMULATION
  // ==========================================================================
  let currentXRayOpacity = 0.3;
  let currentExploded = 0;
  let currentSpeed = 1.0;

  function updateSimulation(
    dt: number,
    elapsed: number,
    isPlaying: boolean,
    speedMultiplier: number,
    targetXRayOpacity: number,
    targetExploded: number,
    showRobotWheel: boolean
  ) {
    const safeDt = Math.min(dt, 0.05);

    currentXRayOpacity = THREE.MathUtils.damp(currentXRayOpacity, targetXRayOpacity, 10, safeDt);
    currentExploded = THREE.MathUtils.damp(currentExploded, targetExploded, 8, safeDt);
    const desiredSpeed = isPlaying ? speedMultiplier : 0;
    currentSpeed = THREE.MathUtils.damp(currentSpeed, desiredSpeed, 6, safeDt);

    // 1. Update Yellow Casing X-Ray Opacity (0.30 default -> 1.0 solid) & Exploded View
    yellowCasingFrontMat.opacity = currentXRayOpacity;
    yellowCasingFrontMat.depthWrite = currentXRayOpacity > 0.92;
    yellowCasingBackMat.opacity = Math.min(0.98, currentXRayOpacity + 0.15);
    yellowCasingBackMat.depthWrite = currentXRayOpacity > 0.85;

    // Also allow the motor can window to become solid metal when X-Ray is turned off
    motorCanWindowMat.opacity = Math.min(1.0, 0.55 + currentXRayOpacity * 0.45);
    motorCanWindowMat.depthWrite = currentXRayOpacity > 0.85;

    frontBoxHalfGroup.position.z = currentExploded * 1.15;
    backBoxHalfGroup.position.z = -currentExploded * 0.65;
    clearStrapGroup.position.x = -currentExploded * 0.45;
    demoWheelGroup.visible = showRobotWheel;

    // 2. Coordinated Gear Train Rotation:
    // Dinamo & Gigi Kecil spin VERY FAST (26 rad/s)
    // Gigi Besar & Poros Putih spin SLOWLY & STEADILY with high torque!
    const omegaMotor = 26.0 * currentSpeed;
    const omegaGear1 = omegaMotor * 0.85; // Gigi Kecil (12T)
    const omegaGear2 = -omegaGear1 * (12 / 22); // Compound Gear 2 (22T)
    const omegaGear3 = -omegaGear2 * (10 / 24); // Compound Gear 3 (24T)
    const omegaGear4 = -omegaGear3 * (10 / 28); // Gigi Besar & As Roda Putih (28T)

    motorRotorGroup.rotation.x += omegaMotor * safeDt;
    gear1Group.rotation.z -= omegaGear1 * safeDt;
    gear2Group.rotation.z -= omegaGear2 * safeDt;
    gear3Group.rotation.z -= omegaGear3 * safeDt;
    gear4OutputGroup.rotation.z -= omegaGear4 * safeDt;

    // 3. Update Energy Transmission Particles from Rear Motor -> Gigi Kecil -> Gigi Besar
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const t = ((i / PARTICLE_COUNT) + elapsed * 0.45 * Math.max(0.15, currentSpeed)) % 1.0;
      if (t < 0.28) {
        const u = t / 0.28;
        _vec3.set(THREE.MathUtils.lerp(-1.95, -0.42, u), 0, 0);
      } else if (t < 0.52) {
        const u = (t - 0.28) / 0.24;
        _vec3.set(
          THREE.MathUtils.lerp(-0.42, 0.04, u),
          THREE.MathUtils.lerp(0, 0.21, u),
          0
        );
      } else if (t < 0.76) {
        const u = (t - 0.52) / 0.24;
        _vec3.set(
          THREE.MathUtils.lerp(0.04, 0.56, u),
          THREE.MathUtils.lerp(0.21, -0.18, u),
          0
        );
      } else {
        const u = (t - 0.76) / 0.24;
        _vec3.set(
          THREE.MathUtils.lerp(0.56, 1.18, u),
          THREE.MathUtils.lerp(-0.18, -0.02, u),
          0
        );
      }
      _dummyObj.position.copy(_vec3);
      // Only show internal flow particles when X-Ray is active and motor is playing
      const showParticle = isPlaying && currentXRayOpacity < 0.85;
      const pulseScale = showParticle ? 0.6 + 0.4 * Math.sin(t * Math.PI) : 0.0001;
      _dummyObj.scale.setScalar(pulseScale);
      _dummyObj.updateMatrix();
      energyParticles.setMatrixAt(i, _dummyObj.matrix);
    }
    energyParticles.instanceMatrix.needsUpdate = true;
  }

  function dispose() {
    geometriesToDispose.forEach((g) => g.dispose());
    materialsToDispose.forEach((m) => m.dispose());
    texturesToDispose.forEach((t) => t.dispose());
  }

  return {
    rootGroup,
    exportableMotorGroup,
    clickableMeshes,
    updateSimulation,
    dispose
  };
}
