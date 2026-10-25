import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import {
  Eye,
  Volume2,
  VolumeX,
  ChevronDown,
  ChevronUp,
  Bot,
  Layers,
  Hand,
  Play,
  Pause,
  Power,
  Gauge,
  Disc,
  Sparkles,
  MousePointerClick,
  Cpu,
  Cable,
  CupSoda,
  Lock,
  Unlock,
  CheckCircle2,
  ArrowRight,
  RotateCcw,
  MapPin
} from 'lucide-react';
import { buildLimitSwitchScene, LimitSwitchRig } from './three/LimitSwitchBuilder';
import { buildTTMotorScene, TTMotorRig } from './three/TTMotorBuilder';
import { buildBatteryHolderScene, BatteryHolderRig } from './three/BatteryHolderBuilder';
import {
  buildBreadboardScene,
  BreadboardRig,
  BreadboardStripInfo
} from './three/BreadboardBuilder';
import { buildWireConnectorScene, WireConnectorRig } from './three/WireConnectorBuilder';
import { buildStirrerProjectScene, StirrerProjectRig } from './three/StirrerProjectBuilder';
import {
  ExhibitPageId,
  EXTENDED_HOTSPOTS,
  TUGAS_2_JSON_DATA,
  GEARBOX_EXTENDED_HOTSPOTS,
  GEARBOX_TUGAS_2_JSON_DATA,
  BATTERY_EXTENDED_HOTSPOTS,
  BATTERY_TUGAS_2_JSON_DATA,
  BREADBOARD_EXTENDED_HOTSPOTS,
  BREADBOARD_TUGAS_2_JSON_DATA,
  CONNECTOR_EXTENDED_HOTSPOTS,
  CONNECTOR_TUGAS_2_JSON_DATA,
  STIRRER_EXTENDED_HOTSPOTS,
  STIRRER_TUGAS_2_JSON_DATA,
  StirrerViewMode,
  HotspotItem
} from './data/educationData';
import { EducationModal, ActiveModalTab } from './components/EducationModal';
import { soundManager } from './utils/soundEffects';

// Pre-allocated scratch vectors at module scope (Zero GC in render loop)
const _projVec = new THREE.Vector3();
const _desiredCamPos = new THREE.Vector3();
const _desiredCamTarget = new THREE.Vector3();

const SWITCH_CAMERA_PRESETS: Record<
  string,
  { label: string; pos: [number, number, number]; target: [number, number, number] }
> = {
  iso: {
    label: 'Tampak Museum',
    pos: [0.3, 0.45, 5.4],
    target: [0, -0.05, 0]
  },
  inside: {
    label: 'Intip Pegas Dalam',
    pos: [0.05, 0.2, 3.25],
    target: [0.05, 0.12, 0]
  },
  legs: {
    label: '3 Kaki (C, NO, NC)',
    pos: [0.0, -0.85, 4.1],
    target: [0.0, -1.05, 0]
  },
  lever: {
    label: 'Tuas Logam Atas',
    pos: [0.45, 1.85, 3.8],
    target: [0.1, 1.05, 0]
  }
};

const GEARBOX_CAMERA_PRESETS: Record<
  string,
  { label: string; pos: [number, number, number]; target: [number, number, number] }
> = {
  iso: {
    label: 'Sudut Foto Asli',
    pos: [-2.45, 1.85, 4.25],
    target: [-0.2, -0.05, 0]
  },
  sideXray: {
    label: 'Samping X-Ray',
    pos: [0.05, 0.25, 4.8],
    target: [0.05, 0.0, 0]
  },
  smallGear: {
    label: 'Dinamo & Gigi Kecil',
    pos: [-1.15, 0.55, 3.1],
    target: [-0.85, 0.0, 0]
  },
  bigGear: {
    label: 'Gigi Besar & As Roda',
    pos: [1.35, 0.55, 3.1],
    target: [1.05, -0.02, 0]
  }
};

const BATTERY_CAMERA_PRESETS: Record<
  string,
  { label: string; pos: [number, number, number]; target: [number, number, number] }
> = {
  iso: {
    label: 'Tampak Utuh',
    pos: [0.35, 2.55, 4.65],
    target: [0.45, 0.05, 0]
  },
  positiveTip: {
    label: 'Tonjolan Positif (+)',
    pos: [1.55, 1.35, 2.75],
    target: [0.85, 0.15, 0.4]
  },
  springNeg: {
    label: 'Pegas & Negatif (-)',
    pos: [-1.75, 1.45, 2.75],
    target: [-1.05, 0.15, 0.4]
  },
  wiresSwitch: {
    label: 'Saklar & Kabel',
    pos: [2.45, 1.55, 3.35],
    target: [1.75, 0.05, 0.0]
  }
};

const BREADBOARD_CAMERA_PRESETS: Record<
  string,
  { label: string; pos: [number, number, number]; target: [number, number, number] }
> = {
  iso: {
    label: 'Tampak Papan 3D',
    pos: [0.15, 3.15, 3.85],
    target: [0, 0.0, 0]
  },
  topXray: {
    label: 'Atas X-Ray (Jalur Besi)',
    pos: [0.0, 4.35, 0.75],
    target: [0, 0.0, 0]
  },
  powerRail: {
    label: 'Jalur Pinggir (+/-)',
    pos: [-1.05, 1.85, -2.55],
    target: [-0.8, 0.0, -1.04]
  },
  centerStrip: {
    label: 'Jalur Tengah (5 Lubang)',
    pos: [0.35, 1.75, 2.25],
    target: [-0.24, 0.0, -0.44]
  }
};

const CONNECTOR_CAMERA_PRESETS: Record<
  string,
  { label: string; pos: [number, number, number]; target: [number, number, number] }
> = {
  iso: {
    label: 'Sudut Foto Asli',
    pos: [0.35, 2.25, 3.55],
    target: [0, 0.05, 0]
  },
  sideXray: {
    label: 'Samping X-Ray (Pegas)',
    pos: [0.0, 0.38, 3.35],
    target: [0, 0.05, 0.35]
  },
  topButtons: {
    label: '2 Tombol Tekan Atas',
    pos: [0.15, 2.75, 1.85],
    target: [0, 0.35, 0]
  },
  wireMouth: {
    label: 'Lubang & Serabut Kabel',
    pos: [-2.45, 1.15, 2.55],
    target: [-0.95, 0.05, 0.35]
  }
};

const STIRRER_CAMERA_PRESETS: Record<
  string,
  { label: string; pos: [number, number, number]; target: [number, number, number] }
