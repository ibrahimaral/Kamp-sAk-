import * as THREE from 'three';

export type IndoorFloorKey = 'giris' | 'kat1' | 'kat2' | 'kat3';

export interface IndoorHotspot {
  id: string;
  label: string;
  sublabel?: string;
  /** Horizontal yaw angle in degrees (-180..180, 0 = image center u=0.5) */
  yaw: number;
  /** Vertical pitch angle in degrees (-45..45) */
  pitch: number;
  targetSceneId: string;
  kind: 'move' | 'stairs' | 'office';
}

export interface Indoor360Scene {
  id: string;
  floorKey: IndoorFloorKey;
  title: string;
  floor: string;
  /** Short human-readable pill label shown in UI (no internal G1/G2.2 codes) */
  roomCode: string;
  description: string;
  /** Real 360° panorama URL served from `360 ve kroki/` via Vite `/media-360/` */
  customPhotoUrl: string;
  /** Palette fallback for procedural demo panorama */
  wallColor: string;
  floorColor: string;
  accentColor: string;
  signText: string;
  signSubtitle: string;
  /** Default camera facing yaw in degrees (-180..180, 0 = photo center) */
  initialYaw: number;
  hotspots: IndoorHotspot[];
}

export interface PhysicalLocationInfo {
  mode: 'physical' | 'digital';
  building: string;
  floor?: string;
  officeName: string;
  roomCode?: string;
  directions: string;
  targetSceneId?: string;
  /** Ordered scene IDs from entrance (`ic-kapi`) to the target office */
  routeSceneIds?: string[];
}

export function media360Url(fileName: string): string {
  return `/media-360/${encodeURIComponent(fileName)}`;
}

/**
 * All 22 real 360° viewpoints inside & in front of BŞEÜ A Blok (İİBF),
 * mapped to real unit & classroom names from the official elevator directory.
 */
