import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Html, OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import {
  CAMPUS_BUILDINGS,
  type CampusBuilding,
} from '../../data/campusData';
import { getWorkflowCount } from '../../data/workflowRegistry';
import {
  ABCentralPortal,
  InteractiveBuilding,
} from './BuildingModels';
import { CampusGroundAndLandmarks } from './CampusGroundAndLandmarks';
import { CampusOutdoorRoute } from './CampusOutdoorRoute';

export interface CameraGoal {
  position: [number, number, number];
  target: [number, number, number];
  id: number;
}

interface CameraControllerProps {
  cameraGoal: CameraGoal | null;
  onGoalCleared: () => void;
}

const CameraController: React.FC<CameraControllerProps> = ({
  cameraGoal,
  onGoalCleared,
}) => {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera } = useThree();
  const goalPosRef = useRef(new THREE.Vector3());
  const goalTargetRef = useRef(new THREE.Vector3());
  const animatingRef = useRef(false);

  useEffect(() => {
    if (!cameraGoal) return;
    goalPosRef.current.set(...cameraGoal.position);
    goalTargetRef.current.set(...cameraGoal.target);
    animatingRef.current = true;
  }, [cameraGoal]);

  useFrame((_, delta) => {
    const controls = controlsRef.current;
    if (!controls) return;

    if (animatingRef.current) {
      const alpha = 1 - Math.exp(-4.8 * Math.min(delta, 0.05));
      camera.position.lerp(goalPosRef.current, alpha);
      controls.target.lerp(goalTargetRef.current, alpha);

      if (
        camera.position.distanceTo(goalPosRef.current) < 0.2 &&
        controls.target.distanceTo(goalTargetRef.current) < 0.2
      ) {
        camera.position.copy(goalPosRef.current);
        controls.target.copy(goalTargetRef.current);
        animatingRef.current = false;
        onGoalCleared();
      }
    }

    controls.update();
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.07}
      rotateSpeed={0.75}
      zoomSpeed={0.95}
      panSpeed={0.85}
      minDistance={22}
      maxDistance={155}
      minPolarAngle={0.14}
      maxPolarAngle={Math.PI / 2 - 0.08}
      target={[0, 3, -2]}
      onStart={() => {
        if (animatingRef.current) {
          animatingRef.current = false;
          onGoalCleared();
        }
      }}
    />
  );
};

interface FacultyPinProps {
  building: CampusBuilding;
  hovered: boolean;
  selected: boolean;
  dimmed: boolean;
  workflowCount: number;
  onHover: (id: string | null) => void;
  onSelect: (building: CampusBuilding) => void;
}

const FacultyPin: React.FC<FacultyPinProps> = React.memo(({
  building,
  hovered,
  selected,
  dimmed,
  workflowCount,
  onHover,
  onSelect,
}) => {
  const pinPos: [number, number, number] = [
    building.position[0] + building.pinOffset[0],
    building.position[1] + building.pinOffset[1],
    building.position[2] + building.pinOffset[2],
  ];

  const isAdmin = building.category === 'admin';
  const isPriority = hovered || selected;

  return (
    <Html
      position={pinPos}
      center
      distanceFactor={74}
      zIndexRange={isPriority ? [30, 20] : [10, 0]}
      style={{ pointerEvents: 'auto' }}
    >
      <div
        className={`campus-pin ${hovered ? 'is-hovered' : ''} ${selected ? 'is-selected' : ''} ${isAdmin ? 'is-admin' : ''} ${dimmed ? 'is-dimmed' : ''}`}
      >
        <button
          type="button"
          className="campus-pin-btn"
          aria-label={`${building.blockCode} - ${building.name} iş akışlarını aç`}
          onMouseEnter={() => onHover(building.id)}
          onMouseLeave={() => onHover(null)}
          onClick={(e) => {
            e.stopPropagation();
            onSelect(building);
          }}
        >
          <span className="campus-pin-badge">{building.blockCode}</span>
          <span className="campus-pin-title">{building.shortName}</span>
          {workflowCount > 0 && (
            <span className="campus-pin-count">{workflowCount} Süreç</span>
          )}
        </button>
        <div className="campus-pin-stem" aria-hidden="true" />
        <div className="campus-pin-dot" aria-hidden="true" />
      </div>
    </Html>
  );
});