> = {
  iso: {
    label: 'Tampak Mesin Utuh',
    pos: [2.35, 1.55, 4.55],
    target: [-0.1, 0.15, 0]
  },
  lidSwitch: {
    label: 'Limit Switch & Tutup',
    pos: [1.35, 1.85, 2.75],
    target: [0.0, 1.32, 0.65]
  },
  batterySwitch: {
    label: 'Saklar Baterai',
    pos: [-2.85, -0.25, 2.65],
    target: [-1.35, -1.05, 0.15]
  },
  terminals: {
    label: '3 Terminal Putih',
    pos: [2.75, 0.65, 2.45],
    target: [0.95, 0.25, 0.35]
  }
};

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const switchRigRef = useRef<LimitSwitchRig | null>(null);
  const motorRigRef = useRef<TTMotorRig | null>(null);
  const batteryRigRef = useRef<BatteryHolderRig | null>(null);
  const breadboardRigRef = useRef<BreadboardRig | null>(null);
  const connectorRigRef = useRef<WireConnectorRig | null>(null);
  const stirrerRigRef = useRef<StirrerProjectRig | null>(null);
  const hotspotDomRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  // Default to Halaman 6 ('stirrer-project') so the user immediately sees the Final Project: Mesin Pengaduk Otomatis!
  const [activePage, setActivePage] = useState<ExhibitPageId>('stirrer-project');

  // Halaman 1 (Limit Switch) UI States
  const [isPressed, setIsPressed] = useState<boolean>(false);
  const [pressSlider, setPressSlider] = useState<number>(0);
  const [isSnappedToNO, setIsSnappedToNO] = useState<boolean>(false);
  const [robotAutoMode, setRobotAutoMode] = useState<boolean>(false);

  // Halaman 2 (TT Motor Gearbox) UI States
  const [isMotorPlaying, setIsMotorPlaying] = useState<boolean>(true);
  const [motorSpeedMult, setMotorSpeedMult] = useState<number>(1.0);
  const [showRobotWheel, setShowRobotWheel] = useState<boolean>(false);

  // Halaman 3 (Battery Holder) UI States
  const [isBatterySwitchOn, setIsBatterySwitchOn] = useState<boolean>(true);
  const [batteryFlowSpeed, setBatteryFlowSpeed] = useState<number>(1.0);

  // Halaman 4 (Breadboard Half-Size) UI States
  const [breadboardAutoTour, setBreadboardAutoTour] = useState<boolean>(false);
  const [showBreadboardDemoCircuit, setShowBreadboardDemoCircuit] = useState<boolean>(true);
  const [hoveredStripInfo, setHoveredStripInfo] = useState<BreadboardStripInfo>({
    stripId: 'term-top-col-7',
    label: 'Lubang [c7] → Jalur Tengah Kolom 7 (Baris a–e)',
    subLabel:
      '5 Lubang Saling Nyambung: [a7, b7, c7, d7, e7] — Arahkan kursor ke lubang mana saja!',
    stripType: 'terminal',
    holeCount: 5
  });

  // Halaman 5 (CH-2 Quick Wire Connector) UI States
  const [isConnectorButtonPressed, setIsConnectorButtonPressed] = useState<boolean>(false);
  const [connectorWireSlide, setConnectorWireSlide] = useState<number>(1.0);
  const [connectorAutoCycle, setConnectorAutoCycle] = useState<boolean>(false);

  // Halaman 6 (Final Project: Mesin Pengaduk Otomatis) States:
  // - stirrerViewMode: 3 Layering Modes ('mechanical-only' | 'wiring-only' | 'full-assembly')
  // - isMainSwitchOn (Saklar Baterai)
  // - isLidClosed (Penutup Berengsel Sedotan & Tusuk Sate yang menekan Limit Switch)
  const [stirrerViewMode, setStirrerViewMode] = useState<StirrerViewMode>('full-assembly');
  const [isMainSwitchOn, setIsMainSwitchOn] = useState<boolean>(true);
  const [isLidClosed, setIsLidClosed] = useState<boolean>(true);

  // Shared 3D Inspection States
  const [xRayOpacity, setXRayOpacity] = useState<number>(0.32);
  const [explodedAmount, setExplodedAmount] = useState<number>(0);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [showHotspotPins, setShowHotspotPins] = useState<boolean>(true);
  const [selectedHotspot, setSelectedHotspot] = useState<HotspotItem | null>(
    STIRRER_EXTENDED_HOTSPOTS[0]
  );
  const [activeCameraPreset, setActiveCameraPreset] = useState<string>('iso');
  const [dockCollapsed, setDockCollapsed] = useState<boolean>(false);
  const [activeModal, setActiveModal] = useState<ActiveModalTab>('none');
  const [isExportingGLB, setIsExportingGLB] = useState<boolean>(false);

  // Mutable simulation ref read inside the 60fps loop without tearing down WebGL
  const simStateRef = useRef({
    activePage: 'stirrer-project' as ExhibitPageId,
    // Switch state (Page 1)
    targetPress: 0,
    robotAutoMode: false,
    // Motor state (Page 2)
    isMotorPlaying: true,
    motorSpeedMult: 1.0,
    showRobotWheel: false,
    // Battery state (Page 3)
    isBatterySwitchOn: true,
    batteryFlowSpeed: 1.0,
    // Breadboard state (Page 4)
    breadboardAutoTour: false,
    showBreadboardDemoCircuit: true,
    // Wire Connector state (Page 5)
    connectorButtonPress: 0,
    connectorWireSlide: 1.0,
    connectorAutoCycle: false,
    // Stirrer Project state (Page 6)
    stirrerViewMode: 'full-assembly' as StirrerViewMode,
    isMainSwitchOn: true,
    isLidClosed: true,
    // Shared state
    targetXRayOpacity: 0.32,
    targetExploded: 0,
    cameraFlyActive: false,
    camPos: [2.35, 1.55, 4.55] as [number, number, number],
    camTarget: [-0.1, 0.15, 0] as [number, number, number]
  });

  useEffect(() => {
    simStateRef.current.activePage = activePage;
  }, [activePage]);

  useEffect(() => {
    simStateRef.current.targetPress = isPressed ? 1 : Number(pressSlider);
  }, [isPressed, pressSlider]);

  useEffect(() => {
    simStateRef.current.robotAutoMode = robotAutoMode;
  }, [robotAutoMode]);

  useEffect(() => {
    simStateRef.current.isMotorPlaying = isMotorPlaying;
  }, [isMotorPlaying]);

  useEffect(() => {
    simStateRef.current.motorSpeedMult = motorSpeedMult;
  }, [motorSpeedMult]);

  useEffect(() => {
    simStateRef.current.showRobotWheel = showRobotWheel;
  }, [showRobotWheel]);

  useEffect(() => {
    simStateRef.current.isBatterySwitchOn = isBatterySwitchOn;
  }, [isBatterySwitchOn]);

  useEffect(() => {
    simStateRef.current.batteryFlowSpeed = batteryFlowSpeed;
  }, [batteryFlowSpeed]);

  useEffect(() => {
    simStateRef.current.breadboardAutoTour = breadboardAutoTour;
  }, [breadboardAutoTour]);

  useEffect(() => {
    simStateRef.current.showBreadboardDemoCircuit = showBreadboardDemoCircuit;
  }, [showBreadboardDemoCircuit]);

  useEffect(() => {
    simStateRef.current.connectorButtonPress = isConnectorButtonPressed ? 1 : 0;
  }, [isConnectorButtonPressed]);

  useEffect(() => {
    simStateRef.current.connectorWireSlide = connectorWireSlide;
  }, [connectorWireSlide]);

  useEffect(() => {
    simStateRef.current.connectorAutoCycle = connectorAutoCycle;
  }, [connectorAutoCycle]);

  useEffect(() => {
    simStateRef.current.stirrerViewMode = stirrerViewMode;
  }, [stirrerViewMode]);

  useEffect(() => {
    simStateRef.current.isMainSwitchOn = isMainSwitchOn;
  }, [isMainSwitchOn]);

  useEffect(() => {
    simStateRef.current.isLidClosed = isLidClosed;
  }, [isLidClosed]);

  useEffect(() => {
    simStateRef.current.targetXRayOpacity = xRayOpacity;
  }, [xRayOpacity]);

  useEffect(() => {
    simStateRef.current.targetExploded = explodedAmount;
  }, [explodedAmount]);

  useEffect(() => {
    soundManager.enabled = soundEnabled;
  }, [soundEnabled]);

  const triggerCameraFly = useCallback(
    (pos: [number, number, number], target: [number, number, number], presetKey?: string) => {
      simStateRef.current.camPos = pos;
      simStateRef.current.camTarget = target;
      simStateRef.current.cameraFlyActive = true;
      if (presetKey) {
        setActiveCameraPreset(presetKey);
      }
    },
    []
  );

  // Switch between Halaman 1, 2, 3, 4, 5, and 6
  const handleSwitchExhibitPage = useCallback(
    (page: ExhibitPageId) => {
      soundManager.playHotspotChime();
      setActivePage(page);
      setExplodedAmount(0);
      if (page === 'stirrer-project') {
        setXRayOpacity(0.32);
        setSelectedHotspot(STIRRER_EXTENDED_HOTSPOTS[0]);
        triggerCameraFly(
          STIRRER_CAMERA_PRESETS.iso.pos,
          STIRRER_CAMERA_PRESETS.iso.target,
          'iso'
        );
      } else if (page === 'wire-connector') {
        setXRayOpacity(0.2);
        setSelectedHotspot(CONNECTOR_EXTENDED_HOTSPOTS[1]);
        triggerCameraFly(
          CONNECTOR_CAMERA_PRESETS.iso.pos,
          CONNECTOR_CAMERA_PRESETS.iso.target,
          'iso'
        );
      } else if (page === 'breadboard') {
        setXRayOpacity(0.14);
        setSelectedHotspot(BREADBOARD_EXTENDED_HOTSPOTS[0]);
        triggerCameraFly(
          BREADBOARD_CAMERA_PRESETS.iso.pos,
          BREADBOARD_CAMERA_PRESETS.iso.target,
          'iso'
        );
      } else if (page === 'battery-holder') {
        setXRayOpacity(0.24);
        setSelectedHotspot(BATTERY_EXTENDED_HOTSPOTS[0]);
        triggerCameraFly(
          BATTERY_CAMERA_PRESETS.iso.pos,
          BATTERY_CAMERA_PRESETS.iso.target,
          'iso'
        );
      } else if (page === 'tt-gearbox') {
        setXRayOpacity(0.3);
        setSelectedHotspot(GEARBOX_EXTENDED_HOTSPOTS[0]);
        triggerCameraFly(
          GEARBOX_CAMERA_PRESETS.iso.pos,
          GEARBOX_CAMERA_PRESETS.iso.target,
          'iso'
        );
      } else {
        setXRayOpacity(0.28);
        setSelectedHotspot(EXTENDED_HOTSPOTS[2]);
        triggerCameraFly(
          SWITCH_CAMERA_PRESETS.iso.pos,
          SWITCH_CAMERA_PRESETS.iso.target,
          'iso'
        );
      }
    },
    [triggerCameraFly]
  );

  const handleSelectHotspot = useCallback(
    (spot: HotspotItem) => {
      soundManager.playHotspotChime();
      setSelectedHotspot(spot);
      triggerCameraFly(spot.cameraPos, spot.cameraTarget);
      if (
        (spot.id === 'pelat-pegas' ||
          spot.id === 'gigi-kecil' ||
          spot.id === 'gigi-besar' ||
          spot.id === 'pegas-holder' ||
          spot.id === 'jalur-pinggir' ||
          spot.id === 'jalur-tengah' ||
          spot.id === 'besi-penjepit-dalam') &&
        xRayOpacity > 0.45
      ) {
        setXRayOpacity(
          spot.id.startsWith('jalur-')
            ? 0.14
            : spot.id === 'besi-penjepit-dalam'
            ? 0.2
            : 0.28
        );
      }
      if (spot.id === 'jalur-pinggir' && breadboardRigRef.current) {
        setBreadboardAutoTour(false);
        const info = breadboardRigRef.current.setHoveredStrip('power-top-pos', '+A5');
        if (info) setHoveredStripInfo(info);
      } else if (spot.id === 'jalur-tengah' && breadboardRigRef.current) {
        setBreadboardAutoTour(false);
        const info = breadboardRigRef.current.setHoveredStrip('term-top-col-7', 'c7');
        if (info) setHoveredStripInfo(info);
      }
    },
    [triggerCameraFly, xRayOpacity]
  );

  const handleTogglePress = useCallback(() => {
    setRobotAutoMode(false);
    setIsPressed((prev) => {
      const next = !prev;
      setPressSlider(next ? 1 : 0);
      return next;
    });
  }, []);

  const handleToggleMotorPlay = useCallback(() => {
    soundManager.playClickSnap(true);
    setIsMotorPlaying((prev) => !prev);
  }, []);

  const handleToggleBatterySwitch = useCallback(() => {
    setIsBatterySwitchOn((prev) => {
      const next = !prev;
      soundManager.playClickSnap(next);
      return next;
    });
  }, []);

  const handleToggleBreadboardAutoTour = useCallback(() => {
    soundManager.playClickSnap(true);
    setBreadboardAutoTour((prev) => !prev);
  }, []);

  const handleToggleConnectorButton = useCallback(() => {
    setConnectorAutoCycle(false);
    setIsConnectorButtonPressed((prev) => {
      const nextPressed = !prev;
      soundManager.playClickSnap(nextPressed);
      if (nextPressed) {
        setConnectorWireSlide(1.0);
      }
      return nextPressed;
    });
  }, []);

  // Halaman 6: Toggle Saklar Baterai Utama (isMainSwitchOn)
  const handleToggleMainSwitch = useCallback(() => {
    setIsMainSwitchOn((prev) => {
      const next = !prev;
      soundManager.playClickSnap(next);
      return next;
    });
  }, []);

  // Halaman 6: Toggle Buka/Tutup Penutup Berengsel (isLidClosed)
  const handleToggleLidClosed = useCallback(() => {
    setIsLidClosed((prev) => {
      const next = !prev;
      soundManager.playClickSnap(next);
      return next;
    });
  }, []);

  const handleHighlightSpecificBreadboardStrip = useCallback(
    (stripId: string, sampleHole: string) => {
      soundManager.playHotspotChime();
      setBreadboardAutoTour(false);
      if (breadboardRigRef.current) {
        const info = breadboardRigRef.current.setHoveredStrip(stripId, sampleHole);
        if (info) setHoveredStripInfo(info);
      }
    },
    []
  );

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (activeModal !== 'none') return;
      if (e.code === 'Space' && !e.repeat) {
        e.preventDefault();
        if (activePage === 'stirrer-project') {
          handleToggleLidClosed();
        } else if (activePage === 'wire-connector') {
          handleToggleConnectorButton();
        } else if (activePage === 'breadboard') {
          handleToggleBreadboardAutoTour();
        } else if (activePage === 'battery-holder') {
          handleToggleBatterySwitch();
        } else if (activePage === 'tt-gearbox') {
          handleToggleMotorPlay();
        } else {
          handleTogglePress();
        }
      } else if (e.key === 'h' || e.key === 'H') {
        setDockCollapsed((prev) => !prev);
      } else if (e.key === 'x' || e.key === 'X') {
        setXRayOpacity((prev) =>
          prev < 0.5
            ? 1.0
            : activePage === 'breadboard'
            ? 0.14
            : activePage === 'wire-connector'
            ? 0.2
            : 0.3
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    activeModal,
    activePage,
    handleToggleLidClosed,
    handleToggleConnectorButton,
    handleToggleBreadboardAutoTour,
    handleToggleBatterySwitch,
    handleToggleMotorPlay,
    handleTogglePress
  ]);

  // Export active 3D model as standard binary .GLB file
  const handleExportGLB = useCallback(() => {
    if (isExportingGLB) return;
    const targetGroup =
      activePage === 'stirrer-project'
        ? stirrerRigRef.current?.exportableProjectGroup
        : activePage === 'wire-connector'
        ? connectorRigRef.current?.exportableConnectorGroup
        : activePage === 'breadboard'
        ? breadboardRigRef.current?.exportableBreadboardGroup
        : activePage === 'battery-holder'
        ? batteryRigRef.current?.exportableBatteryGroup
        : activePage === 'tt-gearbox'
        ? motorRigRef.current?.exportableMotorGroup
        : switchRigRef.current?.exportableSwitchGroup;
    if (!targetGroup) return;

    setIsExportingGLB(true);
    const exporter = new GLTFExporter();
    exporter.parse(
      targetGroup,
      (result) => {
        const blob =
          result instanceof ArrayBuffer
            ? new Blob([result], { type: 'model/gltf-binary' })
            : new Blob([JSON.stringify(result, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        const baseName =
          activePage === 'stirrer-project'
            ? 'project_mesin_pengaduk_otomatis_3d'
            : activePage === 'wire-connector'
            ? 'terminal_sambungan_kabel_ch2_3d'
            : activePage === 'breadboard'
            ? 'breadboard_half_size_3d'
            : activePage === 'battery-holder'
            ? 'baterai_aa_dan_holder_3d'
            : activePage === 'tt-gearbox'
            ? 'tt_motor_gearbox_3d'
            : 'limit_switch_microswitch_3d';
        link.download = result instanceof ArrayBuffer ? `${baseName}.glb` : `${baseName}.gltf`;
        link.click();
        URL.revokeObjectURL(url);
        setIsExportingGLB(false);
      },
      (err) => {
        console.error('GLTF export error:', err);
        setIsExportingGLB(false);
      },
      { binary: true }
    );
  }, [activePage, isExportingGLB]);

  // Initialize Three.js WebGL Scene once
  useEffect(() => {
    const container = canvasMountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance'
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b111e);
    scene.fog = new THREE.FogExp2(0x0b111e, 0.045);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTexture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(
      42,
      container.clientWidth / container.clientHeight,
      0.1,
      100
    );
    camera.position.set(2.35, 1.55, 4.55);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 1.8;
    controls.maxDistance = 11.0;
    controls.maxPolarAngle = Math.PI * 0.62;
    controls.target.set(-0.1, 0.15, 0);

    const onControlsStart = () => {
      simStateRef.current.cameraFlyActive = false;
    };
    controls.addEventListener('start', onControlsStart);

    // Balanced 3-Point Warm/Cool Studio Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0xe0f2fe, 0x1e293b, 0.9);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff7ed, 2.2);
    keyLight.position.set(4.5, 6.5, 5.5);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 16;
    const d = 3.6;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.35);
    rimLight.position.set(-4.5, 3.0, -4.5);
    scene.add(rimLight);

    const gridHelper = new THREE.GridHelper(16, 24, 0x1e293b, 0x152033);
    gridHelper.position.y = -1.67;
    scene.add(gridHelper);

    // Build all 6 Exhibits:
    const switchRig = buildLimitSwitchScene(renderer);
    switchRigRef.current = switchRig;
    scene.add(switchRig.rootGroup);

    const motorRig = buildTTMotorScene(renderer);
    motorRigRef.current = motorRig;
    scene.add(motorRig.rootGroup);

    const batteryRig = buildBatteryHolderScene(renderer);
    batteryRigRef.current = batteryRig;
    scene.add(batteryRig.rootGroup);

    const breadboardRig = buildBreadboardScene(renderer);
    breadboardRigRef.current = breadboardRig;
    scene.add(breadboardRig.rootGroup);

    const connectorRig = buildWireConnectorScene(renderer);
    connectorRigRef.current = connectorRig;
    scene.add(connectorRig.rootGroup);

    const stirrerRig = buildStirrerProjectScene(renderer);
    stirrerRigRef.current = stirrerRig;
    scene.add(stirrerRig.rootGroup);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Raycaster for clicking 3D parts directly & hovering Breadboard holes
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };
    let lastHoverCheckMs = 0;
    let lastHoveredStripKey = '';

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerMove = (e: PointerEvent) => {
      if (simStateRef.current.activePage !== 'breadboard') return;
      const now = performance.now();
      if (now - lastHoverCheckMs < 28) return;
      lastHoverCheckMs = now;

      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(breadboardRig.hoverTargets, false);
      if (hits.length > 0) {
        const hitObj = hits[0].object;
        const stripId = hitObj.userData?.stripId as string | undefined;
        const holeCode = hitObj.userData?.holeCode as string | undefined;
        if (stripId) {
          const compositeKey = `${stripId}:${holeCode || ''}`;
          if (compositeKey !== lastHoveredStripKey) {
            lastHoveredStripKey = compositeKey;
            simStateRef.current.breadboardAutoTour = false;
            setBreadboardAutoTour(false);
            const info = breadboardRig.setHoveredStrip(stripId, holeCode);
            if (info) {
              setHoveredStripInfo(info);
            }
          }
        }
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (dist > 6) return;

      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointer, camera);
      const page = simStateRef.current.activePage;
      const targetClickables =
        page === 'stirrer-project'
          ? stirrerRig.clickableMeshes
          : page === 'wire-connector'
          ? connectorRig.clickableMeshes
          : page === 'breadboard'
          ? breadboardRig.clickableMeshes
          : page === 'battery-holder'
          ? batteryRig.clickableMeshes
          : page === 'tt-gearbox'
          ? motorRig.clickableMeshes
          : switchRig.clickableMeshes;

      const hits = raycaster.intersectObjects(targetClickables, false);
      if (hits.length > 0) {
        const hitObj = hits[0].object;
        if (page === 'breadboard' && hitObj.userData?.stripId) {
          const info = breadboardRig.setHoveredStrip(
            hitObj.userData.stripId,
            hitObj.userData.holeCode
          );
          if (info) setHoveredStripInfo(info);
        }

        const hitHotspotId = hitObj.userData?.hotspotId;
        const hitAction = hitObj.userData?.action;

        // Direct 3D interaction on Halaman 6 (Stirrer Project):
        // Clicking the Battery Holder/Switch toggles isMainSwitchOn; clicking the Lid toggles isLidClosed!
        if (page === 'stirrer-project') {
          if (hitAction === 'toggleMainSwitch') {
            setIsMainSwitchOn((prev) => {
              const next = !prev;
              soundManager.playClickSnap(next);
              return next;
            });
          } else if (hitAction === 'toggleLid') {
            setIsLidClosed((prev) => {
              const next = !prev;
              soundManager.playClickSnap(next);
              return next;
            });
          }
        }

        // Direct 3D interaction on Halaman 5 (Wire Connector):
        if (page === 'wire-connector' && hitHotspotId === 'tombol-tekan-atas') {
          setConnectorAutoCycle(false);
          setIsConnectorButtonPressed((prev) => {
            const next = !prev;
            soundManager.playClickSnap(next);
            if (next) setConnectorWireSlide(1.0);
            return next;
          });
        }

        if (hitHotspotId) {
          const list =
            page === 'stirrer-project'
              ? STIRRER_EXTENDED_HOTSPOTS
              : page === 'wire-connector'
              ? CONNECTOR_EXTENDED_HOTSPOTS
              : page === 'breadboard'
              ? BREADBOARD_EXTENDED_HOTSPOTS
              : page === 'battery-holder'
              ? BATTERY_EXTENDED_HOTSPOTS
              : page === 'tt-gearbox'
              ? GEARBOX_EXTENDED_HOTSPOTS
              : EXTENDED_HOTSPOTS;
          const found = list.find((h) => h.id === hitHotspotId);
          if (found) {
            soundManager.playHotspotChime();
            setSelectedHotspot(found);
          }
        }
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    const clock = new THREE.Clock();
    let frameId = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function updateHotspotOverlayPositions(currentPage: ExhibitPageId) {
      const width = container?.clientWidth || window.innerWidth;
      const height = container?.clientHeight || window.innerHeight;
      const activeList =
        currentPage === 'stirrer-project'
          ? STIRRER_EXTENDED_HOTSPOTS
          : currentPage === 'wire-connector'
          ? CONNECTOR_EXTENDED_HOTSPOTS
          : currentPage === 'breadboard'
          ? BREADBOARD_EXTENDED_HOTSPOTS
          : currentPage === 'battery-holder'
          ? BATTERY_EXTENDED_HOTSPOTS
          : currentPage === 'tt-gearbox'
          ? GEARBOX_EXTENDED_HOTSPOTS
          : EXTENDED_HOTSPOTS;

      for (let i = 0; i < activeList.length; i++) {
        const spot = activeList[i];
        const btn = hotspotDomRefs.current[spot.id];
        if (!btn) continue;

        _projVec.set(spot.koordinat[0], spot.koordinat[1], spot.koordinat[2]);
        _projVec.project(camera);

        const x = (_projVec.x * 0.5 + 0.5) * width;
        const y = (-(_projVec.y * 0.5) + 0.5) * height;
        const isBehind = _projVec.z > 1.0;

        btn.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`;
        btn.style.opacity = isBehind ? '0' : '1';
        btn.style.pointerEvents = isBehind ? 'none' : 'auto';
      }
    }

    function tick() {
      const dt = clock.getDelta();
      const elapsed = clock.getElapsedTime();
      const s = simStateRef.current;

      // Toggle exhibit visibility based on activePage
      const isStirrerPage = s.activePage === 'stirrer-project';
      const isConnectorPage = s.activePage === 'wire-connector';
      const isBreadboardPage = s.activePage === 'breadboard';
      const isBatteryPage = s.activePage === 'battery-holder';
      const isGearboxPage = s.activePage === 'tt-gearbox';
      const isSwitchPage = s.activePage === 'limit-switch';

      stirrerRig.rootGroup.visible = isStirrerPage;
      connectorRig.rootGroup.visible = isConnectorPage;
      breadboardRig.rootGroup.visible = isBreadboardPage;
      batteryRig.rootGroup.visible = isBatteryPage;
      motorRig.rootGroup.visible = isGearboxPage;
      switchRig.rootGroup.visible = isSwitchPage;

      gridHelper.position.y = isStirrerPage
        ? -1.67
        : isConnectorPage
        ? -0.78
        : isBreadboardPage
        ? -0.62
        : isBatteryPage
        ? -0.7
        : isGearboxPage
        ? -1.08
        : -2.38;

      if (s.cameraFlyActive) {
        _desiredCamPos.set(s.camPos[0], s.camPos[1], s.camPos[2]);
        _desiredCamTarget.set(s.camTarget[0], s.camTarget[1], s.camTarget[2]);

        const alpha = 1 - Math.exp(-6.5 * Math.min(dt, 0.05));
        camera.position.lerp(_desiredCamPos, alpha);
        controls.target.lerp(_desiredCamTarget, alpha);

        if (
          camera.position.distanceToSquared(_desiredCamPos) < 0.001 &&
          controls.target.distanceToSquared(_desiredCamTarget) < 0.001
        ) {
          s.cameraFlyActive = false;
        }
      }

      controls.update();

      if (isStirrerPage) {
        stirrerRig.updateSimulation(
          dt,
          elapsed,
          s.stirrerViewMode,
          s.isMainSwitchOn,
          s.isLidClosed,
          s.targetXRayOpacity,
          s.targetExploded
        );
      } else if (isConnectorPage) {
        connectorRig.updateSimulation(
          dt,
          elapsed,
          s.connectorButtonPress,
          s.connectorWireSlide,
          s.targetXRayOpacity,
          s.targetExploded,
          s.connectorAutoCycle
        );
      } else if (isBreadboardPage) {
        breadboardRig.updateSimulation(
          dt,
          elapsed,
          s.targetXRayOpacity,
          s.targetExploded,
          s.breadboardAutoTour,
          s.showBreadboardDemoCircuit
        );
      } else if (isBatteryPage) {
        batteryRig.updateSimulation(
          dt,
          elapsed,
          s.isBatterySwitchOn,
          s.batteryFlowSpeed,
          s.targetXRayOpacity,
          s.targetExploded
        );
      } else if (isGearboxPage) {
        motorRig.updateSimulation(
          dt,
          elapsed,
          s.isMotorPlaying,
          s.motorSpeedMult,
          s.targetXRayOpacity,
          s.targetExploded,
          s.showRobotWheel
        );
      } else {
        switchRig.updateSimulation(
          dt,
          elapsed,
          s.targetPress,
          s.targetXRayOpacity,
          s.targetExploded,
          s.robotAutoMode,
          (snappedToNO) => {
            soundManager.playClickSnap(snappedToNO);
            setIsSnappedToNO(snappedToNO);
          }
        );
      }

      renderer.render(scene, camera);
      updateHotspotOverlayPositions(s.activePage);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    frameId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      controls.removeEventListener('start', onControlsStart);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      controls.dispose();
      switchRig.dispose();
      motorRig.dispose();
      batteryRig.dispose();
      breadboardRig.dispose();
      connectorRig.dispose();
      stirrerRig.dispose();
      envTexture.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const isStirrer = activePage === 'stirrer-project';
  const isConnector = activePage === 'wire-connector';
  const isBreadboard = activePage === 'breadboard';
  const isBattery = activePage === 'battery-holder';
  const isGearbox = activePage === 'tt-gearbox';

  const currentHotspotList = isStirrer
    ? STIRRER_EXTENDED_HOTSPOTS
    : isConnector
    ? CONNECTOR_EXTENDED_HOTSPOTS
    : isBreadboard
    ? BREADBOARD_EXTENDED_HOTSPOTS
    : isBattery
    ? BATTERY_EXTENDED_HOTSPOTS
    : isGearbox
    ? GEARBOX_EXTENDED_HOTSPOTS
    : EXTENDED_HOTSPOTS;

  const currentCameraPresets = isStirrer
    ? STIRRER_CAMERA_PRESETS
    : isConnector
    ? CONNECTOR_CAMERA_PRESETS
    : isBreadboard
    ? BREADBOARD_CAMERA_PRESETS
    : isBattery
    ? BATTERY_CAMERA_PRESETS
    : isGearbox
    ? GEARBOX_CAMERA_PRESETS
    : SWITCH_CAMERA_PRESETS;

  const currentTitle = isStirrer
    ? STIRRER_TUGAS_2_JSON_DATA.nama_project
    : isConnector
    ? CONNECTOR_TUGAS_2_JSON_DATA.nama_komponen
    : isBreadboard
    ? BREADBOARD_TUGAS_2_JSON_DATA.nama_komponen
    : isBattery
    ? BATTERY_TUGAS_2_JSON_DATA.nama_komponen
    : isGearbox
    ? GEARBOX_TUGAS_2_JSON_DATA.nama_komponen
    : TUGAS_2_JSON_DATA.nama_komponen;

  const isXRayActive = xRayOpacity < 0.65;
  const isStirrerRunning = isMainSwitchOn && isLidClosed;

  const motorRPM = isMotorPlaying ? Math.round(3200 * motorSpeedMult) : 0;
  const axleRPM = isMotorPlaying ? Math.round((3200 / 48) * motorSpeedMult) : 0;

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#0B111E] select-none">
      {/* ====================================================================
          1. TOP BAR CONTRACT (3 ZONES: Brand Wordmark | Nav Links | 1 CTA)
         ==================================================================== */}
      <header className="relative z-20 flex items-center justify-between gap-4 px-6 py-3.5 bg-[#0F172A] border-b border-slate-800/90">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            setActiveModal('none');
            const preset = isStirrer
              ? STIRRER_CAMERA_PRESETS.iso
              : isConnector
              ? CONNECTOR_CAMERA_PRESETS.iso
              : isBreadboard
              ? BREADBOARD_CAMERA_PRESETS.iso
              : isBattery
              ? BATTERY_CAMERA_PRESETS.iso
              : isGearbox
              ? GEARBOX_CAMERA_PRESETS.iso
              : SWITCH_CAMERA_PRESETS.iso;
            triggerCameraFly(preset.pos, preset.target, 'iso');
          }}
          className="text-base md:text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0"
        >
          Museum Komponen Robotik
        </a>

        {/* Zone 2: Concise single-line text navigation links */}
        <nav className="hidden xl:flex items-center gap-3.5 text-xs font-medium text-slate-300">
          <button
            onClick={() => {
              setActiveModal('none');
              handleSwitchExhibitPage('limit-switch');
            }}
            className={`hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activePage === 'limit-switch' && activeModal === 'none'
                ? 'text-sky-400 underline underline-offset-8'
                : ''
            }`}
          >
            01. Switch
          </button>
          <button
            onClick={() => {
              setActiveModal('none');
              handleSwitchExhibitPage('tt-gearbox');
            }}
            className={`hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activePage === 'tt-gearbox' && activeModal === 'none'
                ? 'text-amber-400 underline underline-offset-8'
                : ''
            }`}
          >
            02. Gearbox
          </button>
          <button
            onClick={() => {
              setActiveModal('none');
              handleSwitchExhibitPage('battery-holder');
            }}
            className={`hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activePage === 'battery-holder' && activeModal === 'none'
                ? 'text-emerald-400 underline underline-offset-8'
                : ''
            }`}
          >
            03. Baterai
          </button>
          <button
            onClick={() => {
              setActiveModal('none');
              handleSwitchExhibitPage('breadboard');
            }}
            className={`hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activePage === 'breadboard' && activeModal === 'none'
                ? 'text-cyan-400 underline underline-offset-8'
                : ''
            }`}
          >
            04. Breadboard
          </button>
          <button
            onClick={() => {
              setActiveModal('none');
              handleSwitchExhibitPage('wire-connector');
            }}
            className={`hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activePage === 'wire-connector' && activeModal === 'none'
                ? 'text-rose-400 underline underline-offset-8'
                : ''
            }`}
          >
            05. Terminal
          </button>
          <button
            onClick={() => {
              setActiveModal('none');
              handleSwitchExhibitPage('stirrer-project');
            }}
            className={`hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer font-bold ${
              activePage === 'stirrer-project' && activeModal === 'none'
                ? 'text-amber-300 underline underline-offset-8'
                : 'text-amber-200/80'
            }`}
          >
            06. Project Pengaduk
          </button>
          <button
            onClick={() => setActiveModal('edukasi')}
            className={`hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeModal === 'edukasi' ? 'text-sky-400 underline underline-offset-8' : ''
            }`}
          >
            Materi SD
          </button>
          <button
            onClick={() => setActiveModal('quiz')}
            className={`hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeModal === 'quiz' ? 'text-sky-400 underline underline-offset-8' : ''
            }`}
          >
            Kuis Mini
          </button>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={() => setActiveModal('json-code')}
            className="px-4 py-2 text-xs font-semibold text-slate-950 bg-emerald-400 rounded-lg hover:bg-emerald-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Buka JSON &amp; .GLB
          </button>
        </div>
      </header>

      {/* ====================================================================
          2. FULL-BLEED 3D WEBGL VIEWPORT CONTAINER
         ==================================================================== */}
      <div
        ref={canvasMountRef}
        className={`absolute inset-0 z-0 w-full h-full ${
          isBreadboard ? 'cursor-crosshair' : 'cursor-grab active:cursor-grabbing'
        }`}
      />

      {/* ====================================================================
          3. 3D PROJECTED INTERACTIVE HOTSPOT MARKERS (TITIK HOTSPOT)
         ==================================================================== */}
      <div
        className={`pointer-events-none absolute inset-0 z-10 overflow-hidden transition-opacity duration-200 ${
          showHotspotPins &&
          activeModal === 'none' &&
          !(isStirrer && stirrerViewMode === 'mechanical-only')
            ? 'opacity-100'
            : 'opacity-0'
        }`}
      >
        {currentHotspotList.map((spot, index) => {
          const isSelected = selectedHotspot?.id === spot.id;
          return (
            <button
              key={spot.id}
              ref={(el) => {
                hotspotDomRefs.current[spot.id] = el;
              }}
              onClick={() => handleSelectHotspot(spot)}
              style={{ left: 0, top: 0 }}
              className={`group absolute flex items-center gap-2 px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shadow-lg ${
                isSelected
                  ? 'bg-amber-400 text-slate-950 border-amber-200 z-20'
                  : 'bg-[#0F172A]/95 text-slate-100 border-slate-700 hover:border-sky-400'
              }`}
            >
              <span
                className={`w-5 h-5 rounded flex items-center justify-center font-mono text-[11px] font-bold ${
                  isSelected ? 'bg-slate-950 text-amber-400' : 'bg-sky-500/20 text-sky-400'
                }`}
              >
                {index + 1}
              </span>
              <span>{spot.bagian}</span>
            </button>
          );
        })}
      </div>

      {/* ====================================================================
          4. TOP-LEFT EXHIBIT PAGE SWITCHER & ACTIVE HOTSPOT CALLOUT CARD
         ==================================================================== */}
      <div className="pointer-events-none absolute top-18 left-4 md:left-6 z-10 flex flex-col gap-3 max-w-md">
        <div className="pointer-events-auto p-4 rounded-xl bg-[#0F172A]/95 border border-slate-800 shadow-xl space-y-3">
          {/* Interactive 6-Page Switcher (2x3 Compact Grid) */}
          <div className="grid grid-cols-3 gap-1 p-1 bg-[#090E1A] rounded-lg border border-slate-800">
            <button
              onClick={() => handleSwitchExhibitPage('limit-switch')}
              className={`py-1.5 px-1.5 rounded-md text-[10px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                activePage === 'limit-switch'
                  ? 'bg-sky-500 text-slate-950'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              1. Limit Switch
            </button>
            <button
              onClick={() => handleSwitchExhibitPage('tt-gearbox')}
              className={`py-1.5 px-1.5 rounded-md text-[10px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                activePage === 'tt-gearbox'
                  ? 'bg-amber-400 text-slate-950'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              2. Gearbox
            </button>
            <button
              onClick={() => handleSwitchExhibitPage('battery-holder')}
              className={`py-1.5 px-1.5 rounded-md text-[10px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                activePage === 'battery-holder'
                  ? 'bg-emerald-400 text-slate-950'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              3. Baterai AA
            </button>
            <button
              onClick={() => handleSwitchExhibitPage('breadboard')}
              className={`py-1.5 px-1.5 rounded-md text-[10px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                activePage === 'breadboard'
                  ? 'bg-cyan-400 text-slate-950'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              4. Breadboard
            </button>
            <button
              onClick={() => handleSwitchExhibitPage('wire-connector')}
              className={`py-1.5 px-1.5 rounded-md text-[10px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                activePage === 'wire-connector'
                  ? 'bg-rose-400 text-slate-950'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              5. Terminal
            </button>
            <button
              onClick={() => handleSwitchExhibitPage('stirrer-project')}
              className={`py-1.5 px-1.5 rounded-md text-[10px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                activePage === 'stirrer-project'
                  ? 'bg-amber-300 text-slate-950'
                  : 'text-amber-300/80 hover:text-white'
              }`}
            >
              6. Project Akhir
            </button>
          </div>

          {/* Unboxed Metadata Line */}
          <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
            <span>
              {isStirrer
                ? 'Halaman 6 · Final Project SD'
                : isConnector
                ? 'Halaman 5 · Sambungan Kabel'
                : isBreadboard
                ? 'Halaman 4 · Papan Rangkaian'
                : isBattery
                ? 'Halaman 3 · Sumber Energi'
                : isGearbox
                ? 'Halaman 2 · Penggerak Roda'
                : 'Halaman 1 · Sensor Sentuh'}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono text-amber-400">
              {isStirrer
                ? 'Rangkaian Seri 2 Saklar'
                : isConnector
                ? 'CH-2 (2 Pin Tekan)'
                : isBreadboard
                ? 'Half-Size (210 Lubang)'
                : isBattery
                ? '2x AA (3.0V DC)'
                : isGearbox
                ? 'Rasio 1:48'
                : '3 Kaki (C, NO, NC)'}
            </span>
          </div>

          <h1 className="text-lg font-bold text-white tracking-tight">{currentTitle}</h1>

          {/* Explicit Dual-Coded Status Indicator & 3 View Modes (Layering) for Halaman 6 */}
          {isStirrer ? (
            <div className="space-y-2.5">
              {/* 3 Mode Tampilan (Layering) Selector */}
              <div className="p-2 rounded-lg bg-[#090E1A] border border-slate-800 space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-bold text-amber-300">
                  <span className="flex items-center gap-1">
                    <Layers className="w-3.5 h-3.5" />
                    <span>3 Mode Tampilan (Layering 3D):</span>
                  </span>
                  <span className="font-mono text-[10px] text-slate-400">Pilih Mode</span>
                </div>
                <div className="grid grid-cols-3 gap-1">
                  <button
                    onClick={() => {
                      soundManager.playClickSnap(true);
                      setStirrerViewMode('mechanical-only');
                    }}
                    className={`py-1.5 px-1.5 rounded text-[10px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                      stirrerViewMode === 'mechanical-only'
                        ? 'bg-amber-400 text-slate-950'
                        : 'bg-slate-800/80 text-slate-300 hover:text-white'
                    }`}
                  >
                    1. Kerangka Saja
                  </button>
                  <button
                    onClick={() => {
                      soundManager.playClickSnap(true);
                      setStirrerViewMode('wiring-only');
                    }}
                    className={`py-1.5 px-1.5 rounded text-[10px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                      stirrerViewMode === 'wiring-only'
                        ? 'bg-sky-400 text-slate-950'
                        : 'bg-slate-800/80 text-slate-300 hover:text-white'
                    }`}
                  >
                    2. Jalur Kabel
                  </button>
                  <button
                    onClick={() => {
                      soundManager.playClickSnap(true);
                      setStirrerViewMode('full-assembly');
                    }}
                    className={`py-1.5 px-1.5 rounded text-[10px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                      stirrerViewMode === 'full-assembly'
                        ? 'bg-emerald-400 text-slate-950'
                        : 'bg-slate-800/80 text-slate-300 hover:text-white'
                    }`}
                  >
                    3. Rakitan Utuh
                  </button>
                </div>
                <p className="text-[11px] text-slate-300 leading-snug pt-0.5">
                  &ldquo;
                  {
                    STIRRER_TUGAS_2_JSON_DATA.mode_tampilan[
                      stirrerViewMode === 'mechanical-only'
                        ? 0
                        : stirrerViewMode === 'wiring-only'
                        ? 1
                        : 2
                    ].pesan
                  }
                  &rdquo;
                </p>
              </div>

              {/* Series Circuit Status Indicator */}
              <div
                className={`p-2.5 rounded-lg border space-y-1.5 text-xs ${
                  stirrerViewMode === 'mechanical-only'
                    ? 'bg-amber-950/70 border-amber-500/40 text-amber-200'
                    : isStirrerRunning
                    ? 'bg-emerald-950/80 border-emerald-500/50 text-emerald-200'
                    : 'bg-rose-950/80 border-rose-500/50 text-rose-200'
                }`}
              >
                <div className="flex items-center justify-between gap-2 font-bold">
                  <span className="flex items-center gap-1.5">
                    <CupSoda className="w-4 h-4 shrink-0" />
                    <span>
                      {stirrerViewMode === 'mechanical-only'
                        ? 'MODE 1: KERANGKA STIK ES KRIM & ENGSEL'
                        : isStirrerRunning
                        ? 'SENDOK BERPUTAR MENGADUK!'
                        : !isMainSwitchOn && !isLidClosed
                        ? 'BERHENTI (Saklar OFF & Tutup Terbuka)'
                        : !isMainSwitchOn
                        ? 'BERHENTI (Saklar Baterai Masih OFF)'
                        : 'BERHENTI AMAN (Tutup Mesin Terbuka!)'}
                    </span>
                  </span>
                  <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-black/40 tabular-nums shrink-0">
                    {stirrerViewMode === 'mechanical-only'
                      ? 'MEKANIK'
                      : isStirrerRunning
                      ? 'AKTIF'
                      : 'TERPUTUS'}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-1.5 pt-0.5 text-[11px] font-mono">
                  <span
                    className={`px-2 py-0.5 rounded bg-black/35 ${
                      isMainSwitchOn ? 'text-emerald-300' : 'text-rose-300'
                    }`}
                  >
                    Saklar: {isMainSwitchOn ? 'ON' : 'OFF'}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded bg-black/35 ${
                      isLidClosed ? 'text-emerald-300' : 'text-amber-300'
                    }`}
                  >
                    Tutup: {isLidClosed ? 'RAPAT' : 'TERBUKA'}
                  </span>
                </div>
              </div>
            </div>
          ) : isConnector ? (
            <div
              className={`p-2.5 rounded-lg border flex items-center justify-between gap-2 text-xs font-semibold ${
                connectorAutoCycle
                  ? 'bg-amber-950/80 border-amber-500/50 text-amber-200'
                  : isConnectorButtonPressed
                  ? 'bg-sky-950/80 border-sky-500/50 text-sky-200'
                  : connectorWireSlide > 0.75
                  ? 'bg-emerald-950/80 border-emerald-500/50 text-emerald-200'
                  : 'bg-rose-950/80 border-rose-500/50 text-rose-200'
              }`}
            >
              <div className="flex items-center gap-2">
                <Cable className="w-4 h-4 shrink-0" />
                <span>
                  {connectorAutoCycle
                    ? 'DEMO OTOMATIS: Tekan ➔ Masuk Kabel ➔ Jepit!'
                    : isConnectorButtonPressed
                    ? 'TOMBOL DITEKAN — Mulut Pegas Terbuka'
                    : connectorWireSlide > 0.75
                    ? 'TOMBOL DILEPAS — Pegas Menjepit Serabut Kabel!'
                    : 'KABEL DI LUAR — Tekan Tombol untuk Memasukkan'}
                </span>
              </div>
              <span className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-black/40 tabular-nums shrink-0">
                {isConnectorButtonPressed
                  ? 'TERBUKA'
                  : connectorWireSlide > 0.75
                  ? 'TERJEPIT ERAT'
                  : 'LEPAS'}
              </span>
            </div>
          ) : isBreadboard ? (
            <div
              className={`p-2.5 rounded-lg border space-y-1 text-xs ${
                hoveredStripInfo.stripType === 'power-pos'
                  ? 'bg-rose-950/80 border-rose-500/50 text-rose-200'
                  : hoveredStripInfo.stripType === 'power-neg'
                  ? 'bg-sky-950/80 border-sky-500/50 text-sky-200'
                  : 'bg-emerald-950/80 border-emerald-500/50 text-emerald-200'
              }`}
            >
              <div className="flex items-center justify-between gap-2 font-bold">
                <span className="flex items-center gap-1.5">
                  <MousePointerClick className="w-3.5 h-3.5 shrink-0" />
                  <span>{hoveredStripInfo.label}</span>
                </span>
                <span className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-black/40 tabular-nums shrink-0">
                  {hoveredStripInfo.holeCount} Lubang Nyambung
                </span>
              </div>
              <p className="text-[11px] opacity-90 leading-snug">{hoveredStripInfo.subLabel}</p>
            </div>
          ) : isBattery ? (
            <div
              className={`p-2.5 rounded-lg border flex items-center justify-between gap-2 text-xs font-semibold ${
                isBatterySwitchOn && explodedAmount < 0.35
                  ? 'bg-emerald-950/80 border-emerald-500/50 text-emerald-300'
                  : 'bg-rose-950/80 border-rose-500/50 text-rose-300'
              }`}
            >
              <div className="flex items-center gap-2">
                <Power className="w-4 h-4 shrink-0" />
                <span>
                  {explodedAmount >= 0.35
                    ? 'BATERAI DIANGKAT — Rangkaian Terlepas'
                    : isBatterySwitchOn
                    ? 'SAKLAR ON — Arus Mengalir Memutar'
                    : 'SAKLAR OFF — Arus Listrik Berhenti'}
                </span>
              </div>
              <span className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-black/40 tabular-nums shrink-0">
                {isBatterySwitchOn && explodedAmount < 0.35 ? '(+) ➔ (-)' : 'TERPUTUS'}
              </span>
            </div>
          ) : isGearbox ? (
            <div className="p-2.5 rounded-lg bg-[#162238] border border-slate-700/80 space-y-1.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-sky-300 font-semibold">Gigi Kecil (Dinamo):</span>
                <span className="font-mono font-bold text-sky-400 tabular-nums">
                  {motorRPM} RPM (Cepat)
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-emerald-300 font-semibold">Gigi Besar (As Roda):</span>
                <span className="font-mono font-bold text-emerald-400 tabular-nums">
                  {axleRPM} RPM (Kuat!)
                </span>
              </div>
            </div>
          ) : (
            <div
              className={`p-2.5 rounded-lg border flex items-center justify-between gap-2 text-xs font-semibold ${
                isSnappedToNO
                  ? 'bg-emerald-950/80 border-emerald-500/50 text-emerald-300'
                  : 'bg-sky-950/80 border-sky-500/50 text-sky-300'
              }`}
            >
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>
                  {isSnappedToNO
                    ? 'SAKLAR DITEKAN (KLIK!) — Jalur NO'
                    : 'SAKLAR SANTAI — Jalur NC'}
                </span>
              </div>
              <span className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-black/40 tabular-nums shrink-0">
                {isSnappedToNO ? 'C ➔ NO' : 'C ➔ NC'}
              </span>
            </div>
          )}

          {/* Selected Hotspot Kid Explanation */}
          {selectedHotspot && (
            <div className="pt-2 border-t border-slate-800/90 space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-amber-400 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>{selectedHotspot.bagian}</span>
                </span>
                <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                  xyz: [{selectedHotspot.koordinat.join(', ')}]
                </span>
              </div>
              <p className="text-xs text-slate-100 leading-relaxed font-medium">
                &ldquo;{selectedHotspot.pesan}&rdquo;
              </p>
              <p className="text-[11px] text-slate-400 leading-snug">
                {selectedHotspot.peran_listrik}
              </p>
            </div>
          )}

          {/* Quick mobile action buttons */}
          <div className="flex xl:hidden items-center gap-2 pt-1">
            <button
              onClick={() => setActiveModal('edukasi')}
              className="flex-1 py-1.5 px-2.5 rounded-lg bg-slate-800 text-xs font-semibold text-sky-300 text-center"
            >
              Materi SD
            </button>
            <button
              onClick={() => setActiveModal('json-code')}
              className="flex-1 py-1.5 px-2.5 rounded-lg bg-slate-800 text-xs font-semibold text-emerald-300 text-center"
            >
              JSON &amp; Kode
            </button>
            <button
              onClick={() => setActiveModal('quiz')}
              className="flex-1 py-1.5 px-2.5 rounded-lg bg-slate-800 text-xs font-semibold text-amber-300 text-center"
            >
              Kuis
            </button>
          </div>
        </div>
      </div>

      {/* ====================================================================
          5. UNIFIED COLLAPSIBLE BOTTOM CONTROL DOCK (ZERO VIEWPORT OCCLUSION)
         ==================================================================== */}
      <div
        className="fixed left-1/2 -translate-x-1/2 bottom-4 z-20 w-[min(940px,94vw)] transition-transform duration-200 ease-out"
        style={{
          transform: dockCollapsed
            ? 'translate3d(0, calc(100% - 36px), 0)'
            : 'translate3d(0, 0, 0)'
        }}
      >
        <div className="flex justify-center">
          <button
            onClick={() => setDockCollapsed((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-t-xl bg-[#0F172A] border border-b-0 border-slate-800 text-xs font-semibold text-slate-300 hover:text-white cursor-pointer"
          >
            {dockCollapsed ? (
              <>
                <ChevronUp className="w-3.5 h-3.5 text-emerald-400" />
                <span>Tampilkan Panel Kontrol 3D (H)</span>
              </>
            ) : (
              <>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                <span>Sembunyikan Kontrol (Mode Layar Penuh)</span>
              </>
            )}
          </button>
        </div>

        <div className="p-4 rounded-2xl bg-[#0F172A] border border-slate-800 shadow-2xl space-y-3.5">
          {/* Top Row: Primary Action + Sliders */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
            {/* Primary Button per Page */}
            <div className="md:col-span-4 flex items-center gap-2">
              {isStirrer ? (
                <button
                  onClick={handleToggleMainSwitch}
                  className={`w-full py-3 px-4 rounded-xl font-bold text-xs md:text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
                    isMainSwitchOn
                      ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400 shadow-lg'
                      : 'bg-rose-500 text-white hover:bg-rose-400 shadow-lg'
                  }`}
                >
                  <Power className="w-4 h-4 shrink-0" />
                  <span>
                    {isMainSwitchOn
                      ? 'PINTU 1: SAKLAR ON (Klik Matikan)'
                      : 'PINTU 1: SAKLAR OFF (Klik Nyalakan!)'}
                  </span>
                </button>
              ) : isConnector ? (
                <button
                  onClick={handleToggleConnectorButton}
                  className={`w-full py-3 px-4 rounded-xl font-bold text-xs md:text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
                    isConnectorButtonPressed
                      ? 'bg-sky-400 text-slate-950 hover:bg-sky-300 shadow-lg'
                      : 'bg-emerald-500 text-slate-950 hover:bg-emerald-400 shadow-lg'
                  }`}
                >
                  <Hand className="w-4 h-4 shrink-0" />
                  <span>
                    {isConnectorButtonPressed
                      ? 'LEPAS TOMBOL (Jepit Serabut Kabel!)'
                      : 'TEKAN TOMBOL ATAS (Buka Penjepit)'}
                  </span>
                </button>
              ) : isBreadboard ? (
                <button
                  onClick={handleToggleBreadboardAutoTour}
                  className={`w-full py-3 px-4 rounded-xl font-bold text-xs md:text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
                    breadboardAutoTour
                      ? 'bg-amber-400 text-slate-950 hover:bg-amber-300 shadow-lg'
                      : 'bg-cyan-400 text-slate-950 hover:bg-cyan-300 shadow-lg'
                  }`}
                >
                  <Sparkles className="w-4 h-4 shrink-0" />
                  <span>
                    {breadboardAutoTour
                      ? 'TUR JALUR OTOMATIS: ON (Klik Stop)'
                      : 'NYALAKAN TUR JALUR OTOMATIS'}
                  </span>
                </button>
              ) : isBattery ? (
                <button
                  onClick={handleToggleBatterySwitch}
                  className={`w-full py-3 px-4 rounded-xl font-bold text-xs md:text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
                    isBatterySwitchOn
                      ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400 shadow-lg'
                      : 'bg-rose-500 text-white hover:bg-rose-400 shadow-lg'
                  }`}
                >
                  <Power className="w-4 h-4 shrink-0" />
                  <span>
                    {isBatterySwitchOn
                      ? 'SAKLAR: ON (Klik untuk Matikan OFF)'
                      : 'TEKAN TOMBOL ON! (Alirkan Listrik)'}
                  </span>
                </button>
              ) : isGearbox ? (
                <button
                  onClick={handleToggleMotorPlay}
                  className={`w-full py-3 px-4 rounded-xl font-bold text-xs md:text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
                    isMotorPlaying
                      ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400 shadow-lg'
                      : 'bg-amber-400 text-slate-950 hover:bg-amber-300 shadow-lg'
                  }`}
                >
                  {isMotorPlaying ? (
                    <>
                      <Pause className="w-4 h-4 shrink-0" />
                      <span>PAUSE DINAMO (Hentikan Roda Gigi)</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4 shrink-0" />
                      <span>PLAY DINAMO (Putar Roda Gigi!)</span>
                    </>
                  )}
                </button>
              ) : (
                <button
                  onClick={handleTogglePress}
                  className={`w-full py-3 px-4 rounded-xl font-bold text-xs md:text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
                    isSnappedToNO
                      ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400 shadow-lg'
                      : 'bg-amber-400 text-slate-950 hover:bg-amber-300 shadow-lg'
                  }`}
                >
                  <Hand className="w-4 h-4 shrink-0" />
                  <span>
                    {isSnappedToNO
                      ? 'LEPAS TUAS (Kembali ke NC)'
                      : 'TEKAN TUAS — KLIK! (Pindah ke NO)'}
                  </span>
                </button>
              )}
            </div>

            {/* Second Control: Lid Switch (Page 6) | Wire Slide (Page 5) | Strip Selector (Page 4) | Flow Speed (Page 3) | Motor Speed (Page 2) | Lever Press (Page 1) */}
            <div className="md:col-span-3 px-3 py-2 rounded-xl bg-[#162238] border border-slate-800/80">
              {isStirrer ? (
                <button
                  onClick={handleToggleLidClosed}
                  className={`w-full py-2 px-3 rounded-lg font-bold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
                    isLidClosed
                      ? 'bg-sky-400 text-slate-950 hover:bg-sky-300'
                      : 'bg-amber-400 text-slate-950 hover:bg-amber-300'
                  }`}
                >
                  {isLidClosed ? (
                    <>
                      <Lock className="w-3.5 h-3.5 shrink-0" />
                      <span>PINTU 2: TUTUP RAPAT (Klik Buka)</span>
                    </>
                  ) : (
                    <>
                      <Unlock className="w-3.5 h-3.5 shrink-0" />
                      <span>PINTU 2: TERBUKA (Klik Tutup!)</span>
                    </>
                  )}
                </button>
              ) : isConnector ? (
                <>
                  <div className="flex items-center justify-between text-[11px] font-semibold text-slate-300 mb-1">
                    <span className="flex items-center gap-1">
                      <Cable className="w-3.5 h-3.5 text-amber-400" />
                      <span>Posisi Kabel Masuk</span>
                    </span>
                    <span className="font-mono text-amber-400 tabular-nums">
                      {Math.round(connectorWireSlide * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.02}
                    value={connectorWireSlide}
                    onChange={(e) => {
                      setConnectorAutoCycle(false);
                      setConnectorWireSlide(parseFloat(e.target.value));
                    }}
                    aria-label="Slider Dorong Kabel Masuk ke Lubang Terminal"
                    className="w-full accent-amber-400 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
                  />
                </>
              ) : isBreadboard ? (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] font-semibold text-slate-300">
                    <span>Pilih Jalur Cepat:</span>
                    <span className="font-mono text-cyan-300">Hover / Klik</span>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      onClick={() =>
                        handleHighlightSpecificBreadboardStrip('power-top-pos', '+A5')
                      }
                      className="py-1 px-2 rounded bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/40 text-[11px] font-bold text-rose-300 cursor-pointer whitespace-nowrap"
                    >
                      Tol Pinggir (+)
                    </button>
                    <button
                      onClick={() =>
                        handleHighlightSpecificBreadboardStrip('term-top-col-7', 'c7')
                      }
                      className="py-1 px-2 rounded bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-[11px] font-bold text-emerald-300 cursor-pointer whitespace-nowrap"
                    >
                      5 Lubang Tengah
                    </button>
                  </div>
                </div>
              ) : isBattery ? (
                <>
                  <div className="flex items-center justify-between text-[11px] font-semibold text-slate-300 mb-1">
                    <span className="flex items-center gap-1">
                      <Gauge className="w-3.5 h-3.5 text-amber-400" />
                      <span>Kecepatan Partikel</span>
                    </span>
                    <span className="font-mono text-amber-400 tabular-nums">
                      {batteryFlowSpeed.toFixed(1)}x
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0.4}
                    max={2.2}
                    step={0.1}
                    value={batteryFlowSpeed}
                    onChange={(e) => {
                      setIsBatterySwitchOn(true);
                      setBatteryFlowSpeed(parseFloat(e.target.value));
                    }}
                    aria-label="Slider Kecepatan Aliran Listrik"
                    className="w-full accent-amber-400 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
                  />
                </>
              ) : isGearbox ? (
                <>
                  <div className="flex items-center justify-between text-[11px] font-semibold text-slate-300 mb-1">
                    <span className="flex items-center gap-1">
                      <Gauge className="w-3.5 h-3.5 text-amber-400" />
                      <span>Daya Baterai Dinamo</span>
                    </span>
                    <span className="font-mono text-amber-400 tabular-nums">
                      {(motorSpeedMult * 4.5).toFixed(1)}V
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0.35}
                    max={1.75}
                    step={0.05}
                    value={motorSpeedMult}
                    onChange={(e) => {
                      setIsMotorPlaying(true);
                      setMotorSpeedMult(parseFloat(e.target.value));
                    }}
                    aria-label="Slider Kecepatan Dinamo"
                    className="w-full accent-amber-400 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
                  />
                </>
              ) : (
                <>
                  <div className="flex items-center justify-between text-[11px] font-semibold text-slate-300 mb-1">
                    <span>Tekanan Tuas</span>
                    <span className="font-mono text-amber-400 tabular-nums">
                      {Math.round((isPressed ? 1 : Number(pressSlider)) * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.01}
                    value={isPressed ? 1 : Number(pressSlider)}
                    onChange={(e) => {
                      const val = parseFloat(e.target.value);
                      setRobotAutoMode(false);
                      setIsPressed(val >= 0.98);
                      setPressSlider(val);
                    }}
                    aria-label="Slider Tekanan Tuas"
                    className="w-full accent-amber-400 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
                  />
                </>
              )}
            </div>

            {/* X-Ray Casing Opacity Slider */}
            <div className="md:col-span-3 px-3 py-2 rounded-xl bg-[#162238] border border-slate-800/80">
              <div className="flex items-center justify-between text-[11px] font-semibold text-slate-300 mb-1">
                <span className="flex items-center gap-1">
                  <Eye className="w-3.5 h-3.5 text-sky-400" />
                  <span>
                    {isStirrer
                      ? 'X-Ray Komponen'
                      : isConnector || isBreadboard
                      ? 'Opacity Plastik Putih'
                      : isBattery
                      ? 'Opacity Tutup Holder'
                      : 'Opacity X-Ray'}
                  </span>
                </span>
                <span className="font-mono text-sky-400 tabular-nums">
                  {xRayOpacity.toFixed(2)} ({Math.round(xRayOpacity * 100)}%)
                </span>
              </div>
              <input
                type="range"
                min={0.08}
                max={1.0}
                step={0.02}
                value={xRayOpacity}
                onChange={(e) => setXRayOpacity(parseFloat(e.target.value))}
                aria-label="Slider Transparansi Mode X-Ray"
                className="w-full accent-sky-400 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
              />
            </div>

            {/* Exploded View / Lift Casing Slider */}
            <div className="md:col-span-2 px-3 py-2 rounded-xl bg-[#162238] border border-slate-800/80">
              <div className="flex items-center justify-between text-[11px] font-semibold text-slate-300 mb-1">
                <span className="flex items-center gap-1">
                  <Layers className="w-3.5 h-3.5 text-purple-400" />
                  <span>
                    {isStirrer
                      ? 'Angkat Tutup'
                      : isConnector || isBreadboard
                      ? 'Angkat Plastik'
                      : isBattery
                      ? 'Angkat Baterai'
                      : 'Buka Casing'}
                  </span>
                </span>
                <span className="font-mono text-purple-300 tabular-nums">
                  {Math.round(explodedAmount * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.02}
                value={explodedAmount}
                onChange={(e) => setExplodedAmount(parseFloat(e.target.value))}
                aria-label="Slider Buka Casing atau Angkat Baterai"
                className="w-full accent-purple-400 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
              />
            </div>
          </div>

          {/* Bottom Row: Quick Toggles & Camera View Presets */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800/90">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                onClick={() =>
                  setXRayOpacity(
                    isXRayActive
                      ? 1.0
                      : isBreadboard
                      ? 0.12
                      : isConnector
                      ? 0.2
                      : isStirrer
                      ? 0.3
                      : 0.25
                  )
                }
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  isXRayActive
                    ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40'
                    : 'bg-slate-800 text-slate-300 hover:text-white'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                <span>{isXRayActive ? 'X-Ray: AKTIF' : 'X-Ray: NONAKTIF'}</span>
              </button>

              {isStirrer ? (
                <>
                  <button
                    onClick={() => {
                      soundManager.playClickSnap(true);
                      setStirrerViewMode((prev) =>
                        prev === 'full-assembly'
                          ? 'wiring-only'
                          : prev === 'wiring-only'
                          ? 'mechanical-only'
                          : 'full-assembly'
                      );
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/20 text-amber-300 border border-amber-500/40 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Layers className="w-3.5 h-3.5" />
                    <span>
                      Mode:{' '}
                      {stirrerViewMode === 'mechanical-only'
                        ? '1. Kerangka Saja'
                        : stirrerViewMode === 'wiring-only'
                        ? '2. Jalur Kabel'
                        : '3. Rakitan Utuh'}
                    </span>
                  </button>
                  <button
                    onClick={() => {
                      soundManager.playClickSnap(true);
                      if (stirrerViewMode === 'mechanical-only') {
                        setStirrerViewMode('full-assembly');
                      }
                      setIsMainSwitchOn(true);
                      setIsLidClosed(true);
                      setExplodedAmount(0);
                    }}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      isStirrerRunning && stirrerViewMode !== 'mechanical-only'
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                        : 'bg-slate-800 text-slate-300 hover:text-white'
                    }`}
                  >
                    <CupSoda className="w-3.5 h-3.5" />
                    <span>
                      {isStirrerRunning && stirrerViewMode !== 'mechanical-only'
                        ? 'Mesin Sedang Mengaduk!'
                        : 'Aktifkan Kedua Pintu (Mulai Mengaduk)'}
                    </span>
                  </button>
                </>
              ) : isConnector ? (
                <button
                  onClick={() => setConnectorAutoCycle((prev) => !prev)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    connectorAutoCycle
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                      : 'bg-slate-800 text-slate-300 hover:text-white'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>
                    {connectorAutoCycle
                      ? 'Animasi Pasang Kabel: ON'
                      : 'Simulasi Pasang Kabel Otomatis'}
                  </span>
                </button>
              ) : isBreadboard ? (
                <>
                  <button
                    onClick={() => setExplodedAmount((prev) => (prev > 0.2 ? 0 : 0.85))}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      explodedAmount > 0.2
                        ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40'
                        : 'bg-slate-800 text-slate-300 hover:text-white'
                    }`}
                  >
                    <Layers className="w-3.5 h-3.5" />
                    <span>
                      {explodedAmount > 0.2 ? 'Tutup Casing Putih' : 'Buka Casing (Exploded)'}
                    </span>
                  </button>
                  <button
                    onClick={() => setShowBreadboardDemoCircuit((prev) => !prev)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      showBreadboardDemoCircuit
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                        : 'bg-slate-800 text-slate-300 hover:text-white'
                    }`}
                  >
                    <Cpu className="w-3.5 h-3.5" />
                    <span>
                      {showBreadboardDemoCircuit ? 'Contoh LED: TAMPIL' : 'Pasang Contoh LED'}
                    </span>
                  </button>
                </>
              ) : isBattery ? (
                <button
                  onClick={() => setExplodedAmount((prev) => (prev > 0.2 ? 0 : 0.75))}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    explodedAmount > 0.2
                      ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40'
                      : 'bg-slate-800 text-slate-300 hover:text-white'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>
                    {explodedAmount > 0.2 ? 'Pasang Kembali Baterai' : 'Keluarkan Baterai'}
                  </span>
                </button>
              ) : isGearbox ? (
                <button
                  onClick={() => setShowRobotWheel((prev) => !prev)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    showRobotWheel
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                      : 'bg-slate-800 text-slate-300 hover:text-white'
                  }`}
                >
                  <Disc className="w-3.5 h-3.5" />
                  <span>{showRobotWheel ? 'Ban Robot: TERPASANG' : 'Pasang Ban Robot'}</span>
                </button>
              ) : (
                <button
                  onClick={() => setRobotAutoMode((prev) => !prev)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    robotAutoMode
                      ? 'bg-orange-500/20 text-orange-300 border border-orange-500/40'
                      : 'bg-slate-800 text-slate-300 hover:text-white'
                  }`}
                >
                  <Bot className="w-3.5 h-3.5" />
                  <span>{robotAutoMode ? 'Simulasi Robot: AKTIF' : 'Simulasi Robot Nabrak'}</span>
                </button>
              )}

              <button
                onClick={() => setShowHotspotPins((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  showHotspotPins
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                    : 'bg-slate-800 text-slate-300 hover:text-white'
                }`}
              >
                <MapPin className="w-3.5 h-3.5" />
                <span>Hotspot</span>
              </button>

              <button
                onClick={() => setSoundEnabled((prev) => !prev)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800 text-xs font-semibold text-slate-300 hover:text-white transition-colors cursor-pointer"
                title="Efek Suara"
              >
                {soundEnabled ? (
                  <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <VolumeX className="w-3.5 h-3.5 text-slate-500" />
                )}
              </button>
            </div>

            {/* Camera Angle Presets */}
            <div className="flex flex-wrap items-center gap-1.5">
              {Object.entries(currentCameraPresets).map(([key, preset]) => (
                <button
                  key={key}
                  onClick={() => triggerCameraFly(preset.pos, preset.target, key)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    activeCameraPreset === key
                      ? 'bg-slate-200 text-slate-950'
                      : 'bg-slate-800 text-slate-300 hover:text-white'
                  }`}
                >
                  {preset.label}
                </button>
              ))}

              <button
                onClick={() => {
                  setIsPressed(false);
                  setPressSlider(0);
                  setRobotAutoMode(false);
                  setIsMotorPlaying(true);
                  setMotorSpeedMult(1.0);
                  setShowRobotWheel(false);
                  setIsBatterySwitchOn(true);
                  setBatteryFlowSpeed(1.0);
                  setBreadboardAutoTour(false);
                  setShowBreadboardDemoCircuit(true);
                  setIsConnectorButtonPressed(false);
                  setConnectorWireSlide(1.0);
                  setConnectorAutoCycle(false);
                  setStirrerViewMode('full-assembly');
                  setIsMainSwitchOn(true);
                  setIsLidClosed(true);
                  setXRayOpacity(
                    isStirrer
                      ? 0.32
                      : isConnector
                      ? 0.2
                      : isBreadboard
                      ? 0.14
                      : isBattery
                      ? 0.24
                      : 0.3
                  );
                  setExplodedAmount(0);
                  const iso = isStirrer
                    ? STIRRER_CAMERA_PRESETS.iso
                    : isConnector
                    ? CONNECTOR_CAMERA_PRESETS.iso
                    : isBreadboard
                    ? BREADBOARD_CAMERA_PRESETS.iso
                    : isBattery
                    ? BATTERY_CAMERA_PRESETS.iso
                    : isGearbox
                    ? GEARBOX_CAMERA_PRESETS.iso
                    : SWITCH_CAMERA_PRESETS.iso;
                  triggerCameraFly(iso.pos, iso.target, 'iso');
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-300 cursor-pointer"
                title="Reset Simulasi"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>

              <button
                onClick={() => setActiveModal('edukasi')}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-sky-500/20 hover:bg-sky-500/30 border border-sky-500/40 text-xs font-semibold text-sky-300 cursor-pointer whitespace-nowrap"
              >
                <span>Materi Anak SD</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ====================================================================
          6. MODAL DRAWER FOR KID ANALOGY, TUGAS 2 JSON & TUGAS 1 THREE.JS CODE
         ==================================================================== */}
      <EducationModal
        activePage={activePage}
        activeTab={activeModal}
        onClose={() => setActiveModal('none')}
        isSnappedToNO={isSnappedToNO}
        onTogglePress={handleTogglePress}
        isMotorPlaying={isMotorPlaying}
        onToggleMotorPlay={handleToggleMotorPlay}
        isBatterySwitchOn={isBatterySwitchOn}
        onToggleBatterySwitch={handleToggleBatterySwitch}
        breadboardAutoTour={breadboardAutoTour}
        onToggleBreadboardAutoTour={handleToggleBreadboardAutoTour}
        isConnectorButtonPressed={isConnectorButtonPressed}
        onToggleConnectorButton={handleToggleConnectorButton}
        stirrerViewMode={stirrerViewMode}
        onSelectStirrerViewMode={(mode) => {
          soundManager.playClickSnap(true);
          setStirrerViewMode(mode);
        }}
        isMainSwitchOn={isMainSwitchOn}
        onToggleMainSwitch={handleToggleMainSwitch}
        isLidClosed={isLidClosed}
        onToggleLidClosed={handleToggleLidClosed}
        onSelectHotspot={handleSelectHotspot}
        onExportGLB={handleExportGLB}
        isExportingGLB={isExportingGLB}
      />
    </div>
  );
}