export const IIBF_360_SCENES: Indoor360Scene[] = [
  // =========================================================================
  // ZEMİN KAT & GİRİŞ (10 gerçek 360° nokta)
  // =========================================================================
  {
    id: 'dis-kapi',
    floorKey: 'giris',
    title: 'A-B Blok Dış Giriş',
    floor: 'Zemin Kat',
    roomCode: 'Dış Giriş',
    description: 'Tören Meydanı önü, A ve B Blok ana giriş portalı.',
    customPhotoUrl: media360Url('Dış kapı.jpg'),
    wallColor: '#eeeae3',
    floorColor: '#d5cec4',
    accentColor: '#7A1628',
    signText: 'A BLOK · DIŞ GİRİŞ',
    signSubtitle: 'İKTİSADİ VE İDARİ BİLİMLER FAKÜLTESİ',
    initialYaw: -162,
    hotspots: [
      {
        id: 'dis-to-ic',
        label: 'Ana Giriş Holü',
        sublabel: 'İçeri girin',
        yaw: -162,
        pitch: -4,
        targetSceneId: 'ic-kapi',
        kind: 'move',
      },
    ],
  },
  {
    id: 'ic-kapi',
    floorKey: 'giris',
    title: 'Ana Giriş Holü',
    floor: 'Zemin Kat',
    roomCode: 'Ana Giriş',
    description: 'Güvenlik, Kantin ve A Blok (İİBF) giriş koridoru.',
    customPhotoUrl: media360Url('İç kapı.jpg'),
    wallColor: '#eeeae3',
    floorColor: '#d5cec4',
    accentColor: '#7A1628',
    signText: 'ANA GİRİŞ HOLÜ',
    signSubtitle: 'A BLOK (İİBF) · KANTİN · B BLOK',
    initialYaw: 112,
    hotspots: [
      {
        id: 'ic-to-g4',
        label: 'A Blok Atriyum Giriş',
        sublabel: 'Asansör ve katlara geçiş',
        yaw: 112,
        pitch: -5,
        targetSceneId: 'g4',
        kind: 'move',
      },
      {
        id: 'ic-to-dis',
        label: 'Dış Giriş (Meydan)',
        yaw: 11,
        pitch: -5,
        targetSceneId: 'dis-kapi',
        kind: 'move',
      },
    ],
  },
  {
    id: 'g4',
    floorKey: 'giris',
    title: 'Atriyum Giriş Holü',
    floor: 'Zemin Kat',
    roomCode: 'Atriyum',
    description: 'A Blok giriş holü, duyuru panoları ve konferans salonu geçişi.',
    customPhotoUrl: media360Url('G4.jpg'),
    wallColor: '#f1eee8',
    floorColor: '#cfc8be',
    accentColor: '#0F1E3A',
    signText: 'ZEMİN KAT · ATRİYUM',
    signSubtitle: 'ASANSÖR YÖNÜ · KONFERANS SALONU',
    initialYaw: 85,
    hotspots: [
      {
        id: 'g4-to-g1',
        label: 'Asansör ve Merdiven',
        sublabel: '1., 2. ve 3. katlara çıkış',
        yaw: 101,
        pitch: -4,
        targetSceneId: 'g1',
        kind: 'stairs',
      },
      {
        id: 'g4-to-g4-4',
        label: 'Şehit Raşit Aydın Konferans Salonu',
        yaw: -94,
        pitch: -4,
        targetSceneId: 'g4-4',
        kind: 'office',
      },
      {
        id: 'g4-to-g3',
        label: 'ÖSYM & Zemin Batı',
        sublabel: 'Derslik A-002 / A-003 · WC',
        yaw: 22,
        pitch: -5,
        targetSceneId: 'g3',
        kind: 'move',
      },
      {
        id: 'g4-to-ic',
        label: 'Ana Giriş Holü',
        yaw: -165,
        pitch: -5,
        targetSceneId: 'ic-kapi',
        kind: 'move',
      },
    ],
  },
  {
    id: 'g4-4',
    floorKey: 'giris',
    title: 'Şehit Raşit Aydın Konferans Salonu',
    floor: 'Zemin Kat',
    roomCode: 'Raşit Aydın Salonu',
    description: 'Şehit Piyade Teğmen Raşit Aydın Konferans Salonu girişi.',
    customPhotoUrl: media360Url('G4.4.jpg'),
    wallColor: '#f4f1ec',
    floorColor: '#d4cdc3',
    accentColor: '#7A1628',
    signText: 'KONFERANS SALONU',
    signSubtitle: 'ŞEHİT PİYADE TEĞMEN RAŞİT AYDIN',
    initialYaw: 18,
    hotspots: [
      {
        id: 'g4-4-to-g4',
        label: 'Atriyum Giriş Holü',
        yaw: -72,
        pitch: -5,
        targetSceneId: 'g4',
        kind: 'move',
      },
      {
        id: 'g4-4-to-g3-3',
        label: 'Derslik A-002 / A-003',
        yaw: -165,
        pitch: -5,
        targetSceneId: 'g3-3',
        kind: 'move',
      },
    ],
  },
  {
    id: 'g1',
    floorKey: 'giris',
    title: 'Zemin Kat Asansör ve Merdiven',
    floor: 'Zemin Kat',
    roomCode: 'Asansör',
    description: 'Üst katlara çıkan ana asansörler, merdiven ve Bilgisayar Lab geçişi.',
    customPhotoUrl: media360Url('G1.jpg'),
    wallColor: '#f0ece4',
    floorColor: '#d4ccc2',
    accentColor: '#7A1628',
    signText: 'ASANSÖR & MERDİVEN',
    signSubtitle: '1. KAT · 2. KAT (ÖĞRENCİ İŞLERİ) · 3. KAT (DEKANLIK)',
    initialYaw: -118,
    hotspots: [
      {
        id: 'g1-up-kat1',
        label: '1. Kata Çık (SBKY · Uİ · Derslikler)',
        sublabel: 'Merdiven / Asansör ↑',
        yaw: -158,
        pitch: 2,
        targetSceneId: 'kat1-sag-ust',
        kind: 'stairs',
      },
      {
        id: 'g1-up-kat2',
        label: '2. Kata Çık (Öğrenci İşleri · İşletme)',
        sublabel: 'Asansör ↑',
        yaw: -130,
        pitch: 4,
        targetSceneId: 'kat2-sag-ust',
        kind: 'stairs',
      },
      {
        id: 'g1-up-kat3',
        label: '3. Kata Çık (Dekanlık · İdari · YBS)',
        sublabel: 'Asansör ↑',
        yaw: -116,
        pitch: 12,
        targetSceneId: 'kat3-sag-ust',
        kind: 'stairs',
      },
      {
        id: 'g1-to-g1-1',
        label: 'A-008 & Bilgisayar Lab',
        yaw: 119,
        pitch: -4,
        targetSceneId: 'g1-1',
        kind: 'office',
      },
      {
        id: 'g1-to-g4',
        label: 'Atriyum Giriş (Çıkış)',
        yaw: -86,
        pitch: -5,
        targetSceneId: 'g4',
        kind: 'move',
      },
      {
        id: 'g1-to-g2',
        label: 'İİBF Büyük Konferans Salonu',
        yaw: -7,
        pitch: -5,
        targetSceneId: 'g2',
        kind: 'move',
      },
    ],
  },
  {
    id: 'g1-1',
    floorKey: 'giris',
    title: 'Derslik A-008 & Bilgisayar Lab',
    floor: 'Zemin Kat',
    roomCode: 'A-008 / Lab',
    description: 'Derslik A-007, A-008 ve Bilgisayar Laboratuvarı koridoru.',
    customPhotoUrl: media360Url('G1.1.jpg'),
    wallColor: '#f4f1ec',
    floorColor: '#d4cdc3',
    accentColor: '#0F1E3A',
    signText: 'DERSLİK A-008 & LAB',
    signSubtitle: 'A-005 · A-006 · A-007 · A-008 · BİLGİSAYAR LAB',
    initialYaw: 29,
    hotspots: [
      {
        id: 'g1-1-to-g1',
        label: 'Asansör ve Atriyum',
        yaw: -165,
        pitch: -5,
        targetSceneId: 'g1',
        kind: 'move',
      },
      {
        id: 'g1-1-to-g2-2',
        label: 'Derslik A-005 / A-006',
        yaw: -76,
        pitch: -5,
        targetSceneId: 'g2-2',
        kind: 'move',
      },
    ],
  },
  {
    id: 'g2',
    floorKey: 'giris',
    title: 'İİBF Büyük Konferans Salonu',
    floor: 'Zemin Kat',
    roomCode: 'Büyük Konferans',
    description: 'İİBF Büyük Konferans Salonu ve kuzey-batı galeri.',
    customPhotoUrl: media360Url('G2.jpg'),
    wallColor: '#f3efe8',
    floorColor: '#d2cbc0',
    accentColor: '#7A1628',
    signText: 'İİBF BÜYÜK KONFERANS SALONU',
    signSubtitle: 'ZEMİN KAT',
    initialYaw: 36,
    hotspots: [
      {
        id: 'g2-to-g2-2',
        label: 'Derslik A-005 / A-006',
        yaw: 86,
        pitch: -4,
        targetSceneId: 'g2-2',
        kind: 'move',
      },
      {
        id: 'g2-to-g1',
        label: 'Asansör ve Merdiven',
        yaw: -137,
        pitch: -5,
        targetSceneId: 'g1',
        kind: 'move',
      },
      {
        id: 'g2-to-g3',
        label: 'ÖSYM & Zemin Batı',
        yaw: -76,
        pitch: -5,
        targetSceneId: 'g3',
        kind: 'move',
      },
    ],
  },
  {
    id: 'g2-2',
    floorKey: 'giris',
    title: 'Derslik A-005 & A-006',
    floor: 'Zemin Kat',
    roomCode: 'A-005 / A-006',
    description: 'Zemin kat kuzey koridoru, A-005 ve A-006 derslikleri.',
    customPhotoUrl: media360Url('G2.2.jpg'),
    wallColor: '#f3f0ea',
    floorColor: '#d4cdc3',
    accentColor: '#0F1E3A',
    signText: 'DERSLİK A-005 / A-006',
    signSubtitle: 'ZEMİN KAT',
    initialYaw: 65,
    hotspots: [
      {
        id: 'g2-2-to-g2',
        label: 'İİBF Büyük Konferans Salonu',
        yaw: -25,
        pitch: -5,
        targetSceneId: 'g2',
        kind: 'move',
      },
      {
        id: 'g2-2-to-g1-1',
        label: 'A-008 & Bilgisayar Lab',
        yaw: -130,
        pitch: -5,
        targetSceneId: 'g1-1',
        kind: 'move',
      },
    ],
  },
  {
    id: 'g3',
    floorKey: 'giris',
    title: 'ÖSYM Sınav Merkezi & Zemin Batı',
    floor: 'Zemin Kat',
    roomCode: 'ÖSYM / Batı',
    description: 'Derslik A-002, A-003, ÖSYM Sınav Merkezi ve tuvalet geçişi.',
    customPhotoUrl: media360Url('G3.jpg'),
    wallColor: '#f1eee8',
    floorColor: '#cfc8be',
    accentColor: '#0F1E3A',
    signText: 'ÖSYM & ZEMİN BATI',
    signSubtitle: 'A-002 · A-003 · ÖSYM · WC',
    initialYaw: -58,
    hotspots: [
      {
        id: 'g3-to-g3-3',
        label: 'Derslik A-002 / A-003',
        yaw: -58,
        pitch: -4,
        targetSceneId: 'g3-3',
        kind: 'office',
      },
      {
        id: 'g3-to-g2',
        label: 'İİBF Büyük Konferans Salonu',
        yaw: 104,
        pitch: -5,
        targetSceneId: 'g2',
        kind: 'move',
      },
      {
        id: 'g3-to-g4',
        label: 'Atriyum Giriş Holü',
        yaw: -158,
        pitch: -5,
        targetSceneId: 'g4',
        kind: 'move',
      },
    ],
  },
  {
    id: 'g3-3',
    floorKey: 'giris',
    title: 'Derslik A-002 & A-003',
    floor: 'Zemin Kat',
    roomCode: 'A-002 / A-003',
    description: 'Zemin kat güney koridoru, A-002 ve A-003 derslikleri.',
    customPhotoUrl: media360Url('G3.3.jpg'),
    wallColor: '#f2efe9',
    floorColor: '#d4cdc3',
    accentColor: '#0F1E3A',
    signText: 'DERSLİK A-002 / A-003',
    signSubtitle: 'ZEMİN KAT',
    initialYaw: 76,
    hotspots: [
      {
        id: 'g3-3-to-g3',
        label: 'ÖSYM & Zemin Batı',
        yaw: -158,
        pitch: -5,
        targetSceneId: 'g3',
        kind: 'move',
      },
      {
        id: 'g3-3-to-g4-4',
        label: 'Şehit Raşit Aydın Konferans Salonu',
        yaw: -76,
        pitch: -5,
        targetSceneId: 'g4-4',
        kind: 'move',
      },
    ],
  },

  // =========================================================================
  // 1. KAT — SBKY, Uluslararası İlişkiler & Derslikler A-101..A-107
  // =========================================================================
  {
    id: 'kat1-sag-ust',
    floorKey: 'kat1',
    title: 'SBKY Bölüm Başkanlığı & Asansör',
    floor: '1. Kat',
    roomCode: 'SBKY Bölümü',
    description: 'Siyaset Bilimi ve Kamu Yönetimi Bölüm Başkanlığı, duyuru panosu ve asansör.',
    customPhotoUrl: media360Url('1.kat sağ üst köşe.jpg'),
    wallColor: '#f0ece4',
    floorColor: '#d4ccc2',
    accentColor: '#7A1628',
    signText: '1. KAT · SBKY BÖLÜM BAŞKANLIĞI',
    signSubtitle: 'SBKY · ULUSLARARASI İLİŞKİLER · A-101..A-107',
    initialYaw: -126,
    hotspots: [
      {
        id: 'k1-ru-to-lu',
        label: 'Derslik A-101–103',
        yaw: -76,
        pitch: -4,
        targetSceneId: 'kat1-sol-ust',
        kind: 'move',
      },
      {
        id: 'k1-ru-to-rd',
        label: 'Derslik A-106 / A-107',
        yaw: -162,
        pitch: -4,
        targetSceneId: 'kat1-sag-alt',
        kind: 'move',
      },
      {
        id: 'k1-up-k2',
        label: '2. Kata Çık (Öğrenci İşleri)',
        sublabel: 'Asansör ↑',
        yaw: 174,
        pitch: 7,
        targetSceneId: 'kat2-sag-ust',
        kind: 'stairs',
      },
      {
        id: 'k1-down-g1',
        label: 'Zemin Kata İn (Asansör)',
        sublabel: 'Asansör / Merdiven ↓',
        yaw: -176,
        pitch: -11,
        targetSceneId: 'g1',
        kind: 'stairs',
      },
    ],
  },
  {
    id: 'kat1-sol-ust',
    floorKey: 'kat1',
    title: 'Derslik A-101 · A-102 · A-103',
    floor: '1. Kat',
    roomCode: 'A-101–103',
    description: '1. kat kuzey derslikleri (A-101, A-102, A-103).',
    customPhotoUrl: media360Url('1.kat sol üst köşe.jpg'),
    wallColor: '#f2efe9',
    floorColor: '#d4cdc3',
    accentColor: '#0F1E3A',
    signText: '1. KAT · DERSLİK A-103',
    signSubtitle: 'A-101 · A-102 · A-103',
    initialYaw: 29,
    hotspots: [
      {
        id: 'k1-lu-to-ru',
        label: 'SBKY Bölümü & Asansör',
        yaw: -165,
        pitch: -4,
        targetSceneId: 'kat1-sag-ust',
        kind: 'move',
      },
      {
        id: 'k1-lu-to-ld',
        label: 'Uİ & SBKY Ofisleri',
        yaw: -86,
        pitch: -4,
        targetSceneId: 'kat1-sol-alt',
        kind: 'move',
      },
    ],
  },
  {
    id: 'kat1-sol-alt',
    floorKey: 'kat1',
    title: 'Uluslararası İlişkiler & SBKY Ofisleri',
    floor: '1. Kat',
    roomCode: 'Uİ & SBKY Ofisleri',
    description: 'Uluslararası İlişkiler ve SBKY öğretim elemanları ofisleri, A-104 ve A-105.',
    customPhotoUrl: media360Url('1.kat sol alt köşe.jpg'),
    wallColor: '#f2efe9',
    floorColor: '#d4cdc3',
    accentColor: '#0F1E3A',
    signText: '1. KAT · AKADEMİK OFİSLER',
    signSubtitle: 'ULUSLARARASI İLİŞKİLER · SBKY',
    initialYaw: 108,
    hotspots: [
      {
        id: 'k1-ld-to-lu',
        label: 'Derslik A-101–103',
        yaw: 108,
        pitch: -4,
        targetSceneId: 'kat1-sol-ust',
        kind: 'move',
      },
      {
        id: 'k1-ld-to-rd',
        label: 'Derslik A-106 / A-107',
        yaw: -165,
        pitch: -4,
        targetSceneId: 'kat1-sag-alt',
        kind: 'move',
      },
    ],
  },
  {
    id: 'kat1-sag-alt',
    floorKey: 'kat1',
    title: 'Derslik A-106 / A-107 & Toplantı Salonu',
    floor: '1. Kat',
    roomCode: 'A-106 / A-107',
    description: 'Derslik A-106, A-107, SBKY Toplantı Salonu ve Yüksek Lisans Dersliği.',
    customPhotoUrl: media360Url('1.kat sağ alt köşe.jpg'),
    wallColor: '#f2efe9',
    floorColor: '#d4cdc3',
    accentColor: '#0F1E3A',
    signText: '1. KAT · DERSLİK A-106',
    signSubtitle: 'A-106 · A-107 · SBKY TOPLANTI SALONU',
    initialYaw: 29,
    hotspots: [
      {
        id: 'k1-rd-to-ru',
        label: 'SBKY Bölümü & Asansör',
        yaw: -83,
        pitch: -4,
        targetSceneId: 'kat1-sag-ust',
        kind: 'move',
      },
      {
        id: 'k1-rd-to-ld',
        label: 'Uİ & SBKY Ofisleri',
        yaw: -165,
        pitch: -4,
        targetSceneId: 'kat1-sol-alt',
        kind: 'move',
      },
    ],
  },

  // =========================================================================
  // 2. KAT — Öğrenci İşleri, İşletme Bölümü & Derslikler A-201..A-205
  // =========================================================================
  {
    id: 'kat2-sag-ust',
    floorKey: 'kat2',
    title: 'Öğrenci İşleri & İşletme Bölümü',
    floor: '2. Kat',
    roomCode: 'Öğrenci İşleri',
    description: 'Öğrenci İşleri, İşletme Bölüm Başkanlığı ve asansör çıkışı.',
    customPhotoUrl: media360Url('2.kat sağ üst köşe.jpg'),
    wallColor: '#f5f2ed',
    floorColor: '#d9d2c8',
    accentColor: '#7A1628',
    signText: '2. KAT · ÖĞRENCİ İŞLERİ & İŞLETME',
    signSubtitle: 'ÖĞRENCİ İŞLERİ · İŞLETME BÖLÜM BAŞKANLIĞI',
    initialYaw: 115,
    hotspots: [
      {
        id: 'k2-ru-to-lu',
        label: 'Derslik A-201–203',
        yaw: -162,
        pitch: -4,
        targetSceneId: 'kat2-sol-ust',
        kind: 'move',
      },
      {
        id: 'k2-ru-to-rd',
        label: 'Derslik A-204 / A-205',
        yaw: 106,
        pitch: -4,
        targetSceneId: 'kat2-sag-alt',
        kind: 'move',
      },
      {
        id: 'k2-up-k3',
        label: '3. Kata Çık (Dekanlık · İdari · YBS)',
        sublabel: 'Asansör ↑',
        yaw: 90,
        pitch: 9,
        targetSceneId: 'kat3-sag-ust',
        kind: 'stairs',
      },
      {
        id: 'k2-down-k1',
        label: '1. Kata İn (SBKY · Uİ)',
        sublabel: 'Asansör ↓',
        yaw: 86,
        pitch: -9,
        targetSceneId: 'kat1-sag-ust',
        kind: 'stairs',
      },
      {
        id: 'k2-down-g1',
        label: 'Zemin Kata İn (Asansör)',
        sublabel: 'Asansör ↓',
        yaw: 74,
        pitch: -12,
        targetSceneId: 'g1',
        kind: 'stairs',
      },
    ],
  },
  {
    id: 'kat2-sol-ust',
    floorKey: 'kat2',
    title: 'Derslik A-201 · A-202 · A-203',
    floor: '2. Kat',
    roomCode: 'A-201–203',
    description: 'İşletme Lisansüstü Dersliği A-201, A-202 ve A-203 derslikleri.',
    customPhotoUrl: media360Url('2.kat sol üst köşe.jpg'),
    wallColor: '#f2efe9',
    floorColor: '#d4cdc3',
    accentColor: '#0F1E3A',
    signText: '2. KAT · DERSLİK A-203',
    signSubtitle: 'A-201 · A-202 · A-203',
    initialYaw: 36,
    hotspots: [
      {
        id: 'k2-lu-to-ru',
        label: 'Öğrenci İşleri & Asansör',
        yaw: -165,
        pitch: -4,
        targetSceneId: 'kat2-sag-ust',
        kind: 'office',
      },
      {
        id: 'k2-lu-to-ld',
        label: 'Akademik Ofisler',
        yaw: -79,
        pitch: -4,
        targetSceneId: 'kat2-sol-alt',
        kind: 'move',
      },
    ],
  },
  {
    id: 'kat2-sol-alt',
    floorKey: 'kat2',
    title: '2. Kat Akademik Ofisler',
    floor: '2. Kat',
    roomCode: 'Ofisler',
    description: '2. kat öğretim elemanları ofisleri ve WC.',
    customPhotoUrl: media360Url('2.kat sol alt köşe.jpg'),
    wallColor: '#f2efe9',
    floorColor: '#d4cdc3',
    accentColor: '#0F1E3A',
    signText: '2. KAT · AKADEMİK OFİSLER',
    signSubtitle: 'ÖĞRETİM ELEMANLARI',
    initialYaw: 108,
    hotspots: [
      {
        id: 'k2-ld-to-lu',
        label: 'Derslik A-201–203',
        yaw: 108,
        pitch: -4,
        targetSceneId: 'kat2-sol-ust',
        kind: 'move',
      },
      {
        id: 'k2-ld-to-rd',
        label: 'Derslik A-204 / A-205',
        yaw: -162,
        pitch: -4,
        targetSceneId: 'kat2-sag-alt',
        kind: 'move',
      },
    ],
  },
  {
    id: 'kat2-sag-alt',
    floorKey: 'kat2',
    title: 'Derslik A-204 / A-205 & Toplantı Odası',
    floor: '2. Kat',
    roomCode: 'A-204 / A-205',
    description: 'Derslik A-204, A-205 ve İşletme Toplantı Odası.',
    customPhotoUrl: media360Url('2.kat sağ alt köşe.jpg'),
    wallColor: '#f2efe9',
    floorColor: '#d4cdc3',
    accentColor: '#0F1E3A',
    signText: '2. KAT · DERSLİK A-205',
    signSubtitle: 'A-204 · A-205 · İŞLETME TOPLANTI ODASI',
    initialYaw: -76,
    hotspots: [
      {
        id: 'k2-rd-to-ru',
        label: 'Öğrenci İşleri & Asansör',
        yaw: -76,
        pitch: -4,
        targetSceneId: 'kat2-sag-ust',
        kind: 'office',
      },
      {
        id: 'k2-rd-to-ld',
        label: 'Akademik Ofisler',
        yaw: -162,
        pitch: -4,
        targetSceneId: 'kat2-sol-alt',
        kind: 'move',
      },
    ],
  },

  // =========================================================================
  // 3. KAT — Dekanlık, Fakülte Sekreteri, İdari Birimler & YBS
  // =========================================================================
  {
    id: 'kat3-sag-ust',
    floorKey: 'kat3',
    title: 'YBS Bölüm Başkanlığı & Asansör',
    floor: '3. Kat',
    roomCode: 'YBS Bölümü',
    description: 'YBS Bölüm Başkanlığı, asansör çıkışı ve Dekanlık koridoru başı.',
    customPhotoUrl: media360Url('3.kat sağ üst köşe.jpg'),
    wallColor: '#f3f0ea',
    floorColor: '#d6cfc5',
    accentColor: '#7A1628',
    signText: '3. KAT · YBS & DEKANLIK KORİDORU',
    signSubtitle: 'YBS BÖLÜM BAŞKANLIĞI · DEKANLIK İLERİDE',
    initialYaw: -145,
    hotspots: [
      {
        id: 'k3-ru-to-rd',
        label: 'Dekanlık, Sekreterlik & İdari Birimler',
        sublabel: 'Düz ilerleyin →',
        yaw: -162,
        pitch: -4,
        targetSceneId: 'kat3-sag-alt',
        kind: 'office',
      },
      {
        id: 'k3-ru-to-lu',
        label: 'Derslik A-302 / A-303 & YBS Ofisleri',
        yaw: -76,
        pitch: -4,
        targetSceneId: 'kat3-sol-ust',
        kind: 'move',
      },
      {
        id: 'k3-down-k2',
        label: '2. Kata İn (Öğrenci İşleri)',
        sublabel: 'Asansör ↓',
        yaw: 170,
        pitch: -8,
        targetSceneId: 'kat2-sag-ust',
        kind: 'stairs',
      },
      {
        id: 'k3-down-g1',
        label: 'Zemin Kata İn (Asansör)',
        sublabel: 'Asansör ↓',
        yaw: 152,
        pitch: -12,
        targetSceneId: 'g1',
        kind: 'stairs',
      },
    ],
  },
  {
    id: 'kat3-sag-alt',
    floorKey: 'kat3',
    title: 'Dekanlık & İdari Birimler',
    floor: '3. Kat',
    roomCode: 'Dekanlık & İdari',
    description: 'Dekan, Dekan Yardımcıları, Fakülte Sekreteri, Mali İşler ve Personel/EBYS birimleri.',
    customPhotoUrl: media360Url('3.kat sağ alt köşe.jpg'),
    wallColor: '#f5f2eb',
    floorColor: '#cfc6ba',
    accentColor: '#7A1628',
    signText: 'İİBF DEKANLIĞI & İDARİ BİRİMLER',
    signSubtitle: 'DEKANLIK · FAKÜLTE SEKRETERİ · MALİ & PERSONEL İŞLERİ',
    initialYaw: -145,
    hotspots: [
      {
        id: 'k3-rd-to-ru',
        label: 'YBS Bölümü & Asansör',
        yaw: 22,
        pitch: -4,
        targetSceneId: 'kat3-sag-ust',
        kind: 'move',
      },
      {
        id: 'k3-rd-to-ld',
        label: 'Derslik A-304–306',
        yaw: -61,
        pitch: -4,
        targetSceneId: 'kat3-sol-alt',
        kind: 'move',
      },
    ],
  },
  {
    id: 'kat3-sol-ust',
    floorKey: 'kat3',
    title: 'Derslik A-302 / A-303 & YBS Bilişim',
    floor: '3. Kat',
    roomCode: 'A-302 / A-303',
    description: 'Derslik A-302, A-303, YBS Bilişim Odası ve öğretim elemanları.',
    customPhotoUrl: media360Url('3.kat sol üst köşe.jpg'),
    wallColor: '#f3f0ea',
    floorColor: '#d6cfc5',
    accentColor: '#0F1E3A',
    signText: '3. KAT · DERSLİK A-303 & YBS',
    signSubtitle: 'A-302 · A-303 · YBS ÖĞRETİM ELEMANLARI',
    initialYaw: 29,
    hotspots: [
      {
        id: 'k3-lu-to-ru',
        label: 'YBS Bölümü & Asansör',
        yaw: -126,
        pitch: -4,
        targetSceneId: 'kat3-sag-ust',
        kind: 'move',
      },
      {
        id: 'k3-lu-to-ld',
        label: 'Derslik A-304–306',
        yaw: -40,
        pitch: -4,
        targetSceneId: 'kat3-sol-alt',
        kind: 'move',
      },
    ],
  },
  {
    id: 'kat3-sol-alt',
    floorKey: 'kat3',
    title: 'Derslik A-304 · A-305 · A-306',
    floor: '3. Kat',
    roomCode: 'A-304–306',
    description: 'Derslik A-304, A-305, A-306 ve 3. kat ofisleri.',
    customPhotoUrl: media360Url('3.kat sol alt köşe.jpg'),
    wallColor: '#f3f0ea',
    floorColor: '#d6cfc5',
    accentColor: '#0F1E3A',
    signText: '3. KAT · DERSLİKLER & OFİSLER',
    signSubtitle: 'A-304 · A-305 · A-306',
    initialYaw: -76,
    hotspots: [
      {
        id: 'k3-ld-to-rd',
        label: 'Dekanlık & İdari Birimler',
        yaw: -76,
        pitch: -4,
        targetSceneId: 'kat3-sag-alt',
        kind: 'office',
      },
      {
        id: 'k3-ld-to-lu',
        label: 'Derslik A-302 / A-303',
        yaw: -165,
        pitch: -4,
        targetSceneId: 'kat3-sol-ust',
        kind: 'move',
      },
    ],
  },
];

