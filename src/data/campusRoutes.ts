export interface CampusOutdoorRouteInfo {
  buildingId: string;
  /** Ordered 3D world waypoints [x, y, z] starting at Historic Main Gate (z=58) */
  waypoints: [number, number, number][];
  /** Approximate walking distance & time from Historic Main Gate */
  walkSummary: string;
}

/**
 * Ground-hugging pedestrian routes from the Historic Main Entrance Gate (Fatih Sultan Mehmet Bulvarı)
 * along actual paved promenades, terraced plaza walkways, and ring roads to each building entrance.
 */
export const CAMPUS_OUTDOOR_ROUTES: Record<string, CampusOutdoorRouteInfo> = {
  iibf: {
    buildingId: 'iibf',
    walkSummary: 'Ana Kapıdan ~2 dk (160 m)',
    waypoints: [
      [0, 0.34, 57.5],
      [-4.8, 0.34, 51],
      [-4.8, 0.34, 30],
      [-11.8, 0.34, 24.5],
      [-11.8, 0.38, 10],
      [-8.4, 1.15, -4],
      [-7.4, 1.72, -16],
      [-9.5, 1.74, -23.5],
      [-12.2, 1.74, -25.2],
    ],
  },
  ilahiyat: {
    buildingId: 'ilahiyat',
    walkSummary: 'Ana Kapıdan ~2 dk (160 m)',
    waypoints: [
      [0, 0.34, 57.5],
      [4.8, 0.34, 51],
      [4.8, 0.34, 30],
      [11.8, 0.34, 24.5],
      [11.8, 0.38, 10],
      [8.4, 1.15, -4],
      [7.4, 1.72, -16],
      [9.5, 1.74, -23.5],
      [12.2, 1.74, -25.2],
    ],
  },
  muhendislik: {
    buildingId: 'muhendislik',
    walkSummary: 'Ana Kapıdan ~2 dk (140 m)',
    waypoints: [
      [0, 0.34, 57.5],
      [4.8, 0.34, 51],
      [4.8, 0.34, 26],
      [19.5, 0.34, 25],
      [19.5, 0.55, 1.5],
      [23.2, 1.02, 1.5],
    ],
  },
  'gstf-ziraat': {
    buildingId: 'gstf-ziraat',
    walkSummary: 'Ana Kapıdan ~3 dk (185 m)',
    waypoints: [
      [0, 0.34, 57.5],
      [4.8, 0.34, 51],
      [4.8, 0.34, 26],
      [19.5, 0.34, 25],
      [19.5, 0.6, -18],
      [23.2, 1.32, -18],
    ],
  },
  fen: {
    buildingId: 'fen',
    walkSummary: 'Ana Kapıdan ~2 dk (140 m)',
    waypoints: [
      [0, 0.34, 57.5],
      [-4.8, 0.34, 51],
      [-4.8, 0.34, 26],
      [-19.5, 0.34, 25],
      [-19.5, 0.55, 1.5],
      [-23.2, 1.02, 1.5],
    ],
  },
  itbf: {
    buildingId: 'itbf',
    walkSummary: 'Ana Kapıdan ~3 dk (185 m)',
    waypoints: [
      [0, 0.34, 57.5],
      [-4.8, 0.34, 51],
      [-4.8, 0.34, 26],
      [-19.5, 0.34, 25],
      [-19.5, 0.6, -18],
      [-23.2, 1.32, -18],
    ],
  },
  rektorluk: {
    buildingId: 'rektorluk',
    walkSummary: 'Ana Kapıdan ~1 dk (60 m)',
    waypoints: [
      [0, 0.34, 57.5],
      [-4.8, 0.34, 51],
      [-7.5, 0.34, 41.5],
      [-14.5, 0.34, 41.5],
    ],
  },
  kutuphane: {
    buildingId: 'kutuphane',
    walkSummary: 'Ana Kapıdan ~1 dk (60 m)',
    waypoints: [
      [0, 0.34, 57.5],
      [4.8, 0.34, 51],
      [7.5, 0.34, 41.5],
      [14.5, 0.34, 41.5],
    ],
  },
  'yeni-yemekhane': {
    buildingId: 'yeni-yemekhane',
    walkSummary: 'Ana Kapıdan ~4 dk (290 m)',
    waypoints: [
      [0, 0.34, 57.5],
      [-4.8, 0.34, 51],
      [-4.8, 0.34, 26],
      [-45.5, 0.32, 25.5],
      [-45.5, 0.32, -26],
      [-43, 1.72, -45.5],
      [-13.5, 1.72, -45.5],
      [-13.5, 1.72, -57.5],
    ],
  },
  'saglik-bilimleri': {
    buildingId: 'saglik-bilimleri',
    walkSummary: 'Ana Kapıdan ~4 dk (280 m)',
    waypoints: [
      [0, 0.34, 57.5],
      [4.8, 0.34, 51],
      [4.8, 0.34, 26],
      [45.5, 0.32, 25.5],
      [45.5, 0.32, -26],
      [46.5, 1.72, -44.5],
      [54.5, 1.72, -44.5],
      [54.5, 1.72, -48],
    ],
  },
  'dis-hekimligi': {
    buildingId: 'dis-hekimligi',
    walkSummary: 'Ana Kapıdan ~4 dk (300 m)',
    waypoints: [
      [0, 0.34, 57.5],
      [4.8, 0.34, 51],
      [4.8, 0.34, 26],
      [45.5, 0.32, 25.5],
      [45.5, 0.32, -26],
      [46.5, 1.72, -44.5],
      [64, 1.72, -44.5],
      [64, 1.72, -47.5],
    ],
  },
  tip: {
    buildingId: 'tip',
    walkSummary: 'Ana Kapıdan ~5 dk (320 m)',
    waypoints: [
      [0, 0.34, 57.5],
      [4.8, 0.34, 51],
      [4.8, 0.34, 26],
      [45.5, 0.32, 25.5],
      [45.5, 0.32, -26],
      [46.5, 1.72, -44.5],
      [73.5, 1.72, -44.5],
      [73.5, 1.72, -48],
    ],
  },
};

export function getOutdoorRoute(buildingId: string | null): CampusOutdoorRouteInfo | null {
  if (!buildingId) return null;
  return CAMPUS_OUTDOOR_ROUTES[buildingId] ?? null;
}
