export type ExhibitPageId =
  | 'limit-switch'
  | 'tt-gearbox'
  | 'battery-holder'
  | 'breadboard'
  | 'wire-connector'
  | 'stirrer-project';

export interface HotspotItem {
  id: string;
  bagian: string;
  koordinat: [number, number, number];
  pesan: string;
  peran_listrik: string;
  cameraPos: [number, number, number];
  cameraTarget: [number, number, number];
}

export interface Tugas2JsonFormat {
  nama_komponen: string;
  analogi_anak: string;
  cara_kerja_dalamnya: string;
  titik_hotspot: Array<{
    bagian: string;
    koordinat: [number, number, number];
    pesan: string;
  }>;
}

export type StirrerViewMode = 'mechanical-only' | 'wiring-only' | 'full-assembly';

export interface Tugas2ProjectJsonFormat {
  nama_project: string;
  konsep_utama: string;
  mode_tampilan: Array<{
    mode: string;
    pesan: string;
  }>;
  titik_hotspot: Array<{
    bagian: string;
    koordinat: [number, number, number];
    pesan: string;
  }>;
}

export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

// ============================================================================
// HALAMAN 1: LIMIT SWITCH (MICROSWITCH / TOMBOL SENTUH)
// ============================================================================
export const TUGAS_2_JSON_DATA: Tugas2JsonFormat = {
  nama_komponen: "Limit Switch (Tombol Sentuh)",
  analogi_anak:
    "Bayangkan pengubah jalur rel kereta api (wesel) atau palang pintu otomatis! Saat robot belum menyentuh apa-apa, jembatan rel di dalam saklar tersambung ke Jalur Santai (Kaki NC). Begitu robot menabrak tembok dan menekan tuasnya hingga bunyi 'KLIK!', jembatan rel di dalam langsung berpindah ke Jalur Darurat (Kaki NO) untuk memberi tahu otak robot agar berhenti atau berbelok!",
  cara_kerja_dalamnya:
    "Di dalam perut saklar ada pelat pegas logam lentur yang awalnya menghubungkan kaki C (Gerbang Masuk) ke kaki NC. Saat tuas di atasnya ditekan, pegas akan melengkung mengumpulkan tenaga lalu tiba-tiba menjepret berbunyi 'KLIK!' dan pindah menempel ke kaki NO. Karena jembatan logamnya pindah tempat, aliran listrik pun otomatis berpindah jalan dari kaki NC menuju kaki NO!",
  titik_hotspot: [
    {
      bagian: "Tuas Logam",
      koordinat: [0.35, 1.48, 0.0],
      pesan: "Kalau robot nabrak tembok, bagian ini bakal tertekan!"
    },
    {
      bagian: "Kaki COM & NO",
      koordinat: [-0.45, -1.25, 0.0],
      pesan: "Saat tuas tertekan, listrik akan mengalir lewat dua kaki ini."
    },
    {
      bagian: "Pelat Pegas Dalam (C ke NC)",
      koordinat: [0.05, 0.18, 0.0],
      pesan: "Jembatan logam pintar yang menjepret pindah jalur dari kaki NC ke kaki NO saat berbunyi KLIK!"
    },
    {
      bagian: "Kaki NC (Normally Closed)",
      koordinat: [1.1, -1.25, 0.0],
      pesan: "Jalur awal tempat listrik mengalir terus saat tuas belum disentuh sama sekali."
    }
  ]
};

export const EXTENDED_HOTSPOTS: HotspotItem[] = [
  {
    id: "tuas-logam",
    bagian: "Tuas Logam & Roda",
    koordinat: [0.35, 1.48, 0.0],
    pesan: "Kalau robot nabrak tembok, bagian ini bakal tertekan!",
    peran_listrik: "Kumis peraba mekanik yang menekan tombol merah (plunger) di bawahnya.",
    cameraPos: [0.5, 2.4, 3.6],
    cameraTarget: [0.1, 1.1, 0.0]
  },
  {
    id: "kaki-com-no",
    bagian: "Kaki COM & NO",
    koordinat: [-0.45, -1.25, 0.0],
    pesan: "Saat tuas tertekan, listrik akan mengalir lewat dua kaki ini.",
    peran_listrik: "COM (Common) adalah pintu masuk listrik, dan NO (Normally Open) adalah jalur yang baru terbuka saat saklar ditekan.",
    cameraPos: [-0.6, -0.6, 3.8],
    cameraTarget: [-0.35, -0.9, 0.0]
  },
  {
    id: "pelat-pegas",
    bagian: "Pelat Pegas Dalam",
    koordinat: [0.05, 0.18, 0.0],
    pesan: "Jembatan logam pintar yang menjepret pindah jalur dari kaki NC ke kaki NO saat berbunyi KLIK!",
    peran_listrik: "Mekanisme Snap-Action (menjepret cepat) agar perpindahan arus listrik tegas dan tidak ragu-ragu.",
    cameraPos: [0.0, 0.4, 3.1],
    cameraTarget: [0.05, 0.15, 0.0]
  },
  {
    id: "kaki-nc",
    bagian: "Kaki NC (Normally Closed)",
    koordinat: [1.1, -1.25, 0.0],
    pesan: "Jalur awal tempat listrik mengalir terus saat tuas belum disentuh sama sekali.",
    peran_listrik: "NC berarti 'Normalnya Tersambung' — listrik lewat sini saat tombol sedang bebas/dilepas.",
    cameraPos: [1.2, -0.5, 3.8],
    cameraTarget: [0.7, -0.8, 0.0]
  }
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    question: "Saat Limit Switch sedang santai (BELUM ditekan), listrik mengalir dari kaki C (Common) menuju kaki mana?",
    options: [
      "Kaki NC (Normally Closed)",
      "Kaki NO (Normally Open)",
      "Tuas Logam di atas",
      "Tidak mengalir ke mana-mana"
    ],
    correctIndex: 0,
    explanation: "Tepat sekali! NC artinya 'Normally Closed' (Normalnya Tersambung). Jadi sebelum ditekan, pelat logam di dalam menempel ke kaki NC."
  },
  {
    id: 2,
    question: "Apa yang terjadi pada pelat pegas logam di dalam perut saklar saat robot menabrak tembok dan menekan tuasnya?",
    options: [
      "Pelat logam menjepret pindah dari kaki NC ke kaki NO sambil berbunyi 'KLIK!'",
      "Pelat logam meleleh karena panas",
      "Pelat logam keluar dari casing plastik",
      "Pelat logam tetap diam di kaki NC"
    ],
    correctIndex: 0,
    explanation: "Hebat! Layaknya wesel rel kereta api, pegas di dalam langsung menjepret ('snap') dari titik kontak NC di atas ke titik kontak NO di bawah."
  },
  {
    id: 3,
    question: "Kenapa di museum ini kita menggunakan fitur 'Mode X-Ray' (Casing Transparan) pada Limit Switch?",
    options: [
      "Supaya kita bisa mengintip kerja pegas logam di dalam yang aslinya tertutup plastik hitam",
      "Supaya saklarnya bisa terbang di udara",
      "Karena semua saklar di dunia terbuat dari kaca",
      "Supaya listriknya berubah warna jadi pelangi"
    ],
    correctIndex: 0,
    explanation: "Betul! Limit switch asli biasanya dibungkus plastik hitam pekat agar tahan debu. Dengan X-Ray, kita bisa melihat rahasia pegas di dalamnya!"
  }
];

