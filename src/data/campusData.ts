export type BuildingCategory = 'faculty' | 'admin';

export type BuildingArchetype =
  | 'ab-left'
  | 'ab-right'
  | 'side-faculty'
  | 'side-faculty-skylight'
  | 'entrance-star'
  | 'hblok-north-wing'
  | 'hblok-center'
  | 'hblok-south-wing'
  | 'new-dining';

export interface CampusBuilding {
  id: string;
  blockCode: string;
  name: string;
  shortName: string;
  category: BuildingCategory;
  archetype: BuildingArchetype;
  position: [number, number, number];
  rotationY?: number;
  pinOffset: [number, number, number];
  /** Selection highlight ring radius */
  highlightRadius: number;
  /** Optimal camera position [x, y, z] when focusing this building */
  cameraPosition: [number, number, number];
  /** Camera OrbitControls target [x, y, z] when focusing this building */
  cameraTarget: [number, number, number];
  accentColor: string;
  locationNote: string;
  architecturalNote: string;
  departments: string[];
}

export interface CameraPreset {
  id: string;
  label: string;
  shortLabel: string;
  position: [number, number, number];
  target: [number, number, number];
}

/**
 * Coordinate convention matching the Gülümbe Campus aerial photos:
 *   +Z  = Main Historic Gate (Fatih Sultan Mehmet Bulvarı entrance)
 *   -Z  = Rear Grand Twin Building (A & B Blok — İİBF & İlahiyat)
 *   -X  = Left wing when entering from the Main Gate (Rektörlük, C Blok, D Blok, H Blok)
 *   +X  = Right wing when entering from the Main Gate (Kütüphane, F Blok, E Blok, G Blok)
 */
export const CAMERA_PRESETS: CameraPreset[] = [
  {
    id: 'overview',
    label: 'Kuş Bakışı (Genel)',
    shortLabel: 'Kuş Bakışı',
    position: [44, 46, 78],
    target: [0, 3, -2],
  },
  {
    id: 'entrance',
    label: 'Ana Giriş Aksı',
    shortLabel: 'Ana Giriş',
    position: [0, 34, 88],
    target: [0, 4, -8],
  },
  {
    id: 'plaza',
    label: 'Tören Meydanı',
    shortLabel: 'Meydan',
    position: [-26, 22, 26],
    target: [-6, 5, -24],
  },
  {
    id: 'ab-blocks',
    label: 'A-B Blok Cephe',
    shortLabel: 'A-B Blok',
    position: [12, 19, 2],
    target: [0, 7, -33],
  },
  {
    id: 'north',
    label: 'Kuzeyden Bakış',
    shortLabel: 'Kuzey Bakış',
    position: [0, 44, -76],
    target: [0, 3, 2],
  },
  {
    id: 'health-campus',
    label: 'Sağlık Kampüsü (H Blok)',
    shortLabel: 'Tıp / Sağlık',
    position: [64, 34, -14],
    target: [64, 5, -55],
  },
  {
    id: 'topdown',
    label: 'Vaziyet Planı',
    shortLabel: 'Üstten Plan',
    position: [12, 122, 10],
    target: [12, 0, -4],
  },
];

