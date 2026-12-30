import React, { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CAMERA_PRESETS,
  CAMPUS_BUILDINGS,
  type CameraPreset,
  type CampusBuilding,
} from './data/campusData';
import type { IibfWorkflow } from './data/iibfWorkflows';
import type { Indoor360Scene, PhysicalLocationInfo } from './data/iibfIndoor360';
import {
  getBuildingWorkflowModule,
  getPrimaryPilotModule,
  getWorkflowCount,
} from './data/workflowRegistry';
import { CampusScene, type CameraGoal } from './components/scene/CampusScene';
import { CampusHeader } from './components/ui/CampusHeader';
import { FacultyDirectory } from './components/ui/FacultyDirectory';
import { CameraToolbar } from './components/ui/CameraToolbar';
import { WorkflowDrawer } from './components/ui/WorkflowDrawer';

// Lazy-loaded heavy modals (2nd Three.js Canvas, flowchart & global search) for faster startup
const WorkflowFlowchartModal = lazy(() =>
  import('./components/ui/WorkflowFlowchartModal').then((m) => ({
    default: m.WorkflowFlowchartModal,
  }))
);
const Indoor360Viewer = lazy(() =>
  import('./components/ui/Indoor360Viewer').then((m) => ({
    default: m.Indoor360Viewer,
  }))
);
const GlobalSearchModal = lazy(() =>
  import('./components/ui/GlobalSearchModal').then((m) => ({
    default: m.GlobalSearchModal,
  }))
);

interface Indoor360State {
  open: boolean;
  initialSceneId: string;
  targetSceneId?: string;
  routeSceneIds?: string[];
  contextLabel?: string;
}

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return (
    tag === 'INPUT' ||
    tag === 'TEXTAREA' ||
    tag === 'SELECT' ||
    target.isContentEditable
  );
}

