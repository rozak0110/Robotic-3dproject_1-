import React, { useState, useEffect } from 'react';
import {
  X,
  Copy,
  Check,
  Download,
  TrainTrack,
  Bike,
  BatteryCharging,
  Grid,
  Cable,
  CupSoda,
  Zap,
  Sparkles,
  Focus,
  CheckCircle2,
  XCircle,
  RotateCcw,
  FileCode2,
  FileJson,
  Box
} from 'lucide-react';
import {
  ExhibitPageId,
  TUGAS_2_JSON_DATA,
  EXTENDED_HOTSPOTS,
  QUIZ_QUESTIONS,
  THREEJS_STANDALONE_CODE,
  GEARBOX_TUGAS_2_JSON_DATA,
  GEARBOX_EXTENDED_HOTSPOTS,
  GEARBOX_QUIZ_QUESTIONS,
  GEARBOX_THREEJS_STANDALONE_CODE,
  BATTERY_TUGAS_2_JSON_DATA,
  BATTERY_EXTENDED_HOTSPOTS,
  BATTERY_QUIZ_QUESTIONS,
  BATTERY_THREEJS_STANDALONE_CODE,
  BREADBOARD_TUGAS_2_JSON_DATA,
  BREADBOARD_EXTENDED_HOTSPOTS,
  BREADBOARD_QUIZ_QUESTIONS,
  BREADBOARD_THREEJS_STANDALONE_CODE,
  CONNECTOR_TUGAS_2_JSON_DATA,
  CONNECTOR_EXTENDED_HOTSPOTS,
  CONNECTOR_QUIZ_QUESTIONS,
  CONNECTOR_THREEJS_STANDALONE_CODE,
  STIRRER_TUGAS_2_JSON_DATA,
  STIRRER_EXTENDED_HOTSPOTS,
  STIRRER_QUIZ_QUESTIONS,
  STIRRER_THREEJS_STANDALONE_CODE,
  StirrerViewMode,
  HotspotItem
} from '../data/educationData';

export type ActiveModalTab = 'none' | 'edukasi' | 'json-code' | 'quiz';

interface EducationModalProps {
  activePage: ExhibitPageId;
  activeTab: ActiveModalTab;
  onClose: () => void;
  // Limit switch state (Page 1)
  isSnappedToNO: boolean;
  onTogglePress: () => void;
  // Gearbox state (Page 2)
  isMotorPlaying: boolean;
  onToggleMotorPlay: () => void;
  // Battery holder state (Page 3)
  isBatterySwitchOn: boolean;
  onToggleBatterySwitch: () => void;
  // Breadboard state (Page 4)
  breadboardAutoTour: boolean;
  onToggleBreadboardAutoTour: () => void;
  // Wire Connector state (Page 5)
  isConnectorButtonPressed: boolean;
  onToggleConnectorButton: () => void;
  // Stirrer Final Project state (Page 6)
  stirrerViewMode: StirrerViewMode;
  onSelectStirrerViewMode: (mode: StirrerViewMode) => void;
  isMainSwitchOn: boolean;
  onToggleMainSwitch: () => void;
  isLidClosed: boolean;
  onToggleLidClosed: () => void;
  // Shared handlers
  onSelectHotspot: (hotspot: HotspotItem) => void;
  onExportGLB: () => void;
  isExportingGLB: boolean;
}