export const CAMPUS_BUILDINGS: CampusBuilding[] = [
  {
    id: 'iibf',
    blockCode: 'A BLOK',
    name: 'İktisadi ve İdari Bilimler Fakültesi',
    shortName: 'İktisadi ve İdari Bilimler',
    category: 'faculty',
    archetype: 'ab-left',
    position: [-12.2, 1.44, -34],
    pinOffset: [0, 13.8, 0],
    highlightRadius: 12.5,
    cameraPosition: [-22, 20, -4],
    cameraTarget: [-12.2, 6, -34],
    accentColor: '#7A1628',
    locationNote: 'Tören Meydanı kuzey-batı kanadı',
    architecturalNote:
      'Ön cephede bronz Osmanlı-Selçuklu kubbeli ikiz köşe kuleler, merkezi cam kubbe ve B Blok ile birleşen anıtsal giriş portalı.',
    departments: [
      'İktisat',
      'İşletme',
      'Maliye',
      'Siyaset Bilimi ve Kamu Yönetimi',
      'Yönetim Bilişim Sistemleri',
      'Uluslararası İlişkiler',
    ],
  },
  {
    id: 'ilahiyat',
    blockCode: 'B BLOK',
    name: 'İlahiyat Fakültesi',
    shortName: 'İlahiyat Fakültesi',
    category: 'faculty',
    archetype: 'ab-right',
    position: [12.2, 1.44, -34],
    pinOffset: [0, 13.8, 0],
    highlightRadius: 12.5,
    cameraPosition: [22, 20, -4],
    cameraTarget: [12.2, 6, -34],
    accentColor: '#8C1D32',
    locationNote: '15 Temmuz Demokrasi Şehitleri Binası',
    architecturalNote:
      'A Blok ile simetrik ikiz yapı; bronz kubbeli köşe kuleler, cam köprü bağlantısı ve geniş dairesel çatı kubbesi.',
    departments: [
      'Temel İslam Bilimleri',
      'Felsefe ve Din Bilimleri',
      'İslam Tarihi ve Sanatları',
      'Zorunlu Arapça Hazırlık',
    ],
  },
  {
    id: 'muhendislik',
    blockCode: 'C BLOK',
    name: 'Mühendislik Fakültesi',
    shortName: 'Mühendislik Fakültesi',
    category: 'faculty',
    archetype: 'side-faculty',
    position: [33, 0.82, 1.5],
    rotationY: -Math.PI / 2,
    pinOffset: [0, 12.5, 0],
    highlightRadius: 12.5,
    cameraPosition: [5, 22, 22],
    cameraTarget: [33, 5, 1.5],
    accentColor: '#0F1E3A',
    locationNote: 'Merkez meydan doğu kanadı, ön blok',
    architecturalNote:
      'Dört köşede beyaz taş çerçeveli kuleler, boydan boya dikey cam cepheler, üst kat panoramik galeri şeridi ve merkezi cam kubbe.',
    departments: [
      'Bilgisayar Mühendisliği',
      'Elektrik-Elektronik Mühendisliği',
      'Makine Mühendisliği',
      'İnşaat Mühendisliği',
      'Endüstri Mühendisliği',
      'Kimya ve Biyomühendislik',
    ],
  },
  {
    id: 'gstf-ziraat',
    blockCode: 'D / G BLOK',
    name: 'Güzel Sanatlar ve Tasarım + Ziraat ve Doğa Bilimleri Fakültesi',
    shortName: 'Güzel Sanatlar & Ziraat',
    category: 'faculty',
    archetype: 'side-faculty-skylight',
    position: [33, 1.12, -18],
    rotationY: -Math.PI / 2,
    pinOffset: [0, 12.5, 0],
    highlightRadius: 12.5,
    cameraPosition: [4, 21, -2],
    cameraTarget: [33, 5, -18],
    accentColor: '#7A1628',
    locationNote: 'Merkez meydan doğu kanadı, arka blok',
    architecturalNote:
      'Merkezi çatı kubbesi ve doğrusal cam ışıklık galerisine sahip, Güzel Sanatlar ve Tasarım ile Ziraat ve Doğa Bilimleri fakültelerini barındıran blok.',
    departments: [
      'İç Mimarlık ve Çevre Tasarımı',
      'Endüstriyel Tasarım',
      'Seramik ve Cam',
      'Resim',
      'Bahçe Bitkileri',
      'Bitki Koruma',
      'Tarla Bitkileri',
      'Biyosistem Mühendisliği',
    ],
  },
  {
    id: 'itbf',
    blockCode: 'E BLOK',
    name: 'İnsan ve Toplum Bilimleri Fakültesi',
    shortName: 'İnsan ve Toplum Bilimleri',
    category: 'faculty',
    archetype: 'side-faculty',
    position: [-33, 1.12, -18],
    rotationY: Math.PI / 2,
    pinOffset: [0, 12.5, 0],
    highlightRadius: 12.5,
    cameraPosition: [-4, 21, -2],
    cameraTarget: [-33, 5, -18],
    accentColor: '#7A1628',
    locationNote: 'Merkez meydan batı kanadı, arka blok',
    architecturalNote:
      'Fen Fakültesi ile ikiz mimari ritimde tuğla-beyaz köşe kuleli, panoramik üst galerili ve merkezi kubbeli fakülte binası.',
    departments: [
      'Tarih',
      'Coğrafya',
      'Arkeoloji',
      'Türk Dili ve Edebiyatı',
      'Sosyoloji',
      'Batı Dilleri ve Edebiyatları',
    ],
  },
  {
    id: 'fen',
    blockCode: 'F BLOK',
    name: 'Fen Fakültesi',
    shortName: 'Fen Fakültesi',
    category: 'faculty',
    archetype: 'side-faculty',
    position: [-33, 0.82, 1.5],
    rotationY: Math.PI / 2,
    pinOffset: [0, 12.5, 0],
    highlightRadius: 12.5,
    cameraPosition: [-5, 22, 22],
    cameraTarget: [-33, 5, 1.5],
    accentColor: '#0F1E3A',
    locationNote: 'Merkez meydan batı kanadı, ön blok',
    architecturalNote:
      'İnsan ve Toplum Bilimleri ile bitişik simetrik yapı; laboratuvar katları, F Blok konferans salonu ve geniş merkezi çatı kubbesi.',
    departments: [
      'Matematik',
      'Fizik',
      'Kimya',
      'Moleküler Biyoloji ve Genetik',
      'İstatistik ve Bilgisayar Bilimleri',
    ],
  },
  {
    id: 'saglik-bilimleri',
    blockCode: 'H BLOK · BATI',
    name: 'Sağlık Bilimleri Fakültesi',
    shortName: 'Sağlık Bilimleri',
    category: 'faculty',
    archetype: 'hblok-north-wing',
    position: [54.5, 1.44, -55],
    rotationY: Math.PI / 2,
    pinOffset: [0, 12.6, 2],
    highlightRadius: 11,
    cameraPosition: [54.5, 22, -22],
    cameraTarget: [54.5, 5, -55],
    accentColor: '#8C1D32',
    locationNote: 'Sağlık Kampüsü, H Blok batı kanadı',
    architecturalNote:
      '5 katlı H planlı sağlık kompleksinin batı kanadı; kırmızı-beyaz-antrasit cephe ritmi ve güneye bakan avlu girişi.',
    departments: [
      'Hemşirelik',
      'Çocuk Gelişimi',
      'Sağlık Yönetimi',
      'Sosyal Hizmet',
      'Ebelik',
      'Sağlık Hizmetleri MYO',
    ],
  },
  {
    id: 'dis-hekimligi',
    blockCode: 'H BLOK · MERKEZ',
    name: 'Diş Hekimliği Fakültesi',
    shortName: 'Diş Hekimliği',
    category: 'faculty',
    archetype: 'hblok-center',
    position: [64, 1.44, -55],
    rotationY: Math.PI / 2,
    pinOffset: [0, 14.5, 0],
    highlightRadius: 12,
    cameraPosition: [64, 22, -20],
    cameraTarget: [64, 5.5, -55],
    accentColor: '#7A1628',
    locationNote: 'Sağlık Kampüsü, H Blok orta blok',
    architecturalNote:
      'Tam boy 5 katlı cam atriyum cepheli ana giriş, H şeklinde yeşil avlu ve hemen kuzeyinde 2 katlı beyaz H planlı preklinik/morfoloji binası.',
    departments: [
      'Temel Bilimler',
      'Klinik Bilimler',
      'Ağız ve Diş Sağlığı Uygulama ve Araştırma Merkezi',
    ],
  },
  {
    id: 'tip',
    blockCode: 'H BLOK · DOĞU',
    name: 'Tıp Fakültesi',
    shortName: 'Tıp Fakültesi',
    category: 'faculty',
    archetype: 'hblok-south-wing',
    position: [73.5, 1.44, -55],
    rotationY: Math.PI / 2,
    pinOffset: [0, 12.6, 2],
    highlightRadius: 11,
    cameraPosition: [73.5, 22, -22],
    cameraTarget: [73.5, 5, -55],
    accentColor: '#0F1E3A',
    locationNote: 'Sağlık Kampüsü, H Blok doğu kanadı',
    architecturalNote:
      '5 katlı H planlı sağlık kompleksinin doğu kanadı; doğu cephede tam boy cam giydirme blok ve Tıp Fakültesi ana girişi.',
    departments: [
      'Temel Tıp Bilimleri',
      'Dahili Tıp Bilimleri',
      'Cerrahi Tıp Bilimleri',
    ],
  },
  {
    id: 'yeni-yemekhane',
    blockCode: 'YEMEKHANE',
    name: 'Yeni Merkezi Yemekhane (İlbay Vurdular)',
    shortName: 'Yeni Yemekhane',
    category: 'admin',
    archetype: 'new-dining',
    position: [-13.5, 1.44, -66],
    rotationY: 0,
    pinOffset: [0, 10.6, 0],
    highlightRadius: 12.5,
    cameraPosition: [-14, 24, -34],
    cameraTarget: [-13.5, 4, -66],
    accentColor: '#7A1628',
    locationNote: 'A Blok (İİBF) arkası',
    architecturalNote:
      'Solda antrasit taş ve tam boy siyah cam döner kapılı giriş bloğu, sağda beyaz çerçeveli üçlü dikey pencereli kiremit zemin ve üst kat beyaz kolonatlı modern yemekhane binası.',
    departments: [
      'Sağlık Kültür ve Spor Daire Başkanlığı',
      'Öğrenci & Personel Yemek Salonları',
      'Yemek Kartı & Bakiye İşlemleri',
    ],
  },
  {
    id: 'rektorluk',
    blockCode: 'REKTÖRLÜK',
    name: 'Rektörlük ve Merkezi İdari Birimler',
    shortName: 'Rektörlük Binası',
    category: 'admin',
    archetype: 'entrance-star',
    position: [-23.5, 0, 41.5],
    rotationY: 0,
    pinOffset: [0, 12.8, 0],
    highlightRadius: 15.5,
    cameraPosition: [2, 22, 62],
    cameraTarget: [-23.5, 4.5, 41.5],
    accentColor: '#0F1E3A',
    locationNote: 'Ana Giriş Kapısı solu',
    architecturalNote:
      'Önde X-omurgalı beyaz kırma çatılı pavyon, arkada 8 köşeli yıldız çatılı ve cam kubbeli ikonik yönetim kulesi.',
    departments: [
      'Öğrenci İşleri Daire Başkanlığı',
      'Genel Sekreterlik',
      'Kalite Koordinatörlüğü',
      'KİMER & Kurumsal İletişim',
    ],
  },
  {
    id: 'kutuphane',
    blockCode: 'KÜTÜPHANE',
    name: 'Prof. Dr. Azmi Özcan Kütüphanesi ve Kültür Merkezi',
    shortName: 'Merkez Kütüphane',
    category: 'admin',
    archetype: 'entrance-star',
    position: [23.5, 0, 41.5],
    rotationY: Math.PI,
    pinOffset: [0, 12.8, 0],
    highlightRadius: 15.5,
    cameraPosition: [-2, 22, 62],
    cameraTarget: [23.5, 4.5, 41.5],
    accentColor: '#0F1E3A',
    locationNote: 'Ana Giriş Kapısı sağı',
    architecturalNote:
      'Rektörlük binasının simetrik ikizi; X-omurgalı ön salon ve yıldız çatılı, cam kubbeli okuma ve kültür kulesi.',
    departments: [
      'Kütüphane ve Dokümantasyon',
      '7/24 Çalışma Salonları',
      'Uluğbey & Biruni Salonları',
      'Kültür ve Kongre Hizmetleri',
    ],
  },
];