export const THREEJS_STANDALONE_CODE = `// ============================================================================
// HALAMAN 1 - TUGAS 1: KODE THREE.JS GENERATOR — LIMIT SWITCH (MICROSWITCH) 3D
// Mencakup: Casing X-Ray Transparan, 3 Kaki (C, NO, NC), Tuas Logam,
// dan Animasi Snap-Action Pelat Pegas Dalam (C -> NC berpindah ke C -> NO)
// ============================================================================
import * as THREE from 'three';

export function createLimitSwitchModel() {
  const switchGroup = new THREE.Group();
  switchGroup.name = 'LimitSwitch_Microswitch';

  const casingMaterial = new THREE.MeshPhysicalMaterial({
    color: 0x1e293b,
    roughness: 0.25,
    metalness: 0.05,
    transparent: true,
    opacity: 0.28,
    depthWrite: false,
  });

  const silverTerminalMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    metalness: 0.92,
    roughness: 0.2,
  });
  const copperSpringMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    metalness: 0.88,
    roughness: 0.25,
  });

  const casingMesh = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.6, 1.0), casingMaterial);
  casingMesh.renderOrder = 10;
  switchGroup.add(casingMesh);

  const legGeo = new THREE.BoxGeometry(0.18, 1.1, 0.45);
  const legC = new THREE.Mesh(legGeo, silverTerminalMat);
  legC.position.set(-1.05, -1.2, 0);
  const legNO = new THREE.Mesh(legGeo, silverTerminalMat);
  legNO.position.set(0.1, -1.2, 0);
  const legNC = new THREE.Mesh(legGeo, silverTerminalMat);
  legNC.position.set(1.05, -1.2, 0);
  switchGroup.add(legC, legNO, legNC);

  const bladePivot = new THREE.Group();
  bladePivot.position.set(-0.95, 0.08, 0);
  const bladeMesh = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.06, 0.36), copperSpringMat);
  bladeMesh.position.set(0.9, 0, 0);
  bladePivot.add(bladeMesh);
  bladePivot.rotation.z = 0.14;
  switchGroup.add(bladePivot);

  const leverPivot = new THREE.Group();
  leverPivot.position.set(-1.3, 0.92, 0);
  const leverArm = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.08, 0.48), silverTerminalMat);
  leverArm.position.set(1.3, 0.25, 0);
  leverArm.rotation.z = 0.18;
  leverPivot.add(leverArm);
  switchGroup.add(leverPivot);

  function updateSwitchState(pressAmount, xRayOpacity = 0.28) {
    casingMaterial.opacity = xRayOpacity;
    leverPivot.rotation.z = -pressAmount * 0.22;
    const snapped = pressAmount >= 0.55 ? 1 : 0;
    const targetBladeAngle = snapped ? -0.16 : 0.14;
    bladePivot.rotation.z += (targetBladeAngle - bladePivot.rotation.z) * 0.35;
  }

  return { switchGroup, updateSwitchState };
}
`;

// ============================================================================
// HALAMAN 2: GEARBOX MOTOR (TT MOTOR / DINAMO KUNING ROBOT MOBIL)
// ============================================================================
export const GEARBOX_TUGAS_2_JSON_DATA: Tugas2JsonFormat = {
  nama_komponen: "Gearbox (Kotak Roda Gigi)",
  analogi_anak:
    "Ini ibarat gigi di sepeda balapmu. Saat kamu oper gigi untuk nanjak, gowesan jadi pelan tapi terasa jauh lebih kuat!",
  cara_kerja_dalamnya:
    "Dinamo itu putarannya sangat cepat tapi tenaganya kecil. Dengan bantuan roda gigi kecil yang menggerakkan roda gigi besar, putaran dinamo diperlambat agar robot punya tenaga besar untuk bergerak maju atau menanjak.",
  titik_hotspot: [
    {
      bagian: "Gigi Kecil (Dekat Dinamo)",
      koordinat: [-0.42, 0.0, 0.0],
      pesan: "Berputar sangat cepat mengikuti dinamo!"
    },
    {
      bagian: "Gigi Besar (As Roda)",
      koordinat: [1.18, -0.02, 0.0],
      pesan: "Berputar lebih lambat, tapi tenaganya super kuat untuk menggerakkan ban robot."
    },
    {
      bagian: "Dinamo DC & Sabuk Bening",
      koordinat: [-1.85, 0.0, 0.0],
      pesan: "Jantung pemutar berkecepatan tinggi yang diikat sabuk plastik bening di bagian belakang!"
    },
    {
      bagian: "Poros Putih (As Roda)",
      koordinat: [1.18, -0.02, 1.05],
      pesan: "Poros putih pipih yang menonjol keluar dari kotak kuning untuk memasang ban mobil robot!"
    }
  ]
};

export const GEARBOX_EXTENDED_HOTSPOTS: HotspotItem[] = [
  {
    id: "gigi-kecil",
    bagian: "Gigi Kecil (Dekat Dinamo)",
    koordinat: [-0.42, 0.0, 0.0],
    pesan: "Berputar sangat cepat mengikuti dinamo!",
    peran_listrik: "Roda gigi kecil pertama di dalam kotak kuning yang langsung diputar oleh poros dinamo belakang.",
    cameraPos: [-0.65, 0.65, 3.1],
    cameraTarget: [-0.42, 0.0, 0.0]
  },
  {
    id: "gigi-besar",
    bagian: "Gigi Besar (As Roda)",
    koordinat: [1.18, -0.02, 0.0],
    pesan: "Berputar lebih lambat, tapi tenaganya super kuat untuk menggerakkan ban robot.",
    peran_listrik: "Roda gigi utama dengan rasio reduksi 1:48 yang mengubah putaran cepat menjadi tenaga dorong besar.",
    cameraPos: [1.25, 0.65, 3.2],
    cameraTarget: [1.05, 0.0, 0.0]
  },
  {
    id: "dinamo-belakang",
    bagian: "Dinamo DC & Sabuk Bening",
    koordinat: [-1.85, 0.0, 0.0],
    pesan: "Jantung pemutar berkecepatan tinggi yang diikat sabuk plastik bening di bagian belakang!",
    peran_listrik: "Dinamo tipe 130 dengan tutup belakang hitam, telinga solder tembaga, dan pengikat plastik transparan.",
    cameraPos: [-2.35, 0.85, 3.3],
    cameraTarget: [-1.65, 0.0, 0.0]
  },
  {
    id: "poros-putih",
    bagian: "Poros Putih (As Roda)",
    koordinat: [1.18, -0.02, 1.05],
    pesan: "Poros putih pipih yang menonjol keluar dari kotak kuning untuk memasang ban mobil robot!",
    peran_listrik: "Poros ganda berbentuk pipih di dua sisi (Double-D) agar ban robot terkunci rapat dan tidak selip.",
    cameraPos: [1.85, 0.75, 3.3],
    cameraTarget: [1.18, -0.02, 0.45]
  }
];

