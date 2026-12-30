import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useThree } from '@react-three/fiber';
import { Html, OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import {
  ArrowUpCircle,
  Compass,
  DoorOpen,
  Info,
  Map,
  MapPin,
  Navigation,
  X,
} from 'lucide-react';
import { FloorPlan2D } from './FloorPlan2D';
import {
  createProceduralPanoramaTexture,
  getIndoorScene,
  IIBF_360_SCENES,
  type Indoor360Scene,
  type IndoorFloorKey,
  type IndoorHotspot,
} from '../../data/iibfIndoor360';

const PANO_RADIUS = 28;

const FLOOR_QUICK_TABS: Array<{ key: IndoorFloorKey; label: string; entrySceneId: string }> = [
  { key: 'giris', label: 'Zemin', entrySceneId: 'ic-kapi' },
  { key: 'kat1', label: '1. Kat', entrySceneId: 'kat1-sag-ust' },
  { key: 'kat2', label: '2. Kat', entrySceneId: 'kat2-sag-ust' },
  { key: 'kat3', label: '3. Kat', entrySceneId: 'kat3-sag-ust' },
];

function yawPitchToCartesian(yawDeg: number, pitchDeg: number, radius = 14): [number, number, number] {
  const yaw = THREE.MathUtils.degToRad(yawDeg);
  const pitch = THREE.MathUtils.degToRad(pitchDeg);
  // yaw 0 points along -Z so u = 0.5 aligns cleanly with yaw 0
  const x = radius * Math.cos(pitch) * Math.sin(yaw);
  const y = radius * Math.sin(pitch);
  const z = -radius * Math.cos(pitch) * Math.cos(yaw);
  return [x, y, z];
}

const PanoramaSphere: React.FC<{
  scene: Indoor360Scene;
  targetOfficeId?: string;
  controlsRef: React.RefObject<OrbitControlsImpl | null>;
  onNavigate: (sceneId: string) => void;
  onPhotoModeChange: (isRealPhoto: boolean) => void;
  onCylindricalChange: (isCylindrical: boolean) => void;
}> = ({
  scene,
  targetOfficeId,
  controlsRef,
  onNavigate,
  onPhotoModeChange,
  onCylindricalChange,
}) => {
  const [loadedPhoto, setLoadedPhoto] = useState<{
    sceneId: string;
    texture: THREE.Texture;
    aspect: number;
  } | null>(null);
  const proceduralTexture = useMemo(() => createProceduralPanoramaTexture(scene), [scene]);
  const { camera } = useThree();

  // Dispose procedural CanvasTexture when switching scenes or unmounting to prevent GPU memory leaks
  useEffect(() => {
    return () => {
      proceduralTexture.dispose();
    };
  }, [proceduralTexture]);

  // Load real 360° panorama photo from `360 ve kroki/` via Vite `/media-360/`
  useEffect(() => {
    let active = true;
    let ownedTexture: THREE.Texture | null = null;
    setLoadedPhoto(null);
    onPhotoModeChange(false);
    onCylindricalChange(false);

    const loader = new THREE.TextureLoader();
    loader.load(
      scene.customPhotoUrl,
      (tex) => {
        if (!active) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.ClampToEdgeWrapping;
        tex.minFilter = THREE.LinearFilter;
        tex.generateMipmaps = false;
        const img = tex.image as { width?: number; height?: number } | undefined;
        const aspect = img?.width && img?.height ? img.width / img.height : 2;
        ownedTexture = tex;
        setLoadedPhoto({ sceneId: scene.id, texture: tex, aspect });
        onPhotoModeChange(true);
        onCylindricalChange(aspect > 2.3);
      },
      undefined,
      () => {
        if (active) {
          onPhotoModeChange(false);
          onCylindricalChange(false);
        }
      }
    );

    return () => {
      active = false;
      if (ownedTexture) {
        ownedTexture.dispose();
        ownedTexture = null;
      }
    };
  }, [scene.id, scene.customPhotoUrl, onPhotoModeChange, onCylindricalChange]);

  const currentPhoto = loadedPhoto && loadedPhoto.sceneId === scene.id ? loadedPhoto : null;
  const isCylindrical = Boolean(currentPhoto && currentPhoto.aspect > 2.3);
  const cylHeight = isCylindrical
    ? Math.max(20, Math.min(48, (2 * Math.PI * PANO_RADIUS) / (currentPhoto?.aspect ?? 6)))
    : 28;

  // Adjust FOV smoothly for distortion-free cylindrical panoramas vs 2:1 full spheres
  useEffect(() => {
    if (camera instanceof THREE.PerspectiveCamera) {
      const targetFov = isCylindrical ? 50 : 72;
      if (camera.fov !== targetFov) {
        camera.fov = targetFov;
        camera.updateProjectionMatrix();
      }
    }
  }, [camera, isCylindrical]);

  // Orient camera & OrbitControls toward the scene's configured initialYaw when entering a point
  useEffect(() => {
    const yawRad = THREE.MathUtils.degToRad(scene.initialYaw);
    const radius = 0.1;
    camera.position.set(-Math.sin(yawRad) * radius, 0, Math.cos(yawRad) * radius);
    const controls = controlsRef.current;
    if (controls) {
      controls.target.set(0, 0, 0);
      controls.update();
    } else {
      camera.lookAt(Math.sin(yawRad), 0, -Math.cos(yawRad));
    }
  }, [scene.id, scene.initialYaw, camera, controlsRef]);

  const activeTexture = currentPhoto ? currentPhoto.texture : proceduralTexture;
  const ceilingCapColor = scene.id === 'dis-kapi' ? '#2c6ec4' : '#e6e2da';
  const floorCapColor = scene.id === 'dis-kapi' ? '#9c9a96' : '#c9c2b8';

  return (
    <group>
      {isCylindrical ? (
        /* Distortion-free inverted cylinder for real 360° cylindrical panoramas (aspect > 2.3) */
        <group>
          <mesh scale={[-1, 1, 1]}>
            <cylinderGeometry args={[PANO_RADIUS, PANO_RADIUS, cylHeight, 72, 1, true]} />
            <meshBasicMaterial map={activeTexture} side={THREE.DoubleSide} />
          </mesh>
          {/* Soft matching top/bottom caps so tall screens never see black edges */}
          <mesh position={[0, cylHeight / 2, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <circleGeometry args={[PANO_RADIUS + 0.2, 48]} />
            <meshBasicMaterial color={ceilingCapColor} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, -cylHeight / 2, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[PANO_RADIUS + 0.2, 48]} />
            <meshBasicMaterial color={floorCapColor} side={THREE.DoubleSide} />
          </mesh>
        </group>
      ) : (
        /* Standard inverted equirectangular 2:1 sphere fallback */
        <mesh scale={[-1, 1, 1]} rotation={[0, -Math.PI / 2, 0]}>
          <sphereGeometry args={[PANO_RADIUS, 48, 32]} />
          <meshBasicMaterial map={activeTexture} side={THREE.BackSide} />
        </mesh>
      )}

      {/* Clickable 3D directional navigation hotspots aligned to real doorways & stairs */}
      {scene.hotspots.map((spot: IndoorHotspot) => {
        const clampedPitch = isCylindrical
          ? Math.max(-10, Math.min(10, spot.pitch))
          : spot.pitch;
        const pos = yawPitchToCartesian(spot.yaw, clampedPitch, 14);
        const isTarget = targetOfficeId === spot.targetSceneId;
        return (
          <Html key={spot.id} position={pos} center distanceFactor={16} zIndexRange={[10, 0]}>
            <button
              type="button"
              className={`pano-hotspot is-${spot.kind} ${isTarget ? 'is-target' : ''}`}
              onClick={() => onNavigate(spot.targetSceneId)}
            >
              <span className="pano-hotspot-icon" aria-hidden="true">
                {spot.kind === 'stairs' ? (
                  <ArrowUpCircle size={18} />
                ) : spot.kind === 'office' ? (
                  <DoorOpen size={18} />
                ) : (
                  <Navigation size={17} />
                )}
              </span>
              <span className="pano-hotspot-text">
                <strong>{spot.label}</strong>
                {spot.sublabel && <small>{spot.sublabel}</small>}
              </span>
              {isTarget && <span className="pano-target-chip">HEDEF</span>}
            </button>
          </Html>
        );
      })}
    </group>
  );
};

interface Indoor360ViewerProps {
  open: boolean;
  initialSceneId: string;
  targetSceneId?: string;
  routeSceneIds?: string[];
  contextLabel?: string;
  onClose: () => void;
}

export const Indoor360Viewer: React.FC<Indoor360ViewerProps> = ({
  open,
  initialSceneId,
  targetSceneId,
  routeSceneIds,
  contextLabel,
  onClose,
}) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const [viewMode, setViewMode] = useState<'2d' | '360'>('2d');
  const [currentSceneId, setCurrentSceneId] = useState<string>(initialSceneId);
  const [usingRealPhoto, setUsingRealPhoto] = useState<boolean>(false);
  const [isCylindrical, setIsCylindrical] = useState<boolean>(false);

  useEffect(() => {
    if (open) {
      setViewMode('2d');
      setCurrentSceneId(initialSceneId);
    }
  }, [open, initialSceneId]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const handleClose = () => {
      dialog.returnValue = '';
      onClose();
    };
    dialog.addEventListener('close', handleClose);
    return () => dialog.removeEventListener('close', handleClose);
  }, [onClose]);

  const currentScene = getIndoorScene(currentSceneId);
  const targetScene = targetSceneId ? getIndoorScene(targetSceneId) : null;
  const reachedTarget = Boolean(targetSceneId && currentSceneId === targetSceneId);

  const floorScenes = useMemo(
    () => IIBF_360_SCENES.filter((sc) => sc.floorKey === currentScene.floorKey),
    [currentScene.floorKey]
  );

  return (
    <dialog
      ref={dialogRef}
      className="indoor360-dialog"
      aria-labelledby="indoor360-title"
      {...({ closedby: 'any' } as Record<string, string>)}
    >
      {open && (
        <div className="indoor360-shell">
          {/* Top Corporate Bar with 2D Kat Planı / 360° Mode Switcher */}
          <header className="indoor360-header">
            <div className="indoor360-title-wrap">
              <span className="indoor360-badge">
                <Compass size={14} aria-hidden="true" />
                A BLOK · KAT PLANI &amp; 360°
              </span>
              <h1 id="indoor360-title" className="indoor360-title">
                {viewMode === '2d' ? 'A Blok Kat Planı' : currentScene.title}
                <span className="indoor360-room-pill">
                  {viewMode === '2d'
                    ? 'Zemin · 1. · 2. · 3. Kat'
                    : `${currentScene.floor} · ${currentScene.roomCode}`}
                </span>
              </h1>
              {contextLabel && (
                <p className="indoor360-context">{contextLabel}</p>
              )}
            </div>

            <div className="indoor360-header-right">
              <div className="indoor-mode-switch" role="tablist" aria-label="Yönlendirme görünümü">
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewMode === '2d'}
                  className={`indoor-mode-btn ${viewMode === '2d' ? 'is-active' : ''}`}
                  onClick={() => setViewMode('2d')}
                >
                  <Map size={14} aria-hidden="true" />
                  <span>2D Kat Krokisi</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewMode === '360'}
                  className={`indoor-mode-btn ${viewMode === '360' ? 'is-active' : ''}`}
                  onClick={() => setViewMode('360')}
                >
                  <Compass size={14} aria-hidden="true" />
                  <span>360° Görünüm</span>
                </button>
              </div>
              <button
                type="button"
                className="drawer-close-btn"
                aria-label="İç mekân yönlendirmesini kapat"
                autoFocus
                onClick={onClose}
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>
          </header>

          {viewMode === '2d' ? (
            <FloorPlan2D
              targetSceneId={targetSceneId}
              onSwitchTo360={(sceneId) => {
                setCurrentSceneId(sceneId);
                setViewMode('360');
              }}
            />
          ) : (
            <>
              {/* Guided Step-by-Step Route Breadcrumb */}
              {routeSceneIds && routeSceneIds.length > 0 && (
                <nav className="indoor360-route-bar" aria-label="Bina içi hedef güzergahı">
                  <span className="indoor360-route-label">Rota:</span>
                  <ol className="indoor360-route-steps">
                    {routeSceneIds.map((rid, idx) => {
                      const sc = getIndoorScene(rid);
                      const isCurrent = rid === currentSceneId;
                      const isGoal = rid === targetSceneId;
                      return (
                        <li key={rid}>
                          <button
                            type="button"
                            className={`indoor360-route-chip ${isCurrent ? 'is-current' : ''} ${isGoal ? 'is-goal' : ''}`}
                            onClick={() => setCurrentSceneId(rid)}
                          >
                            <span className="indoor360-step-num">{idx + 1}</span>
                            <span>{sc.roomCode}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ol>
                </nav>
              )}

              {/* 360° Interactive Three.js Viewport */}
              <div className="indoor360-viewport">
                <Canvas
                  camera={{ position: [0, 0, 0.1], fov: 52, near: 0.1, far: 100 }}
                  dpr={[1, 1.5]}
                >
                  <PanoramaSphere
                    scene={currentScene}
                    targetOfficeId={targetSceneId}
                    controlsRef={controlsRef}
                    onNavigate={setCurrentSceneId}
                    onPhotoModeChange={setUsingRealPhoto}
                    onCylindricalChange={setIsCylindrical}
                  />
                  <OrbitControls
                    ref={controlsRef}
                    enableZoom={false}
                    enablePan={false}
                    rotateSpeed={-0.45}
                    enableDamping
                    dampingFactor={0.08}
                    minPolarAngle={isCylindrical ? Math.PI / 2 - 0.14 : 0.15}
                    maxPolarAngle={isCylindrical ? Math.PI / 2 + 0.14 : Math.PI - 0.15}
                  />
                </Canvas>

                {/* Floor Filter + Floor Points Quick Jump Strip */}
                <div className="indoor360-room-bar" role="group" aria-label="A Blok kat ve nokta seçimi">
                  <div className="indoor360-floor-tabs">
                    {FLOOR_QUICK_TABS.map((fl) => (
                      <button
                        key={fl.key}
                        type="button"
                        className={`indoor360-floor-btn ${currentScene.floorKey === fl.key ? 'is-active' : ''}`}
                        onClick={() => setCurrentSceneId(fl.entrySceneId)}
                      >
                        {fl.label}
                      </button>
                    ))}
                  </div>

                  {floorScenes.map((sc) => (
                    <button
                      key={sc.id}
                      type="button"
                      className={`indoor360-jump-btn ${sc.id === currentSceneId ? 'is-active' : ''} ${sc.id === targetSceneId ? 'is-target' : ''}`}
                      onClick={() => setCurrentSceneId(sc.id)}
                    >
                      <span>{sc.floor}</span>
                      <strong>{sc.roomCode}</strong>
                    </button>
                  ))}
                </div>

                {/* Bottom Info Pill */}
                <div className="indoor360-footer-bar">
                  <p className="indoor360-desc">{currentScene.description}</p>
                  <span className="indoor360-mode-note">
                    <Info size={13} aria-hidden="true" />
                    {usingRealPhoto
                      ? 'Sürükleyerek 360° etrafa bakın'
                      : 'Yükleniyor · Sürükleyerek etrafa bakın'}
                  </span>
                  {targetScene && !reachedTarget && (
                    <button
                      type="button"
                      className="indoor360-jump-target-btn"
                      onClick={() => setCurrentSceneId(targetScene.id)}
                    >
                      <MapPin size={14} aria-hidden="true" />
                      Hedefe Git ({targetScene.roomCode})
                    </button>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </dialog>
  );
};
