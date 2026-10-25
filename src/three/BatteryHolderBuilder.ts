import * as THREE from 'three';

export interface BatteryHolderRig {
  rootGroup: THREE.Group;
  exportableBatteryGroup: THREE.Group;
  clickableMeshes: THREE.Object3D[];
  updateSimulation: (
    dt: number,
    elapsed: number,
    isSwitchOn: boolean,
    flowSpeedMultiplier: number,
    targetXRayOpacity: number,
    targetExploded: number
  ) => void;
  dispose: () => void;
}

const _dummyObj = new THREE.Object3D();
const _vec3 = new THREE.Vector3();
const _colorPos = new THREE.Color(0xfde047); // Warm bright yellow-gold for outgoing positive energy
const _colorNeg = new THREE.Color(0x38bdf8); // Cool sky-cyan for returning negative current

function createBatteryWrapperTexture(maxAniso: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Note: On CylinderGeometry, V=1 is Top (+Y), V=0 is Bottom (-Y)
  // Top 32% = Metallic Copper/Gold Positive Band (+), Bottom 68% = Dark Slate/Black Body (-)
  const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  grad.addColorStop(0.0, '#F59E0B');
  grad.addColorStop(0.32, '#D97706');
  grad.addColorStop(0.33, '#FEF08A');
  grad.addColorStop(0.35, '#0F172A');
  grad.addColorStop(1.0, '#090D16');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Repeat markings twice around circumference so it's readable from both front & top
  for (const offsetX of [256, 768]) {
    ctx.save();
    ctx.translate(offsetX, 0);

    // Big '+' sign near the top (Positive end)
    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.arc(0, 85, 42, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 64px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('+', 0, 88);

    // Brand / Voltage label in middle
    ctx.fillStyle = '#F8FAFC';
    ctx.font = 'bold 42px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('AA 1.5V', 0, 255);

    ctx.fillStyle = '#FBBF24';
    ctx.font = 'bold 26px "JetBrains Mono", monospace';
    ctx.fillText('ENERGI ROBOT', 0, 300);

    // Big '-' sign near the bottom (Negative flat end)
    ctx.fillStyle = '#1E293B';
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, 425, 38, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#38BDF8';
    ctx.font = 'bold 64px "JetBrains Mono", monospace';
    ctx.fillText('−', 0, 428);

    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  tex.needsUpdate = true;
  return tex;
}

function createSwitchPlateTexture(maxAniso: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#111827';
  ctx.fillRect(0, 0, 256, 128);

  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 6;
  ctx.strokeRect(4, 4, 248, 120);

  ctx.fillStyle = '#10B981';
  ctx.font = 'bold 38px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('ON', 68, 76);

  ctx.fillStyle = '#EF4444';
  ctx.fillText('OFF', 188, 76);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  tex.needsUpdate = true;
  return tex;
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

export function buildBatteryHolderScene(renderer: THREE.WebGLRenderer): BatteryHolderRig {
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
  rootGroup.name = 'BatteryHolderMuseumExhibitRoot';

  const exportableBatteryGroup = new THREE.Group();
  exportableBatteryGroup.name = 'AA_Battery_And_Holder_3D';
  rootGroup.add(exportableBatteryGroup);

  const clickableMeshes: THREE.Object3D[] = [];

  // ==========================================================================
  // 1. STUDIO PBR MATERIALS
  // ==========================================================================
  // Matte Black ABS Plastic for the 2xAA Battery Holder Box
  const blackHolderMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x181c24,
      roughness: 0.42,
      metalness: 0.08
    })
  );

  // Translucent X-Ray Cover / Side Wall Material so springs & terminals are crystal clear
  const xRayCoverMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x1e293b,
      roughness: 0.22,
      metalness: 0.05,
      clearcoat: 0.4,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
      side: THREE.DoubleSide
    })
  );

  // Brushed Nickel-Steel for Battery Terminals (+ Button Pip, - Flat Base, & Helical Springs)
  const nickelMetalMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xf1f5f9,
      metalness: 0.92,
      roughness: 0.18,
      clearcoat: 0.25
    })
  );

  // Chrome/Spring Steel for the Conical Helical Negative Springs (Pegas Besi)
  const springSteelMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xe2e8f0,
      metalness: 0.94,
      roughness: 0.16,
      emissive: 0x0284c7,
      emissiveIntensity: 0.12
    })
  );

  // Gold/Copper Accent for Positive (+) Button Cap Highlight
  const positiveCapRingMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xef4444,
      roughness: 0.35,
      metalness: 0.1
    })
  );

  const batteryWrapperTex = trackTex(createBatteryWrapperTexture(maxAniso));
  const batteryWrapperMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      map: batteryWrapperTex,
      roughness: 0.26,
      metalness: 0.25,
      clearcoat: 0.35
    })
  );

  // Red (+) & Black (-) Insulated Wire Materials
  const redWireMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xef4444,
      roughness: 0.32,
      metalness: 0.05,
      clearcoat: 0.3
    })
  );

  const blackWireMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x1e293b,
      roughness: 0.35,
      metalness: 0.05,
      clearcoat: 0.25
    })
  );

  // ==========================================================================
  // 2. GROUND CONTACT SHADOW
  // ==========================================================================
  const shadowTex = trackTex(createRadialContactShadowTexture());
  const shadowPlane = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(8.5, 5.5)),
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
  shadowPlane.position.set(0.3, -0.68, 0);
  rootGroup.add(shadowPlane);

  // ==========================================================================
  // 3. BLACK 2xAA BATTERY HOLDER WADAH HITAM + SAKLAR BAWAAN ON/OFF
  // ==========================================================================
  const holderBoxGroup = new THREE.Group();
  holderBoxGroup.name = 'Black_2xAA_Battery_Holder';
  exportableBatteryGroup.add(holderBoxGroup);

  // Bottom Floor Plate (x from -1.48 to +1.72, z from -0.92 to +0.92)
  const floorPlate = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(3.2, 0.12, 1.86)),
    blackHolderMat
  );
  floorPlate.position.set(0.12, -0.28, 0);
  floorPlate.receiveShadow = true;
  floorPlate.castShadow = true;
  holderBoxGroup.add(floorPlate);

  // Central Divider Wall between Battery 1 (z = +0.44) and Battery 2 (z = -0.44)
  const centerDivider = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(2.68, 0.56, 0.08)),
    blackHolderMat
  );
  centerDivider.position.set(-0.08, 0.04, 0);
  holderBoxGroup.add(centerDivider);

  // Left End Wall (x = -1.42) & Right Switch Compartment Wall (x = +1.32)
  const leftEndWall = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.12, 0.72, 1.86)),
    blackHolderMat
  );
  leftEndWall.position.set(-1.42, 0.12, 0);
  holderBoxGroup.add(leftEndWall);

  const rightInnerWall = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.1, 0.72, 1.86)),
    blackHolderMat
  );
  rightInnerWall.position.set(1.32, 0.12, 0);
  holderBoxGroup.add(rightInnerWall);

  // Front & Back Outer Walls (Use X-Ray material so user can adjust transparency to see springs!)
  const sideWallGeo = trackGeo(new THREE.BoxGeometry(3.2, 0.72, 0.08));
  const frontOuterWall = new THREE.Mesh(sideWallGeo, xRayCoverMat);
  frontOuterWall.position.set(0.12, 0.12, 0.89);
  frontOuterWall.renderOrder = 11;
  holderBoxGroup.add(frontOuterWall);

  const backOuterWall = new THREE.Mesh(sideWallGeo, blackHolderMat);
  backOuterWall.position.set(0.12, 0.12, -0.89);
  holderBoxGroup.add(backOuterWall);

  // Translucent X-Ray Top Cover Lid over the battery compartment
  const topCoverLid = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(2.84, 0.06, 1.86)),
    xRayCoverMat
  );
  topCoverLid.position.set(-0.05, 0.52, 0);
  topCoverLid.renderOrder = 12;
  holderBoxGroup.add(topCoverLid);

  // Built-in ON/OFF Switch Compartment Deck on Right End of Holder (x = +1.36 to +1.72)
  const switchDeckBox = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.42, 0.72, 1.86)),
    blackHolderMat
  );
  switchDeckBox.position.set(1.52, 0.12, 0);
  switchDeckBox.userData = { hotspotId: 'kabel-merah-hitam' };
  holderBoxGroup.add(switchDeckBox);

  // ON / OFF Label Plate on top of Switch Compartment
  const switchPlateTex = trackTex(createSwitchPlateTexture(maxAniso));
  const switchPlateMesh = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(0.75, 0.34)),
    trackMat(new THREE.MeshBasicMaterial({ map: switchPlateTex }))
  );
  switchPlateMesh.rotation.x = -Math.PI / 2;
  switchPlateMesh.rotation.z = -Math.PI / 2;
  switchPlateMesh.position.set(1.52, 0.49, 0.0);
  switchPlateMesh.userData = { hotspotId: 'kabel-merah-hitam' };
  holderBoxGroup.add(switchPlateMesh);

  // Sliding Switch Knob (Bergeser antara ON dan OFF)
  const slideSwitchKnob = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.18, 0.16, 0.22)),
    trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x10b981,
        roughness: 0.3,
        metalness: 0.1
      })
    )
  );
  slideSwitchKnob.position.set(1.52, 0.55, 0.18);
  slideSwitchKnob.userData = { hotspotId: 'kabel-merah-hitam' };
  holderBoxGroup.add(slideSwitchKnob);
  clickableMeshes.push(switchDeckBox, switchPlateMesh, slideSwitchKnob);

  // ==========================================================================
  // 4. PEGAS BESI (HELICAL SPRINGS) & KONTAK LOGAM DI DALAM HOLDER
  // ==========================================================================
  const contactsAndSpringsGroup = new THREE.Group();
  contactsAndSpringsGroup.name = 'Metal_Springs_And_Contacts';
  exportableBatteryGroup.add(contactsAndSpringsGroup);

  function buildConicalHelicalSpringMesh(
    startX: number,
    centerY: number,
    centerZ: number,
    dirX: number
  ): THREE.Mesh {
    const pts: THREE.Vector3[] = [];
    const coils = 5.5;
    const segments = 80;
    const springLength = 0.34;
    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      const angle = t * Math.PI * 2 * coils;
      // Taper radius from 0.25 at wall down to 0.14 where it presses the flat negative battery end
      const r = THREE.MathUtils.lerp(0.25, 0.14, t);
      pts.push(
        new THREE.Vector3(
          startX + dirX * t * springLength,
          centerY + Math.sin(angle) * r,
          centerZ + Math.cos(angle) * r
        )
      );
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const springGeo = trackGeo(new THREE.TubeGeometry(curve, 72, 0.024, 10, false));
    const mesh = new THREE.Mesh(springGeo, springSteelMat);
    mesh.castShadow = true;
    mesh.userData = { hotspotId: 'pegas-holder' };
    return mesh;
  }

  // Spring 1 (Front Slot, Left End x = -1.34, z = +0.44, pushes +X against Battery 1 Negative Flat End)
  const spring1Front = buildConicalHelicalSpringMesh(-1.34, 0.14, 0.44, 1);
  contactsAndSpringsGroup.add(spring1Front);
  clickableMeshes.push(spring1Front);

  // Spring 2 (Back Slot, Right End x = +1.25, z = -0.44, pushes -X against Battery 2 Negative Flat End)
  const spring2Back = buildConicalHelicalSpringMesh(1.25, 0.14, -0.44, -1);
  contactsAndSpringsGroup.add(spring2Back);
  clickableMeshes.push(spring2Back);

  // Nickel-plated Flat Contact Plates in Holder for the Positive (+) ends
  const contactPlateGeo = trackGeo(new THREE.BoxGeometry(0.04, 0.48, 0.48));
  // Right-front positive contact plate (touches Battery 1 Positive Button at x = +1.08, z = +0.44)
  const posPlate1 = new THREE.Mesh(contactPlateGeo, nickelMetalMat);
  posPlate1.position.set(1.24, 0.14, 0.44);
  contactsAndSpringsGroup.add(posPlate1);

  // Left Series Bridge Strip connecting Battery 2 Positive (z = -0.44) to Spring 1 Negative (z = +0.44)
  const leftBridgePlate = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.05, 0.48, 1.38)),
    nickelMetalMat
  );
  leftBridgePlate.position.set(-1.35, 0.14, 0.0);
  leftBridgePlate.userData = { hotspotId: 'pegas-holder' };
  contactsAndSpringsGroup.add(leftBridgePlate);
  clickableMeshes.push(leftBridgePlate);

  // ==========================================================================
  // 5. 2 BUAH BATERAI AA (DENGAN TONJOLAN POSITIF + & UJUNG DATAR NEGATIF -)
  // ==========================================================================
  const batteriesContainer = new THREE.Group();
  batteriesContainer.name = 'Two_AA_Batteries';
  exportableBatteryGroup.add(batteriesContainer);

  function buildSingleAABattery(zPos: number, positivePointsRight: boolean): THREE.Group {
    const batGroup = new THREE.Group();
    batGroup.position.set(-0.04, 0.14, zPos);
    if (!positivePointsRight) {
      batGroup.rotation.y = Math.PI;
    }

    // 1. Main Cylindrical AA Body (length = 1.88, radius = 0.34)
    const bodyGeo = trackGeo(new THREE.CylinderGeometry(0.34, 0.34, 1.88, 36));
    const bodyMesh = new THREE.Mesh(bodyGeo, batteryWrapperMat);
    // Rotate -Math.PI/2 around Z so Top (+Y of cylinder, where '+' is painted) points to +X!
    bodyMesh.rotation.z = -Math.PI / 2;
    bodyMesh.castShadow = true;
    bodyMesh.receiveShadow = true;
    bodyMesh.userData = { hotspotId: 'ujung-positif' };
    batGroup.add(bodyMesh);

    // 2. KUTUB POSITIF (+): Stepped Shoulder + Prominent Protruding Button Cap (Tonjolan Positif!)
    const posShoulder = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.31, 0.33, 0.05, 32)),
      nickelMetalMat
    );
    posShoulder.rotation.z = -Math.PI / 2;
    posShoulder.position.x = 0.96;
    posShoulder.userData = { hotspotId: 'ujung-positif' };
    batGroup.add(posShoulder);

    // Red insulating ring around the positive button pip
    const posRedRing = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.22, 0.22, 0.06, 24)),
      positiveCapRingMat
    );
    posRedRing.rotation.z = -Math.PI / 2;
    posRedRing.position.x = 0.97;
    batGroup.add(posRedRing);

    // Prominent Protruding Metallic Button Pip (Tonjolan di Ujung Baterai +)
    const positiveButtonPip = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.135, 0.145, 0.16, 28)),
      nickelMetalMat
    );
    positiveButtonPip.rotation.z = -Math.PI / 2;
    positiveButtonPip.position.x = 1.05;
    positiveButtonPip.castShadow = true;
    positiveButtonPip.userData = { hotspotId: 'ujung-positif' };
    batGroup.add(positiveButtonPip);

    // 3. KUTUB NEGATIF (-): Bagian Datar (Flat Metallic Base Disc)
    const negativeFlatDisc = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.29, 0.29, 0.04, 32)),
      nickelMetalMat
    );
    negativeFlatDisc.rotation.z = -Math.PI / 2;
    negativeFlatDisc.position.x = -0.95;
    negativeFlatDisc.userData = { hotspotId: 'ujung-negatif' };
    batGroup.add(negativeFlatDisc);

    // Subtle dark insulator rim around the flat negative plate
    const negRim = new THREE.Mesh(
      trackGeo(new THREE.RingGeometry(0.28, 0.34, 32)),
      blackHolderMat
    );
    negRim.rotation.y = -Math.PI / 2;
    negRim.position.x = -0.971;
    batGroup.add(negRim);

    clickableMeshes.push(bodyMesh, posShoulder, positiveButtonPip, negativeFlatDisc);
    return batGroup;
  }

  // Front Battery (z = +0.44): Positive (+) Button points RIGHT (+X = +1.01), Negative (-) Flat points LEFT (-X = -0.99)
  const battery1Front = buildSingleAABattery(0.44, true);
  batteriesContainer.add(battery1Front);

  // Back Battery (z = -0.44): Positive (+) Button points LEFT (-X), Negative (-) Flat points RIGHT (+X against Spring 2)
  const battery2Back = buildSingleAABattery(-0.44, false);
  batteriesContainer.add(battery2Back);

  // ==========================================================================
  // 6. KABEL MERAH (+) DAN KABEL HITAM (-) YANG MENJULUR KELUAR + LAMPU ROBOT
  // ==========================================================================
  const wiresAndLoadGroup = new THREE.Group();
  wiresAndLoadGroup.name = 'Red_And_Black_Wires';
  exportableBatteryGroup.add(wiresAndLoadGroup);

  // Red Wire (+) Curve exiting from Holder Switch [1.68, 0.05, 0.38] -> curving out to [2.85, 0.05, 0.12]
  const redWirePoints = [
    new THREE.Vector3(1.68, 0.05, 0.38),
    new THREE.Vector3(2.15, 0.05, 0.58),
    new THREE.Vector3(2.62, 0.05, 0.42),
    new THREE.Vector3(2.85, 0.05, 0.14)
  ];
  const redWireCurve = new THREE.CatmullRomCurve3(redWirePoints);
  const redWireMesh = new THREE.Mesh(
    trackGeo(new THREE.TubeGeometry(redWireCurve, 40, 0.062, 14, false)),
    redWireMat
  );
  redWireMesh.castShadow = true;
  redWireMesh.userData = { hotspotId: 'kabel-merah-hitam' };
  wiresAndLoadGroup.add(redWireMesh);

  // Black Wire (-) Curve returning from [2.85, 0.05, -0.14] -> curving back into Holder Negative [1.68, 0.05, -0.38]
  const blackWirePoints = [
    new THREE.Vector3(2.85, 0.05, -0.14),
    new THREE.Vector3(2.62, 0.05, -0.42),
    new THREE.Vector3(2.15, 0.05, -0.58),
    new THREE.Vector3(1.68, 0.05, -0.38)
  ];
  const blackWireCurve = new THREE.CatmullRomCurve3(blackWirePoints);
  const blackWireMesh = new THREE.Mesh(
    trackGeo(new THREE.TubeGeometry(blackWireCurve, 40, 0.062, 14, false)),
    blackWireMat
  );
  blackWireMesh.castShadow = true;
  blackWireMesh.userData = { hotspotId: 'kabel-merah-hitam' };
  wiresAndLoadGroup.add(blackWireMesh);
  clickableMeshes.push(redWireMesh, blackWireMesh);

  // Miniature Robot Lamp / Motor Load Node at the end of the wires [2.88, 0.05, 0.0]
  // so kids see the electricity going out the red wire, powering the robot, and returning via the black wire!
  const robotLoadBase = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.28, 0.32, 0.18, 24)),
    blackHolderMat
  );
  robotLoadBase.position.set(2.88, 0.02, 0);
  wiresAndLoadGroup.add(robotLoadBase);

  const robotBulbMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.4,
      roughness: 0.15
    })
  );
  const robotBulbDome = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.2, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.65)),
    robotBulbMat
  );
  robotBulbDome.position.set(2.88, 0.11, 0);
  robotBulbDome.userData = { hotspotId: 'kabel-merah-hitam' };
  wiresAndLoadGroup.add(robotBulbDome);
  clickableMeshes.push(robotBulbDome);

  // ==========================================================================
  // 7. ANIMATED GLOWING PARTICLES FLOWING AROUND THE CLOSED LOOP
  //    (Ujung Positif + -> Kabel Merah -> Beban Robot -> Pulang Lewat Kabel Hitam -> Pegas Negatif -)
  // ==========================================================================
  const PARTICLE_COUNT = 34;
  const particleGeo = trackGeo(new THREE.SphereGeometry(0.055, 12, 12));
  const particleMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xffffff }));
  const currentParticles = new THREE.InstancedMesh(particleGeo, particleMat, PARTICLE_COUNT);
  currentParticles.frustumCulled = false;
  currentParticles.renderOrder = 16;
  rootGroup.add(currentParticles);

  // Full closed-circuit 3D path for the glowing particles:
  // Battery 1 (- to +) -> Positive Button (+) -> Switch -> Red Wire -> Robot Lamp -> Black Wire -> Spring 2 (-) -> Battery 2 (- to +) -> Left Bridge -> Spring 1 (-)
  const circuitLoopCurve = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(-0.95, 0.14, 0.44), // Flat Negative (-) of Battery 1
      new THREE.Vector3(0.0, 0.14, 0.44), // Inside Battery 1
      new THREE.Vector3(1.05, 0.14, 0.44), // Protruding Positive (+) Button of Battery 1
      new THREE.Vector3(1.52, 0.14, 0.41), // Through ON/OFF Switch
      new THREE.Vector3(2.15, 0.05, 0.58), // Out along Red Wire (+)
      new THREE.Vector3(2.62, 0.05, 0.42), // Along Red Wire (+)
      new THREE.Vector3(2.88, 0.12, 0.0), // Through Robot Load Lamp
      new THREE.Vector3(2.62, 0.05, -0.42), // Returning along Black Wire (-)
      new THREE.Vector3(2.15, 0.05, -0.58), // Returning along Black Wire (-)
      new THREE.Vector3(1.25, 0.14, -0.44), // Into Helical Spring 2 (Negative -)
      new THREE.Vector3(0.0, 0.14, -0.44), // Inside Battery 2
      new THREE.Vector3(-1.05, 0.14, -0.44), // Positive (+) of Battery 2
      new THREE.Vector3(-1.35, 0.14, 0.0), // Across Left Series Bridge Plate
      new THREE.Vector3(-1.25, 0.14, 0.44) // Through Helical Spring 1 (Negative -)
    ],
    true
  );

  let currentXRayOpacity = 0.22;
  let currentExploded = 0;
  let switchSlidePos = 1.0;

  function updateSimulation(
    dt: number,
    elapsed: number,
    isSwitchOn: boolean,
    flowSpeedMultiplier: number,
    targetXRayOpacity: number,
    targetExploded: number
  ) {
    const safeDt = Math.min(dt, 0.05);

    currentXRayOpacity = THREE.MathUtils.damp(currentXRayOpacity, targetXRayOpacity, 10, safeDt);
    currentExploded = THREE.MathUtils.damp(currentExploded, targetExploded, 8, safeDt);
    switchSlidePos = THREE.MathUtils.damp(switchSlidePos, isSwitchOn ? 1.0 : 0.0, 12, safeDt);

    // 1. Update X-Ray Cover Opacity & Battery Lift-Out (Exploded View)
    xRayCoverMat.opacity = currentXRayOpacity;
    xRayCoverMat.depthWrite = currentXRayOpacity > 0.9;
    topCoverLid.position.y = 0.52 + currentExploded * 0.95;

    // Lift the 2 AA batteries slightly upward when exploded slider is dragged so kids can inspect ends & springs!
    batteriesContainer.position.y = currentExploded * 0.58;

    // Stretch the helical negative springs slightly when batteries lift out
    spring1Front.scale.x = 1.0 + currentExploded * 0.25;
    spring2Back.scale.x = 1.0 + currentExploded * 0.25;

    // 2. Slide Switch Knob Position & Robot Load Lamp Glow
    slideSwitchKnob.position.z = THREE.MathUtils.lerp(-0.18, 0.18, switchSlidePos);
    (slideSwitchKnob.material as THREE.MeshStandardMaterial).color.setHex(
      isSwitchOn ? 0x10b981 : 0xef4444
    );

    const circuitActive = isSwitchOn && currentExploded < 0.35;
    robotBulbMat.emissiveIntensity = circuitActive ? 1.55 : 0.05;
    robotBulbMat.color.setHex(circuitActive ? 0xfef08a : 0x475569);

    // 3. Slow, Steady Glowing Particle Flow from Positive (+) -> Red Wire -> Return via Black Wire (-)
    const slowSpeed = 0.11 * flowSpeedMultiplier;
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const phase = ((i / PARTICLE_COUNT) + (circuitActive ? elapsed * slowSpeed : 0)) % 1.0;
      circuitLoopCurve.getPointAt(phase, _vec3);
      _dummyObj.position.copy(_vec3);

      const scale = circuitActive ? 0.85 + 0.25 * Math.sin(elapsed * 5 + i) : 0.0001;
      _dummyObj.scale.setScalar(scale);
      _dummyObj.updateMatrix();
      currentParticles.setMatrixAt(i, _dummyObj.matrix);

      // Warm golden-yellow when leaving Positive (+) & Red Wire, cool cyan when returning via Black Wire (-)
      const isOutgoingPositive = phase >= 0.12 && phase <= 0.52;
      currentParticles.setColorAt(i, isOutgoingPositive ? _colorPos : _colorNeg);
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
    exportableBatteryGroup,
    clickableMeshes,
    updateSimulation,
    dispose
  };
}