export const GEARBOX_QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    question: "Kenapa mobil robot tidak langsung memasang ban di dinamo kecil tanpa Gearbox kuning?",
    options: [
      "Karena putaran dinamo terlalu cepat tapi tenaganya lemah, sehingga mobil tidak kuat jalan atau nanjak",
      "Karena dinamo kecil tidak bisa berputar sama sekali",
      "Supaya mobil robot terlihat lebih berat saja",
      "Karena warna kuning membuat baterai tidak pernah habis"
    ],
    correctIndex: 0,
    explanation: "Pintar! Dinamo asli berputar super cepat tapi tenaganya kecil. Gearbox memperlambat putaran itu dan mengubahnya menjadi tenaga dorong yang kuat!"
  },
  {
    id: 2,
    question: "Di dalam Gearbox kuning, manakah yang berputar PALING CEPAT saat dinamo dinyalakan?",
    options: [
      "Gigi Kecil yang menempel langsung di dekat dinamo",
      "Gigi Besar yang menempel di as roda depan",
      "Casing plastik kuningnya",
      "Baut pengikat di luar kotak"
    ],
    correctIndex: 0,
    explanation: "Tepat! Gigi kecil (pinion) langsung diputar oleh poros dinamo sehingga berputar paling kencang sebelum memutar gigi yang lebih besar."
  },
  {
    id: 3,
    question: "Apa yang terjadi saat Gigi Kecil memutar Gigi Besar di as roda utama?",
    options: [
      "Putaran as roda menjadi lebih lambat dan stabil, tapi tenaganya jadi super kuat seperti gigi sepeda saat nanjak!",
      "Putaran as roda menjadi seribu kali lebih cepat",
      "Roda gigi berubah menjadi cair",
      "Dinamo belakang berhenti berputar"
    ],
    correctIndex: 0,
    explanation: "Seratus untukmu! Sama seperti saat kamu oper gigi ringan di sepeda untuk menanjak: putaran roda lebih pelan, tapi tenaganya kuat sekali!"
  }
];

export const GEARBOX_THREEJS_STANDALONE_CODE = `// ============================================================================
// HALAMAN 2 - TUGAS 1: KODE THREE.JS GENERATOR — TT MOTOR GEARBOX (DINAMO KUNING)
// Mencakup: Dinamo Kecil Belakang, Casing Kuning Memanjang (Mode X-Ray Opacity 0.3),
// Susunan Roda Gigi Putih (Gigi Kecil -> Gigi Besar), Poros As Roda Putih, & Animasi
// ============================================================================
import * as THREE from 'three';

export function createTTMotorGearboxModel() {
  const gearboxGroup = new THREE.Group();
  gearboxGroup.name = 'TT_Motor_Gearbox_3D';

  const yellowCasingMat = new THREE.MeshPhysicalMaterial({
    color: 0xffd000,
    roughness: 0.28,
    transparent: true,
    opacity: 0.3, // Mode X-Ray default 0.3
    depthWrite: false,
  });

  const whiteGearMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.3,
  });

  const yellowBox = new THREE.Mesh(
    new THREE.BoxGeometry(2.54, 1.48, 1.04),
    yellowCasingMat
  );
  yellowBox.position.set(0.49, 0, 0);
  gearboxGroup.add(yellowBox);

  const motorCan = new THREE.Mesh(
    new THREE.CylinderGeometry(0.58, 0.58, 1.3, 32),
    new THREE.MeshStandardMaterial({ color: 0xd1d5db, metalness: 0.88, roughness: 0.25 })
  );
  motorCan.rotation.z = Math.PI / 2;
  motorCan.position.set(-1.5, 0, 0);
  gearboxGroup.add(motorCan);

  const smallGear = new THREE.Mesh(
    new THREE.CylinderGeometry(0.23, 0.23, 0.26, 16),
    whiteGearMat
  );
  smallGear.rotation.x = Math.PI / 2;
  smallGear.position.set(-0.42, 0, 0);
  gearboxGroup.add(smallGear);

  const largeGear = new THREE.Mesh(
    new THREE.CylinderGeometry(0.51, 0.51, 0.26, 28),
    whiteGearMat
  );
  largeGear.rotation.x = Math.PI / 2;
  largeGear.position.set(1.18, -0.02, 0);
  gearboxGroup.add(largeGear);

  const whiteShaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.18, 2.68, 24),
    whiteGearMat
  );
  whiteShaft.rotation.x = Math.PI / 2;
  whiteShaft.position.set(1.18, -0.02, 0);
  gearboxGroup.add(whiteShaft);

  function updateGearbox(dt, isPlaying = true, xRayOpacity = 0.3) {
    yellowCasingMat.opacity = xRayOpacity;
    if (!isPlaying) return;
    const fastSpeed = 24.0;
    smallGear.rotation.y -= fastSpeed * dt;
    largeGear.rotation.y -= (fastSpeed / 18) * dt;
    whiteShaft.rotation.y -= (fastSpeed / 18) * dt;
  }

  return { gearboxGroup, updateGearbox };
}
`;

// ============================================================================
// HALAMAN 3: BATERAI AA (2 BUAH) & TEMPAT BATERAI (BATTERY HOLDER + SAKLAR ON/OFF)
// ============================================================================
export const BATTERY_TUGAS_2_JSON_DATA: Tugas2JsonFormat = {
  nama_komponen: "Baterai & Tempat Baterai",
  analogi_anak:
    "Baterai ini ibarat toren air raksasa untuk robotmu, dan kabel-kabelnya adalah pipa airnya!",
  cara_kerja_dalamnya:
    "Listrik selalu mengalir memutar. Tenaga listrik keluar dari kabel merah (positif), berjalan menghidupkan robot, lalu harus pulang kembali ke baterai lewat kabel hitam (negatif) agar alatnya bisa terus menyala.",
  titik_hotspot: [
    {
      bagian: "Ujung Baterai (+)",
      koordinat: [1.02, 0.14, 0.44],
      pesan: "Kutub Positif! Ujung yang ada tonjolannya ini adalah pintu keluar untuk tenaga listrik."
    },
    {
      bagian: "Pegas Besi di Holder",
      koordinat: [-1.18, 0.14, 0.44],
      pesan: "Per ini bertugas mendorong baterai agar menempel kuat dan listriknya tidak putus."
    },
    {
      bagian: "Ujung Datar Baterai (-)",
      koordinat: [-0.95, 0.14, 0.44],
      pesan: "Kutub Negatif! Bagian belakang baterai yang rata dan menempel langsung pada pegas besi."
    },
    {
      bagian: "Saklar ON/OFF & Kabel Merah-Hitam",
      koordinat: [1.62, 0.1, 0.0],
      pesan: "Saat saklar digeser ke ON, tenaga listrik mengalir keluar lewat pipa kabel merah dan pulang lewat kabel hitam!"
    }
  ]
};

export const BATTERY_EXTENDED_HOTSPOTS: HotspotItem[] = [
  {
    id: "ujung-positif",
    bagian: "Ujung Baterai (+)",
    koordinat: [1.02, 0.14, 0.44],
    pesan: "Kutub Positif! Ujung yang ada tonjolannya ini adalah pintu keluar untuk tenaga listrik.",
    peran_listrik: "Memiliki kepala logam menonjol (button cap) yang menyalurkan arus positif menuju kabel merah.",
    cameraPos: [1.55, 1.35, 2.75],
    cameraTarget: [0.85, 0.15, 0.4]
  },
  {
    id: "pegas-holder",
    bagian: "Pegas Besi di Holder",
    koordinat: [-1.18, 0.14, 0.44],
    pesan: "Per ini bertugas mendorong baterai agar menempel kuat dan listriknya tidak putus.",
    peran_listrik: "Pegas spiral logam konduktor yang menekan bagian datar (Kutub Negatif) baterai agar tidak longgar saat robot berjalan.",
    cameraPos: [-1.75, 1.45, 2.75],
    cameraTarget: [-1.05, 0.15, 0.4]
  },
  {
    id: "ujung-negatif",
    bagian: "Ujung Datar Baterai (-)",
    koordinat: [-0.95, 0.14, 0.44],
    pesan: "Kutub Negatif! Bagian belakang baterai yang rata dan menempel langsung pada pegas besi.",
    peran_listrik: "Pintu masuk kembalinya arus listrik setelah selesai menghidupkan komponen robot.",
    cameraPos: [-1.45, 1.35, 2.85],
    cameraTarget: [-0.85, 0.15, 0.35]
  },
  {
    id: "kabel-merah-hitam",
    bagian: "Saklar ON & Kabel Merah-Hitam",
    koordinat: [1.62, 0.1, 0.0],
    pesan: "Saat saklar digeser ke ON, tenaga listrik mengalir keluar lewat pipa kabel merah dan pulang lewat kabel hitam!",
    peran_listrik: "Kabel Merah membawa arus keluar dari kutub Positif (+), sedangkan Kabel Hitam membawa arus pulang ke kutub Negatif (-).",
    cameraPos: [2.45, 1.45, 3.3],
    cameraTarget: [1.65, 0.05, 0.0]
  }
];