export function getIndoorScene(sceneId: string): Indoor360Scene {
  return IIBF_360_SCENES.find((s) => s.id === sceneId) ?? IIBF_360_SCENES[1];
}

/**
 * Computes the shortest scene path from the entrance (`ic-kapi`) to the target
 * indoor scene using BFS over the real hotspot graph.
 */
export function getRouteToScene(targetSceneId: string, startSceneId = 'ic-kapi'): string[] {
  if (targetSceneId === startSceneId) return [startSceneId];
  const visited = new Set<string>([startSceneId]);
  const queue: string[][] = [[startSceneId]];

  while (queue.length > 0) {
    const path = queue.shift()!;
    const lastId = path[path.length - 1];
    const scene = IIBF_360_SCENES.find((s) => s.id === lastId);
    if (!scene) continue;

    for (const spot of scene.hotspots) {
      if (spot.targetSceneId === targetSceneId) {
        return [...path, targetSceneId];
      }
      if (!visited.has(spot.targetSceneId)) {
        visited.add(spot.targetSceneId);
        queue.push([...path, spot.targetSceneId]);
      }
    }
  }

  return [startSceneId, targetSceneId];
}

export interface ExplicitStepLocation {
  locationId?: string;
  locationMode?: 'physical' | 'digital';
}

