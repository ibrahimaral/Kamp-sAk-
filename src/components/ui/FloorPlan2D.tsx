import React, { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, Compass, Footprints, Layers, MapPin } from 'lucide-react';
import { getIndoorScene, type IndoorFloorKey } from '../../data/iibfIndoor360';

export type FloorKey = IndoorFloorKey;

interface FloorRoom {
  id: string;
  sceneId: string;
  label: string;
  sublabel?: string;
  name: string;
  categoryLabel: string;
  x: number;
  y: number;
  w: number;
  h: number;
  /** Interior CAD partition lines matching individual rooms on the official BŞEÜ plans */
  subDivisionsX?: number[];
  subDivisionsY?: number[];
  kind: 'office' | 'hall' | 'stairs' | 'classroom';
  routePoints: string;
  description: string;
  nearbyUnits: string[];
}

interface FloorDefinition {
  key: FloorKey;
  label: string;
  shortLabel: string;
  subtitle: string;
  rooms: FloorRoom[];
}

const A_BLOK_FLOORS: FloorDefinition[] = [
  // =========================================================================
  // ZEMİN KAT — Faithful to official `A VE B BLOK ACİL DURUM PLANI - ZEMİN KAT`
  // =========================================================================
  {
    key: 'giris',
    label: 'Zemin Kat',
    shortLabel: 'Zemin Kat',
    subtitle: 'Ana Giriş · Kantin · Asansör · Konferans Salonları · A-002..A-008 · Lab',
    rooms: [
      {
        id: 'dis-kapi',
        sceneId: 'dis-kapi',
        label: 'Dış Giriş',
        sublabel: 'Ana Portal',
        name: 'A-B Blok Dış Giriş',
        categoryLabel: 'Ana Giriş',
        x: 648,
        y: 516,
        w: 152,
        h: 58,
        kind: 'hall',
        routePoints: '724,516 724,492',
        description: 'Tören Meydanı tarafından A ve B Blok ana giriş portalı.',
        nearbyUnits: ['A Blok Giriş', 'Tören Meydanı'],
      },
      {
        id: 'ic-kapi',
        sceneId: 'ic-kapi',
        label: 'Ana Giriş Holü',
        sublabel: 'Güvenlik · Danışma',
        name: 'Ana Giriş Holü',
        categoryLabel: 'Giriş Holü',
        x: 626,
        y: 344,
        w: 196,
        h: 122,
        kind: 'hall',
        routePoints: '724,516 724,442',
        description: 'Güvenlik, Kantin ve A Blok (İİBF) ana giriş geçişi.',
        nearbyUnits: ['Güvenlik', 'Kantin', 'A Blok Giriş'],
      },
      {
        id: 'g4',
        sceneId: 'g4',
        label: 'Atriyum (Galeri Boşluğu)',
        sublabel: 'Orta Hol · Duyuru Panoları',
        name: 'Zemin Atriyum Holü',
        categoryLabel: 'Orta Galeri',
        x: 136,
        y: 222,
        w: 344,
        h: 178,
        kind: 'hall',
        routePoints: '724,516 724,452 608,452 608,384 480,384',
        description: 'A Blok merkezi atriyum, oturma alanları ve duyuru panoları.',
        nearbyUnits: ['Orta Atriyum', 'Duyuru Panoları'],
      },
      {
        id: 'g1',
        sceneId: 'g1',
        label: 'Asansör',
        sublabel: '& Merdiven',
        name: 'Asansör ve Ana Merdiven',
        categoryLabel: 'Kat Çıkışı',
        x: 498,
        y: 238,
        w: 108,
        h: 98,
        kind: 'stairs',
        routePoints: '724,516 724,452 608,452 608,384 486,384 486,288 498,288',
        description: '1. Kat, 2. Kat (Öğrenci İşleri) ve 3. Kat (Dekanlık / İdari) çıkış noktası.',
        nearbyUnits: ['Asansörler', 'Ana Merdiven', 'Üst Katlara Çıkış'],
      },
      {
        id: 'g1-1',
        sceneId: 'g1-1',
        label: 'A-007 · A-008 & Bilgisayar Lab',
        sublabel: 'Kuzey Doğu Kanat',
        name: 'Derslik A-007, A-008 & Bilgisayar Lab',
        categoryLabel: 'Derslik / Lab',
        x: 376,
        y: 44,
        w: 230,
        h: 66,
        subDivisionsX: [76, 154],
        kind: 'classroom',
        routePoints: '724,516 724,452 608,452 608,384 486,384 486,130 492,130 492,110',
        description: 'Derslik A-007, A-008 ve Bilgisayar Laboratuvarı.',
        nearbyUnits: ['Derslik A-008', 'Derslik A-007', 'Bilgisayar Lab'],
      },
      {
        id: 'zemin-a006',
        sceneId: 'g2-2',
        label: 'Derslik A-006',
        sublabel: 'Kuzey Koridor',
        name: 'Derslik A-006',
        categoryLabel: 'Derslik',
        x: 248,
        y: 44,
        w: 122,
        h: 66,
        subDivisionsX: [61],
        kind: 'classroom',
        routePoints: '724,516 724,452 608,452 608,384 486,384 486,130 310,130 310,110',
        description: 'Zemin kat kuzey koridoru, A-005 ve A-006 derslikleri.',
        nearbyUnits: ['Derslik A-006', 'Derslik A-005'],
      },
      {
        id: 'g2-2',
        sceneId: 'g2-2',
        label: 'Derslik A-005',
        sublabel: 'Kuzey Batı',
        name: 'Derslik A-005 & A-006',
        categoryLabel: 'Derslik',
        x: 42,
        y: 44,
        w: 148,
        h: 66,
        subDivisionsX: [50, 100],
        kind: 'classroom',
        routePoints: '724,516 724,452 608,452 608,384 486,384 486,130 162,130 162,110',
        description: 'Zemin kat kuzey-batı derslikleri (A-005, A-006).',
        nearbyUnits: ['Derslik A-005', 'Derslik A-006'],
      },
      {
        id: 'g2',
        sceneId: 'g2',
        label: 'İİBF Büyük',
        sublabel: 'Konferans Salonu',
        name: 'İİBF Büyük Konferans Salonu',
        categoryLabel: 'Konferans Salonu',
        x: 42,
        y: 184,
        w: 88,
        h: 196,
        kind: 'classroom',
        routePoints: '724,516 724,452 608,452 608,384 152,384 152,282 130,282',
        description: 'İİBF Büyük Konferans Salonu.',
        nearbyUnits: ['İİBF Büyük Konferans Salonu'],
      },
      {
        id: 'g3',
        sceneId: 'g3',
        label: 'ÖSYM',
        sublabel: 'Sınav Mrk.',
        name: 'ÖSYM Sınav Merkezi',
        categoryLabel: 'Sınav Merkezi',
        x: 42,
        y: 116,
        w: 88,
        h: 62,
        kind: 'office',
        routePoints: '724,516 724,452 608,452 608,384 486,384 486,130 152,130 152,148 130,148',
        description: 'ÖSYM Sınav Merkezi ve kuzey-batı geçişi.',
        nearbyUnits: ['ÖSYM Sınav Merkezi'],
      },
      {
        id: 'g3-3',
        sceneId: 'g3-3',
        label: 'A-002 / A-003',
        sublabel: 'Güney Batı',
        name: 'Derslik A-002 & A-003',
        categoryLabel: 'Derslik',
        x: 42,
        y: 504,
        w: 148,
        h: 66,
        subDivisionsX: [50, 100],
        kind: 'classroom',
        routePoints: '724,516 724,452 608,452 608,384 166,384 166,480 144,480 144,504',
        description: 'Zemin kat güney-batı derslikleri (A-002, A-003).',
        nearbyUnits: ['Derslik A-002', 'Derslik A-003', 'WC'],
      },
      {
        id: 'g4-4',
        sceneId: 'g4-4',
        label: 'Şehit Raşit Aydın Konferans Salonu',
        sublabel: 'Güney Doğu Salon',
        name: 'Şehit Raşit Aydın Konferans Salonu',
        categoryLabel: 'Konferans Salonu',
        x: 248,
        y: 504,
        w: 358,
        h: 66,
        subDivisionsX: [120, 238],
        kind: 'classroom',
        routePoints: '724,516 724,452 608,452 608,384 468,384 468,480 432,480 432,504',
        description: 'Şehit Piyade Teğmen Raşit Aydın Konferans Salonu.',
        nearbyUnits: ['Şehit Raşit Aydın Konferans Salonu'],
      },
    ],
  },

  // =========================================================================
  // 1. KAT — Faithful to official `A BLOK ACİL DURUM PLANI - 1. KAT`
  // =========================================================================
  {
    key: 'kat1',
    label: '1. Kat',
    shortLabel: '1. Kat',
    subtitle: 'SBKY · Uluslararası İlişkiler · Derslik A-101..A-107',
    rooms: [
      {
        id: 'kat1-sag-ust',
        sceneId: 'kat1-sag-ust',
        label: 'SBKY Bölümü',
        sublabel: 'Başkanlık',
        name: 'SBKY Bölüm Başkanlığı',
        categoryLabel: 'Bölüm Başkanlığı',
        x: 498,
        y: 44,
        w: 108,
        h: 104,
        subDivisionsX: [54],
        kind: 'office',
        routePoints: '498,308 468,308 468,130 552,130 552,148',
        description: 'Siyaset Bilimi ve Kamu Yönetimi Bölüm Başkanlığı ve duyuru panosu.',
        nearbyUnits: ['SBKY Bölüm Başkanlığı', 'Asansör / Merdiven'],
      },
      {
        id: 'kat1-a101',
        sceneId: 'kat1-sol-ust',
        label: 'Derslik A-101 · A-102',
        sublabel: 'Kuzey Koridor',
        name: 'Derslik A-101 & A-102',
        categoryLabel: 'Derslik',
        x: 248,
        y: 44,
        w: 242,
        h: 66,
        subDivisionsX: [80, 162],
        kind: 'classroom',
        routePoints: '498,308 468,308 468,130 370,130 370,110',
        description: '1. kat kuzey koridor derslikleri (A-101, A-102).',
        nearbyUnits: ['Derslik A-101', 'Derslik A-102'],
      },
      {
        id: 'kat1-sol-ust',
        sceneId: 'kat1-sol-ust',
        label: 'Derslik A-103',
        sublabel: 'Kuzey Batı',
        name: 'Derslik A-103',
        categoryLabel: 'Derslik',
        x: 42,
        y: 44,
        w: 148,
        h: 66,
        subDivisionsX: [50, 100],
        kind: 'classroom',
        routePoints: '498,308 468,308 468,130 146,130 146,110',
        description: '1. kat kuzey-batı dersliği A-103.',
        nearbyUnits: ['Derslik A-103', 'A-101 · A-102'],
      },
      {
        id: 'kat1-ui',
        sceneId: 'kat1-sol-alt',
        label: 'Uİ Bölümü',
        sublabel: 'Ofisler',
        name: 'Uluslararası İlişkiler Öğretim Elemanları',
        categoryLabel: 'Akademik Ofisler',
        x: 42,
        y: 118,
        w: 84,
        h: 132,
        subDivisionsY: [44, 88],
        kind: 'office',
        routePoints: '498,308 468,308 468,130 146,130 146,184 126,184',
        description: 'Uluslararası İlişkiler Bölümü öğretim elemanları ofisleri.',
        nearbyUnits: ['Uluslararası İlişkiler Ofisleri'],
      },
      {
        id: 'kat1-a104',
        sceneId: 'kat1-sol-alt',
        label: 'A-104 / A-105',
        sublabel: 'Batı Salonlar',
        name: 'Derslik A-104 & A-105',
        categoryLabel: 'Derslik',
        x: 42,
        y: 256,
        w: 84,
        h: 130,
        subDivisionsY: [65],
        kind: 'classroom',
        routePoints: '498,308 468,308 468,478 146,478 146,320 126,320',
        description: '1. kat batı kanat derslikleri (A-104, A-105).',
        nearbyUnits: ['Derslik A-104', 'Derslik A-105'],
      },
      {
        id: 'kat1-sol-alt',
        sceneId: 'kat1-sol-alt',
        label: 'SBKY Ofisleri',
        sublabel: 'Güney Batı',
        name: 'SBKY & Uİ Öğretim Elemanları',
        categoryLabel: 'Akademik Ofisler',
        x: 42,
        y: 504,
        w: 148,
        h: 66,
        subDivisionsX: [50, 100],
        kind: 'office',
        routePoints: '498,308 468,308 468,478 146,478 146,504',
        description: 'SBKY ve Uluslararası İlişkiler öğretim elemanları ofisleri.',
        nearbyUnits: ['SBKY Ofisleri', 'Uluslararası İlişkiler Ofisleri'],
      },
      {
        id: 'kat1-sag-alt',
        sceneId: 'kat1-sag-alt',
        label: 'Derslik A-106 · A-107',
        sublabel: 'Güney Koridor',
        name: 'Derslik A-106 & A-107',
        categoryLabel: 'Derslik',
        x: 248,
        y: 504,
        w: 242,
        h: 66,
        subDivisionsX: [120],
        kind: 'classroom',
        routePoints: '498,308 468,308 468,478 370,478 370,504',
        description: '1. kat güney koridor derslikleri A-106 ve A-107.',
        nearbyUnits: ['Derslik A-106', 'Derslik A-107'],
      },
      {
        id: 'kat1-toplanti',
        sceneId: 'kat1-sag-alt',
        label: 'SBKY Toplantı',
        sublabel: '& YL Dersliği',
        name: 'SBKY Toplantı Salonu & YL Dersliği',
        categoryLabel: 'Toplantı / YL',
        x: 498,
        y: 344,
        w: 108,
        h: 226,
        subDivisionsY: [116, 160],
        kind: 'office',
        routePoints: '498,308 468,308 468,432 498,432',
        description: 'SBKY Toplantı Salonu ve Yüksek Lisans Dersliği.',
        nearbyUnits: ['SBKY Toplantı Salonu', 'SBKY YL Dersliği'],
      },
    ],
  },

  // =========================================================================
  // 2. KAT — Faithful to official `A BLOK ACİL DURUM PLANI - 2. KAT`
  // =========================================================================
  {
    key: 'kat2',
    label: '2. Kat',
    shortLabel: '2. Kat',
    subtitle: 'Öğrenci İşleri · İşletme Bölümü · Derslik A-201..A-205',
    rooms: [
      {
        id: 'kat2-isletme',
        sceneId: 'kat2-sag-ust',
        label: 'İşletme',
        sublabel: 'Bölüm Başk.',
        name: 'İşletme Bölüm Başkanlığı',
        categoryLabel: 'Bölüm Başkanlığı',
        x: 498,
        y: 44,
        w: 108,
        h: 88,
        subDivisionsX: [54],
        kind: 'office',
        routePoints: '498,308 468,308 468,124 498,124',
        description: 'İşletme Bölüm Başkanlığı ve duyuru panoları.',
        nearbyUnits: ['İşletme Bölüm Başkanlığı'],
      },
      {
        id: 'kat2-sag-ust',
        sceneId: 'kat2-sag-ust',
        label: 'Öğrenci İşleri',
        sublabel: 'İİBF Bürosu',
        name: 'Öğrenci İşleri',
        categoryLabel: 'Öğrenci Birimi',
        x: 498,
        y: 138,
        w: 108,
        h: 94,
        subDivisionsY: [48],
        kind: 'office',
        routePoints: '498,308 468,308 468,186 498,186',
        description: 'Belge, dilekçe, mazeret, muafiyet, staj, kayıt ve mezuniyet başvuruları.',
        nearbyUnits: ['Öğrenci İşleri', 'İşletme Bölümü', 'Asansör'],
      },
      {
        id: 'kat2-a201',
        sceneId: 'kat2-sol-ust',
        label: 'A-201 (YL) · A-202',
        sublabel: 'Kuzey Koridor',
        name: 'A-201 Lisansüstü & A-202',
        categoryLabel: 'Derslik',
        x: 248,
        y: 44,
        w: 242,
        h: 66,
        subDivisionsX: [120],
        kind: 'classroom',
        routePoints: '498,308 468,308 468,130 370,130 370,110',
        description: 'İşletme Lisansüstü Dersliği A-201 ve Derslik A-202.',
        nearbyUnits: ['A-201 (Lisansüstü)', 'Derslik A-202'],
      },
      {
        id: 'kat2-sol-ust',
        sceneId: 'kat2-sol-ust',
        label: 'Derslik A-203',
        sublabel: 'Kuzey Batı',
        name: 'Derslik A-203',
        categoryLabel: 'Derslik',
        x: 42,
        y: 44,
        w: 148,
        h: 66,
        subDivisionsX: [50, 100],
        kind: 'classroom',
        routePoints: '498,308 468,308 468,130 146,130 146,110',
        description: '2. kat kuzey-batı dersliği A-203.',
        nearbyUnits: ['Derslik A-203', 'A-201 · A-202'],
      },
      {
        id: 'kat2-ofis-bati',
        sceneId: 'kat2-sol-alt',
        label: 'Akademik',
        sublabel: 'Ofisler',
        name: '2. Kat Öğretim Elemanları Ofisleri',
        categoryLabel: 'Akademik Ofisler',
        x: 42,
        y: 118,
        w: 84,
        h: 268,
        subDivisionsY: [68, 136, 204],
        kind: 'office',
        routePoints: '498,308 468,308 468,478 146,478 146,252 126,252',
        description: '2. kat batı kanat öğretim elemanları ofisleri.',
        nearbyUnits: ['Akademik Ofisler', 'Danışman Odaları'],
      },
      {
        id: 'kat2-sol-alt',
        sceneId: 'kat2-sol-alt',
        label: 'Bölüm Ofisleri',
        sublabel: 'Güney Batı',
        name: '2. Kat Güney-Batı Ofisler',
        categoryLabel: 'Akademik Ofisler',
        x: 42,
        y: 504,
        w: 148,
        h: 66,
        subDivisionsX: [50, 100],
        kind: 'office',
        routePoints: '498,308 468,308 468,478 146,478 146,504',
        description: '2. kat güney-batı öğretim elemanları ofisleri ve WC.',
        nearbyUnits: ['Akademik Ofisler', 'WC'],
      },
      {
        id: 'kat2-sag-alt',
        sceneId: 'kat2-sag-alt',
        label: 'Derslik A-204 · A-205',
        sublabel: 'Güney Koridor',
        name: 'Derslik A-204 & A-205',
        categoryLabel: 'Derslik',
        x: 248,
        y: 504,
        w: 242,
        h: 66,
        subDivisionsX: [120],
        kind: 'classroom',
        routePoints: '498,308 468,308 468,478 370,478 370,504',
        description: '2. kat güney koridor derslikleri A-204 ve A-205.',
        nearbyUnits: ['Derslik A-204', 'Derslik A-205'],
      },
      {
        id: 'kat2-toplanti',
        sceneId: 'kat2-sag-alt',
        label: 'İşletme',
        sublabel: 'Toplantı Odası',
        name: 'İşletme Toplantı Odası',
        categoryLabel: 'Toplantı',
        x: 498,
        y: 344,
        w: 108,
        h: 226,
        subDivisionsY: [86, 158],
        kind: 'office',
        routePoints: '498,308 468,308 468,432 498,432',
        description: 'İşletme Bölümü toplantı odası ve seminer alanı.',
        nearbyUnits: ['İşletme Toplantı Odası', 'A-204 · A-205'],
      },
    ],
  },

  // =========================================================================
  // 3. KAT — Faithful to official `A BLOK ACİL DURUM PLANI - 3. KAT`
  // =========================================================================
  {
    key: 'kat3',
    label: '3. Kat',
    shortLabel: '3. Kat',
    subtitle: 'Dekanlık · Fakülte Sekreteri · İdari Birimler · YBS · A-302..A-306',
    rooms: [
      {
        id: 'kat3-sag-ust',
        sceneId: 'kat3-sag-ust',
        label: 'YBS Bölümü',
        sublabel: 'Başkanlık',
        name: 'YBS Bölüm Başkanlığı',
        categoryLabel: 'Bölüm Başkanlığı',
        x: 498,
        y: 44,
        w: 108,
        h: 88,
        subDivisionsX: [54],
        kind: 'office',
        routePoints: '498,308 468,308 468,124 498,124',
        description: 'Yönetim Bilişim Sistemleri Bölüm Başkanlığı ve duyuru panosu.',
        nearbyUnits: ['YBS Bölüm Başkanlığı', 'Asansör'],
      },
      {
        id: 'kat3-ybs-bilisim',
        sceneId: 'kat3-sag-ust',
        label: 'YBS Bilişim',
        sublabel: '& Toplantı',
        name: 'YBS Toplantı & Bilişim Odası',
        categoryLabel: 'Bölüm Birimi',
        x: 498,
        y: 138,
        w: 108,
        h: 94,
        subDivisionsY: [48],
        kind: 'office',
        routePoints: '498,308 468,308 468,186 498,186',
        description: 'YBS Bölümü Toplantı Odası ve Bilişim Odası.',
        nearbyUnits: ['YBS Toplantı Odası', 'YBS Bilişim Odası'],
      },
      {
        id: 'kat3-ybs-ofis',
        sceneId: 'kat3-sol-ust',
        label: 'YBS Öğretim El.',
        sublabel: 'Kuzey Doğu',
        name: 'YBS Öğretim Elemanları',
        categoryLabel: 'Akademik Ofisler',
        x: 372,
        y: 44,
        w: 118,
        h: 66,
        subDivisionsX: [40, 80],
        kind: 'office',
        routePoints: '498,308 468,308 468,130 432,130 432,110',
        description: 'YBS Bölümü öğretim elemanları ofisleri.',
        nearbyUnits: ['YBS Öğretim Elemanları'],
      },
      {
        id: 'kat3-a302',
        sceneId: 'kat3-sol-ust',
        label: 'Derslik A-302',
        sublabel: 'Kuzey Koridor',
        name: 'Derslik A-302',
        categoryLabel: 'Derslik',
        x: 248,
        y: 44,
        w: 118,
        h: 66,
        subDivisionsX: [59],
        kind: 'classroom',
        routePoints: '498,308 468,308 468,130 308,130 308,110',
        description: '3. kat kuzey koridor dersliği A-302.',
        nearbyUnits: ['Derslik A-302', 'Derslik A-303'],
      },
      {
        id: 'kat3-sol-ust',
        sceneId: 'kat3-sol-ust',
        label: 'Derslik A-303',
        sublabel: 'Kuzey Batı',
        name: 'Derslik A-303',
        categoryLabel: 'Derslik',
        x: 42,
        y: 44,
        w: 148,
        h: 66,
        subDivisionsX: [50, 100],
        kind: 'classroom',
        routePoints: '498,308 468,308 468,130 146,130 146,110',
        description: '3. kat kuzey-batı dersliği A-303.',
        nearbyUnits: ['Derslik A-303', 'YBS Ofisleri'],
      },
      {
        id: 'kat3-a304',
        sceneId: 'kat3-sol-alt',
        label: 'A-304 · A-305',
        sublabel: 'Batı Kanat',
        name: 'Derslik A-304 & A-305',
        categoryLabel: 'Derslik / Ofisler',
        x: 42,
        y: 118,
        w: 84,
        h: 378,
        subDivisionsY: [94, 190, 250, 294, 336],
        kind: 'classroom',
        routePoints: '498,308 468,308 468,478 146,478 146,300 126,300',
        description: '3. kat batı kanat derslikleri A-304, A-305 ve ofisler.',
        nearbyUnits: ['Derslik A-304', 'Derslik A-305'],
      },
      {
        id: 'kat3-sol-alt',
        sceneId: 'kat3-sol-alt',
        label: 'Derslik A-306',
        sublabel: 'Güney Batı',
        name: 'Derslik A-306 & Ofisler',
        categoryLabel: 'Derslik',
        x: 42,
        y: 504,
        w: 148,
        h: 66,
        subDivisionsX: [50, 100],
        kind: 'classroom',
        routePoints: '498,308 468,308 468,478 146,478 146,504',
        description: 'Derslik A-306 ve 3. kat güney-batı ofisleri.',
        nearbyUnits: ['Derslik A-306', 'A-304 · A-305'],
      },
      {
        id: 'kat3-idari',
        sceneId: 'kat3-sag-alt',
        label: 'Fakülte Sekreteri & İdari Birimler',
        sublabel: 'Tahakkuk · Mali · Personel · EBYS',
        name: 'Fakülte Sekreterliği & İdari Birimler',
        categoryLabel: 'İdari Birimler',
        x: 248,
        y: 504,
        w: 242,
        h: 66,
        subDivisionsX: [82, 164],
        kind: 'office',
        routePoints: '498,308 468,308 468,478 370,478 370,504',
        description: 'Fakülte Sekreterliği, Tahakkuk, Taşınır, Mali İşler ve Personel/EBYS birimleri.',
        nearbyUnits: ['Fakülte Sekreteri', 'Mali İşler', 'Personel & EBYS'],
      },
      {
        id: 'kat3-sag-alt',
        sceneId: 'kat3-sag-alt',
        label: 'Dekanlık',
        sublabel: '& Dekan Yrd.',
        name: 'Dekanlık & Dekan Yardımcıları',
        categoryLabel: 'Yönetim',
        x: 498,
        y: 344,
        w: 108,
        h: 226,
        subDivisionsY: [88, 158],
        kind: 'office',
        routePoints: '498,308 468,308 468,432 498,432',
        description: 'Dekanlık makamı, Dekan Yardımcıları ve Fakülte Yönetim Kurulu.',
        nearbyUnits: ['Dekan', 'Dekan Yardımcıları', 'Fakülte Sekreteri', 'İdari Birimler'],
      },
    ],
  },
];