export const BATTERY_QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    question: "Bagaimana cara membedakan ujung Kutub Positif (+) dan Kutub Negatif (-) pada baterai AA?",
    options: [
      "Kutub Positif (+) punya tonjolan kecil di ujungnya, sedangkan Kutub Negatif (-) bagian ujungnya datar/rata",
      "Kutub Positif (+) bentuknya segitiga, sedangkan Kutub Negatif (-) bentuknya kotak",
      "Kedua ujung baterai bentuknya sama persis",
      "Kutub Positif (+) adalah bagian yang dipasang di pegas per"
    ],
    correctIndex: 0,
    explanation: "Tepat sekali! Ujung baterai yang ada tonjolannya adalah Kutub Positif (+), sedangkan ujung yang rata/datar adalah Kutub Negatif (-)."
  },
  {
    id: 2,
    question: "Apa fungsi Pegas Besi (Per) yang ada di dalam wadah tempat baterai (Battery Holder)?",
    options: [
      "Mendorong bagian datar baterai (Kutub Negatif) agar menempel kuat dan aliran listrik tidak putus",
      "Untuk melontarkan baterai ke udara seperti ketapel",
      "Hanya sebagai hiasan supaya wadah terlihat penuh",
      "Untuk mendinginkan baterai saat kepanasan"
    ],
    correctIndex: 0,
    explanation: "Hebat! Pegas besi menjaga baterai tetap terjepit rapat pada kontak logam sekaligus menjadi penghantar di sisi Kutub Negatif (-)."
  },
  {
    id: 3,
    question: "Saat saklar digeser ke posisi 'ON', bagaimana perjalanan aliran listrik pada kabel merah dan hitam?",
    options: [
      "Keluar dari ujung positif (+) lewat kabel merah, menyalakan robot, lalu pulang kembali lewat kabel hitam ke kutub negatif (-)",
      "Keluar lewat kabel merah dan kabel hitam bersamaan lalu hilang di udara",
      "Hanya mengalir di kabel merah saja tanpa perlu kabel hitam",
      "Diam di dalam baterai tidak bergerak ke mana-mana"
    ],
    correctIndex: 0,
    explanation: "Seratus! Listrik selalu mengalir memutar dalam rangkaian tertutup: berangkat lewat kabel merah (+) dan pulang kembali lewat kabel hitam (-)."
  }
];

export const BATTERY_THREEJS_STANDALONE_CODE = `// ============================================================================
// HALAMAN 3 - TUGAS 1: KODE THREE.JS GENERATOR — 2x BATERAI AA & BATTERY HOLDER
// ============================================================================
import * as THREE from 'three';

export function createBatteryHolderModel() {
  const holderGroup = new THREE.Group();
  holderGroup.name = 'AA_Battery_Holder_3D';

  const blackPlasticMat = new THREE.MeshStandardMaterial({
    color: 0x18181b,
    roughness: 0.45,
    metalness: 0.08,
  });
  const baseTray = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.14, 1.85), blackPlasticMat);
  baseTray.position.y = -0.28;
  holderGroup.add(baseTray);

  function createAABattery(zPos, pointPositiveRight) {
    const batGroup = new THREE.Group();
    batGroup.position.set(0, 0.14, zPos);
    if (!pointPositiveRight) batGroup.rotation.y = Math.PI;

    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.34, 0.34, 1.88, 32),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.4, roughness: 0.3 })
    );
    body.rotation.z = Math.PI / 2;
    batGroup.add(body);

    const posPip = new THREE.Mesh(
      new THREE.CylinderGeometry(0.13, 0.13, 0.12, 24),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.9, roughness: 0.2 })
    );
    posPip.rotation.z = Math.PI / 2;
    posPip.position.x = 0.98;
    batGroup.add(posPip);

    return batGroup;
  }

  holderGroup.add(createAABattery(0.44, true));
  holderGroup.add(createAABattery(-0.44, false));

  return { holderGroup };
}
`;

// ============================================================================
// HALAMAN 4: BREADBOARD (PAPAN RANGKAIAN HALF-SIZE / PAPAN AJAIB)
// ============================================================================
export const BREADBOARD_TUGAS_2_JSON_DATA: Tugas2JsonFormat = {
  nama_komponen: "Breadboard (Papan Ajaib)",
  analogi_anak:
    "Ini adalah papan lego khusus untuk listrik! Di dalamnya ada 'jalan tol rahasia' tersembunyi yang menyambungkan kabel tanpa perlu dipelintir atau disolder.",
  cara_kerja_dalamnya:
    "Kalau plastiknya dibuka, kamu akan melihat banyak lempengan besi. Besi panjang di pinggir adalah jalur utama untuk baterai, sedangkan besi-besi pendek di tengah adalah jalur khusus untuk menghubungkan antar komponen.",
  titik_hotspot: [
    {
      bagian: "Jalur Pinggir (Merah/Biru)",
      koordinat: [0.0, 0.12, 1.08],
      pesan: "Ini adalah jalan tol utama untuk Baterai! Listrik mengalir lurus dari ujung ke ujung."
    },
    {
      bagian: "Jalur Tengah",
      koordinat: [-0.26, 0.12, 0.42],
      pesan: "Ini jalan perumahan. Cuma 5 lubang yang saling nyambung untuk pasang lampu atau dinamo."
    },
    {
      bagian: "Parit Pemisah Tengah",
      koordinat: [0.0, 0.12, 0.0],
      pesan: "Jurang pemisah! Listrik dari 5 lubang atas tidak akan menyeberang ke 5 lubang bawah kecuali diberi jembatan kabel."
    },
    {
      bagian: "Penjepit Logam Dalam (X-Ray)",
      koordinat: [0.78, -0.02, -0.42],
      pesan: "Saat plastik putihnya dipudarkan (X-Ray), terlihat cakar logam yang siap menggigit kaki komponen yang ditancapkan!"
    }
  ]
};