/**
 * Resolves a KAYSİS workflow step to its real A Blok floor & office
 * (matching the official elevator directory) or to a digital-only badge.
 */
export function resolveStepLocation(
  actor: string,
  document: string,
  stepText = '',
  explicit?: ExplicitStepLocation
): PhysicalLocationInfo {
  if (explicit?.locationMode === 'digital') {
    return {
      mode: 'digital',
      building: 'Çevrimiçi Sistem',
      officeName: document || actor || 'EBYS / OBS / E-Devlet',
      directions:
        'Bu adım tamamen dijital sistem üzerinden yürütülür; fiziksel birim ziyareti gerektirmez.',
    };
  }

  if (explicit?.locationId) {
    const explicitScene = IIBF_360_SCENES.find((s) => s.id === explicit.locationId);
    if (explicitScene) {
      return {
        mode: 'physical',
        building: 'A Blok (İİBF)',
        floor: explicitScene.floor,
        officeName: explicitScene.title,
        roomCode: explicitScene.roomCode,
        directions: explicitScene.description,
        targetSceneId: explicitScene.id,
        routeSceneIds: getRouteToScene(explicitScene.id),
      };
    }
  }

  const a = actor.toLocaleLowerCase('tr');
  const d = document.toLocaleLowerCase('tr');
  const t = stepText.toLocaleLowerCase('tr');

  const isDigitalDoc =
    d.includes('ebys') ||
    d.includes('mys') ||
    d.includes('kbs') ||
    d.includes('tkys') ||
    d.includes('e-devlet') ||
    d.includes('yöksis') ||
    d.includes('web');

  const isExplicitlyDigitalText =
    t.includes('ebys üzerinden') ||
    t.includes('mys üzerinden') ||
    t.includes('kbs üzerinden') ||
    t.includes('e-devlet üzerinden') ||
    t.includes('obs üzerinden') ||
    t.includes('web sayfasında') ||
    t.includes('elektronik ortamda') ||
    t.includes('üst yazı ile') ||
    t.includes('yazı yazılır');

  const requiresPhysicalVisit =
    t.includes('dilekçe') ||
    t.includes('elden') ||
    t.includes('şahsen') ||
    t.includes('öğrenciye teslim') ||
    t.includes('birime teslim') ||
    t.includes('öğrenci işlerine başvurur') ||
    t.includes('başvuru formu') ||
    t.includes('kayıt işlemini') ||
    t.includes('ilişik kesme') ||
    t.includes('toplantıda görüşülür') ||
    t.includes('komisyon');

  if ((isDigitalDoc || isExplicitlyDigitalText) && !requiresPhysicalVisit) {
    return {
      mode: 'digital',
      building: 'Çevrimiçi Sistem',
      officeName: document || 'EBYS / OBS / E-Devlet',
      directions:
        'Bu adım tamamen dijital sistem üzerinden yürütülür; fiziksel birim ziyareti gerektirmez.',
    };
  }

  if (!requiresPhysicalVisit && (t.includes('uygun mu') || t.includes('var mı') || t.includes('kontrol edilir'))) {
    return {
      mode: 'digital',
      building: 'Birim İçi Kontrol',
      officeName: document || actor,
      directions: 'İlgili birim görevlisi tarafından sistem/evrak üzerinden kontrol edilir.',
    };
  }

  // Öğrenci İşleri — 2. KAT
  if (
    a.includes('öğrenci işleri') ||
    a.includes('ogrenci isleri') ||
    (a.includes('öğrenci') && !a.includes('bölüm') && !a.includes('kurul'))
  ) {
    return {
      mode: 'physical',
      building: 'A Blok (İİBF)',
      floor: '2. Kat',
      officeName: 'Öğrenci İşleri',
      roomCode: 'Öğrenci İşleri',
      directions: 'Asansör veya merdivenle 2. kata çıkın; Öğrenci İşleri asansör çıkışındadır.',
      targetSceneId: 'kat2-sag-ust',
      routeSceneIds: getRouteToScene('kat2-sag-ust'),
    };
  }

  // Dekanlık, Fakülte Sekreteri, İdari Birimler (Mali, Personel, Evrak, Kurul) — 3. KAT
  if (
    a.includes('dekan') ||
    a.includes('müdür') ||
    a.includes('sekreter') ||
    a.includes('amir') ||
    a.includes('tahakkuk') ||
    a.includes('taşınır') ||
    a.includes('mali') ||
    a.includes('muhasebe') ||
    a.includes('muayene') ||
    a.includes('gerçekleştirme') ||
    a.includes('harcama') ||
    a.includes('yüklenici') ||
    a.includes('strateji') ||
    a.includes('personel') ||
    a.includes('evrak') ||
    a.includes('yazı') ||
    a.includes('kurul') ||
    a.includes('komisyon') ||
    a.includes('raportör') ||
    a.includes('jüri')
  ) {
    const isBoard = a.includes('kurul') || a.includes('komisyon') || a.includes('raportör') || a.includes('jüri');
    const isFinance = a.includes('tahakkuk') || a.includes('taşınır') || a.includes('mali') || a.includes('muhasebe') || a.includes('harcama') || a.includes('gerçekleştirme') || a.includes('muayene');
    const isPersonnel = a.includes('personel') || a.includes('evrak') || a.includes('yazı');
    const officeName = isBoard
      ? 'Fakülte / Birim Kurulu (Dekanlık)'
      : isFinance
        ? 'İdari Birimler · Tahakkuk & Mali İşler'
        : isPersonnel
          ? 'İdari Birimler · Personel & EBYS'
          : 'Dekanlık & Fakülte Sekreterliği';

    return {
      mode: 'physical',
      building: 'A Blok (İİBF)',
      floor: '3. Kat',
      officeName,
      roomCode: 'Dekanlık & İdari',
      directions: 'Asansörle 3. kata çıkın, koridor boyunca Dekanlık tabelasına doğru ilerleyin.',
      targetSceneId: 'kat3-sag-alt',
      routeSceneIds: getRouteToScene('kat3-sag-alt'),
    };
  }

  // YBS Bölümü — 3. KAT
  if (a.includes('ybs') || a.includes('yönetim bilişim') || t.includes('yönetim bilişim')) {
    return {
      mode: 'physical',
      building: 'A Blok (İİBF)',
      floor: '3. Kat',
      officeName: 'YBS Bölüm Başkanlığı',
      roomCode: 'YBS Bölümü',
      directions: 'Asansörle 3. kata çıkın; YBS Bölüm Başkanlığı asansör çıkışındadır.',
      targetSceneId: 'kat3-sag-ust',
      routeSceneIds: getRouteToScene('kat3-sag-ust'),
    };
  }

  // SBKY & Uluslararası İlişkiler — 1. KAT
  if (
    a.includes('sbky') ||
    a.includes('siyaset bilimi') ||
    a.includes('uluslararası ilişkiler') ||
    t.includes('siyaset bilimi') ||
    t.includes('uluslararası ilişkiler')
  ) {
    return {
      mode: 'physical',
      building: 'A Blok (İİBF)',
      floor: '1. Kat',
      officeName: 'SBKY & Uluslararası İlişkiler',
      roomCode: 'SBKY Bölümü',
      directions: 'Asansör veya merdivenle 1. kata çıkın; SBKY Bölüm Başkanlığı hemen çıkışta yer alır.',
      targetSceneId: 'kat1-sag-ust',
      routeSceneIds: getRouteToScene('kat1-sag-ust'),
    };
  }

  // Genel Bölüm Başkanlıkları / Danışmanlar — 2. KAT
  if (
    a.includes('bölüm') ||
    a.includes('danışman') ||
    a.includes('öğretim') ||
    a.includes('akademik')
  ) {
    return {
      mode: 'physical',
      building: 'A Blok (İİBF)',
      floor: '2. Kat',
      officeName: 'Bölüm Başkanlıkları & Danışmanlar',
      roomCode: '2. Kat',
      directions: 'Asansörle 2. kata çıkın (İşletme 2. Kat, SBKY/Uİ 1. Kat, YBS 3. Kat).',
      targetSceneId: 'kat2-sag-ust',
      routeSceneIds: getRouteToScene('kat2-sag-ust'),
    };
  }

  return {
    mode: 'digital',
    building: 'Çevrimiçi / Birim İçi',
    officeName: document || actor,
    directions: 'Bu adım ilgili birim tarafından sistem üzerinden yürütülür.',
  };
}