function getFloorForScene(sceneId?: string): FloorKey {
  if (!sceneId) return 'giris';
  return getIndoorScene(sceneId).floorKey;
}

/** Crisp architectural CAD staircase block with treads & landing divider */
const StairBlock: React.FC<{ x: number; y: number; w: number; h: number; horizontal?: boolean }> = ({
  x,
  y,
  w,
  h,
  horizontal = false,
}) => {
  const steps = horizontal ? 9 : 8;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="3" fill="#eef2f8" stroke="#475569" strokeWidth="1.2" />
      {horizontal ? (
        <>
          <line x1={x} y1={y + h / 2} x2={x + w} y2={y + h / 2} stroke="#64748b" strokeWidth="1" />
          {Array.from({ length: steps }, (_, i) => {
            const sx = x + 5 + (i * (w - 10)) / (steps - 1);
            return <line key={i} x1={sx} y1={y + 3} x2={sx} y2={y + h - 3} stroke="#94a3b8" strokeWidth="0.95" />;
          })}
        </>
      ) : (
        <>
          <line x1={x + w / 2} y1={y} x2={x + w / 2} y2={y + h} stroke="#64748b" strokeWidth="1" />
          {Array.from({ length: steps }, (_, i) => {
            const sy = y + 5 + (i * (h - 10)) / (steps - 1);
            return <line key={i} x1={x + 3} y1={sy} x2={x + w - 3} y2={sy} stroke="#94a3b8" strokeWidth="0.95" />;
          })}
        </>
      )}
    </g>
  );
};