export const BREADBOARD_EXTENDED_HOTSPOTS: HotspotItem[] = [
  {
    id: "jalur-pinggir",
    bagian: "Jalur Pinggir (Merah/Biru)",
    koordinat: [0.0, 0.12, 1.08],
    pesan: "Ini adalah jalan tol utama untuk Baterai! Listrik mengalir lurus dari ujung ke ujung.",
    peran_listrik: "Disebut Power Rail (+ Merah dan - Biru): 1 lempengan logam panjang yang menyambungkan semua lubang dari kiri ke kanan.",
    cameraPos: [0.0, 2.25, 3.35],
    cameraTarget: [0.0, 0.0, 0.85]
  },
  {
    id: "jalur-tengah",
    bagian: "Jalur Tengah (5 Lubang)",
    koordinat: [-0.26, 0.12, 0.42],
    pesan: "Ini jalan perumahan. Cuma 5 lubang yang saling nyambung untuk pasang lampu atau dinamo.",
    peran_listrik: "Disebut Terminal Strip: lempengan logam pendek vertikal (baris a-b-c-d-e atau f-g-h-i-j) yang menyambungkan 5 lubang sebaris.",
    cameraPos: [-0.35, 2.15, 2.75],
    cameraTarget: [-0.26, 0.0, 0.3]
  },
  {
    id: "parit-tengah",
    bagian: "Parit Pemisah Tengah",
    koordinat: [0.0, 0.12, 0.0],
    pesan: "Jurang pemisah! Listrik dari 5 lubang atas tidak akan menyeberang ke 5 lubang bawah kecuali diberi jembatan kabel.",
    peran_listrik: "Memisahkan pelat logam kelompok atas (a-e) dan kelompok bawah (f-j) agar chip IC atau tombol tidak korslet.",
    cameraPos: [0.65, 2.1, 2.85],
    cameraTarget: [0.0, 0.0, 0.0]
  },
  {
    id: "klip-logam-dalam",
    bagian: "Klip Logam Dalam (X-Ray)",
    koordinat: [0.78, -0.02, -0.42],
    pesan: "Saat plastik putihnya dipudarkan (X-Ray), terlihat cakar logam yang siap menggigit kaki komponen yang ditancapkan!",
    peran_listrik: "Penjepit pegas berbahan nikel-perunggu di bawah setiap lubang yang menghantarkan listrik tanpa perlu disolder.",
    cameraPos: [1.35, 1.65, 2.45],
    cameraTarget: [0.65, -0.05, -0.35]
  }
];

export const BREADBOARD_QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    question: "Bagaimana arah sambungan lempengan besi di bagian 'Jalur Pinggir' yang bergaris Merah (+) dan Biru (-)?",
    options: [
      "Menyambung lurus memanjang dari ujung kiri sampai ujung kanan seperti jalan tol utama!",
      "Menyambung pendek cuma 2 lubang saja",
      "Menyambung zig-zag dari atas ke bawah",
      "Tidak ada lempengan besi di bawah garis merah dan biru"
    ],
    correctIndex: 0,
    explanation: "Betul sekali! Jalur pinggir (Power Rail) memiliki lempengan logam panjang dari ujung ke ujung untuk menyalurkan listrik dari baterai."
  },
  {
    id: 2,
    question: "Di bagian 'Jalur Tengah' (jalan perumahan), berapa banyak lubang yang saling terhubung dalam satu lempengan besi pendek vertikal?",
    options: [
      "5 lubang yang berjajar vertikal (A-B-C-D-E atau F-G-H-I-J)",
      "100 lubang sekaligus",
      "Hanya 1 lubang sendirian",
      "Semua lubang di seluruh papan menyatu"
    ],
    correctIndex: 0,
    explanation: "Pintar! Setiap lempengan pendek di tengah hanya menghubungkan 5 lubang dalam satu kolom vertikal supaya kamu bisa merakit komponen dengan rapi."
  },
  {
    id: 3,
    question: "Kenapa Breadboard dijuluki 'Papan Lego Listrik' yang aman untuk anak SD?",
    options: [
      "Karena kita cukup menancapkan kaki komponen dan kabel ke lubangnya tanpa perlu alat solder yang panas!",
      "Karena papannya terbuat dari coklat yang bisa dimakan",
      "Karena papannya bisa menyala sendiri tanpa baterai",
      "Karena kabelnya harus ditempel pakai lem kertas"
    ],
    correctIndex: 0,
    explanation: "Seratus! Di bawah setiap lubang ada klip penjepit logam yang otomatis memegang kaki lampu, resistor, atau kabel jumper dengan erat."
  }
];

export const BREADBOARD_THREEJS_STANDALONE_CODE = `// ============================================================================
// HALAMAN 4 - TUGAS 1: KODE THREE.JS GENERATOR — BREADBOARD (HALF-SIZE) 3D
// Mencakup: Casing Putih Berlubang + Garis Merah/Biru, Mode X-Ray (Opacity 0.1),
// Pelat Logam Panjang (Power Rail + / -) & Pelat Pendek 5 Lubang (Vertikal),
// serta Interaksi Hover Glowing pada Jalur yang Saling Terhubung!
// ============================================================================
import * as THREE from 'three';

export function createBreadboardModel() {
  const breadboardGroup = new THREE.Group();
  breadboardGroup.name = 'Breadboard_HalfSize_3D';

  // 1. Casing Plastik Putih Atas (Mendukung Mode X-Ray Opacity 0.1 - 1.0)
  const whiteShellMat = new THREE.MeshPhysicalMaterial({
    color: 0xf8fafc,
    roughness: 0.25,
    transparent: true,
    opacity: 0.15, // Mode X-Ray default memperlihatkan pelat logam di dalam
    depthWrite: false,
  });

  const topShell = new THREE.Mesh(
    new THREE.BoxGeometry(4.2, 0.22, 2.7),
    whiteShellMat
  );
  topShell.position.y = 0.08;
  topShell.renderOrder = 10;
  breadboardGroup.add(topShell);

  // 2. Pelat Logam Panjang di Pinggir (Jalur Power + Merah & - Biru)
  const powerRails = [];
  const railZPositions = [-1.14, -0.94, 0.94, 1.14];
  railZPositions.forEach((zPos, idx) => {
    const mat = new THREE.MeshStandardMaterial({
      color: 0xd97706,
      metalness: 0.88,
      roughness: 0.22,
    });
    const railMesh = new THREE.Mesh(new THREE.BoxGeometry(3.65, 0.12, 0.11), mat);
    railMesh.position.set(0, -0.02, zPos);
    railMesh.userData = { stripId: 'power-rail-' + idx };
    breadboardGroup.add(railMesh);
    powerRails.push(railMesh);
  });

  // 3. Pelat Logam Pendek 5 Lubang Berjajar Vertikal di Tengah
  const terminalStrips = [];
  const cols = 15;
  for (let c = 0; c < cols; c++) {
    const xPos = (c - (cols - 1) / 2) * 0.25;
    for (const bankZ of [-0.44, 0.44]) {
      const mat = new THREE.MeshStandardMaterial({
        color: 0xcbd5e1,
        metalness: 0.9,
        roughness: 0.2,
      });
      const stripMesh = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.62), mat);
      stripMesh.position.set(xPos, -0.02, bankZ);
      stripMesh.userData = { stripId: \`col-\${c}-\${bankZ > 0 ? 'bottom' : 'top'}\` };
      breadboardGroup.add(stripMesh);
      terminalStrips.push(stripMesh);
    }
  }

  // 4. Fungsi Hover Glowing: Menyalakan Pelat Logam yang Berada di Jalur yang Sama
  function highlightConnectedStrip(hoveredStripId) {
    [...powerRails, ...terminalStrips].forEach((mesh) => {
      const isHovered = mesh.userData.stripId === hoveredStripId;
      mesh.material.emissive.setHex(isHovered ? 0x10b981 : 0x000000);
      mesh.material.emissiveIntensity = isHovered ? 1.2 : 0.0;
    });
  }

  return { breadboardGroup, highlightConnectedStrip };
}
`;

// ============================================================================
// HALAMAN 5: TERMINAL SAMBUNGAN KABEL TIPE TEKAN (CH-2 QUICK WIRE CONNECTOR)
// ============================================================================