export const EducationModal: React.FC<EducationModalProps> = ({
  activePage,
  activeTab,
  onClose,
  isSnappedToNO,
  onTogglePress,
  isMotorPlaying,
  onToggleMotorPlay,
  isBatterySwitchOn,
  onToggleBatterySwitch,
  breadboardAutoTour,
  onToggleBreadboardAutoTour,
  isConnectorButtonPressed,
  onToggleConnectorButton,
  stirrerViewMode,
  onSelectStirrerViewMode,
  isMainSwitchOn,
  onToggleMainSwitch,
  isLidClosed,
  onToggleLidClosed,
  onSelectHotspot,
  onExportGLB,
  isExportingGLB
}) => {
  const [copiedJson, setCopiedJson] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [codeSubTab, setCodeSubTab] = useState<'json' | 'threejs'>('json');

  // Interactive SVG preview state for Breadboard inside the modal
  const [svgBreadboardMode, setSvgBreadboardMode] = useState<'power' | 'terminal'>('terminal');

  // Quiz state
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  // Reset quiz when switching exhibit page
  useEffect(() => {
    setQuizAnswers({});
    setQuizSubmitted(false);
  }, [activePage]);

  if (activeTab === 'none') return null;

  const isStirrer = activePage === 'stirrer-project';
  const isConnector = activePage === 'wire-connector';
  const isBreadboard = activePage === 'breadboard';
  const isBattery = activePage === 'battery-holder';
  const isGearbox = activePage === 'tt-gearbox';

  const currentRawJsonObj = isStirrer
    ? STIRRER_TUGAS_2_JSON_DATA
    : isConnector
    ? CONNECTOR_TUGAS_2_JSON_DATA
    : isBreadboard
    ? BREADBOARD_TUGAS_2_JSON_DATA
    : isBattery
    ? BATTERY_TUGAS_2_JSON_DATA
    : isGearbox
    ? GEARBOX_TUGAS_2_JSON_DATA
    : TUGAS_2_JSON_DATA;

  const displayTitle = isStirrer
    ? STIRRER_TUGAS_2_JSON_DATA.nama_project
    : (currentRawJsonObj as typeof TUGAS_2_JSON_DATA).nama_komponen;

  const displayAnalogyOrConcept = isStirrer
    ? STIRRER_TUGAS_2_JSON_DATA.konsep_utama
    : (currentRawJsonObj as typeof TUGAS_2_JSON_DATA).analogi_anak;

  const displayHowItWorks = isStirrer
    ? STIRRER_TUGAS_2_JSON_DATA.konsep_utama
    : (currentRawJsonObj as typeof TUGAS_2_JSON_DATA).cara_kerja_dalamnya;

  const currentHotspots = isStirrer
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

  const currentQuiz = isStirrer
    ? STIRRER_QUIZ_QUESTIONS
    : isConnector
    ? CONNECTOR_QUIZ_QUESTIONS
    : isBreadboard
    ? BREADBOARD_QUIZ_QUESTIONS
    : isBattery
    ? BATTERY_QUIZ_QUESTIONS
    : isGearbox
    ? GEARBOX_QUIZ_QUESTIONS
    : QUIZ_QUESTIONS;

  const currentThreeCode = isStirrer
    ? STIRRER_THREEJS_STANDALONE_CODE
    : isConnector
    ? CONNECTOR_THREEJS_STANDALONE_CODE
    : isBreadboard
    ? BREADBOARD_THREEJS_STANDALONE_CODE
    : isBattery
    ? BATTERY_THREEJS_STANDALONE_CODE
    : isGearbox
    ? GEARBOX_THREEJS_STANDALONE_CODE
    : THREEJS_STANDALONE_CODE;

  const jsonFormatted = JSON.stringify(currentRawJsonObj, null, 2);

  const handleCopyJson = () => {
    navigator.clipboard.writeText(jsonFormatted);
    setCopiedJson(true);
    setTimeout(() => setCopiedJson(false), 2000);
  };

  const handleDownloadJson = () => {
    const blob = new Blob([jsonFormatted], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = isStirrer
      ? 'materi_project_mesin_pengaduk_otomatis_sd.json'
      : isConnector
      ? 'materi_edukasi_terminal_kabel_sd.json'
      : isBreadboard
      ? 'materi_edukasi_breadboard_sd.json'
      : isBattery
      ? 'materi_edukasi_baterai_holder_sd.json'
      : isGearbox
      ? 'materi_edukasi_gearbox_motor_sd.json'
      : 'materi_edukasi_limit_switch_sd.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(currentThreeCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const correctCount = currentQuiz.reduce((acc, q) => {
    return acc + (quizAnswers[q.id] === q.correctIndex ? 1 : 0);
  }, 0);

  const isStirrerRunning = isMainSwitchOn && isLidClosed;

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-4 md:p-6 bg-black/70">
      <div
        className="relative w-full max-w-4xl max-h-[86vh] flex flex-col rounded-2xl bg-[#0F172A] border border-slate-800 shadow-2xl overflow-hidden text-slate-100"
        role="dialog"
        aria-modal="true"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-[#131D33]">
          <div>
            <p className="text-xs font-medium text-amber-400">
              {isStirrer
                ? 'Halaman 6 (Final Project) · Rangkaian Seri 2 Saklar Pengaman (Kelas 3–4 SD)'
                : isConnector
                ? 'Halaman 5 · Koleksi Penyambung Kabel Cepat (CH-2 Quick Wire Connector)'
                : isBreadboard
                ? 'Halaman 4 · Koleksi Papan Rangkaian Tanpa Solder (Breadboard Half-Size)'
                : isBattery
                ? 'Halaman 3 · Koleksi Sumber Energi Robot (Baterai AA & Holder)'
                : isGearbox
                ? 'Halaman 2 · Koleksi Penggerak Robot Mobil (TT Motor Kuning)'
                : 'Halaman 1 · Koleksi Sensor Sentuh Mekanik (Limit Switch)'}
            </p>
            <h2 className="text-xl font-bold tracking-tight text-white mt-0.5">
              {activeTab === 'edukasi' && `Konsep & Cara Kerja: ${displayTitle}`}
              {activeTab === 'json-code' && `JSON Materi Edukasi & Aset 3D — ${displayTitle}`}
              {activeTab === 'quiz' && `Kuis Detektif Robot SD — ${displayTitle}`}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            aria-label="Tutup Panel"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          {/* TAB 1: MATERI EDUKASI ANAK SD */}
          {activeTab === 'edukasi' && (
            <>
              <div className="p-5 rounded-xl bg-[#162238] border border-slate-800 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
                      {isStirrer ? (
                        <CupSoda className="w-5 h-5" />
                      ) : isConnector ? (
                        <Cable className="w-5 h-5" />
                      ) : isBreadboard ? (
                        <Grid className="w-5 h-5" />
                      ) : isBattery ? (
                        <BatteryCharging className="w-5 h-5" />
                      ) : isGearbox ? (
                        <Bike className="w-5 h-5" />
                      ) : (
                        <TrainTrack className="w-5 h-5" />
                      )}
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-white">
                        {isStirrer
                          ? 'Konsep Utama: 2 Penjaga Pintu Listrik (Rangkaian Seri)!'
                          : isConnector
                          ? 'Analogi Anak SD: Jembatan Rahasia & Robot Bermulut Kuat!'
                          : isBreadboard
                          ? 'Analogi Anak SD: Papan Lego Listrik & Jalan Tol Rahasia!'
                          : isBattery
                          ? 'Analogi Anak SD: Toren Air Raksasa & Pipa Air Listrik!'
                          : isGearbox
                          ? 'Analogi Anak SD: Oper Gigi Sepeda Balap Saat Menanjak!'
                          : 'Analogi Anak SD: Wesel Pemindah Jalur Rel Kereta Api'}
                      </h3>
                      <p className="text-xs text-slate-400">
                        {isStirrer ? `Project: ${displayTitle}` : `Komponen: ${displayTitle}`}
                      </p>
                    </div>
                  </div>

                  {isStirrer ? (
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        onClick={onToggleMainSwitch}
                        className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                          isMainSwitchOn
                            ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                            : 'bg-rose-500 text-white hover:bg-rose-400'
                        }`}
                      >
                        Pintu 1 (Saklar Baterai): {isMainSwitchOn ? 'ON' : 'OFF'}
                      </button>
                      <button
                        onClick={onToggleLidClosed}
                        className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                          isLidClosed
                            ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                            : 'bg-amber-400 text-slate-950 hover:bg-amber-300'
                        }`}
                      >
                        Pintu 2 (Tutup Mesin): {isLidClosed ? 'TERTUTUP' : 'TERBUKA'}
                      </button>
                    </div>
                  ) : isConnector ? (
                    <button
                      onClick={onToggleConnectorButton}
                      className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        isConnectorButtonPressed
                          ? 'bg-sky-400 text-slate-950 hover:bg-sky-300'
                          : 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                      }`}
                    >
                      {isConnectorButtonPressed
                        ? 'Tombol DITEKAN (Mulut Terbuka) — Klik untuk Lepas & Jepit!'
                        : 'Tombol DILEPAS (Menggigit Kabel Erat!) — Klik untuk Tekan'}
                    </button>
                  ) : isBreadboard ? (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() =>
                          setSvgBreadboardMode((prev) =>
                            prev === 'terminal' ? 'power' : 'terminal'
                          )
                        }
                        className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-emerald-500 text-slate-950 hover:bg-emerald-400 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        {svgBreadboardMode === 'terminal'
                          ? 'Lihat: Jalan Perumahan (5 Lubang Tengah)'
                          : 'Lihat: Jalan Tol Utama (Garis Merah/Biru)'}
                      </button>
                      <button
                        onClick={onToggleBreadboardAutoTour}
                        className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                          breadboardAutoTour
                            ? 'bg-amber-400 text-slate-950'
                            : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                        }`}
                      >
                        {breadboardAutoTour ? 'Tur Otomatis: ON' : 'Tur Otomatis: OFF'}
                      </button>
                    </div>
                  ) : isBattery ? (
                    <button
                      onClick={onToggleBatterySwitch}
                      className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        isBatterySwitchOn
                          ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                          : 'bg-rose-500 text-white hover:bg-rose-400'
                      }`}
                    >
                      {isBatterySwitchOn
                        ? 'Saklar: ON (Listrik Mengalir Memutar) — Klik untuk OFF'
                        : 'Saklar: OFF (Aliran Berhenti) — Klik untuk ON!'}
                    </button>
                  ) : isGearbox ? (
                    <button
                      onClick={onToggleMotorPlay}
                      className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        isMotorPlaying
                          ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                          : 'bg-amber-400 text-slate-950 hover:bg-amber-300'
                      }`}
                    >
                      {isMotorPlaying
                        ? 'Dinamo Menyala (Berputar) — Klik untuk Pause'
                        : 'Dinamo Berhenti — Klik untuk Play!'}
                    </button>
                  ) : (
                    <button
                      onClick={onTogglePress}
                      className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        isSnappedToNO
                          ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                          : 'bg-sky-500 text-slate-950 hover:bg-sky-400'
                      }`}
                    >
                      {isSnappedToNO
                        ? 'Status: DITEKAN (Jalur NO Aktif) — Klik untuk Lepas'
                        : 'Status: SANTAI (Jalur NC Aktif) — Klik untuk Tekan!'}
                    </button>
                  )}
                </div>

                <p className="text-sm text-slate-200 leading-relaxed">
                  {displayAnalogyOrConcept}
                </p>

                {/* Interactive SVG Visual Diagram per Exhibit */}
                {isStirrer ? (
                  <div className="p-4 rounded-xl bg-[#0B111E] border border-slate-800/90">
                    <svg
                      viewBox="0 0 680 185"
                      className="w-full h-auto"
                      role="img"
                      aria-label="Diagram Rangkaian Seri Dua Penjaga Pintu Listrik pada Mesin Pengaduk Otomatis"
                    >
                      {/* Battery Source */}
                      <rect
                        x="20"
                        y="55"
                        width="115"
                        height="75"
                        rx="10"
                        fill="#131E32"
                        stroke="#F59E0B"
                        strokeWidth="2"
                      />
                      <text x="77" y="84" fill="#FBBF24" fontSize="12" fontWeight="800" textAnchor="middle">
                        BATERAI 2xAA
                      </text>
                      <text x="77" y="106" fill="#94A3B8" fontSize="10" textAnchor="middle">
                        Sumber Listrik 3V
                      </text>

                      {/* Wire 1 to Gate 1 */}
                      <line
                        x1="135"
                        y1="75"
                        x2="185"
                        y2="75"
                        stroke="#EF4444"
                        strokeWidth="6"
                      />

                      {/* Gatekeeper 1: Saklar Baterai */}
                      <rect
                        x="185"
                        y="35"
                        width="130"
                        height="80"
                        rx="10"
                        fill={isMainSwitchOn ? '#064E3B' : '#3F1D28'}
                        stroke={isMainSwitchOn ? '#10B981' : '#F43F5E'}
                        strokeWidth="2.5"
                      />
                      <text x="250" y="58" fill="#FFFFFF" fontSize="11" fontWeight="800" textAnchor="middle">
                        PINTU 1: SAKLAR
                      </text>
                      <text
                        x="250"
                        y="82"
                        fill={isMainSwitchOn ? '#34D399' : '#FDA4AF'}
                        fontSize="13"
                        fontWeight="800"
                        textAnchor="middle"
                      >
                        {isMainSwitchOn ? 'MENYALA (ON)' : 'MATI (OFF)'}
                      </text>
                      <text x="250" y="102" fill="#CBD5E1" fontSize="9.5" textAnchor="middle">
                        isMainSwitchOn = {String(isMainSwitchOn)}
                      </text>

                      {/* Wire 2 between Gate 1 and Gate 2 */}
                      <line
                        x1="315"
                        y1="75"
                        x2="365"
                        y2="75"
                        stroke={isMainSwitchOn ? '#EF4444' : '#334155'}
                        strokeWidth="6"
                      />

                      {/* Gatekeeper 2: Limit Switch di Tutup */}
                      <rect
                        x="365"
                        y="35"
                        width="135"
                        height="80"
                        rx="10"
                        fill={isLidClosed ? '#064E3B' : '#3B2F13'}
                        stroke={isLidClosed ? '#10B981' : '#FBBF24'}
                        strokeWidth="2.5"
                      />
                      <text x="432" y="58" fill="#FFFFFF" fontSize="11" fontWeight="800" textAnchor="middle">
                        PINTU 2: TUTUP
                      </text>
                      <text
                        x="432"
                        y="82"
                        fill={isLidClosed ? '#34D399' : '#FDE047'}
                        fontSize="12"
                        fontWeight="800"
                        textAnchor="middle"
                      >
                        {isLidClosed ? 'RAPAT (TERTEKAN)' : 'TERBUKA (LEPAS)'}
                      </text>
                      <text x="432" y="102" fill="#CBD5E1" fontSize="9.5" textAnchor="middle">
                        isLidClosed = {String(isLidClosed)}
                      </text>

                      {/* Wire 3 to Motor & Spoon */}
                      <line
                        x1="500"
                        y1="75"
                        x2="545"
                        y2="75"
                        stroke={isStirrerRunning ? '#10B981' : '#334155'}
                        strokeWidth="6"
                      />

                      {/* Motor & Spoon Output */}
                      <rect
                        x="545"
                        y="35"
                        width="115"
                        height="95"
                        rx="12"
                        fill={isStirrerRunning ? '#065F46' : '#1E293B'}
                        stroke={isStirrerRunning ? '#34D399' : '#475569'}
                        strokeWidth="2.5"
                      />
                      <text x="602" y="64" fill="#FDE047" fontSize="11" fontWeight="800" textAnchor="middle">
                        SENDOK &amp; MOTOR
                      </text>
                      <text
                        x="602"
                        y="88"
                        fill="#FFFFFF"
                        fontSize="12"
                        fontWeight="800"
                        textAnchor="middle"
                      >
                        {isStirrerRunning ? 'MENGADUK!' : 'BERHENTI'}
                      </text>
                      <text x="602" y="110" fill="#A7F3D0" fontSize="9.5" textAnchor="middle">
                        {isStirrerRunning ? 'Putaran Aman' : 'Aman Tidak Muncrat'}
                      </text>

                      {/* Return Black Wire at Bottom */}
                      <path
                        d="M 602 130 L 602 155 L 77 155 L 77 130"
                        fill="none"
                        stroke={isStirrerRunning ? '#38BDF8' : '#475569'}
                        strokeWidth="4"
                        strokeDasharray="6 4"
                      />
                      <text x="340" y="174" fill="#94A3B8" fontSize="11" fontWeight="700" textAnchor="middle">
                        {isStirrerRunning
                          ? 'KEDUA PINTU AKTIF! Listrik Mengalir Lewat Terminal Putih & Sendok Berputar!'
                          : !isMainSwitchOn
                          ? 'Pintu 1 (Saklar Baterai) Masih OFF — Listrik Belum Keluar dari Baterai'
                          : 'Pintu 2 (Tutup Mesin) Terbuka — Limit Switch Memutus Listrik Agar Adukan Aman!'}
                      </text>
                    </svg>
                  </div>
                ) : isConnector ? (
                  <div className="p-4 rounded-xl bg-[#0B111E] border border-slate-800/90">
                    <svg
                      viewBox="0 0 680 185"
                      className="w-full h-auto"
                      role="img"
                      aria-label="Diagram Cara Kerja Pegas Penjepit di Dalam Terminal Kabel"
                    >
                      <rect
                        x="145"
                        y="38"
                        width="390"
                        height="125"
                        rx="12"
                        fill="#131E32"
                        stroke="#94A3B8"
                        strokeWidth="2"
                        strokeDasharray="6 4"
                      />

                      <rect
                        x="205"
                        y={isConnectorButtonPressed ? 24 : 10}
                        width="270"
                        height="24"
                        rx="10"
                        fill="#F8FAFC"
                        stroke="#38BDF8"
                        strokeWidth="2"
                      />
                      <text
                        x="340"
                        y={isConnectorButtonPressed ? 40 : 26}
                        fill="#0F172A"
                        fontSize="11"
                        fontWeight="800"
                        textAnchor="middle"
                      >
                        {isConnectorButtonPressed
                          ? 'TOMBOL DITEKAN KE BAWAH ▼'
                          : 'TOMBOL ATAS DILEPAS ▲'}
                      </text>

                      <rect
                        x="170"
                        y="64"
                        width="340"
                        height="12"
                        rx="4"
                        fill="#F59E0B"
                      />
                      <text
                        x="340"
                        y="58"
                        fill="#FDE047"
                        fontSize="11"
                        fontWeight="700"
                        textAnchor="middle"
                      >
                        JEMBATAN PENGHANTAR LISTRIK (KIRI ➔ KANAN)
                      </text>

                      <rect x="20" y="72" width="125" height="22" rx="4" fill="#EF4444" />
                      <rect x="145" y="76" width="110" height="14" rx="2" fill="#D97706" />
                      <text x="82" y="87" fill="#FFFFFF" fontSize="11" fontWeight="800" textAnchor="middle">
                        KABEL KIRI
                      </text>

                      <rect x="535" y="72" width="125" height="22" rx="4" fill="#FACC15" />
                      <rect x="425" y="76" width="110" height="14" rx="2" fill="#D97706" />
                      <text x="598" y="87" fill="#0F172A" fontSize="11" fontWeight="800" textAnchor="middle">
                        KABEL KANAN
                      </text>

                      <line
                        x1="315"
                        y1="132"
                        x2="210"
                        y2={isConnectorButtonPressed ? 124 : 92}
                        stroke={isConnectorButtonPressed ? '#38BDF8' : '#10B981'}
                        strokeWidth="8"
                        strokeLinecap="round"
                      />
                      <line
                        x1="365"
                        y1="132"
                        x2="470"
                        y2={isConnectorButtonPressed ? 124 : 92}
                        stroke={isConnectorButtonPressed ? '#38BDF8' : '#10B981'}
                        strokeWidth="8"
                        strokeLinecap="round"
                      />
                      <rect x="310" y="125" width="60" height="26" rx="5" fill="#64748B" />

                      <text
                        x="340"
                        y="175"
                        fill={isConnectorButtonPressed ? '#38BDF8' : '#34D399'}
                        fontSize="12"
                        fontWeight="800"
                        textAnchor="middle"
                      >
                        {isConnectorButtonPressed
                          ? 'MULUT PEGAS TERBUKA! Kabel Bisa Meluncur Masuk & Keluar'
                          : 'MULUT PEGAS MENJEPIT SERABUT TEMBAGA! Listrik Menyeberang dengan Aman'}
                      </text>
                    </svg>
                  </div>
                ) : isBreadboard ? (
                  <div className="p-4 rounded-xl bg-[#0B111E] border border-slate-800/90">
                    <svg
                      viewBox="0 0 680 185"
                      className="w-full h-auto"
                      role="img"
                      aria-label="Diagram Jalan Tol Pinggir vs Jalan Perumahan Tengah pada Breadboard"
                    >
                      <rect
                        x="25"
                        y="12"
                        width="630"
                        height="44"
                        rx="8"
                        fill="#131E32"
                        stroke={svgBreadboardMode === 'power' ? '#F43F5E' : '#334155'}
                        strokeWidth={svgBreadboardMode === 'power' ? '2.5' : '1.5'}
                      />
                      <rect
                        x="95"
                        y="20"
                        width="535"
                        height="10"
                        rx="4"
                        fill={svgBreadboardMode === 'power' ? '#F43F5E' : '#64748B'}
                      />
                      <rect
                        x="95"
                        y="38"
                        width="535"
                        height="10"
                        rx="4"
                        fill={svgBreadboardMode === 'power' ? '#38BDF8' : '#475569'}
                      />
                      <text x="58" y="29" fill="#F43F5E" fontSize="13" fontWeight="800">
                        + MERAH
                      </text>
                      <text x="58" y="47" fill="#38BDF8" fontSize="13" fontWeight="800">
                        - BIRU
                      </text>
                      <text
                        x="360"
                        y="34"
                        fill="#FFF"
                        fontSize="11"
                        fontWeight="700"
                        textAnchor="middle"
                      >
                        JALAN TOL UTAMA (1 Besi Panjang Nyambung Lurus dari Kiri ke Kanan!)
                      </text>

                      <rect
                        x="25"
                        y="64"
                        width="630"
                        height="108"
                        rx="8"
                        fill="#131E32"
                        stroke={svgBreadboardMode === 'terminal' ? '#10B981' : '#334155'}
                        strokeWidth={svgBreadboardMode === 'terminal' ? '2.5' : '1.5'}
                      />

                      {[0, 1, 2, 3, 4, 5, 6, 7].map((colIdx) => {
                        const xCol = 110 + colIdx * 48;
                        const isHighlighted = svgBreadboardMode === 'terminal' && colIdx === 2;
                        return (
                          <g key={colIdx}>
                            <rect
                              x={xCol - 10}
                              y="74"
                              width="20"
                              height="88"
                              rx="5"
                              fill={isHighlighted ? '#10B981' : '#334155'}
                              stroke={isHighlighted ? '#A7F3D0' : '#475569'}
                              strokeWidth={isHighlighted ? '2' : '1'}
                            />
                            {[0, 1, 2, 3, 4].map((holeIdx) => (
                              <circle
                                key={holeIdx}
                                cx={xCol}
                                cy={86 + holeIdx * 16}
                                r="4.2"
                                fill={isHighlighted ? '#FEF08A' : '#0F172A'}
                              />
                            ))}
                          </g>
                        );
                      })}

                      <rect
                        x="490"
                        y="75"
                        width="150"
                        height="86"
                        rx="8"
                        fill="#090E1A"
                        stroke="#10B981"
                        strokeWidth="1.5"
                      />
                      <text
                        x="565"
                        y="98"
                        fill="#34D399"
                        fontSize="11"
                        fontWeight="700"
                        textAnchor="middle"
                      >
                        JALUR TENGAH
                      </text>
                      <text
                        x="565"
                        y="116"
                        fill="#E2E8F0"
                        fontSize="10"
                        textAnchor="middle"
                      >
                        Cuma 5 lubang vertikal
                      </text>
                      <text
                        x="565"
                        y="132"
                        fill="#E2E8F0"
                        fontSize="10"
                        textAnchor="middle"
                      >
                        (a-b-c-d-e) yang saling
                      </text>
                      <text
                        x="565"
                        y="148"
                        fill="#FDE047"
                        fontSize="10"
                        fontWeight="700"
                        textAnchor="middle"
                      >
                        nyambung 1 rumah!
                      </text>
                    </svg>
                  </div>
                ) : isBattery ? (
                  <div className="p-4 rounded-xl bg-[#0B111E] border border-slate-800/90">
                    <svg
                      viewBox="0 0 680 175"
                      className="w-full h-auto"
                      role="img"
                      aria-label="Diagram Aliran Listrik Memutar dari Kutub Positif ke Kabel Merah dan Pulang Lewat Kabel Hitam"
                    >
                      <rect
                        x="25"
                        y="22"
                        width="235"
                        height="130"
                        rx="12"
                        fill="#131E32"
                        stroke="#475569"
                        strokeWidth="2"
                      />
                      <text x="40" y="42" fill="#FBBF24" fontSize="11" fontWeight="700">
                        TEMPAT BATERAI (2x AA)
                      </text>

                      <rect x="62" y="55" width="145" height="34" rx="5" fill="#F59E0B" />
                      <rect x="207" y="63" width="12" height="18" rx="3" fill="#E2E8F0" />
                      <text x="130" y="76" fill="#0F172A" fontSize="11" fontWeight="800">
                        BATERAI AA (+) ➔
                      </text>

                      <path
                        d="M 42 118 L 48 106 L 54 130 L 60 106 L 66 118"
                        fill="none"
                        stroke="#94A3B8"
                        strokeWidth="3"
                      />
                      <rect x="68" y="101" width="145" height="34" rx="5" fill="#1E293B" />
                      <text x="140" y="122" fill="#F8FAFC" fontSize="11" fontWeight="700" textAnchor="middle">
                        (- Datar) &amp; Pegas Besi
                      </text>

                      <path
                        d="M 260 55 L 495 55"
                        fill="none"
                        stroke="#EF4444"
                        strokeWidth="7"
                        strokeLinecap="round"
                      />
                      <text x="378" y="42" fill="#FCA5A5" fontSize="12" fontWeight="700" textAnchor="middle">
                        KABEL MERAH (+ Positif): Pipa Keluar Tenaga Listrik ➔
                      </text>

                      <path
                        d="M 495 125 L 260 125"
                        fill="none"
                        stroke="#475569"
                        strokeWidth="7"
                        strokeLinecap="round"
                      />
                      <text x="378" y="150" fill="#CBD5E1" fontSize="12" fontWeight="700" textAnchor="middle">
                        ⬅ KABEL HITAM (- Negatif): Pipa Pulang ke Baterai
                      </text>

                      {isBatterySwitchOn && (
                        <>
                          <circle cx="310" cy="55" r="6" fill="#FEF08A" />
                          <circle cx="385" cy="55" r="6" fill="#FEF08A" />
                          <circle cx="455" cy="55" r="6" fill="#FEF08A" />
                          <circle cx="440" cy="125" r="5" fill="#38BDF8" />
                          <circle cx="365" cy="125" r="5" fill="#38BDF8" />
                          <circle cx="295" cy="125" r="5" fill="#38BDF8" />
                        </>
                      )}

                      <rect
                        x="495"
                        y="34"
                        width="155"
                        height="110"
                        rx="14"
                        fill={isBatterySwitchOn ? '#064E3B' : '#1E293B'}
                        stroke={isBatterySwitchOn ? '#10B981' : '#64748B'}
                        strokeWidth="2.5"
                      />
                      <text
                        x="572"
                        y="76"
                        fill="#FFFFFF"
                        fontSize="13"
                        fontWeight="800"
                        textAnchor="middle"
                      >
                        ROBOT / LAMPU
                      </text>
                      <text
                        x="572"
                        y="102"
                        fill={isBatterySwitchOn ? '#34D399' : '#FDA4AF'}
                        fontSize="12"
                        fontWeight="700"
                        textAnchor="middle"
                      >
                        {isBatterySwitchOn ? 'MENYALA TERANG!' : 'MATI (SAKLAR OFF)'}
                      </text>
                    </svg>
                  </div>
                ) : isGearbox ? (
                  <div className="p-4 rounded-xl bg-[#0B111E] border border-slate-800/90">
                    <svg
                      viewBox="0 0 680 175"
                      className="w-full h-auto"
                      role="img"
                      aria-label="Diagram Perbandingan Gigi Kecil Cepat vs Gigi Besar Kuat di dalam Gearbox"
                    >
                      <rect
                        x="28"
                        y="52"
                        width="135"
                        height="70"
                        rx="10"
                        fill="#334155"
                        stroke="#94A3B8"
                        strokeWidth="2"
                      />
                      <text
                        x="95"
                        y="82"
                        fill="#F8FAFC"
                        fontSize="12"
                        fontWeight="700"
                        textAnchor="middle"
                      >
                        DINAMO DC
                      </text>
                      <text
                        x="95"
                        y="102"
                        fill="#38BDF8"
                        fontSize="11"
                        textAnchor="middle"
                      >
                        Putaran Cepat
                      </text>

                      <circle
                        cx="225"
                        cy="87"
                        r="24"
                        fill="#0284C7"
                        stroke="#BAE6FD"
                        strokeWidth="3"
                        strokeDasharray="6 4"
                      />
                      <circle cx="225" cy="87" r="7" fill="#0F172A" />
                      <text
                        x="225"
                        y="132"
                        fill="#38BDF8"
                        fontSize="12"
                        fontWeight="700"
                        textAnchor="middle"
                      >
                        Gigi Kecil (Cepat)
                      </text>

                      <circle
                        cx="325"
                        cy="87"
                        r="38"
                        fill="#D97706"
                        stroke="#FDE68A"
                        strokeWidth="3"
                        strokeDasharray="8 5"
                      />
                      <circle cx="325" cy="87" r="14" fill="#F59E0B" />
                      <text
                        x="325"
                        y="145"
                        fill="#FBBF24"
                        fontSize="11"
                        fontWeight="600"
                        textAnchor="middle"
                      >
                        Gigi Perantara
                      </text>

                      <circle
                        cx="465"
                        cy="87"
                        r="54"
                        fill="#059669"
                        stroke="#A7F3D0"
                        strokeWidth="3.5"
                        strokeDasharray="10 5"
                      />
                      <rect
                        x="453"
                        y="79"
                        width="24"
                        height="16"
                        rx="4"
                        fill="#F8FAFC"
                      />
                      <text
                        x="465"
                        y="160"
                        fill="#34D399"
                        fontSize="12"
                        fontWeight="700"
                        textAnchor="middle"
                      >
                        Gigi Besar + As Putih (Lambat &amp; Super Kuat!)
                      </text>

                      <rect
                        x="545"
                        y="42"
                        width="115"
                        height="90"
                        rx="8"
                        fill="#1E293B"
                        stroke="#10B981"
                        strokeWidth="2"
                      />
                      <text
                        x="602"
                        y="75"
                        fill="#A7F3D0"
                        fontSize="12"
                        fontWeight="700"
                        textAnchor="middle"
                      >
                        TENAGA NAIK
                      </text>
                      <text
                        x="602"
                        y="98"
                        fill="#FFFFFF"
                        fontSize="18"
                        fontWeight="800"
                        textAnchor="middle"
                      >
                        48x Lipat!
                      </text>
                      <text
                        x="602"
                        y="118"
                        fill="#94A3B8"
                        fontSize="10"
                        textAnchor="middle"
                      >
                        Kuat Nanjak!
                      </text>
                    </svg>
                  </div>
                ) : (
                  <div className="p-4 rounded-xl bg-[#0B111E] border border-slate-800/90">
                    <svg
                      viewBox="0 0 680 170"
                      className="w-full h-auto"
                      role="img"
                      aria-label="Diagram Perpindahan Jalur Listrik Limit Switch"
                    >
                      <line
                        x1="40"
                        y1="85"
                        x2="220"
                        y2="85"
                        stroke="#FBBF24"
                        strokeWidth="8"
                        strokeLinecap="round"
                      />
                      <text x="50" y="65" fill="#FBBF24" fontSize="13" fontWeight="700">
                        STASIUN AWAL: Kaki COM (Common)
                      </text>

                      <line
                        x1="410"
                        y1="42"
                        x2="630"
                        y2="42"
                        stroke={!isSnappedToNO ? '#38BDF8' : '#334155'}
                        strokeWidth="8"
                        strokeLinecap="round"
                      />
                      <text
                        x="420"
                        y="26"
                        fill={!isSnappedToNO ? '#38BDF8' : '#64748B'}
                        fontSize="13"
                        fontWeight="700"
                      >
                        JALUR 1: Kaki NC (Normally Closed / Jalan Biasa)
                      </text>

                      <line
                        x1="410"
                        y1="128"
                        x2="630"
                        y2="128"
                        stroke={isSnappedToNO ? '#10B981' : '#334155'}
                        strokeWidth="8"
                        strokeLinecap="round"
                      />
                      <text
                        x="420"
                        y="154"
                        fill={isSnappedToNO ? '#10B981' : '#64748B'}
                        fontSize="13"
                        fontWeight="700"
                      >
                        JALUR 2: Kaki NO (Normally Open / Saat Ditekan KLIK!)
                      </text>

                      <line
                        x1="220"
                        y1="85"
                        x2="410"
                        y2={isSnappedToNO ? 125 : 42}
                        stroke={isSnappedToNO ? '#10B981' : '#38BDF8'}
                        strokeWidth="10"
                        strokeLinecap="round"
                      />
                      <circle cx="220" cy="85" r="9" fill="#F8FAFC" />
                      <circle
                        cx="410"
                        cy={isSnappedToNO ? 125 : 42}
                        r="9"
                        fill={isSnappedToNO ? '#10B981' : '#38BDF8'}
                      />
                      <text
                        x="315"
                        y={isSnappedToNO ? '92' : '50'}
                        fill="#FDE047"
                        fontSize="12"
                        fontWeight="700"
                        textAnchor="middle"
                      >
                        Pelat Pegas Logam
                      </text>
                    </svg>
                  </div>
                )}
              </div>

              {/* Cara Kerja Dalamnya / 3 Mode Tampilan Layering (untuk Halaman 6) */}
              {isStirrer ? (
                <div className="p-5 rounded-xl bg-[#162238] border border-slate-800 space-y-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-amber-400 text-xs font-semibold">
                      <Zap className="w-4 h-4" />
                      <span>3 Mode Tampilan (Layering 3D) — Klik untuk Mengubah Tampilan!</span>
                    </div>
                    <span className="text-xs text-slate-400">
                      Sesuai JSON Materi Edukasi Terstruktur (Tugas 2)
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {STIRRER_TUGAS_2_JSON_DATA.mode_tampilan.map((item, idx) => {
                      const modeId: StirrerViewMode =
                        idx === 0
                          ? 'mechanical-only'
                          : idx === 1
                          ? 'wiring-only'
                          : 'full-assembly';
                      const isActiveMode = stirrerViewMode === modeId;
                      return (
                        <div
                          key={item.mode}
                          className={`p-4 rounded-xl border flex flex-col justify-between gap-3 transition-colors ${
                            isActiveMode
                              ? 'bg-amber-500/15 border-amber-400 text-white'
                              : 'bg-[#0B111E] border-slate-800 text-slate-200 hover:border-slate-600'
                          }`}
                        >
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-bold text-amber-300">
                                Mode {idx + 1}: {item.mode}
                              </span>
                              {isActiveMode && (
                                <span className="px-1.5 py-0.5 rounded bg-amber-400 text-slate-950 font-mono text-[10px] font-bold">
                                  AKTIF
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-slate-200 leading-relaxed">
                              &ldquo;{item.pesan}&rdquo;
                            </p>
                          </div>

                          <button
                            onClick={() => {
                              onSelectStirrerViewMode(modeId);
                              onClose();
                            }}
                            className={`w-full py-1.5 px-2.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                              isActiveMode
                                ? 'bg-amber-400 text-slate-950 hover:bg-amber-300'
                                : 'bg-slate-800 text-sky-300 hover:bg-sky-500 hover:text-slate-950'
                            }`}
                          >
                            {isActiveMode ? 'Lihat di Kanvas 3D' : `Aktifkan ${item.mode}`}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="p-5 rounded-xl bg-[#162238] border border-slate-800 space-y-2">
                  <div className="flex items-center gap-2 text-sky-400 text-xs font-semibold">
                    <Zap className="w-4 h-4" />
                    <span>Rahasia Cara Kerja (Maksimal 3 Kalimat)</span>
                  </div>
                  <p className="text-base text-slate-100 leading-relaxed font-medium">
                    {displayHowItWorks}
                  </p>
                </div>
              )}

              {/* Daftar Titik Hotspot 3D */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-200">
                    Titik Hotspot Interaktif pada Model 3D
                  </h3>
                  <span className="text-xs text-slate-400">
                    Klik kartu di bawah untuk mengarahkan kamera 3D
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {currentHotspots.map((spot, idx) => (
                    <div
                      key={spot.id}
                      className="p-4 rounded-xl bg-[#162238] border border-slate-800 hover:border-sky-500/50 transition-colors flex flex-col justify-between gap-3"
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-bold text-white">
                            0{idx + 1}. {spot.bagian}
                          </span>
                          <span className="font-mono text-xs text-sky-400 tabular-nums">
                            [{spot.koordinat.join(', ')}]
                          </span>
                        </div>
                        <p className="text-sm text-amber-300 font-medium">
                          &ldquo;{spot.pesan}&rdquo;
                        </p>
                        <p className="text-xs text-slate-400 leading-relaxed">
                          {spot.peran_listrik}
                        </p>
                      </div>

                      <button
                        onClick={() => {
                          onSelectHotspot(spot);
                          onClose();
                        }}
                        className="self-start inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-sky-500 hover:text-slate-950 text-xs font-semibold text-sky-300 transition-colors cursor-pointer"
                      >
                        <Focus className="w-3.5 h-3.5" />
                        <span>Fokus Kamera 3D ke Bagian Ini</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* TAB 2: JSON MATERI EDUKASI & KODE THREE.JS / EKSPOR GLB */}
          {activeTab === 'json-code' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl bg-[#162238] border border-slate-800">
                <div className="flex items-center gap-1 p-1 bg-[#0B111E] rounded-lg">
                  <button
                    onClick={() => setCodeSubTab('json')}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      codeSubTab === 'json'
                        ? 'bg-sky-500 text-slate-950'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    <FileJson className="w-4 h-4" />
                    <span>Tugas 2: JSON Materi Edukasi</span>
                  </button>
                  <button
                    onClick={() => setCodeSubTab('threejs')}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      codeSubTab === 'threejs'
                        ? 'bg-sky-500 text-slate-950'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    <FileCode2 className="w-4 h-4" />
                    <span>Tugas 1: Kode Three.js Generator</span>
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={onExportGLB}
                    disabled={isExportingGLB}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Box className="w-4 h-4" />
                    <span>
                      {isExportingGLB
                        ? 'Mengekspor .GLB...'
                        : `Unduh Aset 3D .GLB (${
                            isStirrer
                              ? 'Mesin Pengaduk'
                              : isConnector
                              ? 'Terminal Kabel'
                              : isBreadboard
                              ? 'Breadboard'
                              : isBattery
                              ? 'Baterai & Holder'
                              : isGearbox
                              ? 'TT Motor'
                              : 'Limit Switch'
                          })`}
                    </span>
                  </button>
                </div>
              </div>

              {codeSubTab === 'json' ? (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-bold text-white">
                        Output JSON Materi Edukasi — {displayTitle}
                      </h3>
                      <p className="text-xs text-slate-400">
                        Bahasa ramah anak SD (maksimal 3 kalimat per poin) beserta titik koordinat hotspot 3D.
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={handleCopyJson}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 transition-colors cursor-pointer"
                      >
                        {copiedJson ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                            <span className="text-emerald-400">Tersalin!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Salin JSON</span>
                          </>
                        )}
                      </button>
                      <button
                        onClick={handleDownloadJson}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 transition-colors cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Unduh .JSON</span>
                      </button>
                    </div>
                  </div>

                  <pre className="p-4 rounded-xl bg-[#090E1A] border border-slate-800 font-mono text-xs text-sky-300 overflow-x-auto leading-relaxed select-all">
                    {jsonFormatted}
                  </pre>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-bold text-white">
                        Modul Three.js Procedural — {displayTitle}
                      </h3>
                      <p className="text-xs text-slate-400">
                        Kode Three.js mandiri sesuai spesifikasi Tugas 1 (Mode X-Ray &amp; Animasi).
                      </p>
                    </div>
                    <button
                      onClick={handleCopyCode}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 transition-colors cursor-pointer"
                    >
                      {copiedCode ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                          <span className="text-emerald-400">Kode Tersalin!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Salin Kode Three.js</span>
                        </>
                      )}
                    </button>
                  </div>

                  <pre className="p-4 rounded-xl bg-[#090E1A] border border-slate-800 font-mono text-xs text-emerald-300 overflow-x-auto max-h-[48vh] leading-relaxed select-all">
                    {currentThreeCode}
                  </pre>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: KUIS MINI DETEKTIF ROBOT SD */}
          {activeTab === 'quiz' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-[#162238] border border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-sky-500/15 border border-sky-500/30 flex items-center justify-center text-sky-400">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">
                      Uji Pemahamanmu: {displayTitle}
                    </h3>
                    <p className="text-xs text-slate-400">
                      Jawab 3 pertanyaan seru di bawah ini setelah mengamati cara kerja model 3D!
                    </p>
                  </div>
                </div>

                {quizSubmitted && (
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-bold text-emerald-400 tabular-nums">
                      Skor Kamu: {correctCount} / {currentQuiz.length} Benar
                    </span>
                    <button
                      onClick={() => {
                        setQuizAnswers({});
                        setQuizSubmitted(false);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Ulangi</span>
                    </button>
                  </div>
                )}
              </div>

              <div className="space-y-4">
                {currentQuiz.map((q, qIdx) => {
                  const selected = quizAnswers[q.id];
                  const isCorrect = selected === q.correctIndex;
                  return (
                    <div
                      key={q.id}
                      className="p-5 rounded-xl bg-[#162238] border border-slate-800 space-y-3"
                    >
                      <p className="text-sm font-bold text-white">
                        {qIdx + 1}. {q.question}
                      </p>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                        {q.options.map((opt, optIdx) => {
                          const isThisSelected = selected === optIdx;
                          let btnStyle =
                            'bg-[#0B111E] border-slate-800 text-slate-300 hover:border-slate-600';
                          if (isThisSelected && !quizSubmitted) {
                            btnStyle = 'bg-sky-500/20 border-sky-400 text-white';
                          } else if (quizSubmitted) {
                            if (optIdx === q.correctIndex) {
                              btnStyle = 'bg-emerald-500/20 border-emerald-500 text-emerald-200';
                            } else if (isThisSelected && !isCorrect) {
                              btnStyle = 'bg-rose-500/20 border-rose-500 text-rose-200';
                            }
                          }

                          return (
                            <button
                              key={optIdx}
                              onClick={() => {
                                if (!quizSubmitted) {
                                  setQuizAnswers((prev) => ({ ...prev, [q.id]: optIdx }));
                                }
                              }}
                              className={`p-3 rounded-lg border text-left text-xs font-medium transition-colors flex items-center justify-between gap-2 cursor-pointer ${btnStyle}`}
                            >
                              <span>{opt}</span>
                              {quizSubmitted && optIdx === q.correctIndex && (
                                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                              )}
                              {quizSubmitted && isThisSelected && !isCorrect && (
                                <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                              )}
                            </button>
                          );
                        })}
                      </div>

                      {quizSubmitted && (
                        <p className="text-xs text-sky-300 bg-[#0B111E] p-3 rounded-lg border border-slate-800">
                          {q.explanation}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>

              {!quizSubmitted && (
                <div className="flex justify-end">
                  <button
                    onClick={() => setQuizSubmitted(true)}
                    disabled={Object.keys(quizAnswers).length < currentQuiz.length}
                    className="px-5 py-2.5 rounded-lg bg-sky-500 hover:bg-sky-400 disabled:opacity-40 text-slate-950 text-xs font-bold transition-colors cursor-pointer"
                  >
                    Periksa Jawaban Kuis
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