interface FloorPlan2DProps {
  targetSceneId?: string;
  onSwitchTo360: (sceneId: string) => void;
}

export const FloorPlan2D: React.FC<FloorPlan2DProps> = ({ targetSceneId, onSwitchTo360 }) => {
  const targetFloor = useMemo(() => getFloorForScene(targetSceneId), [targetSceneId]);
  const [activeFloor, setActiveFloor] = useState<FloorKey>(targetFloor);
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(targetSceneId ?? null);

  useEffect(() => {
    setActiveFloor(targetFloor);
    setSelectedRoomId(targetSceneId ?? null);
  }, [targetFloor, targetSceneId]);

  const floorData = A_BLOK_FLOORS.find((f) => f.key === activeFloor) ?? A_BLOK_FLOORS[0];

  const hasExactTargetOnFloor = useMemo(
    () => Boolean(targetSceneId && floorData.rooms.some((r) => r.id === targetSceneId)),
    [floorData, targetSceneId]
  );

  const selectedRoom = useMemo(() => {
    const explicit = selectedRoomId
      ? floorData.rooms.find((r) => r.id === selectedRoomId)
      : undefined;
    if (explicit) return explicit;

    if (activeFloor === 'giris' && targetSceneId && targetFloor !== 'giris') {
      const elevatorRoom = floorData.rooms.find((r) => r.kind === 'stairs');
      if (elevatorRoom) return elevatorRoom;
    }

    return (
      floorData.rooms.find((r) => r.id === targetSceneId) ??
      floorData.rooms.find((r) => r.sceneId === targetSceneId) ??
      floorData.rooms.find((r) => r.kind === 'office') ??
      floorData.rooms[0]
    );
  }, [floorData, selectedRoomId, targetSceneId, activeFloor, targetFloor]);

  const activeRoutePoints = selectedRoom?.routePoints;
  const isGround = activeFloor === 'giris';
  const isKat1 = activeFloor === 'kat1';
  const isKat2 = activeFloor === 'kat2';
  const isKat3 = activeFloor === 'kat3';

  // Exact sawtooth Galeri Boşluğu polygon (narrower on 3. Kat because of west inner office strip!)
  const galLeft = isKat3 ? 216 : 178;
  const galRight = 434;
  const sawtoothGalleryPoints = [
    `${galLeft},218`,
    `${galRight},218`,
    `${galRight},246`,
    `${galRight - 9},258`,
    `${galRight},270`,
    `${galRight},296`,
    `${galRight - 9},308`,
    `${galRight},320`,
    `${galRight},346`,
    `${galRight - 9},358`,
    `${galRight},370`,
    `${galRight},386`,
    `${galLeft},386`,
    `${galLeft},370`,
    `${galLeft + 9},358`,
    `${galLeft},346`,
    `${galLeft},320`,
    `${galLeft + 9},308`,
    `${galLeft},296`,
    `${galLeft},270`,
    `${galLeft + 9},258`,
    `${galLeft},246`,
  ].join(' ');

  const galCenterX = (galLeft + galRight) / 2;

  return (
    <div className="floorplan-root">
      {/* 4-Floor Switcher Strip */}
      <div className="floorplan-topbar">
        <div className="floorplan-tabs" role="tablist" aria-label="A Blok Kat Seçimi">
          {A_BLOK_FLOORS.map((fl) => {
            const isActive = fl.key === activeFloor;
            const hasTarget = fl.key === targetFloor && Boolean(targetSceneId);
            return (
              <button
                key={fl.key}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`floorplan-tab-btn ${isActive ? 'is-active' : ''}`}
                onClick={() => {
                  setActiveFloor(fl.key);
                  setSelectedRoomId(null);
                }}
              >
                <Layers size={14} aria-hidden="true" />
                <span>{fl.shortLabel}</span>
                {hasTarget && <span className="floorplan-target-dot" title="Hedef birim bu katta" />}
              </button>
            );
          })}
        </div>

        <span className="floorplan-subtitle">{floorData.subtitle}</span>
      </div>

      {/* Main Split: CAD-Faithful Architectural Vector Floor Plan + Side Card */}
      <div className="floorplan-body">
        <div className="floorplan-svg-wrap">
          <svg
            viewBox={isGround ? '0 0 854 606' : '0 0 770 606'}
            className="floorplan-svg"
            role="img"
            aria-label={`A Blok ${floorData.label} Mimari Kat Planı`}
          >
            <defs>
              <pattern id="fp-cad-grid" width="18" height="18" patternUnits="userSpaceOnUse">
                <path d="M 18 0 L 0 0 0 18" fill="none" stroke="#eaedf3" strokeWidth="0.65" />
              </pattern>
            </defs>

            {/* Clean Architectural Sheet */}
            <rect x="0" y="0" width={isGround ? 854 : 770} height="606" rx="12" fill="#f9fafc" />
            <rect x="0" y="0" width={isGround ? 854 : 770} height="606" rx="12" fill="url(#fp-cad-grid)" />

            {/* === 1. REAL CHAMFERED A BLOK OUTER SHELL (MATCHING OFFICIAL PLAN SILHOUETTE) === */}
            {/* Recessed corner bastions with 45° chamfered corners */}
            <polygon
              points="52,36 184,36 184,42 252,42 252,36 600,36 614,50 614,564 600,578 252,578 252,572 184,572 184,578 52,578 36,562 36,52"
              fill="#ffffff"
              stroke="#0F1E3A"
              strokeWidth="3"
            />

            {/* Architectural Facade Pilaster & Window Bay Ticks around Exterior Walls */}
            {[74, 114, 154, 282, 322, 362, 402, 442, 482, 526, 566].map((tx) => (
              <g key={`wt-${tx}`}>
                <rect x={tx - 2.5} y="32" width="5" height="5" fill="#0F1E3A" />
                <rect x={tx - 2.5} y="577" width="5" height="5" fill="#0F1E3A" />
              </g>
            ))}
            {[102, 152, 202, 252, 302, 352, 402, 452, 502].map((ty) => (
              <rect key={`wl-${ty}`} x="32" y={ty - 2.5} width="5" height="5" fill="#0F1E3A" />
            ))}

            {/* === 2. CENTRAL A–B BLOK CONNECTOR WING (FLOOR-SPECIFIC!) === */}
            {isGround && (
              <g>
                {/* Kantin & Main Portal Housing between A & B Blok */}
                <rect
                  x="614"
                  y="44"
                  width="220"
                  height="432"
                  rx="4"
                  fill="#ffffff"
                  stroke="#0F1E3A"
                  strokeWidth="2.4"
                />
                {/* Kantin Hall (Top-Center between A & B Blok) */}
                <rect
                  x="626"
                  y="54"
                  width="196"
                  height="282"
                  rx="4"
                  fill="#f3f6fb"
                  stroke="#64748b"
                  strokeWidth="1.4"
                />
                <text
                  x="724"
                  y="190"
                  textAnchor="middle"
                  fill="#334155"
                  fontSize="13.5"
                  fontWeight="800"
                  letterSpacing="0.08em"
                >
                  KANTİN
                </text>
                <text
                  x="724"
                  y="208"
                  textAnchor="middle"
                  fill="#64748b"
                  fontSize="10"
                  fontWeight="600"
                >
                  A–B Blok Ortak
                </text>
                {/* Twin Glass Entry Vestibule Passages + Iconic L-Shaped Portal Piers at Bottom */}
                <rect x="646" y="476" width="156" height="36" fill="#edf2fa" stroke="#0F1E3A" strokeWidth="1.6" />
                <path
                  d="M 678,512 L 678,500 L 696,500 M 770,512 L 770,500 L 752,500"
                  fill="none"
                  stroke="#0F1E3A"
                  strokeWidth="2.4"
                />
                {/* Open corridor threshold linking Ana Giriş Holü into A Blok */}
                <rect x="606" y="348" width="24" height="118" fill="#eaf0f8" />
              </g>
            )}

            {isKat1 && (
              /* 1. Kat: Iconic Rear Outdoor Grand Staircase at top between A & B Blok */
              <g>
                <rect
                  x="614"
                  y="44"
                  width="136"
                  height="526"
                  fill="#f6f8fc"
                  stroke="#cbd5e1"
                  strokeWidth="1.2"
                  strokeDasharray="4 4"
                />
                <StairBlock x={642} y={24} w={80} h={42} />
                <text x="682" y="294" textAnchor="middle" fill="#64748b" fontSize="10" fontWeight="700">
                  A–B BLOK
                </text>
                <text x="682" y="310" textAnchor="middle" fill="#94a3b8" fontSize="9" fontWeight="600">
                  Orta Avlu Üstü
                </text>
              </g>
            )}

            {isKat2 && (
              /* 2. Kat: Horizontal Glass Skybridge connecting A & B Blok right at Asansör level */
              <g>
                <rect
                  x="614"
                  y="296"
                  width="136"
                  height="64"
                  fill="#edf3fc"
                  stroke="#0F1E3A"
                  strokeWidth="1.8"
                />
                <text x="682" y="324" textAnchor="middle" fill="#0F1E3A" fontSize="9.5" fontWeight="800">
                  CAM KÖPRÜ
                </text>
                <text x="682" y="339" textAnchor="middle" fill="#64748b" fontSize="8.8" fontWeight="600">
                  B Blok Geçişi
                </text>
                {/* Portal Roof Apron at Bottom */}
                <rect
                  x="640"
                  y="516"
                  width="86"
                  height="52"
                  fill="#f3f6fb"
                  stroke="#94a3b8"
                  strokeWidth="1.4"
                />
              </g>
            )}

            {isKat3 && (
              /* 3. Kat: Open Sky Between Twin Blocks + Bottom Portal Canopy */
              <g>
                <rect
                  x="640"
                  y="516"
                  width="86"
                  height="52"
                  fill="#f3f6fb"
                  stroke="#64748b"
                  strokeWidth="1.4"
                />
                <text x="683" y="545" textAnchor="middle" fill="#64748b" fontSize="8.5" fontWeight="700">
                  PORTAL
                </text>
              </g>
            )}

            {/* === 3. REAL CORRIDOR NETWORK (MATCHING EACH FLOOR EXACTLY) === */}
            {/* North Corridor */}
            <rect x="132" y="112" width="362" height="34" fill="#eaf0f8" />
            {/* South Corridor */}
            <rect x="132" y="464" width="362" height="36" fill="#eaf0f8" />
            {/* East Main Gallery Corridor */}
            <rect x="442" y="112" width="52" height="388" fill="#eaf0f8" />
            {/* West Corridor (Full continuous corridor on 1., 2., 3. Kat; short stubs on Zemin Kat) */}
            {!isGround && <rect x="130" y="112" width="34" height="388" fill="#eaf0f8" />}
            {isGround && (
              <>
                <rect x="478" y="348" width="144" height="112" fill="#eaf0f8" />
                <rect x="136" y="400" width="34" height="96" fill="#eaf0f8" />
              </>
            )}

            {/* === 4. SECONDARY STAIRCASES (EXACT NW & SW LOCATIONS ON ALL 4 FLOORS) === */}
            <StairBlock x={194} y={44} w={50} h={66} />
            <StairBlock x={194} y={504} w={50} h={66} />

            {/* === 5. REAL TWIN WC BLOCKS (EXACT FLOOR-BY-FLOOR MATCH!) === */}
            {/* Lower-West Twin WCs: present on Zemin, 1. Kat, 2. Kat — ABSENT on 3. Kat! */}
            {!isKat3 && (
              <g>
                <rect x="42" y="392" width="84" height="44" rx="3" fill="#f3f5f9" stroke="#64748b" strokeWidth="1.2" />
                <rect x="42" y="440" width="84" height="46" rx="3" fill="#f3f5f9" stroke="#64748b" strokeWidth="1.2" />
                <text x="84" y="418" textAnchor="middle" fill="#475569" fontSize="9.5" fontWeight="700">WC</text>
                <text x="84" y="467" textAnchor="middle" fill="#475569" fontSize="9.5" fontWeight="700">WC</text>
              </g>
            )}

            {/* East Wing Twin WCs above East Stairs: present on Zemin & 1. Kat — ABSENT on 2. & 3. Kat! */}
            {(isGround || isKat1) && (
              <g>
                <rect x="498" y="154" width="108" height="38" rx="3" fill="#f3f5f9" stroke="#64748b" strokeWidth="1.2" />
                <rect x="498" y="196" width="108" height="38" rx="3" fill="#f3f5f9" stroke="#64748b" strokeWidth="1.2" />
                <text x="552" y="177" textAnchor="middle" fill="#475569" fontSize="9.5" fontWeight="700">WC</text>
                <text x="552" y="219" textAnchor="middle" fill="#475569" fontSize="9.5" fontWeight="700">WC</text>
              </g>
            )}

            {/* === 6. INNER ROOM RINGS & SAWTOOTH GALERİ BOŞLUĞU (FLOOR-SPECIFIC!) === */}
            {isGround ? (
              <>
                {/* Zemin Kat: North Inner 4-room block ONLY between North Corridor & wide Atrium */}
                <g>
                  <rect x="196" y="152" width="256" height="62" rx="4" fill="#f5f7fb" stroke="#64748b" strokeWidth="1.3" />
                  {[260, 324, 388].map((px) => (
                    <line key={px} x1={px} y1="152" x2={px} y2="214" stroke="#94a3b8" strokeWidth="1.1" />
                  ))}
                  <text x="324" y="187" textAnchor="middle" fill="#64748b" fontSize="9.2" fontWeight="700">
                    İÇ ODALAR
                  </text>
                </g>
                {/* Zemin Kat: South Atrium Partition Strip with real West & East doorway openings */}
                <g>
                  <rect x="184" y="408" width="268" height="50" rx="4" fill="#f5f7fb" stroke="#64748b" strokeWidth="1.3" />
                  {[254, 324, 394].map((px) => (
                    <line key={px} x1={px} y1="408" x2={px} y2="458" stroke="#94a3b8" strokeWidth="1.1" />
                  ))}
                  <text x="318" y="437" textAnchor="middle" fill="#64748b" fontSize="9.2" fontWeight="700">
                    GÜNEY İÇ ODALAR
                  </text>
                </g>
              </>
            ) : (
              <>
                {/* 3. Kat ONLY: Real West Inner 3-Office Strip between West Corridor & Galeri Boşluğu! */}
                {isKat3 && (
                  <g>
                    <rect x="166" y="152" width="46" height="304" rx="3" fill="#f5f7fb" stroke="#64748b" strokeWidth="1.2" />
                    {[226, 304, 382].map((py) => (
                      <line key={py} x1="166" y1={py} x2="212" y2={py} stroke="#94a3b8" strokeWidth="1.1" />
                    ))}
                  </g>
                )}

                {/* North Inner Office Row (4 real offices on 1., 2., 3. Kat) */}
                <g>
                  <rect
                    x={galLeft}
                    y="152"
                    width={galRight - galLeft}
                    height="60"
                    rx="3"
                    fill="#f5f7fb"
                    stroke="#64748b"
                    strokeWidth="1.3"
                  />
                  {[0.25, 0.5, 0.75].map((ratio) => {
                    const px = galLeft + (galRight - galLeft) * ratio;
                    return <line key={ratio} x1={px} y1="152" x2={px} y2="212" stroke="#94a3b8" strokeWidth="1.1" />;
                  })}
                  <text x={galCenterX} y="186" textAnchor="middle" fill="#64748b" fontSize="9" fontWeight="700">
                    İÇ KORİDOR OFİSLERİ
                  </text>
                </g>

                {/* South Inner Row (Shallow strip on 1. Kat, 3 rooms on 2. Kat, 4 rooms on 3. Kat) */}
                <g>
                  <rect
                    x={galLeft}
                    y="392"
                    width={galRight - galLeft}
                    height={isKat1 ? 46 : 64}
                    rx="3"
                    fill="#f5f7fb"
                    stroke="#64748b"
                    strokeWidth="1.3"
                  />
                  {(isKat1 ? [0.5] : isKat2 ? [0.33, 0.67] : [0.25, 0.5, 0.75]).map((ratio) => {
                    const px = galLeft + (galRight - galLeft) * ratio;
                    return (
                      <line
                        key={ratio}
                        x1={px}
                        y1="392"
                        x2={px}
                        y2={392 + (isKat1 ? 46 : 64)}
                        stroke="#94a3b8"
                        strokeWidth="1.1"
                      />
                    );
                  })}
                  <text
                    x={galCenterX}
                    y={isKat1 ? 419 : 428}
                    textAnchor="middle"
                    fill="#64748b"
                    fontSize="9"
                    fontWeight="700"
                  >
                    İÇ KORİDOR OFİSLERİ
                  </text>
                </g>

                {/* Signature Sawtooth / Notched Galeri Boşluğu (1., 2., 3. Kat) */}
                <g>
                  <polygon
                    points={sawtoothGalleryPoints}
                    fill="#f1f5fc"
                    stroke="#475569"
                    strokeWidth="1.7"
                    strokeDasharray="6 4"
                  />
                  <text
                    x={galCenterX}
                    y="298"
                    textAnchor="middle"
                    fill="#334155"
                    fontSize="11.5"
                    fontWeight="800"
                    letterSpacing="0.08em"
                  >
                    GALERİ BOŞLUĞU
                  </text>
                  <text
                    x={galCenterX}
                    y="315"
                    textAnchor="middle"
                    fill="#7b8da8"
                    fontSize="9.5"
                    fontWeight="600"
                  >
                    Orta Avlu
                  </text>
                </g>

                {/* East Main Staircase & Twin Elevator Core (Upper Floors) */}
                <g>
                  <rect
                    x="498"
                    y="238"
                    width="108"
                    height="100"
                    rx="4"
                    fill="#edf2f9"
                    stroke="#0F1E3A"
                    strokeWidth="2"
                  />
                  <StairBlock x={505} y={244} w={94} h={40} horizontal />
                  <rect x="505" y="290" width="44" height="42" rx="3" fill="#0F1E3A" />
                  <rect x="555" y="290" width="44" height="42" rx="3" fill="#0F1E3A" />
                  <text x="552" y="314" textAnchor="middle" fill="#ffffff" fontSize="8.8" fontWeight="800">
                    ASANSÖR
                  </text>
                </g>
              </>
            )}

            {/* === 7. CLICKABLE REAL ROOMS & UNITS (WITH CAD PARTITIONS) === */}
            {floorData.rooms.map((room) => {
              const isSelected = selectedRoom?.id === room.id;
              const isTarget = Boolean(
                targetSceneId &&
                  (hasExactTargetOnFloor
                    ? room.id === targetSceneId
                    : room.sceneId === targetSceneId)
              );

              const fill = isTarget
                ? '#ecf9f0'
                : isSelected
                  ? '#fdf1f3'
                  : room.kind === 'stairs'
                    ? '#e8eef8'
                    : room.kind === 'office'
                      ? '#ffffff'
                      : room.id === 'g4'
                        ? '#f2f6fc'
                        : '#f8fafd';
              const stroke = isTarget
                ? '#15803d'
                : isSelected
                  ? '#7A1628'
                  : room.kind === 'office' || room.kind === 'stairs'
                    ? '#0F1E3A'
                    : '#475569';
              const strokeWidth = isSelected || isTarget ? 2.5 : 1.35;
              const isNarrow = room.w <= 96;

              return (
                <g
                  key={room.id}
                  className="fp-room-group"
                  onClick={() => setSelectedRoomId(room.id)}
                  style={{ cursor: 'pointer' }}
                >
                  <rect
                    x={room.x}
                    y={room.y}
                    width={room.w}
                    height={room.h}
                    rx="4"
                    fill={fill}
                    stroke={stroke}
                    strokeWidth={strokeWidth}
                  />

                  {/* Authentic CAD interior room divider walls */}
                  {room.subDivisionsX?.map((dx) => (
                    <line
                      key={`dx-${dx}`}
                      x1={room.x + dx}
                      y1={room.y + 2}
                      x2={room.x + dx}
                      y2={room.y + room.h - 2}
                      stroke={isSelected || isTarget ? stroke : '#94a3b8'}
                      strokeOpacity="0.45"
                      strokeWidth="1.1"
                    />
                  ))}
                  {room.subDivisionsY?.map((dy) => (
                    <line
                      key={`dy-${dy}`}
                      x1={room.x + 2}
                      y1={room.y + dy}
                      x2={room.x + room.w - 2}
                      y2={room.y + dy}
                      stroke={isSelected || isTarget ? stroke : '#94a3b8'}
                      strokeOpacity="0.45"
                      strokeWidth="1.1"
                    />
                  ))}

                  {/* Zemin Kat Atrium: 2 real columns + iconic 8-pointed star marble floor */}
                  {room.id === 'g4' && (
                    <g pointerEvents="none" opacity="0.38">
                      <polygon
                        points="308,264 326,286 356,286 338,310 356,334 326,334 308,356 290,334 260,334 278,310 260,286 290,286"
                        fill="none"
                        stroke="#475569"
                        strokeWidth="1.6"
                      />
                      <rect x="210" y="306" width="9" height="9" fill="#334155" />
                      <rect x="396" y="306" width="9" height="9" fill="#334155" />
                    </g>
                  )}

                  {/* Zemin Kat Asansör & Merdiven CAD detail */}
                  {room.id === 'g1' && (
                    <g pointerEvents="none" opacity="0.65">
                      <StairBlock x={room.x + 6} y={room.y + 6} w={96} h={34} horizontal />
                    </g>
                  )}

                  {/* Target Pill */}
                  {isTarget && (
                    <g>
                      <rect
                        x={room.x + room.w - 44}
                        y={room.y + 4}
                        width="40"
                        height="14"
                        rx="7"
                        fill="#15803d"
                      />
                      <text
                        x={room.x + room.w - 24}
                        y={room.y + 13.8}
                        textAnchor="middle"
                        fill="#ffffff"
                        fontSize="7.6"
                        fontWeight="800"
                      >
                        HEDEF
                      </text>
                    </g>
                  )}

                  {/* Room Title */}
                  <text
                    x={room.x + room.w / 2}
                    y={
                      room.id === 'g1'
                        ? room.y + room.h - 28
                        : room.id === 'ic-kapi'
                          ? room.y + 52
                          : room.y + room.h / 2 + (room.sublabel ? -2 : 4)
                    }
                    textAnchor="middle"
                    fill={isTarget ? '#14532d' : isSelected ? '#7A1628' : '#0F1E3A'}
                    fontSize={isNarrow ? '9.8' : '11.2'}
                    fontWeight="800"
                  >
                    {room.label}
                  </text>

                  {/* Room Sublabel */}
                  {room.sublabel && (
                    <text
                      x={room.x + room.w / 2}
                      y={
                        room.id === 'g1'
                          ? room.y + room.h - 13
                          : room.id === 'ic-kapi'
                            ? room.y + 68
                            : room.y + room.h / 2 + 13
                      }
                      textAnchor="middle"
                      fill="#52607A"
                      fontSize={isNarrow ? '8.5' : '9.5'}
                      fontWeight="600"
                    >
                      {room.sublabel}
                    </text>
                  )}
                </g>
              );
            })}

            {/* === 8. ANIMATED CORRIDOR WALKING ROUTE WITH START & END MARKERS === */}
            {activeRoutePoints && (() => {
              const pts = activeRoutePoints.trim().split(/\s+/);
              const [sx, sy] = (pts[0] ?? '0,0').split(',').map(Number);
              const [ex, ey] = (pts[pts.length - 1] ?? '0,0').split(',').map(Number);
              return (
                <g pointerEvents="none">
                  <polyline
                    points={activeRoutePoints}
                    fill="none"
                    stroke="#ffffff"
                    strokeWidth="8.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    opacity="0.95"
                  />
                  <polyline
                    points={activeRoutePoints}
                    fill="none"
                    stroke="#7A1628"
                    strokeWidth="4.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeDasharray="10 7"
                    className="fp-animated-route"
                  />
                  <circle cx={sx} cy={sy} r="5.5" fill="#ffffff" stroke="#0F1E3A" strokeWidth="2.5" />
                  <circle cx={ex} cy={ey} r="6" fill="#7A1628" stroke="#ffffff" strokeWidth="2.2" />
                </g>
              );
            })()}
          </svg>

          {/* Compact Legend */}
          <div className="floorplan-legend">
            <span>
              <i className="fp-dot is-route" /> Yürüyüş Rotası
            </span>
            <span>
              <i className="fp-dot is-target" /> Hedef Birim
            </span>
            <span>
              <i className="fp-dot is-stairs" /> Asansör / Merdiven
            </span>
          </div>
        </div>

        {/* Selected Room & Directions Side Card */}
        <aside className="floorplan-side-card" aria-label="Seçili birim yön tarifi">
          <div className="fp-card-head">
            <span className="fp-card-code">
              {floorData.shortLabel} · {selectedRoom.categoryLabel}
            </span>
            <h2>{selectedRoom.name}</h2>
          </div>

          <p className="fp-card-desc">{selectedRoom.description}</p>

          {selectedRoom.nearbyUnits.length > 0 && (
            <div className="fp-nearby-chips">
              {selectedRoom.nearbyUnits.map((unit) => (
                <span key={unit} className="fp-nearby-chip">
                  {unit}
                </span>
              ))}
            </div>
          )}

          <div className="fp-directions-box">
            <div className="fp-directions-title">
              <Footprints size={15} aria-hidden="true" />
              <strong>Yol Tarifi</strong>
            </div>
            <ol className="fp-directions-list">
              <li>
                <strong>A Blok</strong> ana girişinden içeri girin.
              </li>
              {activeFloor !== 'giris' && (
                <li>
                  Asansör veya merdivenle <strong>{floorData.shortLabel}</strong>&apos;a çıkın.
                </li>
              )}
              <li>
                Çizgili rotayı takip ederek <strong>{selectedRoom.name}</strong>{' '}
                {activeFloor === 'giris' && targetFloor !== 'giris' && selectedRoom.kind === 'stairs'
                  ? `noktasından ${A_BLOK_FLOORS.find((f) => f.key === targetFloor)?.shortLabel}'a çıkın.`
                  : 'birimine ulaşın.'}
              </li>
            </ol>
          </div>

          {activeFloor === 'giris' && targetFloor !== 'giris' && (
            <button
              type="button"
              className="fp-floor-jump-btn"
              onClick={() => setActiveFloor(targetFloor)}
            >
              <ArrowUpRight size={15} aria-hidden="true" />
              <span>
                {A_BLOK_FLOORS.find((f) => f.key === targetFloor)?.shortLabel}&apos;a Geç
              </span>
            </button>
          )}

          <button
            type="button"
            className="fp-open-360-btn"
            onClick={() => onSwitchTo360(selectedRoom.sceneId)}
          >
            <Compass size={15} aria-hidden="true" />
            <span>360° Görünümde Aç</span>
          </button>

          <p className="fp-hint">
            <MapPin size={13} aria-hidden="true" />
            <span>Rota için krokiden bir oda veya birim seçin.</span>
          </p>
        </aside>
      </div>
    </div>
  );
};