export const CONNECTOR_TUGAS_2_JSON_DATA: Tugas2JsonFormat = {
  nama_komponen: 'Terminal Kabel (Penjepit Putih)',
  analogi_anak:
    'Terminal ini seperti jembatan rahasia yang dijaga oleh robot bermulut kuat! Saat kamu menekan kepalanya, mulutnya terbuka. Saat dilepas, ia akan menggigit kabelmu erat-erat.',
  cara_kerja_dalamnya:
    'Di dalam kotak plastik putih ini terdapat lempengan besi penjepit. Besi ini bertugas sebagai jembatan penyeberangan agar listrik dari kabel sebelah kiri bisa jalan menyeberang ke kabel sebelah kanan tanpa membuat tanganmu kesetrum.',
  titik_hotspot: [
    {
      bagian: 'Tombol Tekan Atas',
      koordinat: [0.0, 0.58, 0.58],
      pesan: "Tekan bagian ini untuk membuka 'mulut' jepitan di dalamnya!"
    },
    {
      bagian: 'Besi Penjepit (Di Dalam)',
      koordinat: [0.0, 0.04, 0.58],
      pesan: 'Jembatan besi ini bertugas menggigit serabut kabel agar listrik tersambung sempurna.'
    }
  ]
};

export const CONNECTOR_EXTENDED_HOTSPOTS: HotspotItem[] = [
  {
    id: 'tombol-tekan-atas',
    bagian: 'Tombol Tekan Atas',
    koordinat: [0.0, 0.58, 0.58],
    pesan: "Tekan bagian ini untuk membuka 'mulut' jepitan di dalamnya!",
    peran_listrik:
      'Tuas pipih putih di bagian atas (2 jalur) yang saat ditekan akan mendorong pegas baja di dalam agar membuka mulut penjepit kabel.',
    cameraPos: [0.25, 2.25, 3.15],
    cameraTarget: [0.0, 0.35, 0.2]
  },
  {
    id: 'besi-penjepit-dalam',
    bagian: 'Besi Penjepit (Di Dalam)',
    koordinat: [0.0, 0.04, 0.58],
    pesan: 'Jembatan besi ini bertugas menggigit serabut kabel agar listrik tersambung sempurna.',
    peran_listrik:
      'Terbuat dari pelat tembaga penghantar dan pegas pisau baja yang melengkung. Saat tombol dilepas, pegas ini langsung menggigit serabut tembaga kabel kiri dan kanan.',
    cameraPos: [0.15, 0.95, 3.25],
    cameraTarget: [0.0, 0.05, 0.45]
  },
  {
    id: 'lubang-samping-kabel',
    bagian: 'Lubang Masuk & Serabut Tembaga',
    koordinat: [-1.18, 0.02, 0.58],
    pesan: 'Masukkan ujung serabut tembaga kabel ke lubang samping ini saat tombol atas sedang ditekan!',
    peran_listrik:
      'Terowongan pelindung di sisi kiri dan kanan yang memastikan ujung kabel tembaga masuk tepat ke bawah mulut pegas penjepit tanpa menyentuh jari kita.',
    cameraPos: [-2.45, 1.15, 2.55],
    cameraTarget: [-0.95, 0.05, 0.35]
  },
  {
    id: 'kabel-merah-kuning',
    bagian: 'Kabel Merah & Kabel Kuning',
    koordinat: [1.65, 0.02, -0.58],
    pesan: 'Kabel merah di jalur 1 dan kabel kuning di jalur 2 tersambung rapi tanpa perlu isolasi atau solder!',
    peran_listrik:
      'Karena ada 2 jalur terpisah di dalam terminal CH-2, kabel merah dan kabel kuning punya jembatan masing-masing sehingga tidak akan korsleting.',
    cameraPos: [2.55, 1.35, 2.65],
    cameraTarget: [0.85, 0.05, 0.0]
  }
];

export const CONNECTOR_QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    question:
      'Bagaimana cara memasukkan ujung kabel ke dalam Terminal Kabel (Penjepit Putih) dengan mudah?',
    options: [
      'Langsung didorong paksa tanpa menekan apa-apa',
      'Tekan tombol pipih di atasnya dulu agar mulut pegas besi di dalam terbuka, lalu masukkan kabel dan lepas tombolnya',
      'Harus dibakar dulu pakai korek api',
      'Harus diolesi lem kertas di bagian luarnya'
    ],
    correctIndex: 1,
    explanation:
      'Tepat sekali! Saat tombol atas ditekan, pegas besi di dalam merenggang (membuka mulutnya) sehingga serabut kabel bisa meluncur masuk dengan mulus.'
  },
  {
    id: 2,
    question:
      'Apa yang terjadi pada pegas besi di dalam terminal saat kamu MELEPAS tombol tekan di atasnya?',
    options: [
      'Pegas besi menutup kembali dan menggigit serabut tembaga kabel erat-erat agar tidak lepas',
      'Kabel akan otomatis terlempar keluar dari lubang',
      'Listrik akan berhenti mengalir selamanya',
      'Casing plastik putih berubah menjadi besi'
    ],
    correctIndex: 0,
    explanation:
      'Hebat! Begitu tombol dilepas, pegas baja langsung menjepit serabut tembaga kabel ke jembatan penghantar sehingga listrik mengalir lancar.'
  },
  {
    id: 3,
    question:
      'Kenapa menyambung kabel memakai Terminal Penjepit Putih ini jauh lebih aman untuk anak SD daripada memelintir kabel telanjang?',
    options: [
      'Karena terminal ini bisa membuat baterai tidak pernah habis',
      'Karena jembatan besinya tersembunyi rapat di dalam rumah plastik putih sehingga jari kita aman dan kabel tidak mudah lepas',
      'Karena kabelnya tidak memiliki serabut tembaga',
      'Karena hanya bekerja di dalam air'
    ],
    correctIndex: 1,
    explanation:
      'Betul! Casing plastik putih melindungi jembatan besi di dalamnya agar tidak tersentuh tangan dan mencegah kedua kabel bersentuhan (korsleting).'
  }
];