export interface CampusSceneProps {
  selectedBuildingId: string | null;
  hoveredBuildingId: string | null;
  showPins: boolean;
  showAdminUnits: boolean;
  showOutdoorRoute: boolean;
  paused?: boolean;
  cameraGoal: CameraGoal | null;
  onHoverBuilding: (id: string | null) => void;
  onSelectBuilding: (building: CampusBuilding) => void;
  onCameraGoalCleared: () => void;
}

export const CampusScene: React.FC<CampusSceneProps> = ({
  selectedBuildingId,
  hoveredBuildingId,
  showPins,
  showAdminUnits,
  showOutdoorRoute,
  paused = false,
  cameraGoal,
  onHoverBuilding,
  onSelectBuilding,
  onCameraGoalCleared,
}) => {
  const visiblePinBuildings = CAMPUS_BUILDINGS.filter(
    (b) => showAdminUnits || b.category === 'faculty'
  );

  return (
    <div className="campus-canvas-shell" role="region" aria-label="BŞEÜ Gülümbe Kampüsü 3D Etkileşimli Haritası">
      <Canvas
        frameloop={paused ? 'never' : 'always'}
        shadows={false}
        dpr={[1, 1.5]}
        camera={{ position: [44, 46, 78], fov: 40, near: 1.5, far: 420 }}
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.06,
        }}
        onPointerMissed={() => onHoverBuilding(null)}
      >
        {/* Crisp Daylight Architectural Sky & Atmospheric Depth */}
        <color attach="background" args={['#dfe9f5']} />
        <fog attach="fog" args={['#dfe9f5', 145, 310]} />

        {/* Balanced 3-Point Architectural Lighting Rig (crisp depth without expensive shadow maps) */}
        <hemisphereLight args={['#f6faff', '#7c906c', 1.08]} />
        <directionalLight
          position={[62, 82, 52]}
          intensity={1.55}
          color="#fff8ec"
        />
        {/* Cool Navy Rim Fill Light from North-West for crisp architectural edge contrast */}
        <directionalLight
          position={[-68, 44, -56]}
          intensity={0.58}
          color="#b6d0f5"
        />
        {/* Gentle Warm South-West Bounce for courtyard legibility */}
        <directionalLight
          position={[-40, 26, 70]}
          intensity={0.28}
          color="#ffeede"
        />

        {/* Campus Terrain, Historic Gate, Terraces, Flagpole, Pergolas & Pine Forest */}
        <CampusGroundAndLandmarks />

        {/* Central Monumental Portal & Glass Skybridge linking A Blok & B Blok */}
        <ABCentralPortal />

        {/* Animated 3D Outdoor Walking Route from Historic Main Gate to Selected Building */}
        <CampusOutdoorRoute
          buildingId={selectedBuildingId}
          visible={showOutdoorRoute}
        />

        {/* Clickable Faculty & Administrative 3D Buildings */}
        {CAMPUS_BUILDINGS.map((building) => (
          <InteractiveBuilding
            key={building.id}
            building={building}
            hovered={hoveredBuildingId === building.id}
            selected={selectedBuildingId === building.id}
            onHover={onHoverBuilding}
            onSelect={onSelectBuilding}
          />
        ))}

        {/* Floating Faculty Name Pins */}
        {showPins &&
          visiblePinBuildings.map((building) => {
            const isSelected = selectedBuildingId === building.id;
            const isHovered = hoveredBuildingId === building.id;
            const isDimmed = Boolean(selectedBuildingId && !isSelected && !isHovered);
            return (
              <FacultyPin
                key={`pin-${building.id}`}
                building={building}
                hovered={isHovered}
                selected={isSelected}
                dimmed={isDimmed}
                workflowCount={getWorkflowCount(building.id)}
                onHover={onHoverBuilding}
                onSelect={onSelectBuilding}
              />
            );
          })}

        {/* Smooth Orbit / Zoom / Pan & Preset Fly-To Camera */}
        <CameraController
          cameraGoal={cameraGoal}
          onGoalCleared={onCameraGoalCleared}
        />
      </Canvas>
    </div>
  );
};