/**
 * Fallback procedural 360° panorama texture used only while a real photo is loading or unavailable.
 */
export function createProceduralPanoramaTexture(scene: Indoor360Scene): THREE.CanvasTexture {
  const width = 2048;
  const height = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  const ceilGrad = ctx.createLinearGradient(0, 0, 0, height * 0.34);
  ceilGrad.addColorStop(0, '#dfe5ee');
  ceilGrad.addColorStop(1, '#f4f6f9');
  ctx.fillStyle = ceilGrad;
  ctx.fillRect(0, 0, width, height * 0.34);

  const wallGrad = ctx.createLinearGradient(0, height * 0.34, 0, height * 0.68);
  wallGrad.addColorStop(0, scene.wallColor);
  wallGrad.addColorStop(1, '#dfd9ce');
  ctx.fillStyle = wallGrad;
  ctx.fillRect(0, height * 0.34, width, height * 0.34);

  ctx.fillStyle = scene.accentColor;
  ctx.fillRect(0, height * 0.34, width, 16);
  ctx.fillStyle = '#0F1E3A';
  ctx.fillRect(0, height * 0.655, width, 22);

  const signW = 460;
  const signH = 128;
  const signX = width * 0.5 - signW / 2;
  const signY = height * 0.385;
  ctx.fillStyle = '#0F1E3A';
  ctx.fillRect(signX, signY, signW, signH);
  ctx.fillStyle = '#7A1628';
  ctx.fillRect(signX, signY, signW, 14);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 22px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(scene.signText, width * 0.5, signY + 58);
  ctx.fillStyle = '#e5b8c2';
  ctx.font = '600 15px sans-serif';
  ctx.fillText(scene.signSubtitle, width * 0.5, signY + 94);

  const floorGrad = ctx.createLinearGradient(0, height * 0.68, 0, height);
  floorGrad.addColorStop(0, scene.floorColor);
  floorGrad.addColorStop(1, '#b8b0a5');
  ctx.fillStyle = floorGrad;
  ctx.fillRect(0, height * 0.68, width, height * 0.32);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.mapping = THREE.EquirectangularReflectionMapping;
  return texture;
}