export const CONNECTOR_THREEJS_STANDALONE_CODE = `// ============================================================================
// TUGAS 1: KODE THREE.JS GENERATOR — TERMINAL SAMBUNGAN KABEL TIPE TEKAN (CH-2)
// Mencakup: Casing Putih 2-Pin (Mode X-Ray Opacity 0.2), 2 Tombol Pipih Atas,
// Jembatan Pegas Logam di Dalam, Kabel Merah & Kuning + Animasi Jepit Serabut
// ============================================================================
import * as THREE from 'three';

export function createQuickWireConnectorModel() {
  const connectorGroup = new THREE.Group();
  connectorGroup.name = 'CH2_Quick_Wire_Connector_3D';

  // 1. Material Casing Plastik Putih (Mendukung Mode X-Ray Opacity 0.2)
  const whiteHousingMat = new THREE.MeshPhysicalMaterial({
    color: 0xf8fafc,
    roughness: 0.25,
    transparent: true,
    opacity: 0.2, // Mode X-Ray default memperlihatkan pegas penjepit di dalam
    depthWrite: false,
  });

  const buttonMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.3,
  });

  const springSteelMat = new THREE.MeshStandardMaterial({
    color: 0xd4d4d8,
    metalness: 0.92,
    roughness: 0.18,
  });

  const copperBridgeMat = new THREE.MeshStandardMaterial({
    color: 0xd97706,
    metalness: 0.88,
    roughness: 0.22,
  });

  // 2. Buat 2 Kanal Terminal (Z = -0.58 untuk Kabel Merah, Z = +0.58 untuk Kabel Kuning)
  const channels = [-0.58, 0.58];
  const topButtons = [];
  const springJaws = [];

  channels.forEach((zPos, idx) => {
    // Kotak Terowongan Plastik Putih
    const bodyBox = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.72, 0.78), whiteHousingMat);
    bodyBox.position.set(0, 0, zPos);
    connectorGroup.add(bodyBox);

    // Jembatan Tembaga Penghubung Lubang Kiri ke Kanan
    const bridgeBar = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.06, 0.38), copperBridgeMat);
    bridgeBar.position.set(0, -0.14, zPos);
    connectorGroup.add(bridgeBar);

    // Pegas Pisau Penjepit Kiri & Kanan
    const leftJaw = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.04, 0.34), springSteelMat);
    leftJaw.position.set(-0.48, 0.02, zPos);
    leftJaw.rotation.z = -0.18; // Posisi awal menutup/menjepit
    connectorGroup.add(leftJaw);

    const rightJaw = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.04, 0.34), springSteelMat);
    rightJaw.position.set(0.48, 0.02, zPos);
    rightJaw.rotation.z = 0.18;
    connectorGroup.add(rightJaw);
    springJaws.push({ leftJaw, rightJaw });

    // Tombol Tekan Pipih di Bagian Atas (Tuas Tekan)
    const topButton = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.16, 0.62), buttonMat);
    topButton.position.set(0, 0.48, zPos);
    connectorGroup.add(topButton);
    topButtons.push(topButton);
  });

  // 3. Animasi: Tekan Tombol -> Pegas Merenggang -> Kabel Masuk -> Lepas & Jepit!
  function updateClampAnimation(pressAmount, wireSlideAmount) {
    // pressAmount: 0 (Dilepas/Menjepit) -> 1 (Ditekan/Terbuka)
    topButtons.forEach((btn) => {
      btn.position.y = 0.48 - pressAmount * 0.14;
    });
    springJaws.forEach(({ leftJaw, rightJaw }) => {
      leftJaw.rotation.z = -0.18 + pressAmount * 0.38; // Merenggang saat ditekan
      rightJaw.rotation.z = 0.18 - pressAmount * 0.38;
    });
  }

  return { connectorGroup, updateClampAnimation };
}
`;

// ============================================================================
// HALAMAN 6 (FINAL PROJECT): MESIN PENGADUK OTOMATIS (KELAS 3-4 SD)
// ============================================================================

export const STIRRER_TUGAS_2_JSON_DATA: Tugas2ProjectJsonFormat = {
  nama_project: 'Mesin Pengaduk Otomatis',
  konsep_utama:
    'Mesin ini punya tulang rangka yang kuat dan aliran listrik yang aman dengan dua penjaga pintu!',
  mode_tampilan: [
    {
      mode: 'Kerangka Saja',
      pesan:
        'Ini adalah tubuh mesinmu, disusun dari stik es krim agar bisa berdiri tegak menahan dinamo.'
    },
    {
      mode: 'Jalur Kabel',
      pesan:
        'Ini adalah urat nadi mesinmu! Perhatikan bagaimana listrik mengalir dari baterai, melewati terminal putih dan dua tombol saklar, menuju dinamo.'
    },
    {
      mode: 'Rakitan Utuh',
      pesan:
        'Gabungan tubuh dan tenaga listrik! Ayo tutup atap mesinnya untuk menekan limit switch dan mulai mengaduk.'
    }
  ],
  titik_hotspot: [
    {
      bagian: 'Limit Switch di Tutup',
      koordinat: [0.0, 1.32, 0.86],
      pesan: 'Tombol pengaman! Cuma menyala kalau tertindih oleh tutup mesin.'
    },
    {
      bagian: 'Terminal Kabel Putih',
      koordinat: [1.02, 0.25, 0.58],
      pesan:
        'Jembatan rahasia tempat kabel-kabel bertemu tanpa harus dipelintir pakai tangan.'
    }
  ]
};

export const STIRRER_EXTENDED_HOTSPOTS: HotspotItem[] = [
  {
    id: 'limit-switch-tutup',
    bagian: 'Limit Switch di Tutup',
    koordinat: [0.0, 1.32, 0.86],
    pesan: 'Tombol pengaman! Cuma menyala kalau tertindih oleh tutup mesin.',
    peran_listrik:
      'Penjaga Pintu Listrik Ke-2: Dipasang di bibir atas kerangka stik es krim. Saat tutup mesin ditutup rapat, stik es krim menindih tuas Limit Switch (C tersambung ke NO) sehingga listrik boleh lewat ke dinamo!',
    cameraPos: [1.35, 1.85, 2.75],
    cameraTarget: [0.0, 1.32, 0.65]
  },
  {
    id: 'terminal-kabel-putih',
    bagian: 'Terminal Kabel Putih',
    koordinat: [1.02, 0.25, 0.58],
    pesan:
      'Jembatan rahasia tempat kabel-kabel bertemu tanpa harus dipelintir pakai tangan.',
    peran_listrik:
      '3 buah blok terminal tekan putih (CH-2) yang ditempel di tiang samping kerangka stik es krim untuk menyambungkan kabel merah (+) dan hitam (-) dengan rapi dan aman.',
    cameraPos: [2.75, 0.65, 2.45],
    cameraTarget: [0.95, 0.25, 0.35]
  },
  {
    id: 'saklar-baterai-utama',
    bagian: 'Saklar Baterai',
    koordinat: [-1.42, -1.02, 0.48],
    pesan:
      'Ini adalah saklar utama. Kalau dimatikan, mesin akan tidur dan tidak bisa menyala sama sekali.',
    peran_listrik:
      'Penjaga Pintu Listrik Ke-1 (isMainSwitchOn): Mengatur keluarnya tenaga listrik 3V dari 2 baterai AA di dalam holder hitam sebelum menuju ke Limit Switch.',
    cameraPos: [-2.85, -0.25, 2.65],
    cameraTarget: [-1.35, -1.05, 0.15]
  },
  {
    id: 'sendok-dan-gearbox',
    bagian: 'Sendok & Gearbox',
    koordinat: [0.0, 1.72, 0.12],
    pesan:
      'Gearbox kuning mengubah tenaga listrik menjadi putaran lambat tapi kuat untuk mengaduk minumanmu.',
    peran_listrik:
      'Dipasang di atas penutup berengsel sedotan & tusuk sate. Poros roda giginya memutar sendok plastik putih yang menjuntai ke dalam gelas minuman di bawahnya.',
    cameraPos: [1.95, 2.15, 2.95],
    cameraTarget: [0.0, 0.85, 0.0]
  }
];

