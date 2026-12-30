import * as THREE from 'three';

/**
 * Generates the iconic BŞEÜ courtyard checkerboard paving texture
 * directly inspired by the aerial photos (cream/travertine squares alternating
 * with soft terracotta-burgundy tiles and crisp stone frame lines).
 */
export function createCourtyardTileTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  // Clean light travertine-grey panel border frame (visible in Photo 2)
  ctx.fillStyle = '#dcd7cf';
  ctx.fillRect(0, 0, size, size);

  const border = 36;
  const inner = size - border * 2;
  const cells = 12;
  const step = inner / cells;

  // Inner subtle darker trim border
  ctx.strokeStyle = '#b9b1a5';
  ctx.lineWidth = 6;
  ctx.strokeRect(border - 6, border - 6, inner + 12, inner + 12);

  // Burgundy-terracotta & crisp cream checkerboard mosaic inside each square panel
  for (let y = 0; y < cells; y++) {
    for (let x = 0; x < cells; x++) {
      ctx.fillStyle = (x + y) % 2 === 0 ? '#ebe7e0' : '#a8726d';
      ctx.fillRect(
        border + x * step + 1,
        border + y * step + 1,
        step - 2,
        step - 2
      );
    }
  }

  // Outer stone joint lines
  ctx.strokeStyle = '#c4bdb2';
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, size - 6, size - 6);

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

/**
 * Crisp Turkish Flag texture (official crimson + white crescent & star)
 * for the iconic central ceremonial flagpole.
 */
export function createTurkishFlagTexture(): THREE.CanvasTexture {
  const width = 512;
  const height = 340;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#d91224';
  ctx.fillRect(0, 0, width, height);

  // Outer white crescent circle
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(width * 0.36, height * 0.5, height * 0.25, 0, Math.PI * 2);
  ctx.fill();

  // Inner cutout circle
  ctx.fillStyle = '#d91224';
  ctx.beginPath();
  ctx.arc(width * 0.405, height * 0.5, height * 0.2, 0, Math.PI * 2);
  ctx.fill();

  // 5-pointed star
  ctx.fillStyle = '#ffffff';
  const cx = width * 0.565;
  const cy = height * 0.5;
  const outerR = height * 0.125;
  const innerR = outerR * 0.4;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (Math.PI / 5) * i - Math.PI; // point left toward crescent
    const px = cx + Math.cos(angle) * r;
    const py = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

/**
 * Generates the monumental stone emblem plaque visible above the central
 * portal between A Blok (İİBF) and B Blok (İlahiyat).
 */
export function createBseuPortalPlaqueTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  // Travertine stone base
  ctx.fillStyle = '#e7e1d7';
  ctx.fillRect(0, 0, size, size);

  // Inner carved border
  ctx.strokeStyle = '#7A1628';
  ctx.lineWidth = 8;
  ctx.strokeRect(14, 14, size - 28, size - 28);

  // Stylized geometric "B" emblem inspired by BŞEÜ logo on the portal
  ctx.fillStyle = '#0F1E3A';
  ctx.fillRect(58, 42, 22, 134);
  ctx.beginPath();
  ctx.arc(124, 126, 48, -Math.PI / 2, Math.PI / 2);
  ctx.lineTo(80, 174);
  ctx.lineTo(80, 78);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#e7e1d7';
  ctx.beginPath();
  ctx.arc(122, 126, 26, -Math.PI / 2, Math.PI / 2);
  ctx.lineTo(94, 152);
  ctx.lineTo(94, 100);
  ctx.closePath();
  ctx.fill();

  // Burgundy accent bar
  ctx.fillStyle = '#7A1628';
  ctx.fillRect(92, 42, 74, 22);

  // Clean subtitle strip
  ctx.fillStyle = '#0F1E3A';
  ctx.font = '700 16px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('BİLECİK ŞEYH EDEBALİ', size / 2, 206);
  ctx.fillStyle = '#7A1628';
  ctx.font = '700 15px sans-serif';
  ctx.fillText('ÜNİVERSİTESİ', size / 2, 226);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Generates crisp subtle burgundy signage plaques for A Blok and B Blok
 * matching the red faculty name plaques visible in the campus close-up photo.
 */
export function createFacultySignTexture(title: string, subtitle: string): THREE.CanvasTexture {
  const width = 512;
  const height = 160;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#7A1628';
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = '#f3ece4';
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, width - 16, height - 16);

  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.font = '700 32px sans-serif';
  ctx.fillText(title, width / 2, 72);

  ctx.fillStyle = '#f1d6dc';
  ctx.font = '600 24px sans-serif';
  ctx.fillText(subtitle, width / 2, 118);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Crisp transparent-slat pergola louver texture so slatted pergola bays render
 * as a single lightweight mesh instead of dozens of individual 3D slat boxes.
 */
export function createPergolaSlatTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, size, size);

  // Dark steel outer border
  ctx.strokeStyle = '#3c2f2d';
  ctx.lineWidth = 14;
  ctx.strokeRect(7, 7, size - 14, size - 14);

  // 7 crisp parallel dark-timber louver slats with open sky gaps
  const slats = 7;
  const step = (size - 28) / slats;
  ctx.fillStyle = '#4e3e39';
  for (let i = 0; i < slats; i++) {
    const y = 18 + i * step;
    ctx.fillRect(14, y, size - 28, step * 0.48);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Baked soft ambient-occlusion contact shadow texture placed beneath buildings
 * so structures sit firmly on the maquette terrain while keeping shadows={false} at 60 FPS.
 */
export function createSoftContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, size, size);
  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    size * 0.14,
    size / 2,
    size / 2,
    size * 0.49
  );
  grad.addColorStop(0, 'rgba(15, 30, 58, 0.36)');
  grad.addColorStop(0.55, 'rgba(15, 30, 58, 0.22)');
  grad.addColorStop(0.82, 'rgba(15, 30, 58, 0.08)');
  grad.addColorStop(1, 'rgba(15, 30, 58, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Repeatable animated burgundy & ivory directional dash texture for the 3D outdoor
 * campus walking route from Historic Main Gate to the selected building.
 */
export function createRouteDashTexture(): THREE.CanvasTexture {
  const width = 256;
  const height = 64;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  // BŞEÜ burgundy base ribbon
  ctx.fillStyle = '#7A1628';
  ctx.fillRect(0, 0, width, height);

  // Subtle crisp white outer edge rails
  ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.fillRect(0, 0, width, 7);
  ctx.fillRect(0, height - 7, width, 7);

  // Forward-pointing white animated chevron along +U direction
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(82, 15);
  ctx.lineTo(138, 15);
  ctx.lineTo(176, height / 2);
  ctx.lineTo(138, height - 15);
  ctx.lineTo(82, height - 15);
  ctx.lineTo(120, height / 2);
  ctx.closePath();
  ctx.fill();

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}
