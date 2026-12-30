import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import {
  createCourtyardTileTexture,
  createPergolaSlatTexture,
  createTurkishFlagTexture,
} from '../../utils/textures';

/**
 * Historic Main Entrance Gate (1888 Bilecik Hükümet Konağı Baroque/Rococo White Marble Replica)
 * Directly visible at the foreground entrance of Photos 5 & 6 and far top of Photo 4!
 */
const HistoricEntranceGate: React.FC = () => {
  const stoneColor = '#f4f0e8';
  const accentColor = '#ddd6ca';
  const ironColor = '#1a2436';

  // True Baroque white marble archway with clean semicircular opening (XY plane extruded along Z)
  const archPortalGeo = useMemo(() => {
    const outerHalfW = 4.2;
    const totalH = 5.65;
    const archHalfW = 2.25;
    const springY = 2.65;

    const shape = new THREE.Shape();
    shape.moveTo(-outerHalfW, 0);
    shape.lineTo(-archHalfW, 0);
    shape.lineTo(-archHalfW, springY);
    shape.absarc(0, springY, archHalfW, Math.PI, 0, true);
    shape.lineTo(archHalfW, 0);
    shape.lineTo(outerHalfW, 0);
    shape.lineTo(outerHalfW, totalH);
    shape.lineTo(-outerHalfW, totalH);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 1.4,
      bevelEnabled: false,
      curveSegments: 24,
    });
    geo.translate(0, 0, -0.7);
    return geo;
  }, []);

  // Upward-curving Baroque pediment crest centered cleanly atop the portal
  const pedimentGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-2.7, 0);
    shape.absarc(0, -0.35, 2.75, Math.PI - 0.13, 0.13, true);
    shape.lineTo(2.7, 0);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 1.16,
      bevelEnabled: false,
      curveSegments: 24,
    });
    geo.translate(0, 0, -0.58);
    return geo;
  }, []);

  return (
    <group position={[0, 0, 58]}>
      {/* Main Solid White Marble Semicircular Archway */}
      <mesh geometry={archPortalGeo} castShadow receiveShadow>
        <meshStandardMaterial color={stoneColor} roughness={0.48} />
      </mesh>

      {/* Stepped Classical Cornice Moulding */}
      <mesh position={[0, 5.72, 0]} castShadow receiveShadow>
        <boxGeometry args={[9.0, 0.34, 1.72]} />
        <meshStandardMaterial color={stoneColor} roughness={0.46} />
      </mesh>
      <mesh position={[0, 5.44, 0]}>
        <boxGeometry args={[8.65, 0.18, 1.56]} />
        <meshStandardMaterial color={accentColor} roughness={0.52} />
      </mesh>

      {/* Front & Rear Classical Pilaster Reliefs Flanking the Arch */}
      {[-3.35, 3.35].map((px, idx) => (
        <group key={idx} position={[px, 0, 0]}>
          <mesh position={[0, 2.7, 0.74]} castShadow>
            <boxGeometry args={[1.15, 5.0, 0.18]} />
            <meshStandardMaterial color={accentColor} roughness={0.55} />
          </mesh>
          <mesh position={[0, 2.7, -0.74]} castShadow>
            <boxGeometry args={[1.15, 5.0, 0.18]} />
            <meshStandardMaterial color={accentColor} roughness={0.55} />
          </mesh>
          {/* Pier base plinth */}
          <mesh position={[0, 0.32, 0]} receiveShadow>
            <boxGeometry args={[1.95, 0.64, 1.75]} />
            <meshStandardMaterial color={accentColor} roughness={0.58} />
          </mesh>
          {/* Ornate finial urn atop left & right piers */}
          <mesh position={[0, 6.22, 0]} castShadow>
            <cylinderGeometry args={[0.22, 0.38, 0.68, 12]} />
            <meshStandardMaterial color={stoneColor} roughness={0.45} />
          </mesh>
          <mesh position={[0, 6.66, 0]}>
            <sphereGeometry args={[0.24, 12, 12]} />
            <meshStandardMaterial color={stoneColor} roughness={0.45} />
          </mesh>
        </group>
      ))}

      {/* Properly Oriented Upward Curved Baroque Pediment Crest */}
      <mesh geometry={pedimentGeo} position={[0, 5.88, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={stoneColor} roughness={0.46} />
      </mesh>
      {/* Central Crown Finial Urn */}
      <mesh position={[0, 8.5, 0]} castShadow>
        <cylinderGeometry args={[0.18, 0.34, 0.56, 12]} />
        <meshStandardMaterial color={stoneColor} roughness={0.45} />
      </mesh>
      <mesh position={[0, 8.9, 0]}>
        <sphereGeometry args={[0.22, 12, 12]} />
        <meshStandardMaterial color={stoneColor} roughness={0.45} />
      </mesh>

      {/* Burgundy BŞEÜ Emblem Medallion centered on Pediment Front & Back */}
      {[0.62, -0.62].map((mz, idx) => (
        <mesh key={idx} position={[0, 6.85, mz]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.52, 0.52, 0.12, 20]} />
          <meshStandardMaterial color="#7A1628" roughness={0.4} />
        </mesh>
      ))}

      {/* Twin Freestanding Tall White Marble Sentinel Columns Flanking Entrance (Photo 1 bottom-right!) */}
      {[-8.4, 8.4].map((sx, idx) => (
        <group key={`sentinel-${idx}`} position={[sx, 0, 0]}>
          <mesh position={[0, 0.35, 0]} receiveShadow>
            <boxGeometry args={[1.45, 0.7, 1.45]} />
            <meshStandardMaterial color={accentColor} roughness={0.58} />
          </mesh>
          <mesh position={[0, 2.35, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.05, 3.6, 1.05]} />
            <meshStandardMaterial color={stoneColor} roughness={0.48} />
          </mesh>
          <mesh position={[0, 4.25, 0]} castShadow>
            <boxGeometry args={[1.35, 0.28, 1.35]} />
            <meshStandardMaterial color={stoneColor} roughness={0.46} />
          </mesh>
          <mesh position={[0, 4.65, 0]} castShadow>
            <cylinderGeometry args={[0.18, 0.32, 0.55, 10]} />
            <meshStandardMaterial color={stoneColor} roughness={0.45} />
          </mesh>
          <mesh position={[0, 5.0, 0]}>
            <sphereGeometry args={[0.2, 10, 10]} />
            <meshStandardMaterial color={stoneColor} roughness={0.45} />
          </mesh>
        </group>
      ))}

      {/* Wrought-Iron Railings linking Central Arch to Sentinel Columns */}
      {[-6.2, 6.2].map((rx, idx) => (
        <group key={`rail-${idx}`} position={[rx, 0, 0]}>
          <mesh position={[0, 0.55, 0]} receiveShadow>
            <boxGeometry args={[3.4, 1.1, 0.42]} />
            <meshStandardMaterial color={accentColor} roughness={0.62} />
          </mesh>
          <mesh position={[0, 1.75, 0]}>
            <boxGeometry args={[3.4, 1.3, 0.1]} />
            <meshStandardMaterial color={ironColor} roughness={0.45} metalness={0.45} />
          </mesh>
        </group>
      ))}

      {/* Flanking Campus Perimeter Stone Wall & Iron Fence */}
      {[-18, -28, -38, 18, 28, 38].map((wx, i) => (
        <mesh key={`pier-${i}`} position={[wx, 1.45, 0]} castShadow>
          <boxGeometry args={[0.9, 2.9, 0.9]} />
          <meshStandardMaterial color={stoneColor} roughness={0.55} />
        </mesh>
      ))}
      {[-25, 25].map((sx, i) => (
        <group key={`wall-${i}`} position={[sx, 0, 0]}>
          <mesh position={[0, 0.65, 0]} receiveShadow>
            <boxGeometry args={[31, 1.3, 0.45]} />
            <meshStandardMaterial color={accentColor} roughness={0.65} />
          </mesh>
          <mesh position={[0, 1.85, 0]}>
            <boxGeometry args={[31, 1.0, 0.12]} />
            <meshStandardMaterial color={ironColor} roughness={0.5} metalness={0.4} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

/**
 * İlbay Vurdular Merkezi Yemekhanesi / Öğrenci Merkezi
 * Iconic low flat-roofed square pavilion sitting dead-center on the main axis
 * right between the entrance boulevard and the terraced lawn (Photos 4, 5, 6!).
 */
const CentralDiningPavilion: React.FC = () => {
  return (
    <group position={[0, 0, 17]}>
      {/* Main low wide travertine volume */}
      <mesh position={[0, 1.9, 0]} castShadow receiveShadow>
        <boxGeometry args={[17.2, 3.8, 12.6]} />
        <meshStandardMaterial color="#ece8e0" roughness={0.58} />
      </mesh>
      {/* Front full-width dark glass arcade */}
      <mesh position={[0, 1.65, 6.34]}>
        <boxGeometry args={[14.8, 2.8, 0.14]} />
        <meshStandardMaterial color="#1a2c4a" roughness={0.22} metalness={0.5} />
      </mesh>
      {/* Crisp white facade columns */}
      {[-6.5, -3.9, -1.3, 1.3, 3.9, 6.5].map((cx, i) => (
        <mesh key={i} position={[cx, 1.85, 6.45]} castShadow>
          <boxGeometry args={[0.38, 3.6, 0.34]} />
          <meshStandardMaterial color="#f5f3ef" roughness={0.5} />
        </mesh>
      ))}
      {/* Flat light roof with signature central square skylight well (Photo 4!) */}
      <mesh position={[0, 3.88, 0]} receiveShadow>
        <boxGeometry args={[17.6, 0.24, 13.0]} />
        <meshStandardMaterial color="#f2efe8" roughness={0.55} />
      </mesh>
      <mesh position={[0, 4.12, 0]} castShadow>
        <boxGeometry args={[3.4, 0.42, 3.4]} />
        <meshStandardMaterial color="#cfdbe8" roughness={0.2} metalness={0.25} />
      </mesh>

      {/* Grand Wide Ceremonial Staircase rising behind the pavilion toward the terraced plaza (Photo 2!) */}
      {[0, 1, 2, 3, 4].map((step) => (
        <mesh
          key={step}
          position={[0, 0.14 + step * 0.18, -7.2 - step * 0.72]}
          receiveShadow
        >
          <boxGeometry args={[12.5 - step * 0.4, 0.18, 0.8]} />
          <meshStandardMaterial color="#e0dbd2" roughness={0.72} />
        </mesh>
      ))}

      {/* Charming Octagonal Wooden Gazebo (Kamelya) tucked on the east flank (Photo 4 & Photo 6!) */}
      <group position={[14.2, 0, -1.2]}>
        <mesh position={[0, 0.2, 0]} receiveShadow>
          <cylinderGeometry args={[3.1, 3.3, 0.4, 8]} />
          <meshStandardMaterial color="#d8d1c5" roughness={0.75} />
        </mesh>
        <mesh position={[0, 2.55, 0]} castShadow>
          <coneGeometry args={[3.6, 1.5, 8]} />
          <meshStandardMaterial color="#6d4c3d" roughness={0.75} />
        </mesh>
        {[0, 1, 2, 3, 4, 5, 6, 7].map((p) => {
          const a = (p * Math.PI) / 4;
          return (
            <mesh key={p} position={[Math.cos(a) * 2.5, 1.15, Math.sin(a) * 2.5]}>
              <cylinderGeometry args={[0.09, 0.09, 1.9, 6]} />
              <meshStandardMaterial color="#4e372c" roughness={0.7} />
            </mesh>
          );
        })}
      </group>
    </group>
  );
};

/**
 * BŞEÜ Kampüs Camii — Directly behind B Blok (İlahiyat Fakültesi)
 * Modeled after the uploaded photo:
 *  - Warm travertine cream square prayer hall with 3 tiers of windows (top tier arched in white frames)
 *  - Central brown-brick panel flanked by white Seljuk geometric lattice strips
 *  - 4 brown-brick corner towers topped with white stone collars, dark ribbed domes & golden finials
 *  - Broad terracotta-red hipped tile roof with crisp white overhanging eaves
 *  - Square brown-brick minaret with white şerefe balcony, 4-columned white lantern & dark dome
 */
const CampusMosque: React.FC = () => {
  const stoneColor = '#dcd5c8';
  const whiteColor = '#f4f1ea';
  const brickColor = '#7c4c3d';
  const roofTileColor = '#9b4234';
  const domeDarkColor = '#323c4a';
  const glassColor = '#1c2b40';
  const goldColor = '#d4af37';

  const cornerOffsets: [number, number][] = [
    [-6.3, -6.3],
    [6.3, -6.3],
    [-6.3, 6.3],
    [6.3, 6.3],
  ];

  // Window bay X/Z coordinates on each face
  const windowXs = [-4.2, -2.9, 2.9, 4.2];

  return (
    <group position={[13.5, 1.44, -66]}>
      {/* Clean stone courtyard apron */}
      <mesh position={[0, 0.06, 0]} receiveShadow>
        <boxGeometry args={[18.2, 0.12, 18.2]} />
        <meshStandardMaterial color="#d5cec2" roughness={0.85} />
      </mesh>

      {/* Main Warm Cream Travertine Prayer Hall Body */}
      <mesh position={[0, 3.6, 0]} castShadow receiveShadow>
        <boxGeometry args={[12.8, 7.2, 12.8]} />
        <meshStandardMaterial color={stoneColor} roughness={0.68} />
      </mesh>

      {/* Crisp White Overhanging Roof Cornice Eaves */}
      <mesh position={[0, 7.35, 0]} castShadow>
        <boxGeometry args={[13.8, 0.36, 13.8]} />
        <meshStandardMaterial color={whiteColor} roughness={0.5} />
      </mesh>

      {/* Broad Terracotta-Red Pyramidal Hipped Tile Roof */}
      <group position={[0, 8.8, 0]} scale={[13.6, 1, 13.6]}>
        <mesh rotation={[0, Math.PI / 4, 0]} castShadow receiveShadow>
          <coneGeometry args={[Math.SQRT1_2, 2.65, 4]} />
          <meshStandardMaterial color={roofTileColor} roughness={0.76} />
        </mesh>
      </group>

      {/* Facade Windows & Seljuk Lattice + Brick Center Accent on All 4 Sides */}
      {[0, 1, 2, 3].map((sideIdx) => (
        <group key={sideIdx} rotation={[0, (sideIdx * Math.PI) / 2, 0]}>
          {/* Center brown-brick vertical panel flanked by white Seljuk geometric lattice strips */}
          <mesh position={[0, 3.6, 6.44]}>
            <boxGeometry args={[1.4, 6.9, 0.14]} />
            <meshStandardMaterial color={brickColor} roughness={0.75} />
          </mesh>
          {[-1.12, 1.12].map((lx, li) => (
            <mesh key={li} position={[lx, 3.6, 6.46]}>
              <boxGeometry args={[0.72, 6.9, 0.16]} />
              <meshStandardMaterial color={whiteColor} roughness={0.55} />
            </mesh>
          ))}

          {/* 3-Tier Rhythmic Window Bays */}
          {windowXs.map((wx, wi) => (
            <group key={wi} position={[wx, 0, 6.43]}>
              {/* Bottom compact rectangular window */}
              <mesh position={[0, 1.15, 0]}>
                <boxGeometry args={[0.68, 0.95, 0.08]} />
                <meshStandardMaterial color={glassColor} roughness={0.22} metalness={0.45} />
              </mesh>
              {/* Middle tall vertical window */}
              <mesh position={[0, 3.45, 0]}>
                <boxGeometry args={[0.68, 2.35, 0.08]} />
                <meshStandardMaterial color={glassColor} roughness={0.22} metalness={0.45} />
              </mesh>
              {/* Top arched window framed in crisp white */}
              <mesh position={[0, 5.75, -0.01]}>
                <boxGeometry args={[0.88, 1.15, 0.08]} />
                <meshStandardMaterial color={whiteColor} roughness={0.5} />
              </mesh>
              <mesh position={[0, 5.75, 0.02]}>
                <boxGeometry args={[0.62, 0.92, 0.08]} />
                <meshStandardMaterial color={glassColor} roughness={0.22} metalness={0.45} />
              </mesh>
              <mesh position={[0, 6.22, 0.02]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.31, 0.31, 0.08, 12]} />
                <meshStandardMaterial color={glassColor} roughness={0.22} metalness={0.45} />
              </mesh>
            </group>
          ))}
        </group>
      ))}

      {/* 4 Iconic Brown-Brick Corner Towers with White Collars & Dark Ribbed Domes */}
      {cornerOffsets.map(([cx, cz], i) => (
        <group key={i} position={[cx, 0, cz]}>
          <mesh position={[0, 4.2, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.15, 8.4, 2.15]} />
            <meshStandardMaterial color={brickColor} roughness={0.75} />
          </mesh>
          {/* White carved collar band */}
          <mesh position={[0, 8.2, 0]} castShadow>
            <boxGeometry args={[2.32, 0.55, 2.32]} />
            <meshStandardMaterial color={whiteColor} roughness={0.5} />
          </mesh>
          {/* Dark ribbed corner dome */}
          <mesh position={[0, 8.5, 0]} scale={[1, 0.72, 1]} castShadow>
            <sphereGeometry args={[0.88, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color={domeDarkColor} roughness={0.4} metalness={0.3} />
          </mesh>
          {/* Golden finial (alem) */}
          <mesh position={[0, 9.3, 0]}>
            <cylinderGeometry args={[0.03, 0.06, 0.45, 8]} />
            <meshStandardMaterial color={goldColor} roughness={0.28} metalness={0.75} />
          </mesh>
        </group>
      ))}

      {/* Signature Square Brick Minaret with White Şerefe, 4-Column Lantern & Dark Dome */}
      <group position={[-4.2, 0, -6.5]}>
        <mesh position={[0, 5.2, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.1, 10.4, 2.1]} />
          <meshStandardMaterial color={brickColor} roughness={0.75} />
        </mesh>
        {/* White balcony (şerefe) */}
        <mesh position={[0, 10.55, 0]} castShadow>
          <boxGeometry args={[2.55, 0.55, 2.55]} />
          <meshStandardMaterial color={whiteColor} roughness={0.5} />
        </mesh>
        {/* 4 White slender lantern posts */}
        {[
          [-0.85, -0.85],
          [0.85, -0.85],
          [-0.85, 0.85],
          [0.85, 0.85],
        ].map(([px, pz], pi) => (
          <mesh key={pi} position={[px, 11.6, pz]} castShadow>
            <boxGeometry args={[0.2, 1.65, 0.2]} />
            <meshStandardMaterial color={whiteColor} roughness={0.5} />
          </mesh>
        ))}
        {/* Lantern cornice cap */}
        <mesh position={[0, 12.5, 0]} castShadow>
          <boxGeometry args={[2.35, 0.28, 2.35]} />
          <meshStandardMaterial color={whiteColor} roughness={0.5} />
        </mesh>
        {/* Minaret dark dome + golden spire */}
        <mesh position={[0, 12.64, 0]} scale={[1, 0.9, 1]} castShadow>
          <sphereGeometry args={[0.85, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color={domeDarkColor} roughness={0.38} metalness={0.32} />
        </mesh>
        <mesh position={[0, 13.7, 0]}>
          <cylinderGeometry args={[0.03, 0.06, 0.65, 8]} />
          <meshStandardMaterial color={goldColor} roughness={0.28} metalness={0.75} />
        </mesh>
      </group>
    </group>
  );
};

/**
 * Giant Ceremonial Turkish Flagpole (Türk Bayrağı) inside the Iconic Triangular Marble Plinth
 * Static sculpted wind-ripple geometry baked once (zero per-frame CPU overhead!).
 */
const CeremonialFlagpole: React.FC = () => {
  const flagTex = useMemo(() => createTurkishFlagTexture(), []);

  // Bake a graceful static wind ripple once into the flag geometry (0ms per-frame cost!)
  const flagGeo = useMemo(() => {
    const geo = new THREE.PlaneGeometry(5.4, 3.5, 12, 4);
    geo.translate(2.7, 0, 0);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const waveFactor = x / 5.4;
      const z =
        Math.sin(x * 1.25) * 0.28 * waveFactor +
        Math.cos(y * 0.9) * 0.06 * waveFactor;
      pos.setZ(i, z);
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
    return geo;
  }, []);

  // Exact isosceles triangle pointing South (+Z)
  const { outerTriGeo, bedTriGeo, innerPadGeo, railVertices } = useMemo(() => {
    const makeTri = (halfBase: number, zTop: number, zTip: number, height: number) => {
      const shape = new THREE.Shape();
      shape.moveTo(-halfBase, -zTop);
      shape.lineTo(halfBase, -zTop);
      shape.lineTo(0, -zTip);
      shape.closePath();
      const geo = new THREE.ExtrudeGeometry(shape, { depth: height, bevelEnabled: false });
      geo.rotateX(-Math.PI / 2);
      return geo;
    };

    return {
      outerTriGeo: makeTri(4.3, -4.1, 4.7, 0.56),
      bedTriGeo: makeTri(3.55, -3.55, 3.85, 0.48),
      innerPadGeo: makeTri(1.95, -2.0, 2.25, 0.54),
      railVertices: [
        [-4.1, -3.95],
        [4.1, -3.95],
        [0, 4.45],
      ] as [number, number][],
    };
  }, []);

  const railEdges = useMemo(() => {
    return [0, 1, 2].map((i) => {
      const [x1, z1] = railVertices[i];
      const [x2, z2] = railVertices[(i + 1) % 3];
      const len = Math.hypot(x2 - x1, z2 - z1);
      const midX = (x1 + x2) / 2;
      const midZ = (z1 + z2) / 2;
      const yaw = Math.atan2(x2 - x1, z2 - z1);
      return { midX, midZ, len, yaw };
    });
  }, [railVertices]);

  return (
    <group position={[0, 0.62, -1.8]}>
      {/* Outer White Stone Triangular Curb */}
      <mesh geometry={outerTriGeo}>
        <meshStandardMaterial color="#e7e2da" roughness={0.65} />
      </mesh>
      {/* Recessed Green Triangular Planter Bed */}
      <mesh geometry={bedTriGeo} position={[0, 0.12, 0]}>
        <meshStandardMaterial color="#4c7838" roughness={0.9} />
      </mesh>
      {/* Inner Crisp White Marble Triangular Pedestal */}
      <mesh geometry={innerPadGeo} position={[0, 0.14, 0]}>
        <meshStandardMaterial color="#f2efe9" roughness={0.52} />
      </mesh>

      {/* Low Dark-Iron Perimeter Railing */}
      {railEdges.map((edge, idx) => (
        <mesh
          key={idx}
          position={[edge.midX, 0.76, edge.midZ]}
          rotation={[0, edge.yaw, 0]}
        >
          <boxGeometry args={[0.08, 0.08, edge.len]} />
          <meshStandardMaterial color="#252c38" roughness={0.45} metalness={0.4} />
        </mesh>
      ))}

      {/* Tall Tapered White Ceremonial Mast */}
      <mesh position={[0, 11.4, -0.2]}>
        <cylinderGeometry args={[0.11, 0.25, 21.8, 10]} />
        <meshStandardMaterial color="#f5f5f7" roughness={0.32} metalness={0.32} />
      </mesh>
      {/* Golden Mast Finial */}
      <mesh position={[0, 22.4, -0.2]}>
        <sphereGeometry args={[0.24, 10, 10]} />
        <meshStandardMaterial color="#d4af37" roughness={0.25} metalness={0.75} />
      </mesh>

      {/* Static Sculpted Turkish Flag */}
      <mesh
        geometry={flagGeo}
        position={[0.12, 20.2, -0.2]}
        rotation={[0, -0.35, 0]}
      >
        <meshStandardMaterial
          map={flagTex}
          side={THREE.DoubleSide}
          roughness={0.55}
        />
      </mesh>
    </group>
  );
};

/**
 * Lightweight Modular Pergola Bay (only 5 meshes per bay instead of 16!)
 * Uses a crisp transparent slatted texture for open louver bays.
 */
const PergolaBay: React.FC<{
  position: [number, number, number];
  rotY: number;
  slatted: boolean;
  slatMat: THREE.MeshStandardMaterial;
  solidMat: THREE.MeshStandardMaterial;
  postMat: THREE.MeshStandardMaterial;
}> = ({ position, rotY, slatted, slatMat, solidMat, postMat }) => {
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      {slatted ? (
        <mesh position={[0, 2.12, 0]} rotation={[-Math.PI / 2, 0, 0]} material={slatMat}>
          <planeGeometry args={[2.8, 2.65]} />
        </mesh>
      ) : (
        <mesh position={[0, 2.12, 0]} material={solidMat}>
          <boxGeometry args={[2.8, 0.1, 2.65]} />
        </mesh>
      )}
      {[
        [-1.22, -1.16],
        [1.22, -1.16],
        [-1.22, 1.16],
        [1.22, 1.16],
      ].map(([px, pz], pi) => (
        <mesh key={pi} position={[px, 1.04, pz]} material={postMat}>
          <boxGeometry args={[0.09, 2.08, 0.09]} />
        </mesh>
      ))}
    </group>
  );
};

/**
 * Clean, High-FPS Revised BŞEÜ MERKEZ TÖREN MEYDANI
 * Preserves every iconic BŞEÜ landmark (shield lawn, V-pergolas, triangular flagpole,
 * framed checkerboard V-paths, crisp white-wall grass terraces & disc lamps) at ultra-low draw calls!
 */
const TerracedPlazaAndPergolas: React.FC = () => {
  const { plazaTileTex, pathTileTex, slatMat, solidMat, postMat, curbMat, grassEvenMat, grassOddMat } =
    useMemo(() => {
      const pTex = createCourtyardTileTexture();
      pTex.repeat.set(0.32, 0.32);

      const dTex = createCourtyardTileTexture();
      dTex.repeat.set(1.2, 6.5);

      const sTex = createPergolaSlatTexture();

      return {
        plazaTileTex: pTex,
        pathTileTex: dTex,
        slatMat: new THREE.MeshStandardMaterial({
          map: sTex,
          transparent: true,
          alphaTest: 0.25,
          side: THREE.DoubleSide,
          roughness: 0.65,
        }),
        solidMat: new THREE.MeshStandardMaterial({ color: '#c99b7a', roughness: 0.74 }),
        postMat: new THREE.MeshStandardMaterial({ color: '#3a2d2b', roughness: 0.58 }),
        curbMat: new THREE.MeshStandardMaterial({ color: '#f0ece4', roughness: 0.62 }),
        grassEvenMat: new THREE.MeshStandardMaterial({ color: '#54863e', roughness: 0.9 }),
        grassOddMat: new THREE.MeshStandardMaterial({ color: '#497835', roughness: 0.9 }),
      };
    }, []);

  // Exact 5-sided Shield / Pentagon Central Green Lawn
  const { shieldCurbGeo, shieldGrassGeo } = useMemo(() => {
    const makeShield = (scale: number, h: number) => {
      const shape = new THREE.Shape();
      shape.moveTo(-4.1 * scale, 4.5 * scale);
      shape.lineTo(4.1 * scale, 4.5 * scale);
      shape.lineTo(4.5 * scale, -0.7 * scale);
      shape.lineTo(0, -4.6 * scale);
      shape.lineTo(-4.5 * scale, -0.7 * scale);
      shape.closePath();
      const geo = new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false });
      geo.rotateX(-Math.PI / 2);
      return geo;
    };
    return {
      shieldCurbGeo: makeShield(1.0, 0.34),
      shieldGrassGeo: makeShield(0.92, 0.36),
    };
  }, []);

  // Trapezoidal Checkerboard Pergola Plaza Deck
  const pergolaDeckGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-12.6, 21.4);
    shape.lineTo(12.6, 21.4);
    shape.lineTo(12.6, 13.8);
    shape.lineTo(7.4, 7.6);
    shape.lineTo(-7.4, 7.6);
    shape.lineTo(-12.6, 13.8);
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.24, bevelEnabled: false });
    geo.rotateX(-Math.PI / 2);
    return geo;
  }, []);

  // 5 Clean Alternating Pergola Bays per Side (Solid Tan + Slatted Louver)
  const leftArcade: { pos: [number, number, number]; rotY: number; slatted: boolean }[] = [
    { pos: [-10.0, 1.54, -19.8], rotY: 0.04, slatted: false },
    { pos: [-9.7, 1.54, -17.1], rotY: 0.12, slatted: true },
    { pos: [-9.1, 1.54, -14.4], rotY: 0.24, slatted: false },
    { pos: [-7.9, 1.54, -11.9], rotY: 0.42, slatted: true },
    { pos: [-6.3, 1.54, -9.7], rotY: 0.56, slatted: false },
  ];

  const rightArcade = leftArcade.map((bay) => ({
    pos: [-bay.pos[0], bay.pos[1], bay.pos[2]] as [number, number, number],
    rotY: -bay.rotY,
    slatted: bay.slatted,
  }));

  const frontTiers = [0, 1, 2, 3];
  const sideTiers = [0, 1, 2, 3];

  const lampPositions: [number, number, number][] = [
    [-5.2, 1.54, -20.8],
    [5.2, 1.54, -20.8],
    [-6.8, 1.54, -14.4],
    [6.8, 1.54, -14.4],
    [-7.2, 1.05, -5.2],
    [7.2, 1.05, -5.2],
  ];

  return (
    <group>
      {/* === 1. Upper A-B Blok Light-Stone Promenade + Clean Left/Right Retaining Walls === */}
      <mesh position={[0, 1.46, -24.2]}>
        <boxGeometry args={[46.5, 0.24, 6.0]} />
        <meshStandardMaterial color="#e0dad0" roughness={0.78} />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={`ret-${side}`}>
          <mesh position={[side * 17.8, 0.85, -21.2]} material={curbMat}>
            <boxGeometry args={[10.8, 1.48, 0.36]} />
          </mesh>
          <mesh position={[side * 17.8, 1.98, -21.15]}>
            <boxGeometry args={[10.6, 0.08, 0.08]} />
            <meshStandardMaterial color="#7A1628" roughness={0.5} />
          </mesh>
        </group>
      ))}

      {/* === 2. Main Framed Checkerboard Pergola Plaza Deck === */}
      <mesh geometry={pergolaDeckGeo} position={[0, 1.3, 0]}>
        <meshStandardMaterial map={plazaTileTex} roughness={0.82} />
      </mesh>

      {/* === 3. Iconic 5-Sided Shield Central Green Lawn === */}
      <group position={[0, 1.54, -15.4]}>
        <mesh geometry={shieldCurbGeo}>
          <meshStandardMaterial color="#d2ccc2" roughness={0.72} />
        </mesh>
        <mesh geometry={shieldGrassGeo} position={[0, 0.03, 0]} material={grassEvenMat} />
        <mesh position={[-1.3, 0.82, 2.0]}>
          <dodecahedronGeometry args={[0.7, 0]} />
          <meshStandardMaterial color="#b9a568" roughness={0.92} flatShading />
        </mesh>
      </group>

      {/* === 4. Lightweight Sweeping V-Chevron Pergola Arcades === */}
      {[...leftArcade, ...rightArcade].map((bay, idx) => (
        <PergolaBay
          key={`arcade-${idx}`}
          position={bay.pos}
          rotY={bay.rotY}
          slatted={bay.slatted}
          slatMat={slatMat}
          solidMat={solidMat}
          postMat={postMat}
        />
      ))}

      {/* === 5. Radiating V/X Checkerboard Promenade Pathways === */}
      {[-1, 1].map((side) => (
        <group key={`vpath-${side}`}>
          <mesh position={[side * 5.8, 0.86, 0.6]} rotation={[0.072, -side * 0.24, 0]}>
            <boxGeometry args={[3.4, 0.14, 19.6]} />
            <meshStandardMaterial map={pathTileTex} roughness={0.82} />
          </mesh>
          <mesh position={[side * 14.5, 0.72, 0.2]} rotation={[0.04, -side * 0.62, 0]}>
            <boxGeometry args={[2.8, 0.14, 17.5]} />
            <meshStandardMaterial map={pathTileTex} roughness={0.82} />
          </mesh>
        </group>
      ))}

      {/* === 6. Clean 4-Tier White-Retaining-Wall Grass Terraces === */}
      {[-1, 1].map((side) => (
        <group key={`front-quad-${side}`}>
          {frontTiers.map((tier) => {
            const z = 7.4 - tier * 3.1;
            const y = 0.2 + tier * 0.22;
            const innerX = 5.6 + (3 - tier) * 0.75;
            const outerX = 21.0;
            const w = outerX - innerX;
            const cx = side * (innerX + w / 2);
            return (
              <group key={tier}>
                <mesh position={[cx, y + 0.06, z + 1.4]} material={curbMat}>
                  <boxGeometry args={[w, 0.24, 0.28]} />
                </mesh>
                <mesh
                  position={[cx, y, z]}
                  material={tier % 2 === 0 ? grassEvenMat : grassOddMat}
                >
                  <boxGeometry args={[w - 0.1, 0.18, 2.75]} />
                </mesh>
              </group>
            );
          })}
        </group>
      ))}

      {[-1, 1].map((side) => (
        <group key={`side-quad-${side}`}>
          {sideTiers.map((tier) => {
            const z = -7.8 - tier * 3.2;
            const y = 0.56 + tier * 0.22;
            const cx = side * 18.0;
            return (
              <group key={tier}>
                <mesh position={[cx, y + 0.06, z + 1.45]} material={curbMat}>
                  <boxGeometry args={[7.2, 0.24, 0.28]} />
                </mesh>
                <mesh
                  position={[cx, y, z]}
                  material={tier % 2 === 0 ? grassEvenMat : grassOddMat}
                >
                  <boxGeometry args={[7.0, 0.18, 2.85]} />
                </mesh>
              </group>
            );
          })}
        </group>
      ))}

      {/* === 7. Sleek Plaza Disc-Head Street Lamps (6 poles) === */}
      {lampPositions.map((pos, idx) => (
        <group key={idx} position={pos}>
          <mesh position={[0, 2.1, 0]} material={postMat}>
            <cylinderGeometry args={[0.055, 0.085, 4.2, 6]} />
          </mesh>
          <mesh position={[0, 4.22, 0]}>
            <cylinderGeometry args={[0.4, 0.3, 0.12, 10]} />
            <meshStandardMaterial color="#8d99a8" roughness={0.35} metalness={0.45} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

/**
 * Instanced Low-Poly Bilecik Pine Forest & Courtyard Trees + Parked Cars
 * Uses InstancedMesh so 350+ stylized trees render in just 2 draw calls!
 */
const CampusGreeneryAndVehicles: React.FC = () => {
  const trunkRef = useRef<THREE.InstancedMesh>(null);
  const pineLowerRef = useRef<THREE.InstancedMesh>(null);
  const pineUpperRef = useRef<THREE.InstancedMesh>(null);
  const shrubRef = useRef<THREE.InstancedMesh>(null);
  const carRef = useRef<THREE.InstancedMesh>(null);

  const treeData = useMemo(() => {
    // Deterministic pseudo-random generator for stable layout across reloads
    let seed = 4211;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    const pines: { x: number; y: number; z: number; s: number }[] = [];

    // Dense Bilecik pine forest flanking WEST (-X) of the campus (Photos 2, 4, 6)
    for (let i = 0; i < 120; i++) {
      const x = -48 - rand() * 38;
      const z = -55 + rand() * 82;
      // Leave clear zone for KYK Yurdu (-56, 34)
      if (Math.hypot(x - -56, z - 34) < 18) continue;
      pines.push({ x, y: 0, z, s: 0.78 + rand() * 0.65 });
    }

    // Dense pine forest flanking EAST (+X) of entrance (south of Sports Hall & Health Campus)
    for (let i = 0; i < 95; i++) {
      const x = 44 + rand() * 52;
      const z = 34 + rand() * 22;
      pines.push({ x, y: 0, z, s: 0.8 + rand() * 0.68 });
    }

    // North-west & north-east background tree clusters behind Yemekhane & Cami (skipping H Blok NE zone)
    for (let i = 0; i < 60; i++) {
      const x = -68 + rand() * 136;
      const z = -76 - rand() * 6;
      if (Math.abs(x) < 28 && z > -78) continue;
      if (x > 38) continue;
      pines.push({ x, y: 1.45, z, s: 0.75 + rand() * 0.7 });
    }

    // Front avenue flanking cypress row along Fatih Sultan Mehmet Bulvarı
    for (let x = -44; x <= 44; x += 4.5) {
      if (Math.abs(x) < 8) continue;
      pines.push({ x, y: 0, z: 61.5, s: 0.58 + rand() * 0.18 });
    }

    // Entrance avenue median shrubs (terrace saplings are placed precisely inside TerracedPlazaAndPergolas)
    const shrubs: { x: number; y: number; z: number; s: number }[] = [];
    for (let z = 27; z <= 52; z += 3.5) {
      if (Math.abs(z - 39) < 4) continue; // space for fountain
      shrubs.push({ x: 0, y: 0.25, z, s: 0.55 });
    }

    // Stylized low-poly parked cars in side parking bays (visible in Photo 2 & Photo 4!)
    const cars: { x: number; y: number; z: number; rot: number; color: string }[] = [];
    const carPalette = ['#f2f4f8', '#1b2e4d', '#8c1d32', '#64748b', '#cbd5e1', '#334155'];
    // West parking bay beside C Blok (Photo 2 left)
    for (let i = 0; i < 8; i++) {
      cars.push({
        x: -44.2,
        y: 0.38,
        z: 10 - i * 2.5,
        rot: Math.PI / 2,
        color: carPalette[i % carPalette.length],
      });
    }
    // North-west parking bay behind D Blok on Upper North Plateau (Photo 4 bottom-right)
    for (let i = 0; i < 7; i++) {
      cars.push({
        x: -36 + i * 2.4,
        y: 1.82,
        z: -41.5,
        rot: 0,
        color: carPalette[(i + 2) % carPalette.length],
      });
    }
    // East parking bay beside F Blok
    for (let i = 0; i < 6; i++) {
      cars.push({
        x: 44.2,
        y: 0.38,
        z: 8 - i * 2.5,
        rot: -Math.PI / 2,
        color: carPalette[(i + 1) % carPalette.length],
      });
    }

    return { pines, shrubs, cars };
  }, []);

  useEffect(() => {
    const dummy = new THREE.Object3D();

    treeData.pines.forEach((t, i) => {
      dummy.position.set(t.x, t.y + 0.85 * t.s, t.z);
      dummy.scale.set(t.s, t.s, t.s);
      dummy.rotation.set(0, i * 1.1, 0);
      dummy.updateMatrix();
      trunkRef.current?.setMatrixAt(i, dummy.matrix);

      dummy.position.set(t.x, t.y + 2.4 * t.s, t.z);
      dummy.updateMatrix();
      pineLowerRef.current?.setMatrixAt(i, dummy.matrix);

      dummy.position.set(t.x, t.y + 3.8 * t.s, t.z);
      dummy.updateMatrix();
      pineUpperRef.current?.setMatrixAt(i, dummy.matrix);
    });
    if (trunkRef.current) trunkRef.current.instanceMatrix.needsUpdate = true;
    if (pineLowerRef.current) pineLowerRef.current.instanceMatrix.needsUpdate = true;
    if (pineUpperRef.current) pineUpperRef.current.instanceMatrix.needsUpdate = true;

    treeData.shrubs.forEach((s, i) => {
      dummy.position.set(s.x, s.y + 0.45 * s.s, s.z);
      dummy.scale.set(s.s, s.s * 1.15, s.s);
      dummy.rotation.set(0, i * 0.7, 0);
      dummy.updateMatrix();
      shrubRef.current?.setMatrixAt(i, dummy.matrix);
    });
    if (shrubRef.current) shrubRef.current.instanceMatrix.needsUpdate = true;

    const color = new THREE.Color();
    treeData.cars.forEach((c, i) => {
      dummy.position.set(c.x, c.y, c.z);
      dummy.scale.set(1, 1, 1);
      dummy.rotation.set(0, c.rot, 0);
      dummy.updateMatrix();
      carRef.current?.setMatrixAt(i, dummy.matrix);
      carRef.current?.setColorAt(i, color.set(c.color));
    });
    if (carRef.current) {
      carRef.current.instanceMatrix.needsUpdate = true;
      if (carRef.current.instanceColor) carRef.current.instanceColor.needsUpdate = true;
    }
  }, [treeData]);

  return (
    <group>
      {/* Pine Trunks */}
      <instancedMesh
        ref={trunkRef}
        args={[undefined, undefined, treeData.pines.length]}
        castShadow
      >
        <cylinderGeometry args={[0.16, 0.24, 1.7, 6]} />
        <meshStandardMaterial color="#594034" roughness={0.9} />
      </instancedMesh>
      {/* Pine Lower Cones */}
      <instancedMesh
        ref={pineLowerRef}
        args={[undefined, undefined, treeData.pines.length]}
        castShadow
        receiveShadow
      >
        <coneGeometry args={[1.45, 2.7, 7]} />
        <meshStandardMaterial color="#2f5630" roughness={0.88} />
      </instancedMesh>
      {/* Pine Upper Cones */}
      <instancedMesh
        ref={pineUpperRef}
        args={[undefined, undefined, treeData.pines.length]}
        castShadow
      >
        <coneGeometry args={[1.05, 2.3, 7]} />
        <meshStandardMaterial color="#3c6939" roughness={0.85} />
      </instancedMesh>

      {/* Terraced Courtyard Ornamental Shrubs */}
      <instancedMesh
        ref={shrubRef}
        args={[undefined, undefined, treeData.shrubs.length]}
        castShadow
      >
        <dodecahedronGeometry args={[0.78, 0]} />
        <meshStandardMaterial color="#4e823b" roughness={0.88} />
      </instancedMesh>

      {/* Low-Poly Stylized Parked Cars */}
      <instancedMesh
        ref={carRef}
        args={[undefined, undefined, treeData.cars.length]}
        castShadow
      >
        <boxGeometry args={[1.45, 0.72, 2.85]} />
        <meshStandardMaterial roughness={0.35} metalness={0.2} />
      </instancedMesh>
    </group>
  );
};

/**
 * Full Campus Terrain Plinth, Roads, Entrance Avenue, Fountain,
 * Terraces, Flagpole, Dining Pavilion, Historic Gate & Bilecik Hills.
 */
export const CampusGroundAndLandmarks: React.FC = React.memo(() => {
  const entranceTileTex = useMemo(() => {
    const tex = createCourtyardTileTexture();
    tex.repeat.set(4, 9);
    return tex;
  }, []);

  return (
    <group>
      {/* === 1. Architectural Maquette Base Slab & Surrounding Bilecik Terrain === */}
      {/* Base navy plinth extended cleanly eastward to carry the East Health Campus (H Blok) */}
      <mesh position={[12, -1.74, 0]} receiveShadow>
        <boxGeometry args={[216, 3.2, 168]} />
        <meshStandardMaterial color="#0F1E3A" roughness={0.8} />
      </mesh>
      {/* Main Lush Campus Ground Meadow (solid turf slab with top face at y = 0.00) */}
      <mesh position={[12, -0.07, 0]} receiveShadow>
        <boxGeometry args={[214, 0.14, 166]} />
        <meshStandardMaterial color="#678d4f" roughness={0.94} />
      </mesh>

      {/* Gentle Upper North Plateau supporting A-B Blok, Yemekhane, Cami & NE H Blok Health Campus */}
      <mesh position={[12, 0.72, -55.5]} receiveShadow>
        <boxGeometry args={[188, 1.48, 55]} />
        <meshStandardMaterial color="#61874a" roughness={0.92} />
      </mesh>
      {/* Stepped Side Terrace Aprons under C/F (front, top = 0.84) and D/E (rear, top = 1.14) */}
      <mesh position={[-33, 0.42, 1.5]} receiveShadow>
        <boxGeometry args={[24, 0.84, 21]} />
        <meshStandardMaterial color="#dad4ca" roughness={0.84} />
      </mesh>
      <mesh position={[-33, 0.57, -18]} receiveShadow>
        <boxGeometry args={[24, 1.14, 21]} />
        <meshStandardMaterial color="#dad4ca" roughness={0.84} />
      </mesh>
      <mesh position={[33, 0.42, 1.5]} receiveShadow>
        <boxGeometry args={[24, 0.84, 21]} />
        <meshStandardMaterial color="#dad4ca" roughness={0.84} />
      </mesh>
      <mesh position={[33, 0.57, -18]} receiveShadow>
        <boxGeometry args={[24, 1.14, 21]} />
        <meshStandardMaterial color="#dad4ca" roughness={0.84} />
      </mesh>
      {/* Visual-only KYK Kız Öğrenci Yurdu complex west of Rektörlük (non-interactive context building) */}
      <group position={[-56, 0, 34]} rotation={[0, 0.12, 0]}>
        <mesh position={[0, 4.2, 0]}>
          <boxGeometry args={[16.8, 8.4, 7.2]} />
          <meshStandardMaterial color="#943534" roughness={0.72} />
        </mesh>
        <mesh position={[0, 4.2, 3.65]}>
          <boxGeometry args={[13.6, 6.8, 0.14]} />
          <meshStandardMaterial color="#192b48" roughness={0.2} metalness={0.5} />
        </mesh>
        <mesh position={[0, 8.5, 0]}>
          <boxGeometry args={[17.2, 0.3, 7.6]} />
          <meshStandardMaterial color="#f6f5f2" roughness={0.55} />
        </mesh>
        <group position={[-5.0, 0, 7.4]}>
          <mesh position={[0, 3.8, 0]}>
            <boxGeometry args={[7.2, 7.6, 9.6]} />
            <meshStandardMaterial color="#943534" roughness={0.72} />
          </mesh>
          <mesh position={[3.65, 3.8, 0]}>
            <boxGeometry args={[0.14, 6.0, 7.2]} />
            <meshStandardMaterial color="#192b48" roughness={0.2} metalness={0.5} />
          </mesh>
          <mesh position={[0, 7.72, 0]}>
            <boxGeometry args={[7.6, 0.28, 10.0]} />
            <meshStandardMaterial color="#f6f5f2" roughness={0.55} />
          </mesh>
        </group>
      </group>
      {/* Clean paved forecourt pad under KYK Kız Öğrenci Yurdu */}
      <mesh position={[-56, 0.04, 37]}>
        <boxGeometry args={[26, 0.08, 26]} />
        <meshStandardMaterial color="#d8d2c8" roughness={0.85} />
      </mesh>
      {/* Supporting East Campus Structures visible in H Blok Aerial Photos (Lab Halls & Kapalı Spor Salonu) */}
      {/* 2 White-roofed Lab/Workshop Halls east of E & F Blok */}
      {[58, 70].map((lx, i) => (
        <group key={`lab-${i}`} position={[lx, 0, -14]}>
          <mesh position={[0, 1.8, 0]} castShadow receiveShadow>
            <boxGeometry args={[6.8, 3.6, 10.2]} />
            <meshStandardMaterial color="#e5dfd5" roughness={0.68} />
          </mesh>
          <mesh position={[0, 3.72, 0]} castShadow>
            <boxGeometry args={[7.1, 0.28, 10.5]} />
            <meshStandardMaterial color="#f5f6f8" roughness={0.5} />
          </mesh>
        </group>
      ))}
      {/* Kapalı Spor Salonu (arched white roof) south-east of F Blok (visible in Photo 1 & 2 left!) */}
      <group position={[56, 0, 18]}>
        <mesh position={[0, 2.2, 0]} castShadow receiveShadow>
          <boxGeometry args={[11.4, 4.4, 16.5]} />
          <meshStandardMaterial color="#dfe3ea" roughness={0.6} />
        </mesh>
        <mesh position={[0, 4.4, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 0.36]} castShadow>
          <cylinderGeometry args={[5.8, 5.8, 16.7, 20, 1, false, Math.PI / 2, Math.PI]} />
          <meshStandardMaterial color="#f5f7fa" roughness={0.45} />
        </mesh>
      </group>

      {/* === 2. Fatih Sultan Mehmet Bulvarı (Main Front Dual Highway, Photos 5 & 6) === */}
      <mesh position={[0, 0.06, 67]} receiveShadow>
        <boxGeometry args={[184, 0.12, 7.6]} />
        <meshStandardMaterial color="#3c4452" roughness={0.88} />
      </mesh>
      <mesh position={[0, 0.06, 76.5]} receiveShadow>
        <boxGeometry args={[184, 0.12, 6.2]} />
        <meshStandardMaterial color="#454d5c" roughness={0.88} />
      </mesh>
      {/* Crisp white boulevard lane dashes */}
      {[-68, -52, -36, -20, -4, 12, 28, 44, 60].map((lx, i) => (
        <mesh key={i} position={[lx, 0.14, 67]}>
          <boxGeometry args={[6.5, 0.03, 0.25]} />
          <meshStandardMaterial color="#e8ebf0" roughness={0.7} />
        </mesh>
      ))}

      {/* === 3. Campus Ring Road & Parking Aprons (staggered heights to prevent overlap z-fighting) === */}
      {/* Inner cross avenue in front of Dining Pavilion */}
      <mesh position={[0, 0.06, 25.5]} receiveShadow>
        <boxGeometry args={[112, 0.12, 4.8]} />
        <meshStandardMaterial color="#475161" roughness={0.88} />
      </mesh>
      {/* West ring road & parking */}
      <mesh position={[-46, 0.045, -2]} receiveShadow>
        <boxGeometry args={[6.2, 0.09, 62]} />
        <meshStandardMaterial color="#475161" roughness={0.88} />
      </mesh>
      {/* East ring road & parking */}
      <mesh position={[46, 0.045, -2]} receiveShadow>
        <boxGeometry args={[6.2, 0.09, 62]} />
        <meshStandardMaterial color="#475161" roughness={0.88} />
      </mesh>
      {/* North service road behind A & B Blok (visible at bottom of Photo 4!) */}
      <mesh position={[0, 1.52, -45.5]} receiveShadow>
        <boxGeometry args={[92, 0.12, 5.2]} />
        <meshStandardMaterial color="#475161" roughness={0.88} />
      </mesh>

      {/* === 4. Grand Ceremonial Entrance Promenade (Main Gate to Central Pavilion) === */}
      <mesh position={[0, 0.09, 41.5]} receiveShadow>
        <boxGeometry args={[17.5, 0.16, 32]} />
        <meshStandardMaterial map={entranceTileTex} roughness={0.82} />
      </mesh>
      {/* Planted central median strip */}
      <mesh position={[0, 0.21, 41.5]} receiveShadow>
        <boxGeometry args={[2.6, 0.16, 26]} />
        <meshStandardMaterial color="#4f833a" roughness={0.9} />
      </mesh>
      {/* Star-shaped Ornamental Entrance Fountain (center of avenue, Photos 5 & 6!) */}
      <group position={[0, 0.18, 40]}>
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[2.4, 2.7, 0.45, 8]} />
          <meshStandardMaterial color="#ece7de" roughness={0.55} />
        </mesh>
        <mesh position={[0, 0.25, 0]}>
          <cylinderGeometry args={[1.95, 1.95, 0.08, 8]} />
          <meshStandardMaterial color="#3b82b8" roughness={0.18} metalness={0.35} />
        </mesh>
        <mesh position={[0, 0.6, 0]} castShadow>
          <cylinderGeometry args={[0.35, 0.65, 0.9, 8]} />
          <meshStandardMaterial color="#f2efe9" roughness={0.5} />
        </mesh>
      </group>

      {/* === 5. Iconic Campus Landmarks === */}
      <HistoricEntranceGate />
      <CentralDiningPavilion />
      <CampusMosque />
      <TerracedPlazaAndPergolas />
      <CeremonialFlagpole />
      <CampusGreeneryAndVehicles />

      {/* === 6. Stylized Distant Bilecik Rolling Hills (Low-Poly Horizon Backdrop) === */}
      <group position={[0, -1.6, -108]}>
        <mesh position={[-58, 8, 0]} scale={[2.6, 0.7, 1.4]}>
          <dodecahedronGeometry args={[18, 1]} />
          <meshStandardMaterial color="#7d9664" roughness={0.96} flatShading />
        </mesh>
        <mesh position={[12, 11, -12]} scale={[3.4, 0.82, 1.5]}>
          <dodecahedronGeometry args={[20, 1]} />
          <meshStandardMaterial color="#6e8958" roughness={0.96} flatShading />
        </mesh>
        <mesh position={[78, 7, 4]} scale={[2.4, 0.65, 1.4]}>
          <dodecahedronGeometry args={[17, 1]} />
          <meshStandardMaterial color="#7f9668" roughness={0.96} flatShading />
        </mesh>
      </group>
    </group>
  );
});
