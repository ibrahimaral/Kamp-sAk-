import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Building2,
  ChevronRight,
  ClipboardList,
  Compass,
  Footprints,
  GitBranch,
  GraduationCap,
  Layers,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import type { CampusBuilding } from '../../data/campusData';
import { getOutdoorRoute } from '../../data/campusRoutes';
import type { IibfWorkflow } from '../../data/iibfWorkflows';
import { parseWorkflowRevision } from '../../data/workflowGovernance';
import {
  getBuildingWorkflowModule,
  getPrimaryPilotModule,
} from '../../data/workflowRegistry';

type WorkflowTab = 'all' | 'ogrenci' | 'akademik' | 'idari';

// Feature-detect native discrete display transition (handles Firefox bug 1882408)
let cachedDisplayTransitionSupport: boolean | undefined;
function canTransitionDisplay(): boolean {
  if (cachedDisplayTransitionSupport !== undefined) return cachedDisplayTransitionSupport;
  if (
    typeof window === 'undefined' ||
    !window.CSS?.supports?.('transition-behavior', 'allow-discrete') ||
    !document.body
  ) {
    return false;
  }
  const probe = document.createElement('div');
  probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;';
  document.body.appendChild(probe);
  getComputedStyle(probe).display;
  probe.style.display = 'none';
  cachedDisplayTransitionSupport = getComputedStyle(probe).display === 'block';
  probe.remove();
  return cachedDisplayTransitionSupport;
}

function supportsTopLayerExit(): boolean {
  return Boolean(
    typeof window !== 'undefined' &&
      window.CSS?.supports?.('overlay', 'auto') &&
      canTransitionDisplay()
  );
}

interface WorkflowDrawerProps {
  building: CampusBuilding | null;
  allBuildings: CampusBuilding[];
  onClose: () => void;
  onSwitchBuilding: (building: CampusBuilding) => void;
  onOpenWorkflow: (workflow: IibfWorkflow) => void;
  onOpenIndoorTour: (buildingId: string) => void;
}

