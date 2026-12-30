import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { ThreeEvent } from '@react-three/fiber';
import {
  createBseuPortalPlaqueTexture,
  createFacultySignTexture,
  createSoftContactShadowTexture,
} from '../../utils/textures';
import type { BuildingArchetype, CampusBuilding } from '../../data/campusData';

// Shared BŞEÜ Architectural Maquette Material Palette
const COLORS = {
  brick: '#943534', // BŞEÜ warm burgundy-terracotta brickwork
  brickHover: '#aa3d3b',
  brickSelected: '#b83242',
  stone: '#f2efe9', // Travertine crisp white-ivory
  stoneTrim: '#e5e0d6',
  roofWhite: '#f6f5f2',
  roofWarm: '#ebe7df',
  glassNavy: '#192b48', // Deep BŞEÜ navy reflective glazing
  glassBright: '#26416b',
  domeGlass: '#d6e3f0',
  domeRib: '#eef2f6',
  cupolaDark: '#1c2432', // Iconic dark-bronze/charcoal Ottoman cupolas on A & B Blok
  tileBrown: '#5c342e', // Rear pyramidal tower roofs
  pergolaWood: '#b38365',
  pergolaFrame: '#3a2c29',
  highlightBordo: '#8C1D32',
  highlightNavy: '#162B52',
};

interface SharedMaterialSet {
  brick: THREE.MeshStandardMaterial;
  stone: THREE.MeshStandardMaterial;
  stoneTrim: THREE.MeshStandardMaterial;
  roofWhite: THREE.MeshStandardMaterial;
  roofWarm: THREE.MeshStandardMaterial;
  glass: THREE.MeshStandardMaterial;
  domeGlass: THREE.MeshStandardMaterial;
  domeRib: THREE.MeshStandardMaterial;
  cupolaDark: THREE.MeshStandardMaterial;
  tileBrown: THREE.MeshStandardMaterial;
}

function createMaterialPalette(hovered: boolean, selected: boolean): SharedMaterialSet {
  const emissiveHex = selected ? '#4d0e1b' : hovered ? '#2c0811' : '#000000';
  const emissiveInt = selected ? 0.35 : hovered ? 0.2 : 0;

  return {
    brick: new THREE.MeshStandardMaterial({
      color: selected
        ? COLORS.brickSelected
        : hovered
          ? COLORS.brickHover
          : COLORS.brick,
      roughness: 0.72,
      metalness: 0.04,
      emissive: new THREE.Color(emissiveHex),
      emissiveIntensity: emissiveInt,
    }),
    stone: new THREE.MeshStandardMaterial({
      color: selected ? '#ffffff' : hovered ? '#faf8f4' : COLORS.stone,
      roughness: 0.58,
      metalness: 0.02,
      emissive: new THREE.Color(selected ? '#261420' : '#000000'),
      emissiveIntensity: selected ? 0.14 : 0,
    }),
    stoneTrim: new THREE.MeshStandardMaterial({
      color: COLORS.stoneTrim,
      roughness: 0.65,
      metalness: 0.02,
    }),
    roofWhite: new THREE.MeshStandardMaterial({
      color: COLORS.roofWhite,
      roughness: 0.55,
      metalness: 0.04,
    }),
    roofWarm: new THREE.MeshStandardMaterial({
      color: COLORS.roofWarm,
      roughness: 0.62,
      metalness: 0.03,
    }),
    glass: new THREE.MeshStandardMaterial({
      color: selected ? COLORS.glassBright : COLORS.glassNavy,
      roughness: 0.18,
      metalness: 0.55,
      emissive: new THREE.Color(selected ? '#193563' : hovered ? '#102240' : '#081224'),
      emissiveIntensity: selected ? 0.5 : hovered ? 0.3 : 0.12,
    }),
    // Lightweight glossy translucent dome material (avoids expensive MeshPhysicalMaterial transmission pass)
    domeGlass: new THREE.MeshStandardMaterial({
      color: COLORS.domeGlass,
      roughness: 0.18,
      metalness: 0.25,
      transparent: true,
      opacity: 0.86,
    }),
    domeRib: new THREE.MeshStandardMaterial({
      color: COLORS.domeRib,
      roughness: 0.45,
      metalness: 0.15,
    }),
    cupolaDark: new THREE.MeshStandardMaterial({
      color: COLORS.cupolaDark,
      roughness: 0.4,
      metalness: 0.35,
    }),
    tileBrown: new THREE.MeshStandardMaterial({
      color: COLORS.tileBrown,
      roughness: 0.72,
      metalness: 0.06,
    }),
  };
}

// Pre-allocated shared palettes & accent materials (zero GPU shader rebinds on hover!)
const PALETTE_NORMAL = createMaterialPalette(false, false);
const PALETTE_HOVER = createMaterialPalette(true, false);
const PALETTE_SELECTED = createMaterialPalette(false, true);
const SHARED_CHARCOAL_MAT = new THREE.MeshStandardMaterial({ color: '#3f4550', roughness: 0.68 });
const SHARED_MULLION_MAT = new THREE.MeshStandardMaterial({ color: '#aeb7c4', roughness: 0.4, metalness: 0.35 });

function useBuildingMaterials(hovered: boolean, selected: boolean): SharedMaterialSet {
  if (selected) return PALETTE_SELECTED;
  if (hovered) return PALETTE_HOVER;
  return PALETTE_NORMAL;
}

/**
 * Lightweight InstancedMesh box batcher to collapse hundreds of repeated window panes into 1 draw call.
 */
const InstancedBoxes: React.FC<{
  positions: [number, number, number][];
  size: [number, number, number];
  material: THREE.Material;
}> = ({ positions, size, material }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  useEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    positions.forEach((p, i) => {
      dummy.position.set(p[0], p[1], p[2]);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [positions]);

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, positions.length]} material={material}>
      <boxGeometry args={size} />
    </instancedMesh>
  );
};

/**
 * Radial-ribbed translucent architectural skylight dome
 * matching the iconic domes on A, B, C, D, E, F blocks & entrance towers.
 */
