import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { getOutdoorRoute } from '../../data/campusRoutes';
import { createRouteDashTexture } from '../../utils/textures';

interface CampusOutdoorRouteProps {
  buildingId: string | null;
  visible: boolean;
}

/**
 * Renders an animated burgundy & ivory 3D ground route ribbon from the Historic Main Gate
 * to the selected building's entrance, completing the outdoor-to-indoor navigation flow.
 */
export const CampusOutdoorRoute: React.FC<CampusOutdoorRouteProps> = ({
  buildingId,
  visible,
}) => {
  const route = useMemo(
    () => (visible ? getOutdoorRoute(buildingId) : null),
    [buildingId, visible]
  );

  const reducedMotion = useMemo(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }, []);

  const { tubeGeo, dashTex, startPos, endPos } = useMemo(() => {
    if (!route || route.waypoints.length < 2) {
      return {
        tubeGeo: null,
        dashTex: null,
        startPos: null,
        endPos: null,
      };
    }

    const points = route.waypoints.map(([x, y, z]) => new THREE.Vector3(x, y, z));
    const curve = new THREE.CatmullRomCurve3(points, false, 'catmullrom', 0.14);
    const length = curve.getLength();
    const tubularSegments = Math.max(48, Math.min(180, Math.round(length * 1.4)));
    const geo = new THREE.TubeGeometry(curve, tubularSegments, 0.42, 8, false);

    // Flatten the tube slightly into a sleek ground-hugging architectural pathway ribbon
    const posAttr = geo.attributes.position as THREE.BufferAttribute;
    const samplePt = new THREE.Vector3();
    for (let i = 0; i < posAttr.count; i++) {
      const ringIndex = Math.floor(i / 9);
      const t = Math.min(1, ringIndex / tubularSegments);
      curve.getPointAt(t, samplePt);
      const py = posAttr.getY(i);
      posAttr.setY(i, samplePt.y + (py - samplePt.y) * 0.24);
    }
    posAttr.needsUpdate = true;
    geo.computeVertexNormals();

    const tex = createRouteDashTexture();
    tex.repeat.set(Math.max(6, Math.round(length / 4.2)), 1);

    return {
      tubeGeo: geo,
      dashTex: tex,
      startPos: route.waypoints[0],
      endPos: route.waypoints[route.waypoints.length - 1],
    };
  }, [route]);

  useEffect(() => {
    return () => {
      tubeGeo?.dispose();
      dashTex?.dispose();
    };
  }, [tubeGeo, dashTex]);

  useFrame((_, delta) => {
    if (dashTex && !reducedMotion) {
      dashTex.offset.x -= Math.min(delta, 0.05) * 1.35;
    }
  });

  if (!tubeGeo || !dashTex || !startPos || !endPos) return null;

  return (
    <group>
      {/* Animated directional burgundy-white route ribbon */}
      <mesh geometry={tubeGeo}>
        <meshBasicMaterial map={dashTex} toneMapped={false} />
      </mesh>

      {/* Start Marker at Historic Main Entrance Gate */}
      <group position={[startPos[0], startPos[1] + 0.06, startPos[2]]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.85, 1.35, 24]} />
          <meshBasicMaterial color="#0F1E3A" side={THREE.DoubleSide} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
          <circleGeometry args={[0.82, 24]} />
          <meshBasicMaterial color="#ffffff" side={THREE.DoubleSide} />
        </mesh>
      </group>

      {/* Destination Marker at Target Building Entrance */}
      <group position={[endPos[0], endPos[1] + 0.08, endPos[2]]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.05, 1.65, 28]} />
          <meshBasicMaterial color="#7A1628" side={THREE.DoubleSide} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
          <circleGeometry args={[0.72, 24]} />
          <meshBasicMaterial color="#ffffff" side={THREE.DoubleSide} />
        </mesh>
      </group>
    </group>
  );
};