export const WorkflowDrawer: React.FC<WorkflowDrawerProps> = ({
  building,
  allBuildings,
  onClose,
  onSwitchBuilding,
  onOpenWorkflow,
  onOpenIndoorTour,
}) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const [activeTab, setActiveTab] = useState<WorkflowTab>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [renderedBuilding, setRenderedBuilding] = useState<CampusBuilding | null>(building);

  useEffect(() => {
    if (building) {
      setRenderedBuilding(building);
      setActiveTab('all');
      setSearchQuery('');
    }
  }, [building]);

  const animatedClose = useCallback(async () => {
    const dialog = dialogRef.current;
    if (!dialog || !dialog.open) return;

    if (!supportsTopLayerExit()) {
      dialog.setAttribute('data-closing', '');
      const animations = dialog.getAnimations({ subtree: true });
      if (animations.length > 0) {
        await Promise.race([
          Promise.allSettled(animations.map((a) => a.finished)),
          new Promise((r) => setTimeout(r, 600)),
        ]);
      }
      if (!dialog.hasAttribute('data-closing')) return;
      dialog.removeAttribute('data-closing');
    }

    if (dialog.open) {
      dialog.close();
    }
  }, []);

  // Synchronize React `building` state with native modal <dialog> top-layer lifecycle
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (building) {
      dialog.removeAttribute('data-closing');
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      void animatedClose();
    }
  }, [building, animatedClose]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleCancel = (event: Event) => {
      if (event.cancelable) {
        event.preventDefault();
        void animatedClose();
      }
    };

    const handleClose = () => {
      dialog.returnValue = '';
      onClose();
    };

    dialog.addEventListener('cancel', handleCancel);
    dialog.addEventListener('close', handleClose);

    let pressedOutside = false;
    const isOutsideSheet = (e: PointerEvent) => {
      const sheet = sheetRef.current;
      if (!sheet) return false;
      const r = sheet.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };

    const handlePointerDown = (e: PointerEvent) => {
      pressedOutside = isOutsideSheet(e);
    };
    const handlePointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutsideSheet(e)) {
        void animatedClose();
      }
      pressedOutside = false;
    };

    dialog.addEventListener('pointerdown', handlePointerDown);
    dialog.addEventListener('pointerup', handlePointerUp);

    return () => {
      dialog.removeEventListener('cancel', handleCancel);
      dialog.removeEventListener('close', handleClose);
      dialog.removeEventListener('pointerdown', handlePointerDown);
      dialog.removeEventListener('pointerup', handlePointerUp);
    };
  }, [animatedClose, onClose]);

  const activeBuilding = building ?? renderedBuilding;
  const activeWorkflowModule = activeBuilding
    ? getBuildingWorkflowModule(activeBuilding.id)
    : null;
  const activeWorkflows = activeWorkflowModule?.workflows ?? [];
  const hasLiveWorkflows = activeWorkflows.length > 0;

  const primaryPilotModule = useMemo(() => getPrimaryPilotModule(), []);
  const pilotBuilding = useMemo(
    () =>
      primaryPilotModule
        ? allBuildings.find((b) => b.id === primaryPilotModule.buildingId) ?? null
        : null,
    [allBuildings, primaryPilotModule]
  );

  const outdoorRoute = useMemo(
    () => (activeBuilding ? getOutdoorRoute(activeBuilding.id) : null),
    [activeBuilding]
  );

  const workflowCounts = useMemo(() => {
    return {
      all: activeWorkflows.length,
      ogrenci: activeWorkflows.filter((w) => w.category === 'ogrenci').length,
      akademik: activeWorkflows.filter((w) => w.category === 'akademik').length,
      idari: activeWorkflows.filter((w) => w.category === 'idari').length,
    };
  }, [activeWorkflows]);

  const filteredWorkflows = useMemo(() => {
    const q = searchQuery.trim().toLocaleLowerCase('tr');
    return activeWorkflows.filter((wf) => {
      if (activeTab !== 'all' && wf.category !== activeTab) return false;
      if (!q) return true;
      return (
        wf.title.toLocaleLowerCase('tr').includes(q) ||
        wf.docNo.toLocaleLowerCase('tr').includes(q) ||
        wf.owner.toLocaleLowerCase('tr').includes(q) ||
        wf.purpose.toLocaleLowerCase('tr').includes(q)
      );
    });
  }, [activeWorkflows, activeTab, searchQuery]);

  const currentIndex = activeBuilding
    ? allBuildings.findIndex((b) => b.id === activeBuilding.id)
    : -1;

  const handleStepBuilding = (delta: number) => {
    if (currentIndex < 0) return;
    const nextIdx = (currentIndex + delta + allBuildings.length) % allBuildings.length;
    onSwitchBuilding(allBuildings[nextIdx]);
  };

  return (
    <dialog
      ref={dialogRef}
      className="workflow-drawer-dialog"
      aria-labelledby="workflow-drawer-title"
      {...({ closedby: 'any' } as Record<string, string>)}
    >
      <div ref={sheetRef} className="workflow-drawer-sheet">
        {activeBuilding && (
          <>
            {/* === Corporate Deep Navy & Burgundy Header === */}
            <header className="drawer-header">
              <div className="drawer-header-top">
                <div className="drawer-badges">
                  <span
                    className={`drawer-block-badge ${activeBuilding.category === 'admin' ? 'is-admin' : ''}`}
                  >
                    {activeBuilding.blockCode}
                  </span>
                  {hasLiveWorkflows ? (
                    <span className="drawer-pilot-pill">
                      <Sparkles size={12} aria-hidden="true" />
                      {activeWorkflowModule?.badgeLabel ?? 'Aktif Pilot Fakülte'}
                    </span>
                  ) : (
                    <span className="drawer-category-pill">
                      {activeBuilding.category === 'faculty'
                        ? 'Akademik Fakülte'
                        : 'Merkezi Birim'}
                    </span>
                  )}
                </div>

                <div className="drawer-header-actions">
                  <button
                    type="button"
                    className="drawer-nav-btn"
                    aria-label="Önceki birime geç"
                    title="Önceki birim"
                    onClick={() => handleStepBuilding(-1)}
                  >
                    <ArrowLeft size={16} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="drawer-nav-btn"
                    aria-label="Sonraki birime geç"
                    title="Sonraki birim"
                    onClick={() => handleStepBuilding(1)}
                  >
                    <ArrowRight size={16} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="drawer-close-btn"
                    aria-label="İş akış panelini kapat"
                    autoFocus
                    onClick={() => void animatedClose()}
                  >
                    <X size={18} aria-hidden="true" />
                  </button>
                </div>
              </div>

              <h1 id="workflow-drawer-title" className="drawer-title">
                {activeBuilding.name}
              </h1>

              <p className="drawer-location">
                <MapPin size={14} aria-hidden="true" />
                <span>{activeBuilding.locationNote}</span>
              </p>

              <div className="drawer-stats-row">
                <div className="drawer-stat">
                  <Building2 size={14} aria-hidden="true" />
                  <span>{activeBuilding.departments.length} Bölüm</span>
                </div>
                <div className="drawer-stat">
                  <GitBranch size={14} aria-hidden="true" />
                  <span>
                    {hasLiveWorkflows
                      ? `${activeWorkflows.length} İş Akışı`
                      : 'Yakında'}
                  </span>
                </div>
                {outdoorRoute && (
                  <div className="drawer-stat">
                    <Footprints size={14} aria-hidden="true" />
                    <span>{outdoorRoute.walkSummary}</span>
                  </div>
                )}
              </div>
            </header>

            {/* === Scrollable Drawer Body === */}
            <div className="drawer-body scroller">
              {/* Compact Faculty Info & Departments */}
              <section className="drawer-section drawer-arch-card" aria-label="Bina ve bölümler">
                <div className="drawer-section-head">
                  <Layers size={15} aria-hidden="true" />
                  <h2>Bölümler</h2>
                </div>
                <div className="drawer-chip-list" aria-label="Bölümler">
                  {activeBuilding.departments.map((dept) => (
                    <span key={dept} className="drawer-dept-chip">
                      {dept}
                    </span>
                  ))}
                </div>
              </section>

              {hasLiveWorkflows ? (
                /* === ACTIVE BUILDING LIVE KAYSİS WORKFLOW CATALOG === */
                <section className="drawer-section" aria-label={`${activeBuilding.shortName} İş Akış Süreçleri`}>
                  <div className="drawer-section-head">
                    <GitBranch size={15} aria-hidden="true" />
                    <h2>İş Akışları</h2>
                    <span className="skeleton-stage-badge">
                      {filteredWorkflows.length} / {activeWorkflows.length}
                    </span>
                  </div>

                  {/* Live Search */}
                  <div className="drawer-search-wrap">
                    <Search size={15} className="directory-search-icon" aria-hidden="true" />
                    <input
                      type="search"
                      className="directory-search-input"
                      placeholder="Süreç veya kod ara..."
                      aria-label="İş akış süreçlerinde ara"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>

                  {/* Category Filter Tabs */}
                  <div className="workflow-tabs" role="tablist" aria-label="İş akışı kategorileri">
                    {(
                      [
                        { id: 'all', label: `Tümü (${workflowCounts.all})`, icon: ClipboardList },
                        { id: 'ogrenci', label: `Öğrenci (${workflowCounts.ogrenci})`, icon: GraduationCap },
                        { id: 'akademik', label: `Akademik (${workflowCounts.akademik})`, icon: BookOpen },
                        { id: 'idari', label: `İdari (${workflowCounts.idari})`, icon: ShieldCheck },
                      ] as const
                    ).map(({ id, label, icon: Icon }) => (
                      <button
                        key={id}
                        type="button"
                        role="tab"
                        aria-selected={activeTab === id}
                        className={`workflow-tab-btn ${activeTab === id ? 'is-active' : ''}`}
                        onClick={() => setActiveTab(id)}
                      >
                        <Icon size={13} aria-hidden="true" />
                        <span>{label}</span>
                      </button>
                    ))}
                  </div>

                  {/* Real Clickable KAYSİS Workflow Cards */}
                  <ul className="workflow-slot-list">
                    {filteredWorkflows.map((wf) => {
                      const decisionCount = wf.steps.filter((s) => s.type === 'decision').length;
                      const rev = parseWorkflowRevision(wf.publishDate, wf.revision);
                      return (
                        <li key={wf.id}>
                          <button
                            type="button"
                            className="workflow-live-card"
                            onClick={() => onOpenWorkflow(wf)}
                          >
                            <div className="workflow-live-top">
                              <span className={`workflow-doc-code is-${wf.category}`}>
                                {wf.docNo}
                              </span>
                              <span className="workflow-live-title">{wf.title}</span>
                              <ChevronRight size={16} className="workflow-live-arrow" aria-hidden="true" />
                            </div>
                            <div className="workflow-live-meta">
                              <span>{wf.steps.length} adım</span>
                              {decisionCount > 0 && (
                                <span className="workflow-decision-tag">
                                  {decisionCount} karar noktası
                                </span>
                              )}
                              <span
                                className={`workflow-rev-tag ${rev.isCurrent ? 'is-current' : 'is-legacy'}`}
                              >
                                {rev.isCurrent ? `${rev.year} Güncel` : rev.year ?? '2018'}
                              </span>
                              <span className="workflow-live-cta">Şemayı Aç</span>
                            </div>
                          </button>
                        </li>
                      );
                    })}
                    {filteredWorkflows.length === 0 && (
                      <li className="workflow-slot-empty">
                        Aramanızla eşleşen iş akışı bulunamadı.
                      </li>
                    )}
                  </ul>
                </section>
              ) : (
                /* === NON-PILOT FACULTY CLEAN REDIRECT CARD === */
                <section className="drawer-section drawer-pilot-notice" aria-label="Pilot kapsam bilgisi">
                  <div className="drawer-section-head">
                    <Sparkles size={15} aria-hidden="true" />
                    <h2>Pilot Kapsamı</h2>
                  </div>
                  <p className="drawer-arch-text">
                    İş akış şemaları ve bina içi kroki şu an pilot fakülte olan{' '}
                    <strong>
                      {pilotBuilding?.name ?? 'İİBF'} ({pilotBuilding?.blockCode ?? 'A BLOK'})
                    </strong>{' '}
                    için aktiftir.
                  </p>
                  {pilotBuilding && primaryPilotModule && (
                    <button
                      type="button"
                      className="drawer-jump-iibf-btn"
                      onClick={() => onSwitchBuilding(pilotBuilding)}
                    >
                      <span>
                        {pilotBuilding.blockCode} · {primaryPilotModule.workflows.length} Süreci Aç
                      </span>
                      <ArrowRight size={15} aria-hidden="true" />
                    </button>
                  )}
                </section>
              )}
            </div>

            {/* === Footer: Direct Indoor Navigation Launcher === */}
            {activeWorkflowModule?.hasIndoorNavigation && (
              <footer className="drawer-footer">
                <button
                  type="button"
                  className="iibf-360-footer-btn"
                  onClick={() => onOpenIndoorTour(activeBuilding.id)}
                >
                  <span className="iibf-360-footer-icon" aria-hidden="true">
                    <Compass size={19} />
                  </span>
                  <span className="iibf-360-footer-copy">
                    <strong>
                      {activeWorkflowModule.indoorTourTitle ?? `${activeBuilding.blockCode} Kroki & 360°`}
                    </strong>
                    <span>
                      {activeWorkflowModule.indoorTourSubtitle ?? 'Kat planları ve oda konumları'}
                    </span>
                  </span>
                  <ChevronRight size={17} aria-hidden="true" />
                </button>
              </footer>
            )}
          </>
        )}
      </div>
    </dialog>
  );
};