export const STIRRER_QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    question:
      'Apa fungsi dari "Mode 2: Jalur Kabel (Wiring Mode)" pada tampilan 3D Mesin Pengaduk Otomatis?',
    options: [
      'Menyembunyikan atau membuat transparan kerangka kayu stik es krim (opacity 0.1) agar kita bisa melihat dengan jelas urat nadi aliran listrik dari baterai, saklar, terminal putih, hingga ke dinamo',
      'Menghapus seluruh kabel agar mesin tidak punya listrik',
      'Mengubah warna stik es krim menjadi besi baja',
      'Membuat sendok berputar tanpa baterai'
    ],
    correctIndex: 0,
    explanation:
      'Tepat sekali! Di Mode Jalur Kabel, kerangka stik es krim dibuat transparan (opacity 0.1) sehingga komponen listrik tampak melayang dan alur rangkaian serinya terlihat super jelas!'
  },
  {
    id: 2,
    question:
      'Di Mode 2 (Jalur Kabel) dan Mode 3 (Rakitan Utuh), kapan sendok pengaduk mau berputar?',
    options: [
      'Cukup dengan menyalakan Saklar Baterai saja walaupun tutup mesin terbuka lebar',
      'Cukup dengan menutup tutup mesin saja walaupun Saklar Baterai masih OFF',
      'HANYA JIKA Saklar Baterai menyala (ON) DAN tutup atas tertutup rapat menekan Limit Switch',
      'Saat kedua saklar dimatikan'
    ],
    correctIndex: 2,
    explanation:
      'Benar sekali! Karena menggunakan Rangkaian Seri dengan 2 Penjaga Pintu Listrik, kedua pintu harus aktif bersama-sama: Saklar Baterai = ON dan Tutup Mesin = TERTUTUP RAPAT.'
  },
  {
    id: 3,
    question:
      'Apa tugas Terminal Kabel Putih pada Mesin Pengaduk Otomatis ini?',
    options: [
      'Menjadi jembatan rahasia tempat kabel-kabel bertemu dan tersambung erat tanpa harus dipelintir pakai tangan',
      'Menjadi engsel pengganti sedotan dan tusuk sate',
      'Mengaduk minuman di dalam gelas',
      'Menahan kerangka stik es krim agar tidak roboh'
    ],
    correctIndex: 0,
    explanation:
      'Betul! Terminal Kabel Putih menjepit serabut kabel di dalamnya sehingga kabel dari baterai, limit switch, dan dinamo tersambung rapi tanpa perlu dipelintir.'
  }
];

export const STIRRER_THREEJS_STANDALONE_CODE = `// ============================================================================
// TUGAS 1: KODE THREE.JS GENERATOR — PROJECT MESIN PENGADUK OTOMATIS (SD KELAS 3-4)
// Memiliki 3 Mode Tampilan (Layering):
// - Mode 1 ('mechanical-only'): Kerangka Mekanik Saja (Stik Es Krim + Engsel Sedotan & Tusuk Sate)
// - Mode 2 ('wiring-only'): Skema Kelistrikan Melayang (Kerangka Kayu Opacity 0.1)
// - Mode 3 ('full-assembly'): Full Project (Rakitan Utuh Mekanik + Kelistrikan)
// ============================================================================
import * as THREE from 'three';

export function createAutomaticStirrerProject() {
  const projectGroup = new THREE.Group();
  projectGroup.name = 'Mesin_Pengaduk_Otomatis_3D';

  // Group Layer Mekanik vs Layer Kelistrikan
  const mechanicalLayerGroup = new THREE.Group();
  const electricalLayerGroup = new THREE.Group();
  projectGroup.add(mechanicalLayerGroup, electricalLayerGroup);

  // Material Kerangka Kayu (Mendukung Transparansi Opacity 0.1 pada Mode 2: Wiring Mode)
  const popsicleWoodMat = new THREE.MeshStandardMaterial({
    color: 0xe6be8a,
    roughness: 0.65,
    transparent: false,
    opacity: 1.0,
  });
  const strawPinkMat = new THREE.MeshStandardMaterial({
    color: 0xf43f5e,
    roughness: 0.3,
    transparent: false,
    opacity: 1.0,
  });
  const skewerWoodMat = new THREE.MeshStandardMaterial({
    color: 0xd4a373,
    roughness: 0.55,
    transparent: false,
    opacity: 1.0,
  });

  // Material Komponen Kelistrikan
  const yellowMotorMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35 });
  const whitePlasticMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25 });
  const blackHolderMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45 });

  // 1. LAYER MEKANIK: Kerangka Vertikal Stik Es Krim & Engsel Sedotan + Tusuk Sate
  const cornerCoords = [
    [-0.85, -0.75],
    [0.85, -0.75],
    [-0.85, 0.75],
    [0.85, 0.75],
  ];
  cornerCoords.forEach(([x, z]) => {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.75, 0.06), popsicleWoodMat);
    pillar.position.set(x, 0.0, z);
    mechanicalLayerGroup.add(pillar);
  });

  const lidHingePivot = new THREE.Group();
  lidHingePivot.position.set(0, 1.4, -0.78);
  projectGroup.add(lidHingePivot);

  const bambooSkewer = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025, 0.025, 2.1, 16),
    skewerWoodMat
  );
  bambooSkewer.rotation.z = Math.PI / 2;
  lidHingePivot.add(bambooSkewer);

  const strawSleeve = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.055, 1.6, 16),
    strawPinkMat
  );
  strawSleeve.rotation.z = Math.PI / 2;
  lidHingePivot.add(strawSleeve);

  const lidPlank = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.08, 1.75), popsicleWoodMat);
  lidPlank.position.set(0, 0.06, 0.78);
  lidHingePivot.add(lidPlank);

  // 2. LAYER KELISTRIKAN: Gearbox + Sendok, Limit Switch, Battery Holder, & 3 Terminal Putih
  const lidElectricalGroup = new THREE.Group();
  lidHingePivot.add(lidElectricalGroup);

  const ttGearbox = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.45, 0.95), yellowMotorMat);
  ttGearbox.position.set(0, 0.32, 0.78);
  lidElectricalGroup.add(ttGearbox);

  const spoonPivot = new THREE.Group();
  spoonPivot.position.set(0, 0.05, 0.78);
  lidElectricalGroup.add(spoonPivot);

  const spoonStem = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.45, 0.03), whitePlasticMat);
  spoonStem.position.set(0, -0.72, 0);
  spoonPivot.add(spoonStem);

  const limitSwitch = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.26, 0.18), blackHolderMat);
  limitSwitch.position.set(0, 1.32, 0.86);
  electricalLayerGroup.add(limitSwitch);

  const batteryHolder = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.32, 1.25), blackHolderMat);
  batteryHolder.position.set(-1.42, -1.18, 0);
  electricalLayerGroup.add(batteryHolder);

  [0.62, 0.25, -0.12].forEach((yTerm) => {
    const terminalBlock = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.18, 0.28), whitePlasticMat);
    terminalBlock.position.set(1.02, yTerm, 0.58);
    electricalLayerGroup.add(terminalBlock);
  });

  // 3. Fungsi Toggle 3 Mode Tampilan (Layering)
  function setViewMode(mode) {
    // mode: 'mechanical-only' | 'wiring-only' | 'full-assembly'
    const showElectrical = mode !== 'mechanical-only';
    electricalLayerGroup.visible = showElectrical;
    lidElectricalGroup.visible = showElectrical;

    const isGhostWood = mode === 'wiring-only';
    [popsicleWoodMat, strawPinkMat, skewerWoodMat].forEach((mat) => {
      mat.transparent = isGhostWood;
      mat.opacity = isGhostWood ? 0.1 : 1.0;
      mat.depthWrite = !isGhostWood;
      mat.needsUpdate = true;
    });
  }

  // 4. Fungsi Update Logika Rangkaian Seri (Berlaku di Mode 2 & Mode 3)
  function updateStirrerSimulation(dt, isMainSwitchOn, isLidClosed, viewMode) {
    const targetLidAngle = isLidClosed ? 0.0 : -0.75;
    lidHingePivot.rotation.x += (targetLidAngle - lidHingePivot.rotation.x) * 0.15;

    const isCircuitClosed =
      viewMode !== 'mechanical-only' &&
      isMainSwitchOn &&
      isLidClosed &&
      Math.abs(lidHingePivot.rotation.x) < 0.08;

    if (isCircuitClosed) {
      spoonPivot.rotation.y += dt * 9.5;
    }
  }

  return { projectGroup, setViewMode, updateStirrerSimulation };
}
`;