export const App: React.FC = () => {
  const [selectedBuilding, setSelectedBuilding] = useState<CampusBuilding | null>(null);
  const [activeWorkflow, setActiveWorkflow] = useState<IibfWorkflow | null>(null);
  const [flowchartMounted, setFlowchartMounted] = useState<boolean>(false);
  const [indoor360Mounted, setIndoor360Mounted] = useState<boolean>(false);
  const [searchMounted, setSearchMounted] = useState<boolean>(false);
  const [searchOpen, setSearchOpen] = useState<boolean>(false);

  const [indoor360, setIndoor360] = useState<Indoor360State>({
    open: false,
    initialSceneId: 'ic-kapi',
  });
  const [hoveredBuildingId, setHoveredBuildingId] = useState<string | null>(null);
  const [directoryOpen, setDirectoryOpen] = useState<boolean>(false);
  const [showPins, setShowPins] = useState<boolean>(true);
  const [showAdminUnits, setShowAdminUnits] = useState<boolean>(true);
  const [showOutdoorRoute, setShowOutdoorRoute] = useState<boolean>(true);
  const [activePresetId, setActivePresetId] = useState<string | null>('overview');
  const [cameraGoal, setCameraGoal] = useState<CameraGoal | null>(null);
  const goalCounterRef = useRef(1);

  const hoveredBuilding = useMemo(
    () => CAMPUS_BUILDINGS.find((b) => b.id === hoveredBuildingId) ?? null,
    [hoveredBuildingId]
  );

  const hoveredWorkflowCount = hoveredBuilding ? getWorkflowCount(hoveredBuilding.id) : 0;

  // Pause main 3D campus WebGL loop whenever a full-screen modal covers the viewport
  const isMainScenePaused = Boolean(activeWorkflow || indoor360.open || searchOpen);

  const handleSelectBuilding = useCallback((building: CampusBuilding) => {
    setSelectedBuilding(building);
    setDirectoryOpen(false);
    setActivePresetId(null);
    goalCounterRef.current += 1;
    setCameraGoal({
      position: building.cameraPosition,
      target: building.cameraTarget,
      id: goalCounterRef.current,
    });
  }, []);

  const handleSelectPreset = useCallback((preset: CameraPreset) => {
    setActivePresetId(preset.id);
    goalCounterRef.current += 1;
    setCameraGoal({
      position: preset.position,
      target: preset.target,
      id: goalCounterRef.current,
    });
  }, []);

  const handleCloseDrawer = useCallback(() => {
    setSelectedBuilding(null);
  }, []);

  const handleOpenWorkflow = useCallback((workflow: IibfWorkflow) => {
    setFlowchartMounted(true);
    setActiveWorkflow(workflow);
  }, []);

  const handleOpenSearch = useCallback(() => {
    setSearchMounted(true);
    setDirectoryOpen(false);
    setSearchOpen(true);
  }, []);

  const handleJumpToPilot = useCallback(() => {
    const pilotMod = getPrimaryPilotModule();
    if (!pilotMod) return;
    const pilotBuilding = CAMPUS_BUILDINGS.find((b) => b.id === pilotMod.buildingId);
    if (pilotBuilding) {
      handleSelectBuilding(pilotBuilding);
    }
  }, [handleSelectBuilding]);

  const handleOpen360FromStep = useCallback(
    (location: PhysicalLocationInfo, stepLabel: string) => {
      setIndoor360Mounted(true);
      setIndoor360({
        open: true,
        // Start from A Blok main entrance so student sees the exact step-by-step route,
        // with a 1-click shortcut to jump directly to the target room!
        initialSceneId: location.routeSceneIds?.[0] ?? location.targetSceneId ?? 'ic-kapi',
        targetSceneId: location.targetSceneId,
        routeSceneIds: location.routeSceneIds,
        contextLabel: `${stepLabel} → ${location.officeName}`,
      });
    },
    []
  );

  const handleOpenIndoorTour = useCallback((buildingId: string) => {
    const mod = getBuildingWorkflowModule(buildingId);
    setIndoor360Mounted(true);
    setIndoor360({
      open: true,
      initialSceneId: mod?.defaultIndoorSceneId ?? 'ic-kapi',
      targetSceneId: undefined,
      routeSceneIds: mod?.defaultIndoorRoute ?? ['dis-kapi', 'ic-kapi', 'g4', 'g1', 'kat2-sag-ust'],
      contextLabel: mod?.indoorTourContextLabel ?? 'A Blok İç Mekân',
    });
  }, []);

  const handleSelectWorkflowFromSearch = useCallback(
    (buildingId: string, workflow: IibfWorkflow) => {
      const building = CAMPUS_BUILDINGS.find((b) => b.id === buildingId);
      if (building) {
        handleSelectBuilding(building);
      }
      handleOpenWorkflow(workflow);
    },
    [handleSelectBuilding, handleOpenWorkflow]
  );

  const handleSelectIndoorRoomFromSearch = useCallback(
    (scene: Indoor360Scene, routeSceneIds: string[]) => {
      const pilotMod = getPrimaryPilotModule();
      const pilotBuilding = pilotMod
        ? CAMPUS_BUILDINGS.find((b) => b.id === pilotMod.buildingId)
        : undefined;
      if (pilotBuilding) {
        handleSelectBuilding(pilotBuilding);
      }
      setIndoor360Mounted(true);
      setIndoor360({
        open: true,
        initialSceneId: scene.id,
        targetSceneId: scene.id,
        routeSceneIds,
        contextLabel: `${scene.title} (${scene.roomCode})`,
      });
    },
    [handleSelectBuilding]
  );

  // Global keyboard shortcuts: Ctrl+K / / (Search), 1-7 (Camera presets), R (Reset), D (Directory), Esc (Close directory)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchMounted(true);
        setDirectoryOpen(false);
        setSearchOpen((prev) => !prev);
        return;
      }

      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (isEditableElement(e.target)) return;
      if (activeWorkflow || indoor360.open || searchOpen) return;

      if (e.key === '/' && !selectedBuilding) {
        e.preventDefault();
        handleOpenSearch();
        return;
      }

      if (e.key === 'Escape' && directoryOpen) {
        setDirectoryOpen(false);
        return;
      }

      // Skip camera & directory hotkeys while the building drawer modal is open
      if (selectedBuilding) return;

      const lower = e.key.toLowerCase();
      if (lower === 'r') {
        e.preventDefault();
        handleSelectPreset(CAMERA_PRESETS[0]);
      } else if (lower === 'd') {
        e.preventDefault();
        setDirectoryOpen((prev) => !prev);
      } else if (/^[1-9]$/.test(e.key)) {
        const idx = Number(e.key) - 1;
        const preset = CAMERA_PRESETS[idx];
        if (preset) {
          e.preventDefault();
          handleSelectPreset(preset);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    activeWorkflow,
    indoor360.open,
    searchOpen,
    selectedBuilding,
    directoryOpen,
    handleOpenSearch,
    handleSelectPreset,
  ]);

  return (
    <main className="app-root">
      {/* Interactive 3D Stylized Architectural Maquette of BŞEÜ Gülümbe Campus */}
      <CampusScene
        selectedBuildingId={selectedBuilding?.id ?? null}
        hoveredBuildingId={hoveredBuildingId}
        showPins={showPins}
        showAdminUnits={showAdminUnits}
        showOutdoorRoute={showOutdoorRoute}
        paused={isMainScenePaused}
        cameraGoal={cameraGoal}
        onHoverBuilding={setHoveredBuildingId}
        onSelectBuilding={handleSelectBuilding}
        onCameraGoalCleared={() => setCameraGoal(null)}
      />

      {/* BŞEÜ Corporate Top HUD Bar */}
      <CampusHeader
        directoryOpen={directoryOpen}
        onToggleDirectory={() => setDirectoryOpen((prev) => !prev)}
        onOpenSearch={handleOpenSearch}
        onJumpToPilot={handleJumpToPilot}
        totalFaculties={CAMPUS_BUILDINGS.length}
      />

      {/* Collapsible Quick-Navigation Faculty Directory */}
      <FacultyDirectory
        open={directoryOpen}
        buildings={CAMPUS_BUILDINGS}
        selectedId={selectedBuilding?.id ?? null}
        hoveredId={hoveredBuildingId}
        onHover={setHoveredBuildingId}
        onSelect={handleSelectBuilding}
      />

      {/* Subtle Hover Discovery Banner */}
      {hoveredBuilding && !selectedBuilding && (
        <div className="hover-callout" role="status" aria-live="polite">
          <span
            className={`hover-callout-badge ${hoveredBuilding.category === 'admin' ? 'is-admin' : ''}`}
          >
            {hoveredBuilding.blockCode}
          </span>
          <span className="hover-callout-name">{hoveredBuilding.name}</span>
          <span className="hover-callout-action">
            {hoveredWorkflowCount > 0
              ? `${hoveredWorkflowCount} iş akışı · Tıkla`
              : 'Detay için tıkla'}
          </span>
        </div>
      )}

      {/* Bottom Floating Camera Viewpoint & Visibility Toolbar */}
      <CameraToolbar
        activePresetId={activePresetId}
        showPins={showPins}
        showAdminUnits={showAdminUnits}
        showOutdoorRoute={showOutdoorRoute}
        onSelectPreset={handleSelectPreset}
        onTogglePins={() => setShowPins((prev) => !prev)}
        onToggleAdminUnits={() => setShowAdminUnits((prev) => !prev)}
        onToggleOutdoorRoute={() => setShowOutdoorRoute((prev) => !prev)}
      />

      {/* Faculty Side Drawer (registry-driven live KAYSİS workflows) */}
      <WorkflowDrawer
        building={selectedBuilding}
        allBuildings={CAMPUS_BUILDINGS}
        onClose={handleCloseDrawer}
        onSwitchBuilding={handleSelectBuilding}
        onOpenWorkflow={handleOpenWorkflow}
        onOpenIndoorTour={handleOpenIndoorTour}
      />

      {/* Lazy-Loaded Hybrid Interactive Flowchart Modal */}
      {flowchartMounted && (
        <Suspense fallback={null}>
          <WorkflowFlowchartModal
            workflow={activeWorkflow}
            onClose={() => setActiveWorkflow(null)}
            onOpen360={handleOpen360FromStep}
          />
        </Suspense>
      )}

      {/* Lazy-Loaded 2D Floor Plan & 360° Street-View Style Indoor Navigation */}
      {indoor360Mounted && (
        <Suspense fallback={null}>
          <Indoor360Viewer
            open={indoor360.open}
            initialSceneId={indoor360.initialSceneId}
            targetSceneId={indoor360.targetSceneId}
            routeSceneIds={indoor360.routeSceneIds}
            contextLabel={indoor360.contextLabel}
            onClose={() => setIndoor360((prev) => ({ ...prev, open: false }))}
          />
        </Suspense>
      )}

      {/* Lazy-Loaded Unified Global Search Command Palette (Ctrl+K) */}
      {searchMounted && (
        <Suspense fallback={null}>
          <GlobalSearchModal
            open={searchOpen}
            onClose={() => setSearchOpen(false)}
            onSelectBuilding={handleSelectBuilding}
            onSelectWorkflow={handleSelectWorkflowFromSearch}
            onSelectIndoorRoom={handleSelectIndoorRoomFromSearch}
          />
        </Suspense>
      )}
    </main>
  );
};

export default App;