const RibbedDome: React.FC<{
  position: [number, number, number];
  radius?: number;
  heightScale?: number;
  mats: SharedMaterialSet;
}> = ({ position, radius = 3.1, heightScale = 0.58, mats }) => {
  const ribAngles = useMemo(() => [0, 1, 2, 3, 4, 5].map((i) => (i * Math.PI) / 6), []);

  return (
    <group position={position}>
      {/* Circular stone drum base */}
      <mesh position={[0, 0.24, 0]} castShadow receiveShadow material={mats.stone}>
        <cylinderGeometry args={[radius * 1.03, radius * 1.06, 0.48, 24]} />
      </mesh>
      {/* Translucent glass hemisphere */}
      <mesh
        position={[0, 0.45, 0]}
        scale={[1, heightScale, 1]}
        castShadow
        material={mats.domeGlass}
      >
        <sphereGeometry args={[radius, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
      </mesh>
      {/* Meridian structural ribs */}
      {ribAngles.map((angle, idx) => (
        <mesh
          key={idx}
          position={[0, 0.46, 0]}
          rotation={[0, angle, 0]}
          scale={[1, heightScale, 1]}
          material={mats.domeRib}
        >
          <torusGeometry args={[radius * 1.008, 0.065, 6, 24, Math.PI]} />
        </mesh>
      ))}
      {/* Crown ring */}
      <mesh position={[0, 0.45 + radius * heightScale, 0]} material={mats.stone}>
        <cylinderGeometry args={[radius * 0.16, radius * 0.22, 0.18, 12]} />
      </mesh>
    </group>
  );
};

/**
 * Signature BŞEÜ Dark-Bronze Ottoman/Seljuk Open-Columned Rooftop Cupola
 * perched atop the 4 front corner towers of A & B Blok (Photos 1, 3, 4).
 */
const OttomanTowerCupola: React.FC<{
  position: [number, number, number];
  mats: SharedMaterialSet;
}> = ({ position, mats }) => {
  const colOffsets: [number, number][] = [
    [-0.78, -0.78],
    [0.78, -0.78],
    [-0.78, 0.78],
    [0.78, 0.78],
  ];

  return (
    <group position={position}>
      {/* Stone plinth */}
      <mesh position={[0, 0.14, 0]} castShadow material={mats.stone}>
        <boxGeometry args={[2.15, 0.28, 2.15]} />
      </mesh>
      {/* 4 dark corner posts */}
      {colOffsets.map(([cx, cz], i) => (
        <mesh key={i} position={[cx, 0.88, cz]} castShadow material={mats.cupolaDark}>
          <boxGeometry args={[0.18, 1.25, 0.18]} />
        </mesh>
      ))}
      {/* Wide flared overhanging cornice eaves */}
      <mesh position={[0, 1.54, 0]} castShadow material={mats.cupolaDark}>
        <boxGeometry args={[2.55, 0.18, 2.55]} />
      </mesh>
      <mesh position={[0, 1.69, 0]} castShadow material={mats.cupolaDark}>
        <boxGeometry args={[1.95, 0.16, 1.95]} />
      </mesh>
      {/* Miniature ribbed charcoal dome */}
      <mesh position={[0, 1.76, 0]} scale={[1, 0.82, 1]} castShadow material={mats.cupolaDark}>
        <sphereGeometry args={[0.88, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
      </mesh>
      {/* Finial spire (alem) */}
      <mesh position={[0, 2.68, 0]} material={mats.cupolaDark}>
        <cylinderGeometry args={[0.03, 0.07, 0.42, 8]} />
      </mesh>
    </group>
  );
};

/**
 * Corner square tower with crisp white stone corner frames, brick infill,
 * and 4 floors of paired white-framed square windows (visible on A–F blocks).
 */
const CornerTower: React.FC<{
  position: [number, number, number];
  width?: number;
  depth?: number;
  height?: number;
  floors?: number;
  capStyle: 'cupola' | 'hipped' | 'flat';
  mats: SharedMaterialSet;
}> = ({
  position,
  width = 3.4,
  depth = 3.4,
  height = 9.0,
  floors = 4,
  capStyle,
  mats,
}) => {
  const floorHeights = useMemo(
    () =>
      Array.from({ length: floors }, (_, i) => {
        const usable = height - 1.5;
        return 1.15 + (i * usable) / floors;
      }),
    [floors, height]
  );

  const halfW = width / 2;
  const halfD = depth / 2;

  return (
    <group position={position}>
      {/* Core brick tower shaft */}
      <mesh position={[0, height / 2, 0]} castShadow receiveShadow material={mats.brick}>
        <boxGeometry args={[width, height, depth]} />
      </mesh>

      {/* 4 Crisp white vertical corner stone pilasters */}
      {[
        [-halfW + 0.22, -halfD + 0.22],
        [halfW - 0.22, -halfD + 0.22],
        [-halfW + 0.22, halfD - 0.22],
        [halfW - 0.22, halfD - 0.22],
      ].map(([cx, cz], i) => (
        <mesh
          key={i}
          position={[cx, height / 2, cz]}
          castShadow
          material={mats.stone}
        >
          <boxGeometry args={[0.52, height + 0.08, 0.52]} />
        </mesh>
      ))}

      {/* Top white cornice collar & base plinth */}
      <mesh position={[0, height - 0.16, 0]} castShadow material={mats.stone}>
        <boxGeometry args={[width + 0.34, 0.42, depth + 0.34]} />
      </mesh>
      <mesh position={[0, 0.22, 0]} receiveShadow material={mats.stoneTrim}>
        <boxGeometry args={[width + 0.2, 0.44, depth + 0.2]} />
      </mesh>

      {/* Paired white-framed windows on all 4 tower faces */}
      {floorHeights.map((fy, fi) => (
        <group key={fi} position={[0, fy, 0]}>
          {/* Front & Back faces (+/- Z) */}
          {[-1, 1].map((dir) => (
            <group key={`z-${dir}`}>
              {[-0.56, 0.56].map((wx, wi) => (
                <group key={wi} position={[wx, 0, dir * (halfD + 0.03)]}>
                  <mesh material={mats.stone}>
                    <boxGeometry args={[0.78, 0.92, 0.08]} />
                  </mesh>
                  <mesh position={[0, 0, dir * 0.03]} material={mats.glass}>
                    <boxGeometry args={[0.56, 0.7, 0.06]} />
                  </mesh>
                </group>
              ))}
            </group>
          ))}
          {/* Left & Right faces (+/- X) */}
          {[-1, 1].map((dir) => (
            <group key={`x-${dir}`}>
              {[-0.56, 0.56].map((wz, wi) => (
                <group key={wi} position={[dir * (halfW + 0.03), 0, wz]}>
                  <mesh material={mats.stone}>
                    <boxGeometry args={[0.08, 0.92, 0.78]} />
                  </mesh>
                  <mesh position={[dir * 0.03, 0, 0]} material={mats.glass}>
                    <boxGeometry args={[0.06, 0.7, 0.56]} />
                  </mesh>
                </group>
              ))}
            </group>
          ))}
        </group>
      ))}

      {/* Tower Cap */}
      {capStyle === 'cupola' && (
        <OttomanTowerCupola position={[0, height + 0.05, 0]} mats={mats} />
      )}
      {capStyle === 'hipped' && (
        <mesh
          position={[0, height + 0.72, 0]}
          rotation={[0, Math.PI / 4, 0]}
          castShadow
          material={mats.tileBrown}
        >
          <coneGeometry args={[width * 0.74, 1.35, 4]} />
        </mesh>
      )}
    </group>
  );
};

/**
 * A Blok (İİBF) & B Blok (İlahiyat / 15 Temmuz Demokrasi Şehitleri Binası)
 * Rear grand symmetrical twin wings (Photos 1, 3, 4).
 */
const TwinCupolaWingModel: React.FC<{
  side: 'left' | 'right';
  mats: SharedMaterialSet;
}> = ({ side, mats }) => {
  const width = 19.6;
  const depth = 15.2;
  const height = 8.4;

  const signTexture = useMemo(
    () =>
      createFacultySignTexture(
        side === 'left' ? 'İKTİSADİ VE İDARİ' : 'İLAHİYAT FAKÜLTESİ',
        side === 'left' ? 'BİLİMLER FAKÜLTESİ · A' : '15 TEMMUZ ŞEHİTLERİ · B'
      ),
    [side]
  );

  const pilasterXs = [-5.4, -3.6, -1.8, 0, 1.8, 3.6, 5.4];
  const windowSlots = [-4.5, -2.7, -0.9, 0.9, 2.7, 4.5];

  return (
    <group>
      {/* Ground travertine base plinth */}
      <mesh position={[0, 0.2, 0]} receiveShadow material={mats.stoneTrim}>
        <boxGeometry args={[width + 0.6, 0.4, depth + 0.6]} />
      </mesh>

      {/* Main brick building mass */}
      <mesh position={[0, height / 2, 0]} castShadow receiveShadow material={mats.brick}>
        <boxGeometry args={[width - 1.2, height, depth - 0.8]} />
      </mesh>

      {/* Crisp white roof parapet & flat travertine roof */}
      <mesh position={[0, height + 0.14, 0]} receiveShadow material={mats.roofWarm}>
        <boxGeometry args={[width - 0.6, 0.28, depth - 0.2]} />
      </mesh>
      {/* Roof parapet trim */}
      <mesh position={[0, height + 0.34, depth / 2 - 0.25]} material={mats.stone}>
        <boxGeometry args={[width - 0.8, 0.45, 0.35]} />
      </mesh>
      <mesh position={[0, height + 0.34, -(depth / 2 - 0.25)]} material={mats.stone}>
        <boxGeometry args={[width - 0.8, 0.45, 0.35]} />
      </mesh>

      {/* Front (+Z) & Rear (-Z) Vertical Glass Curtain Bays + White Pilasters + Top Window Row */}
      {[1, -1].map((dir) => (
        <group key={`facade-${dir}`} position={[0, 0, dir * (depth / 2 - 0.35)]}>
          {/* Recessed dark reflective glass band behind pilasters (Floors 1-3) */}
          <mesh position={[0, 3.25, dir * 0.04]} material={mats.glass}>
            <boxGeometry args={[11.6, 5.5, 0.14]} />
          </mesh>
          {/* Vertical travertine pilasters separating curtain slots */}
          {pilasterXs.map((px, i) => (
            <mesh key={i} position={[px, 3.25, dir * 0.14]} castShadow material={mats.stone}>
              <boxGeometry args={[0.42, 5.7, 0.28]} />
            </mesh>
          ))}
          {/* Horizontal mid-cornice separating glass bays from 4th-floor window frieze */}
          <mesh position={[0, 6.2, dir * 0.16]} material={mats.stone}>
            <boxGeometry args={[12.8, 0.3, 0.34]} />
          </mesh>
          {/* 4th floor square white-framed window frieze */}
          {windowSlots.map((wx, i) => (
            <group key={i} position={[wx, 7.22, dir * 0.08]}>
              <mesh material={mats.stone}>
                <boxGeometry args={[0.98, 1.02, 0.1]} />
              </mesh>
              <mesh position={[0, 0, dir * 0.04]} material={mats.glass}>
                <boxGeometry args={[0.72, 0.76, 0.08]} />
              </mesh>
            </group>
          ))}
        </group>
      ))}

      {/* Outer Side Facade Glass Bays */}
      {(() => {
        const outerDir = side === 'left' ? -1 : 1;
        return (
          <group position={[outerDir * (width / 2 - 0.55), 0, 0]}>
            <mesh position={[outerDir * 0.05, 3.4, 0]} material={mats.glass}>
              <boxGeometry args={[0.14, 5.6, 8.2]} />
            </mesh>
            {[-3.2, -1.6, 0, 1.6, 3.2].map((pz, i) => (
              <mesh key={i} position={[outerDir * 0.14, 3.4, pz]} material={mats.stone}>
                <boxGeometry args={[0.26, 5.8, 0.36]} />
              </mesh>
            ))}
          </group>
        );
      })()}

      {/* 4 Corner Towers: Front 2 have Iconic Dark Ottoman Cupolas, Rear 2 have Hipped Tile Caps */}
      <CornerTower
        position={[-8.1, 0, 6.0]}
        width={3.4}
        depth={3.4}
        height={9.2}
        floors={4}
        capStyle="cupola"
        mats={mats}
      />
      <CornerTower
        position={[8.1, 0, 6.0]}
        width={3.4}
        depth={3.4}
        height={9.2}
        floors={4}
        capStyle="cupola"
        mats={mats}
      />
      <CornerTower
        position={[-8.1, 0, -6.0]}
        width={3.4}
        depth={3.4}
        height={8.9}
        floors={4}
        capStyle="hipped"
        mats={mats}
      />
      <CornerTower
        position={[8.1, 0, -6.0]}
        width={3.4}
        depth={3.4}
        height={8.9}
        floors={4}
        capStyle="hipped"
        mats={mats}
      />

      {/* Red Faculty Plaque mounted cleanly in brick spandrel on the inner front tower (Photo 3!) */}
      <mesh position={[side === 'left' ? 8.1 : -8.1, 2.15, 7.78]}>
        <planeGeometry args={[2.2, 0.68]} />
        <meshStandardMaterial map={signTexture} roughness={0.4} />
      </mesh>

      {/* Large Ribbed Glass Skylight Dome on Roof */}
      <RibbedDome
        position={[side === 'left' ? -1.0 : 1.0, height + 0.25, 0.2]}
        radius={3.15}
        heightScale={0.56}
        mats={mats}
      />

      {/* Rooftop Mechanical & Lightwell Penthouses (visible in Photo 4) */}
      <mesh
        position={[side === 'left' ? -2.2 : 2.2, height + 0.95, -4.1]}
        castShadow
        material={mats.stoneTrim}
      >
        <boxGeometry args={[2.6, 1.3, 3.2]} />
      </mesh>
      <mesh
        position={[side === 'left' ? 3.4 : -3.4, height + 0.85, -1.8]}
        castShadow
        material={mats.brick}
      >
        <boxGeometry args={[2.4, 1.1, 1.8]} />
      </mesh>
    </group>
  );
};

/**
 * Shared Monumental White Travertine Portal & Rear Glass Skybridge
 * connecting A Blok (İİBF) and B Blok (İlahiyat) — directly from Photo 3 & Photo 4!
 */
export const ABCentralPortal: React.FC = React.memo(() => {
  const plaqueTex = useMemo(() => createBseuPortalPlaqueTexture(), []);

  return (
    <group position={[0, 1.44, -34]}>
      {/* Tall Monumental White Travertine Arch Portal on Front (+Z) */}
      <mesh position={[-2.1, 4.4, 5.8]} castShadow receiveShadow>
        <boxGeometry args={[1.05, 8.8, 2.2]} />
        <meshStandardMaterial color={COLORS.stone} roughness={0.55} />
      </mesh>
      <mesh position={[2.1, 4.4, 5.8]} castShadow receiveShadow>
        <boxGeometry args={[1.05, 8.8, 2.2]} />
        <meshStandardMaterial color={COLORS.stone} roughness={0.55} />
      </mesh>
      {/* Top Portal Architrave */}
      <mesh position={[0, 8.35, 5.8]} castShadow>
        <boxGeometry args={[5.4, 1.1, 2.4]} />
        <meshStandardMaterial color={COLORS.stone} roughness={0.52} />
      </mesh>
      {/* Recessed Double-Height Glass Entrance & Upper Wall */}
      <mesh position={[0, 4.1, 5.15]}>
        <boxGeometry args={[3.4, 8.0, 0.45]} />
        <meshStandardMaterial color={COLORS.stoneTrim} roughness={0.6} />
      </mesh>
      <mesh position={[0, 2.15, 5.42]}>
        <boxGeometry args={[2.3, 4.2, 0.16]} />
        <meshStandardMaterial color={COLORS.glassNavy} roughness={0.18} metalness={0.55} />
      </mesh>
      {/* Iconic BŞEÜ Emblem Plaque above Entrance Doors (Photo 3!) */}
      <mesh position={[0, 6.05, 5.42]}>
        <planeGeometry args={[2.35, 2.35]} />
        <meshStandardMaterial map={plaqueTex} roughness={0.45} />
      </mesh>

      {/* Rear Elevated Glass Skybridge linking A & B Blok across open court (Photo 4!) */}
      <group position={[0, 3.8, -0.5]}>
        <mesh castShadow>
          <boxGeometry args={[5.4, 2.4, 3.0]} />
          <meshStandardMaterial color={COLORS.glassNavy} roughness={0.2} metalness={0.5} />
        </mesh>
        <mesh position={[0, 1.32, 0]}>
          <boxGeometry args={[5.5, 0.28, 3.2]} />
          <meshStandardMaterial color={COLORS.stone} roughness={0.5} />
        </mesh>
        <mesh position={[0, -1.32, 0]}>
          <boxGeometry args={[5.5, 0.28, 3.2]} />
          <meshStandardMaterial color={COLORS.stone} roughness={0.5} />
        </mesh>
      </group>

      {/* Central Courtyard Passage Paving & Rear Grand Steps */}
      <mesh position={[0, 0.08, -1.2]}>
        <boxGeometry args={[5.6, 0.16, 15.8]} />
        <meshStandardMaterial color="#d9d3c9" roughness={0.85} />
      </mesh>
    </group>
  );
});

/**
 * C, D, E, F Blok — Iconic Domed Side Faculty Blocks
 * Directly modeled from Photo 2 (DJI close-up) & Photo 4!
 * Local +Z faces toward the central terraced campus plaza.
 */
const DomedFacultyBlockModel: React.FC<{
  hasLinearSkylight?: boolean;
  mats: SharedMaterialSet;
}> = ({ hasLinearSkylight = false, mats }) => {
  const width = 16.6;
  const depth = 15.2;
  const height = 7.6;

  const pilasterXs = [-5.0, -3.35, -1.68, 0, 1.68, 3.35, 5.0];

  return (
    <group>
      {/* Base plinth */}
      <mesh position={[0, 0.18, 0]} receiveShadow material={mats.stoneTrim}>
        <boxGeometry args={[width + 0.5, 0.36, depth + 0.5]} />
      </mesh>

      {/* Main brick-burgundy structural volume */}
      <mesh position={[0, height / 2, 0]} castShadow receiveShadow material={mats.brick}>
        <boxGeometry args={[width - 1.0, height, depth - 0.8]} />
      </mesh>

      {/* Continuous Panoramic Upper-Floor Clerestory Glass Band (Photo 1 & 2!) */}
      <mesh position={[0, height - 1.05, 0]} material={mats.glass}>
        <boxGeometry args={[width - 0.65, 1.32, depth - 0.45]} />
      </mesh>
      {/* Crisp cantilevered bright white roof slab */}
      <mesh position={[0, height + 0.12, 0]} castShadow receiveShadow material={mats.roofWhite}>
        <boxGeometry args={[width + 0.25, 0.36, depth + 0.25]} />
      </mesh>
      {/* Horizontal stone band under panoramic upper gallery */}
      <mesh position={[0, height - 1.82, 0]} material={mats.stone}>
        <boxGeometry args={[width - 0.4, 0.26, depth - 0.2]} />
      </mesh>

      {/* Front (+Z) & Rear (-Z) Vertical Glass Curtain Bays & White Pilasters */}
      {[1, -1].map((dir) => (
        <group key={`z-${dir}`} position={[0, 0, dir * (depth / 2 - 0.36)]}>
          <mesh position={[0, 3.0, dir * 0.04]} material={mats.glass}>
            <boxGeometry args={[10.4, 5.1, 0.14]} />
          </mesh>
          {pilasterXs.map((px, i) => (
            <mesh key={i} position={[px, 3.0, dir * 0.14]} castShadow material={mats.stone}>
              <boxGeometry args={[0.38, 5.4, 0.26]} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Left (-X) & Right (+X) Side Curtain Wall Bays */}
      {[1, -1].map((dir) => (
        <group key={`x-${dir}`} position={[dir * (width / 2 - 0.45), 0, 0]}>
          <mesh position={[dir * 0.04, 3.0, 0]} material={mats.glass}>
            <boxGeometry args={[0.14, 5.1, 9.2]} />
          </mesh>
          {[-3.6, -1.8, 0, 1.8, 3.6].map((pz, i) => (
            <mesh key={i} position={[dir * 0.14, 3.0, pz]} material={mats.stone}>
              <boxGeometry args={[0.26, 5.4, 0.36]} />
            </mesh>
          ))}
        </group>
      ))}

      {/* 4 Signature White-Quoined Corner Towers */}
      <CornerTower
        position={[-6.8, 0, 6.1]}
        width={3.05}
        depth={3.05}
        height={8.25}
        floors={4}
        capStyle="flat"
        mats={mats}
      />
      <CornerTower
        position={[6.8, 0, 6.1]}
        width={3.05}
        depth={3.05}
        height={8.25}
        floors={4}
        capStyle="flat"
        mats={mats}
      />
      <CornerTower
        position={[-6.8, 0, -6.1]}
        width={3.05}
        depth={3.05}
        height={8.25}
        floors={4}
        capStyle="flat"
        mats={mats}
      />
      <CornerTower
        position={[6.8, 0, -6.1]}
        width={3.05}
        depth={3.05}
        height={8.25}
        floors={4}
        capStyle="flat"
        mats={mats}
      />

      {/* Central Large Ribbed Dome */}
      <RibbedDome
        position={[0, height + 0.25, 0]}
        radius={3.05}
        heightScale={0.55}
        mats={mats}
      />

      {/* E Blok extra linear glazed skylight gallery (visible in Photo 4) */}
      {hasLinearSkylight && (
        <mesh position={[0, height + 0.55, -4.6]} castShadow material={mats.domeGlass}>
          <boxGeometry args={[9.4, 0.65, 2.2]} />
        </mesh>
      )}

      {/* Plaza-facing Covered Entry Pergola Strip (Photo 2!) */}
      <group position={[0, 0, depth / 2 + 1.55]}>
        <mesh position={[0, 2.15, 0]} castShadow>
          <boxGeometry args={[10.5, 0.16, 2.2]} />
          <meshStandardMaterial color={COLORS.pergolaWood} roughness={0.78} />
        </mesh>
        {[-4.6, -2.3, 0, 2.3, 4.6].map((px, i) => (
          <mesh key={i} position={[px, 1.05, 0.85]}>
            <boxGeometry args={[0.14, 2.1, 0.14]} />
            <meshStandardMaterial color={COLORS.pergolaFrame} roughness={0.6} />
          </mesh>
        ))}
      </group>
    </group>
  );
};

/**
 * Rectangular 2-story side wing for Rektörlük & Kütüphane:
 * - Ground floor: tall dark glass bays separated by crisp white vertical pilasters
 * - Upper floor: brick-burgundy masonry band with rhythmic white-framed square windows
 * - Roof: bright white low-pitched hipped roof with crisp subtle X-ridge creases
 */
const EntranceSideWing: React.FC<{
  position: [number, number, number];
  mats: SharedMaterialSet;
}> = ({ position, mats }) => {
  const widthX = 11.4;
  const depthZ = 10.6;
  const height = 4.9;
  const sidePilasterZs = [-4.2, -2.8, -1.4, 0, 1.4, 2.8, 4.2];
  const sideWindowZs = [-3.5, -2.1, -0.7, 0.7, 2.1, 3.5];
  const endPilasterXs = [-4.2, -2.8, -1.4, 0, 1.4, 2.8, 4.2];
  const endWindowXs = [-3.5, -2.1, -0.7, 0.7, 2.1, 3.5];

  return (
    <group position={position}>
      {/* White travertine base plinth */}
      <mesh position={[0, 0.18, 0]} receiveShadow material={mats.stoneTrim}>
        <boxGeometry args={[widthX + 0.3, 0.36, depthZ + 0.3]} />
      </mesh>
      {/* Main brick structural core */}
      <mesh position={[0, height / 2, 0]} castShadow receiveShadow material={mats.brick}>
        <boxGeometry args={[widthX, height, depthZ]} />
      </mesh>
      {/* Crisp white mid-cornice separating ground glass colonnade & upper square-window brick frieze */}
      <mesh position={[0, 3.22, 0]} material={mats.stone}>
        <boxGeometry args={[widthX + 0.32, 0.24, depthZ + 0.32]} />
      </mesh>
      {/* Crisp white top roof cornice */}
      <mesh position={[0, height + 0.08, 0]} castShadow material={mats.stone}>
        <boxGeometry args={[widthX + 0.45, 0.3, depthZ + 0.45]} />
      </mesh>

      {/* Boulevard-facing (+X) & Outer (-X) Facades */}
      {[1, -1].map((dir) => (
        <group key={`sx-${dir}`} position={[dir * (widthX / 2 + 0.02), 0, 0]}>
          {/* Ground floor continuous glass band */}
          <mesh position={[dir * 0.03, 1.72, 0]} material={mats.glass}>
            <boxGeometry args={[0.1, 2.68, depthZ - 0.8]} />
          </mesh>
          {/* Crisp white ground-floor vertical pilasters */}
          {sidePilasterZs.map((pz, i) => (
            <mesh key={i} position={[dir * 0.09, 1.74, pz]} material={mats.stone}>
              <boxGeometry args={[0.2, 2.78, 0.3]} />
            </mesh>
          ))}
          {/* Upper floor white-framed square windows (matching elevation photo!) */}
          {sideWindowZs.map((wz, i) => (
            <group key={i} position={[dir * 0.05, 4.02, wz]}>
              <mesh material={mats.stone}>
                <boxGeometry args={[0.08, 0.86, 0.82]} />
              </mesh>
              <mesh position={[dir * 0.03, 0, 0]} material={mats.glass}>
                <boxGeometry args={[0.06, 0.62, 0.58]} />
              </mesh>
            </group>
          ))}
        </group>
      ))}

      {/* End Facades (+Z and -Z) */}
      {[1, -1].map((dir) => (
        <group key={`sz-${dir}`} position={[0, 0, dir * (depthZ / 2 + 0.02)]}>
          <mesh position={[0, 1.72, dir * 0.03]} material={mats.glass}>
            <boxGeometry args={[widthX - 0.8, 2.68, 0.1]} />
          </mesh>
          {endPilasterXs.map((px, i) => (
            <mesh key={i} position={[px, 1.74, dir * 0.09]} material={mats.stone}>
              <boxGeometry args={[0.3, 2.78, 0.2]} />
            </mesh>
          ))}
          {endWindowXs.map((wx, i) => (
            <group key={i} position={[wx, 4.02, dir * 0.05]}>
              <mesh material={mats.stone}>
                <boxGeometry args={[0.82, 0.86, 0.08]} />
              </mesh>
              <mesh position={[0, 0, dir * 0.03]} material={mats.glass}>
                <boxGeometry args={[0.58, 0.62, 0.06]} />
              </mesh>
            </group>
          ))}
        </group>
      ))}

      {/* Clean White Low-Pitched Hipped Roof with Subtle Diagonal Crease Seams */}
      <group position={[0, height + 0.78, 0]} scale={[widthX + 0.4, 1, depthZ + 0.4]}>
        <mesh
          rotation={[0, Math.PI / 4, 0]}
          castShadow
          receiveShadow
          material={mats.roofWhite}
        >
          <coneGeometry args={[Math.SQRT1_2, 1.15, 4]} />
        </mesh>
      </group>
      {(
        [
          [-(widthX + 0.4) / 2, -(depthZ + 0.4) / 2],
          [(widthX + 0.4) / 2, -(depthZ + 0.4) / 2],
          [-(widthX + 0.4) / 2, (depthZ + 0.4) / 2],
          [(widthX + 0.4) / 2, (depthZ + 0.4) / 2],
        ] as [number, number][]
      ).map(([cx, cz], idx) => {
        const halfLen = Math.hypot(cx, 1.15, cz);
        const yaw = Math.atan2(cx, cz);
        const horiz = Math.hypot(cx, cz);
        const pitch = Math.atan2(1.15, horiz);
        return (
          <group
            key={idx}
            position={[cx / 2, height + 0.22 + 1.15 / 2, cz / 2]}
            rotation={[0, yaw, 0]}
          >
            <mesh rotation={[pitch, 0, 0]} material={mats.stoneTrim}>
              <boxGeometry args={[0.14, 0.07, halfLen]} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

/**
 * Front Entrance Twin Complexes: Rektörlük (Front-Left) & Prof. Dr. Azmi Özcan Kütüphanesi (Front-Right)
 * Identical 3-part symmetrical architecture directly matching the uploaded close-up photos:
 *   - Center: Tall 8-pointed Seljuk star tower with full-height mirrored/navy glass bays,
 *     brick corner piers framed in white stone, grand boulevard entrance, overhanging white star roof & glass dome.
 *   - Both Flanks (+/- Z): Symmetric 2-story brick-and-glass wings with white hipped X-creased roofs.
 * Local +X faces inward toward the central ceremonial entrance boulevard.
 */
const EntranceStarWingModel: React.FC<{ mats: SharedMaterialSet }> = ({ mats }) => {
  // Exact 8-pointed Seljuk star overhanging roof geometry
  const starRoofGeo = useMemo(() => {
    const shape = new THREE.Shape();
    const outerR = 6.95;
    const innerR = 5.15;
    const points = 16;
    for (let i = 0; i < points; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = (i * Math.PI) / 8 + Math.PI / 8;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    }
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.45,
      bevelEnabled: false,
    });
    geo.rotateX(-Math.PI / 2);
    return geo;
  }, []);

  const towerH = 8.4;

  return (
    <group>
      {/* === 1. North & South Symmetric 2-Story Wings === */}
      <EntranceSideWing position={[-0.9, 0, -9.2]} mats={mats} />
      <EntranceSideWing position={[-0.9, 0, 9.2]} mats={mats} />

      {/* === 2. Central 8-Pointed Seljuk Star Tower (Facing +X Boulevard) === */}
      <group position={[0.4, 0, 0]}>
        {/* Orthogonal brick & stone volume */}
        <mesh position={[0, towerH / 2, 0]} castShadow receiveShadow material={mats.brick}>
          <boxGeometry args={[9.4, towerH, 9.4]} />
        </mesh>
        {/* 45-degree rotated glazed star prism */}
        <mesh
          position={[0, towerH / 2 - 0.1, 0]}
          rotation={[0, Math.PI / 4, 0]}
          castShadow
          receiveShadow
          material={mats.glass}
        >
          <boxGeometry args={[9.3, towerH - 0.25, 9.3]} />
        </mesh>

        {/* Boulevard-facing (+X) Grand Glass Atrium Curtain Wall & Framed Brick Piers (Elevation Photo!) */}
        <group position={[4.76, 0, 0]}>
          {/* Central full-height glass atrium bay */}
          <mesh position={[0.04, 4.95, 0]} material={mats.glass}>
            <boxGeometry args={[0.14, 6.2, 3.6]} />
          </mesh>
          {/* Recessed ground entrance lobby & white header frieze */}
          <mesh position={[0.02, 1.0, 0]} material={mats.glass}>
            <boxGeometry args={[0.12, 1.9, 3.4]} />
          </mesh>
          <mesh position={[0.1, 2.02, 0]} material={mats.stone}>
            <boxGeometry args={[0.26, 0.28, 3.8]} />
          </mesh>
          <mesh position={[0.08, 2.52, 0]} material={mats.brick}>
            <boxGeometry args={[0.2, 0.72, 3.6]} />
          </mesh>
          <mesh position={[0.1, 2.94, 0]} material={mats.stone}>
            <boxGeometry args={[0.26, 0.22, 3.8]} />
          </mesh>
          {/* Flanking tall vertical brick piers framed in white stone */}
          {[-2.3, 2.3].map((pz, i) => (
            <group key={i} position={[0.08, towerH / 2, pz]}>
              <mesh castShadow material={mats.brick}>
                <boxGeometry args={[0.45, towerH, 1.05]} />
              </mesh>
              <mesh position={[0.18, 0, -0.48]} material={mats.stone}>
                <boxGeometry args={[0.2, towerH, 0.18]} />
              </mesh>
              <mesh position={[0.18, 0, 0.48]} material={mats.stone}>
                <boxGeometry args={[0.2, towerH, 0.18]} />
              </mesh>
            </group>
          ))}
          {/* Wide entrance stone landing steps toward boulevard */}
          <mesh position={[1.15, 0.14, 0]} receiveShadow material={mats.stoneTrim}>
            <boxGeometry args={[2.1, 0.28, 5.2]} />
          </mesh>
        </group>

        {/* Iconic 8-Pointed White Seljuk Star Overhanging Roof */}
        <mesh
          geometry={starRoofGeo}
          position={[0, towerH, 0]}
          castShadow
          receiveShadow
          material={mats.roofWhite}
        />
        {/* Crisp white fascia edge slightly stepped below star roof */}
        <mesh
          geometry={starRoofGeo}
          position={[0, towerH - 0.18, 0]}
          scale={[0.97, 0.45, 0.97]}
          material={mats.stone}
        />
        {/* Subtle radial roof seam lines to the 8 star points */}
        {[0, 1, 2, 3].map((ri) => (
          <mesh
            key={ri}
            position={[0, towerH + 0.48, 0]}
            rotation={[0, (ri * Math.PI) / 4 + Math.PI / 8, 0]}
            material={mats.stoneTrim}
          >
            <boxGeometry args={[13.3, 0.05, 0.12]} />
          </mesh>
        ))}

        {/* Central Ribbed Circular Glass Skylight Dome */}
        <RibbedDome
          position={[0, towerH + 0.44, 0]}
          radius={2.35}
          heightScale={0.56}
          mats={mats}
        />
      </group>
    </group>
  );
};

/**
 * H BLOK — 5-Story Health Campus Wing (North: Sağlık Bilimleri, South: Tıp Fakültesi)
 * Modeled after the 3 uploaded aerial & courtyard photos:
 *  - Long 5-story slab running East-West with signature color-blocked bays:
 *    terracotta-red ends, crisp white middle panels, charcoal-grey vertical structural pilasters,
 *    5 stories of rhythmic white-framed square windows, and full-height glass curtain wall on the outer face.
 */
const HBlokWingModel: React.FC<{
  side: 'north' | 'south';
  mats: SharedMaterialSet;
}> = ({ side, mats }) => {
  const charcoalMat = SHARED_CHARCOAL_MAT;
  const lengthX = 22.0;
  const depthZ = 6.2;
  const height = 9.4;

  // Outer face (+Z for south wing, -Z for north wing) has the central 5-story glass curtain wall
  const outerDir = side === 'south' ? 1 : -1;
  const innerDir = -outerDir;

  // Precompute all 100 facade window positions + 10 end-wall window positions into batched instanced arrays
  const { framePositions, glassPositions, endFramePositions, endGlassPositions } = useMemo(() => {
    const floors = [1.4, 3.1, 4.8, 6.5, 8.2];
    const windowXs = [-9.2, -7.8, -5.2, -3.6, -2.0, 2.0, 3.6, 5.2, 7.8, 9.2];
    const fPos: [number, number, number][] = [];
    const gPos: [number, number, number][] = [];
    const efPos: [number, number, number][] = [];
    const egPos: [number, number, number][] = [];
    const zOff = depthZ / 2 + 0.06;

    for (const fy of floors) {
      for (const wx of windowXs) {
        fPos.push([wx, fy, outerDir * zOff]);
        gPos.push([wx, fy, outerDir * (zOff + 0.03)]);
        fPos.push([wx, fy, innerDir * zOff]);
        gPos.push([wx, fy, innerDir * (zOff + 0.03)]);
      }
      for (const endDir of [-1, 1]) {
        const xBase = endDir * (lengthX / 2 + 0.16);
        efPos.push([xBase, fy, 0]);
        egPos.push([xBase + endDir * 0.03, fy, 0]);
      }
    }
    return {
      framePositions: fPos,
      glassPositions: gPos,
      endFramePositions: efPos,
      endGlassPositions: egPos,
    };
  }, [outerDir, innerDir]);

  return (
    <group>
      {/* Main white-plaster 5-story slab core */}
      <mesh position={[0, height / 2, 0]} material={mats.stone}>
        <boxGeometry args={[lengthX, height, depthZ]} />
      </mesh>
      {/* Terracotta-red color-blocked outer end sections */}
      {[-8.4, 8.4].map((ex, i) => (
        <mesh key={i} position={[ex, height / 2, 0]} material={mats.brick}>
          <boxGeometry args={[5.3, height + 0.04, depthZ + 0.08]} />
        </mesh>
      ))}
      {/* Charcoal-grey vertical structural piers dividing red & white bays */}
      {[-5.8, -2.4, 2.4, 5.8].map((px, i) => (
        <mesh key={i} position={[px, height / 2, 0]} material={charcoalMat}>
          <boxGeometry args={[0.42, height + 0.08, depthZ + 0.16]} />
        </mesh>
      ))}
      {/* Crisp white end walls at +/- X with slim charcoal corner trim */}
      {[-1, 1].map((endDir) => (
        <group key={`end-${endDir}`} position={[endDir * (lengthX / 2 + 0.04), 0, 0]}>
          <mesh position={[0, height / 2, 0]} material={mats.stone}>
            <boxGeometry args={[0.22, height + 0.04, depthZ + 0.08]} />
          </mesh>
          {[-depthZ / 2, depthZ / 2].map((cz, ci) => (
            <mesh key={ci} position={[endDir * 0.02, height / 2, cz]} material={charcoalMat}>
              <boxGeometry args={[0.32, height + 0.08, 0.36]} />
            </mesh>
          ))}
        </group>
      ))}
      {/* Flat light-concrete roof */}
      <mesh position={[0, height + 0.12, 0]} material={mats.roofWarm}>
        <boxGeometry args={[lengthX + 0.15, 0.24, depthZ + 0.15]} />
      </mesh>

      {/* Outer Facade Central 5-story glass curtain wall */}
      <mesh position={[0, height / 2, outerDir * (depthZ / 2 + 0.06)]} material={mats.glass}>
        <boxGeometry args={[4.4, height - 0.6, 0.12]} />
      </mesh>

      {/* Batched InstancedMesh Windows (110 windows in just 4 draw calls!) */}
      <InstancedBoxes positions={framePositions} size={[0.76, 0.88, 0.08]} material={mats.stone} />
      <InstancedBoxes positions={glassPositions} size={[0.56, 0.68, 0.06]} material={mats.glass} />
      <InstancedBoxes positions={endFramePositions} size={[0.08, 0.88, 0.78]} material={charcoalMat} />
      <InstancedBoxes positions={endGlassPositions} size={[0.06, 0.68, 0.58]} material={mats.glass} />

      {/* Courtyard Entrance Canopy */}
      <group position={[-4.5, 0, innerDir * (depthZ / 2 + 1.15)]}>
        <mesh position={[0, 1.9, 0]} material={charcoalMat}>
          <boxGeometry args={[3.8, 0.42, 2.3]} />
        </mesh>
        <mesh position={[0, 1.65, 0]} material={mats.stone}>
          <boxGeometry args={[3.65, 0.16, 2.15]} />
        </mesh>
        <mesh position={[0, 0.85, 0]} material={mats.glass}>
          <boxGeometry args={[3.1, 1.65, 1.6]} />
        </mesh>
      </group>
      {/* Horizontal charcoal floor-divider strips */}
      {[2.25, 3.95, 5.65, 7.35, 9.05].map((hy, i) => (
        <mesh key={`hb-${i}`} position={[0, hy, 0]} material={charcoalMat}>
          <boxGeometry args={[lengthX + 0.14, 0.12, depthZ + 0.14]} />
        </mesh>
      ))}
    </group>
  );
};

/**
 * H BLOK — Center Crossbar (Diş Hekimliği Fakültesi & Uygulama Merkezi)
 * Uses InstancedBoxes for all 50 facade windows to stay ultra-fast at 60fps.
 */
const HBlokCenterAtriumModel: React.FC<{ mats: SharedMaterialSet }> = ({ mats }) => {
  const charcoalMat = SHARED_CHARCOAL_MAT;
  const mullionMat = SHARED_MULLION_MAT;
  const disSignTex = useMemo(
    () => createFacultySignTexture('DİŞ HEKİMLİĞİ FAKÜLTESİ', 'AĞIZ VE DİŞ SAĞLIĞI MERKEZİ'),
    []
  );
  const height = 9.4;

  const { redFrames, whiteFrames, allGlass } = useMemo(() => {
    const floors = [1.4, 3.1, 4.8, 6.5, 8.2];
    const redWindowZs = [-5.1, -4.2, -3.3, 3.3, 4.2, 5.1];
    const whiteWindowZs = [-6.15, -2.35, 2.35, 6.15];
    const rf: [number, number, number][] = [];
    const wf: [number, number, number][] = [];
    const ag: [number, number, number][] = [];
    for (const fy of floors) {
      for (const wz of redWindowZs) {
        rf.push([-3.26, fy, wz]);
        ag.push([-3.29, fy, wz]);
      }
      for (const wz of whiteWindowZs) {
        wf.push([-3.26, fy, wz]);
        ag.push([-3.29, fy, wz]);
      }
    }
    return { redFrames: rf, whiteFrames: wf, allGlass: ag };
  }, []);

  return (
    <group>
      {/* Expansive light-stone campus forecourt & parking apron around H Blok */}
      <mesh position={[6, 0.05, 0]} material={mats.stoneTrim}>
        <boxGeometry args={[48, 0.1, 32]} />
      </mesh>

      {/* Central Crossbar Core (Red Brick main body) */}
      <mesh position={[0, height / 2, 0]} material={mats.brick}>
        <boxGeometry args={[6.4, height, 13.6]} />
      </mesh>

      {/* White Vertical Bays flanking the red sections & central glass atrium */}
      {[-6.15, -2.35, 2.35, 6.15].map((pz, i) => (
        <mesh key={`wb-${i}`} position={[0, height / 2, pz]} material={mats.stone}>
          <boxGeometry args={[6.46, height + 0.02, 1.05]} />
        </mesh>
      ))}

      {/* Charcoal Vertical Structural Piers separating every bay */}
      {[-5.65, -2.85, -1.85, 1.85, 2.85, 5.65].map((pz, i) => (
        <mesh key={`cp-${i}`} position={[-3.22, height / 2, pz]} material={charcoalMat}>
          <boxGeometry args={[0.24, height + 0.08, 0.28]} />
        </mesh>
      ))}

      {/* Charcoal Horizontal Floor Bands & Top Roof Trim */}
      {[2.25, 3.95, 5.65, 7.35, 9.2].map((hy, i) => (
        <mesh key={`ch-${i}`} position={[-3.22, hy, 0]} material={charcoalMat}>
          <boxGeometry args={[0.22, i === 4 ? 0.35 : 0.12, 13.7]} />
        </mesh>
      ))}

      {/* Batched 5-Story Crossbar Windows (50 windows in 3 draw calls!) */}
      <InstancedBoxes positions={redFrames} size={[0.08, 0.84, 0.64]} material={mats.stone} />
      <InstancedBoxes positions={whiteFrames} size={[0.08, 0.82, 0.6]} material={charcoalMat} />
      <InstancedBoxes positions={allGlass} size={[0.06, 0.62, 0.44]} material={mats.glass} />

      {/* Full-Height 5-Story Dark Curtain-Glass Atrium with Silver Mullion Grid */}
      <mesh position={[-3.26, height / 2 + 0.4, 0]} material={mats.glass}>
        <boxGeometry args={[0.14, height - 1.4, 3.45]} />
      </mesh>
      {/* Vertical mullions */}
      {[-1.15, -0.38, 0.38, 1.15].map((mz, i) => (
        <mesh key={`mv-${i}`} position={[-3.34, height / 2 + 0.4, mz]} material={mullionMat}>
          <boxGeometry args={[0.05, height - 1.5, 0.05]} />
        </mesh>
      ))}
      {/* Horizontal mullions */}
      {[2.6, 3.6, 4.6, 5.6, 6.6, 7.6, 8.6].map((my, i) => (
        <mesh key={`mh-${i}`} position={[-3.34, my, 0]} material={mullionMat}>
          <boxGeometry args={[0.05, 0.05, 3.45]} />
        </mesh>
      ))}

      {/* Diş Hekimliği Central Entrance Canopy + Crisp Signage + Entrance Steps */}
      <group position={[-4.55, 0, 0]}>
        <mesh position={[0, 2.15, 0]} castShadow material={charcoalMat}>
          <boxGeometry args={[2.7, 0.46, 4.7]} />
        </mesh>
        <mesh position={[0, 1.88, 0]} material={mats.stone}>
          <boxGeometry args={[2.6, 0.16, 4.55]} />
        </mesh>
        {/* Front fascia signage facing courtyard (-X) */}
        <mesh position={[-1.38, 2.15, 0]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[4.2, 0.42]} />
          <meshStandardMaterial map={disSignTex} roughness={0.4} />
        </mesh>
        <mesh position={[0.25, 0.95, 0]} material={mats.glass}>
          <boxGeometry args={[2.0, 1.85, 3.8]} />
        </mesh>
        {/* Entrance steps */}
        <mesh position={[-1.55, 0.18, 0]} receiveShadow material={mats.stoneTrim}>
          <boxGeometry args={[0.8, 0.36, 4.4]} />
        </mesh>
      </group>

      {/* Flat roof + rooftop HVAC chillers */}
      <mesh position={[0, height + 0.12, 0]} receiveShadow material={mats.roofWarm}>
        <boxGeometry args={[6.6, 0.24, 13.8]} />
      </mesh>
      {[-2.8, 0, 2.8].map((hz, i) => (
        <mesh key={i} position={[0, height + 0.72, hz]} castShadow material={mats.stoneTrim}>
          <boxGeometry args={[2.4, 0.95, 1.6]} />
        </mesh>
      ))}

      {/* Iconic Green H-Shaped Courtyard Lawn + Flanking Courtyard Lampposts */}
      <group position={[-8.6, 0.14, 0]}>
        <mesh position={[-1.4, 0, 0]} receiveShadow>
          <boxGeometry args={[0.9, 0.14, 4.6]} />
          <meshStandardMaterial color="#4e8438" roughness={0.9} />
        </mesh>
        <mesh position={[1.4, 0, 0]} receiveShadow>
          <boxGeometry args={[0.9, 0.14, 4.6]} />
          <meshStandardMaterial color="#4e8438" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0, 0]} receiveShadow>
          <boxGeometry args={[2.8, 0.14, 1.0]} />
          <meshStandardMaterial color="#4e8438" roughness={0.9} />
        </mesh>
        {/* Twin courtyard lampposts */}
        {[-4.2, 4.2].map((lz, i) => (
          <group key={i} position={[0.8, 0, lz]}>
            <mesh position={[0, 1.6, 0]}>
              <cylinderGeometry args={[0.05, 0.08, 3.2, 8]} />
              <meshStandardMaterial color="#2b313b" roughness={0.5} />
            </mesh>
            <mesh position={[0, 3.25, 0]}>
              <boxGeometry args={[0.55, 0.1, 0.18]} />
              <meshStandardMaterial color="#f5f5f5" emissive="#fff3d6" emissiveIntensity={0.4} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Adjacent 2-Story Crisp White-Roofed H-Shaped Preklinik / Morfoloji Building (East of H Blok — Photos 1 & 2!) */}
      <group position={[21.5, 0, -1.0]}>
        {/* Left & Right parallel wings */}
        {[-3.2, 3.2].map((wx, i) => (
          <group key={i} position={[wx, 0, 0]}>
            <mesh position={[0, 2.1, 0]} castShadow receiveShadow material={mats.brick}>
              <boxGeometry args={[3.4, 4.2, 11.4]} />
            </mesh>
            <mesh position={[0, 2.1, 0]} material={mats.stone}>
              <boxGeometry args={[3.5, 0.3, 11.5]} />
            </mesh>
            <mesh position={[0, 4.32, 0]} castShadow material={mats.roofWhite}>
              <boxGeometry args={[3.7, 0.32, 11.7]} />
            </mesh>
          </group>
        ))}
        {/* Center connector */}
        <mesh position={[0, 2.1, 0]} castShadow receiveShadow material={mats.stone}>
          <boxGeometry args={[3.8, 4.2, 4.4]} />
        </mesh>
        <mesh position={[0, 4.32, 0]} castShadow material={mats.roofWhite}>
          <boxGeometry args={[4.0, 0.32, 4.6]} />
        </mesh>
      </group>
    </group>
  );
};

/**
 * Yeni Merkezi Yemekhane (İlbay Vurdular) — Directly behind A Blok (İİBF)
 * Modeled after the uploaded aerial photo:
 *  - Left: Anthracite-grey tiled wing + projecting glossy black glass entrance tower with cylindrical revolving door
 *  - Right: Terracotta-brick ground floor with 4 triplets of tall narrow white-framed windows
 *           + recessed white colonnade gallery on 2nd floor + clean white hipped roof.
 */
const NewDiningHallModel: React.FC<{ mats: SharedMaterialSet }> = ({ mats }) => {
  const charcoalMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#4f4d4b', roughness: 0.72 }),
    []
  );
  const darkGlassMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#111a26',
        roughness: 0.14,
        metalness: 0.65,
      }),
    []
  );

  // 4 triplet window groups along the terracotta front facade
  const tripletCenters = [-4.2, -1.4, 1.4, 4.2];

  return (
    <group>
      {/* Paved light travertine forecourt apron */}
      <mesh position={[0, 0.06, 1.6]} receiveShadow material={mats.stoneTrim}>
        <boxGeometry args={[21.5, 0.12, 15.2]} />
      </mesh>

      {/* === 1. Left Anthracite Stone Wing === */}
      <group position={[-7.6, 0, -0.5]}>
        <mesh position={[0, 3.2, 0]} castShadow receiveShadow material={charcoalMat}>
          <boxGeometry args={[3.4, 6.4, 10.6]} />
        </mesh>
        {/* Ground floor 3 vertical windows */}
        {[-0.95, 0, 0.95].map((wx, i) => (
          <mesh key={i} position={[wx, 2.0, 5.34]} material={darkGlassMat}>
            <boxGeometry args={[0.45, 1.9, 0.1]} />
          </mesh>
        ))}
        {/* Upper floor recessed wide window bay */}
        <mesh position={[0, 4.75, 5.34]} material={darkGlassMat}>
          <boxGeometry args={[2.3, 1.65, 0.1]} />
        </mesh>
        <mesh position={[0, 6.5, 0]} material={mats.roofWhite}>
          <boxGeometry args={[3.6, 0.22, 10.8]} />
        </mesh>
      </group>

      {/* === 2. Projecting Glossy Black Mirror-Glass Entrance Atrium + Revolving Door === */}
      <group position={[-4.2, 0, 1.1]}>
        <mesh position={[0, 3.0, 0]} castShadow receiveShadow material={darkGlassMat}>
          <boxGeometry args={[3.6, 6.0, 8.8]} />
        </mesh>
        {/* Flat light roof over glass atrium */}
        <mesh position={[0, 6.1, 0]} material={mats.roofWhite}>
          <boxGeometry args={[3.7, 0.22, 8.9]} />
        </mesh>
        {/* Cylindrical glass revolving entrance vestibule at front (+Z) */}
        <mesh position={[0, 1.05, 4.55]} castShadow material={darkGlassMat}>
          <cylinderGeometry args={[0.92, 0.92, 2.0, 18]} />
        </mesh>
        <mesh position={[0, 2.1, 4.55]} material={charcoalMat}>
          <cylinderGeometry args={[0.98, 0.98, 0.16, 18]} />
        </mesh>
      </group>

      {/* === 3. Main Right Dining Hall Block (Terracotta Ground + White Upper Colonnade) === */}
      <group position={[3.3, 0, -0.4]}>
        {/* Ground floor terracotta-brick dining hall volume */}
        <mesh position={[0, 1.8, 0]} castShadow receiveShadow material={mats.brick}>
          <boxGeometry args={[12.4, 3.6, 10.4]} />
        </mesh>
        {/* Crisp white horizontal slab between ground terracotta and 2nd-floor loggia */}
        <mesh position={[0, 3.74, 0]} castShadow material={mats.stone}>
          <boxGeometry args={[12.7, 0.34, 10.7]} />
        </mesh>

        {/* 4 Triplets of Tall Narrow Windows with Crisp White Vertical & Horizontal Frames (+Z front) */}
        {tripletCenters.map((cx, gi) => (
          <group key={gi} position={[cx, 1.85, 5.24]}>
            {[-0.68, 0, 0.68].map((ox, wi) => (
              <group key={wi} position={[ox, 0, 0]}>
                {/* White outer frame */}
                <mesh material={mats.stone}>
                  <boxGeometry args={[0.52, 2.45, 0.1]} />
                </mesh>
                {/* Dark vertical window pane */}
                <mesh position={[0, 0, 0.04]} material={darkGlassMat}>
                  <boxGeometry args={[0.32, 2.1, 0.08]} />
                </mesh>
              </group>
            ))}
          </group>
        ))}

        {/* 2nd Floor Recessed Shaded Loggia Core */}
        <mesh position={[0, 5.15, -0.45]} castShadow receiveShadow material={mats.stoneTrim}>
          <boxGeometry args={[11.8, 2.6, 9.2]} />
        </mesh>
        {/* Recessed dark windows inside the upper loggia */}
        {[-4.4, -3.2, -1.6, -0.4, 1.2, 2.4, 4.0, 5.0].map((wx, i) => (
          <mesh key={i} position={[wx, 5.1, 4.18]} material={darkGlassMat}>
            <boxGeometry args={[0.45, 1.85, 0.1]} />
          </mesh>
        ))}

        {/* Bold White Upper Loggia Colonnade Piers & Top Fascia Band (Photo 1!) */}
        {[-5.95, -2.95, 0, 2.95, 5.95].map((px, i) => (
          <mesh key={i} position={[px, 5.05, 5.05]} castShadow material={mats.roofWhite}>
            <boxGeometry args={[0.72, 2.5, 0.55]} />
          </mesh>
        ))}
        {/* Thick crisp white upper fascia beam */}
        <mesh position={[0, 6.65, 0]} castShadow receiveShadow material={mats.roofWhite}>
          <boxGeometry args={[12.7, 0.95, 10.7]} />
        </mesh>

        {/* Clean White Hipped Metal Roof */}
        <group position={[0, 7.65, 0]} scale={[12.5, 1, 10.5]}>
          <mesh rotation={[0, Math.PI / 4, 0]} castShadow receiveShadow material={mats.roofWhite}>
            <coneGeometry args={[Math.SQRT1_2, 1.15, 4]} />
          </mesh>
        </group>
      </group>
    </group>
  );
};

// Shared baked soft ambient-occlusion contact shadow material (zero dynamic shadow-map GPU cost)
let cachedContactShadowMat: THREE.MeshBasicMaterial | null = null;
function getContactShadowMaterial(): THREE.MeshBasicMaterial {
  if (!cachedContactShadowMat) {
    cachedContactShadowMat = new THREE.MeshBasicMaterial({
      map: createSoftContactShadowTexture(),
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    });
  }
  return cachedContactShadowMat;
}

const CONTACT_SHADOW_SIZE: Record<BuildingArchetype, [number, number]> = {
  'ab-left': [27, 23],
  'ab-right': [27, 23],
  'side-faculty': [24, 22],
  'side-faculty-skylight': [24, 22],
  'entrance-star': [26, 28],
  'hblok-north-wing': [23, 14],
  'hblok-center': [28, 16],
  'hblok-south-wing': [23, 14],
  'new-dining': [26, 19],
};

/**
 * Interactive Clickable Building Wrapper with baked soft contact shadow & hover/selection ring
 */
export interface InteractiveBuildingProps {
  building: CampusBuilding;
  hovered: boolean;
  selected: boolean;
  onHover: (id: string | null) => void;
  onSelect: (building: CampusBuilding) => void;
}

export const InteractiveBuilding: React.FC<InteractiveBuildingProps> = React.memo(({
  building,
  hovered,
  selected,
  onHover,
  onSelect,
}) => {
  const mats = useBuildingMaterials(hovered, selected);
  const contactShadowMat = useMemo(() => getContactShadowMaterial(), []);
  const [shadowW, shadowD] = CONTACT_SHADOW_SIZE[building.archetype];

  const handlePointerOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    onHover(building.id);
    document.body.style.cursor = 'pointer';
  };

  const handlePointerOut = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    onHover(null);
    document.body.style.cursor = 'auto';
  };

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onSelect(building);
  };

  return (
    <group
      position={building.position}
      rotation={[0, building.rotationY ?? 0, 0]}
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
      onClick={handleClick}
    >
      {/* Performance-friendly baked soft ambient occlusion ground shadow */}
      <mesh
        position={[0, 0.03, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={contactShadowMat}
        raycast={() => {}}
      >
        <planeGeometry args={[shadowW, shadowD]} />
      </mesh>

      {/* Subtle architectural selection / hover ground halo */}
      {(hovered || selected) && (
        <mesh position={[0, 0.12, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry
            args={[building.highlightRadius - 0.55, building.highlightRadius, 48]}
          />
          <meshBasicMaterial
            color={selected ? COLORS.highlightBordo : COLORS.highlightNavy}
            transparent
            opacity={selected ? 0.85 : 0.55}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}

      {building.archetype === 'ab-left' && (
        <TwinCupolaWingModel side="left" mats={mats} />
      )}
      {building.archetype === 'ab-right' && (
        <TwinCupolaWingModel side="right" mats={mats} />
      )}
      {building.archetype === 'side-faculty' && (
        <DomedFacultyBlockModel mats={mats} />
      )}
      {building.archetype === 'side-faculty-skylight' && (
        <DomedFacultyBlockModel hasLinearSkylight mats={mats} />
      )}
      {building.archetype === 'entrance-star' && (
        <EntranceStarWingModel mats={mats} />
      )}
      {building.archetype === 'hblok-north-wing' && (
        <HBlokWingModel side="north" mats={mats} />
      )}
      {building.archetype === 'hblok-center' && (
        <HBlokCenterAtriumModel mats={mats} />
      )}
      {building.archetype === 'hblok-south-wing' && (
        <HBlokWingModel side="south" mats={mats} />
      )}
      {building.archetype === 'new-dining' && (
        <NewDiningHallModel mats={mats} />
      )}
    </group>
  );
});
