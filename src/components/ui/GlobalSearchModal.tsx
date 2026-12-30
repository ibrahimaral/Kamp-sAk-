import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Building2,
  ChevronRight,
  Compass,
  GitBranch,
  MapPin,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { CAMPUS_BUILDINGS, type CampusBuilding } from '../../data/campusData';
import type { IibfWorkflow } from '../../data/iibfWorkflows';
import {
  getRouteToScene,
  IIBF_360_SCENES,
  type Indoor360Scene,
} from '../../data/iibfIndoor360';
import { getAllActiveWorkflowEntries, getWorkflowCount } from '../../data/workflowRegistry';

type SearchScope = 'all' | 'workflow' | 'room' | 'building';

type SearchResultItem =
  | {
      kind: 'workflow';
      id: string;
      buildingId: string;
      workflow: IibfWorkflow;
      title: string;
      subtitle: string;
      badge: string;
    }
  | {
      kind: 'room';
      id: string;
      scene: Indoor360Scene;
      title: string;
      subtitle: string;
      badge: string;
    }
  | {
      kind: 'building';
      id: string;
      building: CampusBuilding;
      title: string;
      subtitle: string;
      badge: string;
    };

interface GlobalSearchModalProps {
  open: boolean;
  onClose: () => void;
  onSelectBuilding: (building: CampusBuilding) => void;
  onSelectWorkflow: (buildingId: string, workflow: IibfWorkflow) => void;
  onSelectIndoorRoom: (scene: Indoor360Scene, routeSceneIds: string[]) => void;
}

const POPULAR_WORKFLOW_KEYWORDS = ['yemek bursu', 'mazeret', 'staj', 'kayıt', 'muafiyet'];

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({
  open,
  onClose,
  onSelectBuilding,
  onSelectWorkflow,
  onSelectIndoorRoom,
}) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const [query, setQuery] = useState('');
  const [scope, setScope] = useState<SearchScope>('all');
  const [activeIndex, setActiveIndex] = useState(0);

  const allWorkflowEntries = useMemo(() => getAllActiveWorkflowEntries(), []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      setQuery('');
      setScope('all');
      setActiveIndex(0);
      if (!dialog.open) {
        dialog.showModal();
      }
      requestAnimationFrame(() => {
        inputRef.current?.focus();
      });
    } else if (dialog.open) {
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

    // Light-dismiss backdrop fallback for browsers without native closedby="any"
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
        dialog.close();
      }
      pressedOutside = false;
    };

    dialog.addEventListener('close', handleClose);
    dialog.addEventListener('pointerdown', handlePointerDown);
    dialog.addEventListener('pointerup', handlePointerUp);

    return () => {
      dialog.removeEventListener('close', handleClose);
      dialog.removeEventListener('pointerdown', handlePointerDown);
      dialog.removeEventListener('pointerup', handlePointerUp);
    };
  }, [onClose]);

  const results = useMemo<SearchResultItem[]>(() => {
    const q = query.trim().toLocaleLowerCase('tr');
    const items: SearchResultItem[] = [];

    if (!q) {
      // Curated quick-start suggestions when search box is empty
      if (scope === 'all' || scope === 'workflow') {
        const featured = allWorkflowEntries
          .filter(({ workflow }) =>
            POPULAR_WORKFLOW_KEYWORDS.some((kw) =>
              workflow.title.toLocaleLowerCase('tr').includes(kw)
            )
          )
          .slice(0, 5);
        for (const entry of featured) {
          items.push({
            kind: 'workflow',
            id: `wf-${entry.workflow.id}`,
            buildingId: entry.buildingId,
            workflow: entry.workflow,
            title: entry.workflow.title,
            subtitle: `${entry.workflow.owner} · ${entry.workflow.steps.length} adım`,
            badge: entry.workflow.docNo,
          });
        }
      }

      if (scope === 'all' || scope === 'room') {
        const keyRooms = IIBF_360_SCENES.filter((sc) =>
          ['kat2-sag-ust', 'kat3-sag-alt', 'kat3-sag-ust', 'kat1-sag-ust', 'g1', 'ic-kapi'].includes(
            sc.id
          )
        );
        for (const scene of keyRooms) {
          items.push({
            kind: 'room',
            id: `room-${scene.id}`,
            scene,
            title: scene.title,
            subtitle: `A Blok · ${scene.floor}`,
            badge: scene.roomCode,
          });
        }
      }

      if (scope === 'all' || scope === 'building') {
        for (const building of CAMPUS_BUILDINGS.slice(0, 4)) {
          const wfCount = getWorkflowCount(building.id);
          items.push({
            kind: 'building',
            id: `bldg-${building.id}`,
            building,
            title: building.name,
            subtitle:
              wfCount > 0
                ? `${building.departments.length} bölüm · ${wfCount} iş akışı`
                : `${building.departments.length} bölüm`,
            badge: building.blockCode,
          });
        }
      }

      return items;
    }

    if (scope === 'all' || scope === 'workflow') {
      for (const entry of allWorkflowEntries) {
        const wf = entry.workflow;
        if (
          wf.title.toLocaleLowerCase('tr').includes(q) ||
          wf.docNo.toLocaleLowerCase('tr').includes(q) ||
          wf.owner.toLocaleLowerCase('tr').includes(q) ||
          wf.purpose.toLocaleLowerCase('tr').includes(q)
        ) {
          items.push({
            kind: 'workflow',
            id: `wf-${wf.id}`,
            buildingId: entry.buildingId,
            workflow: wf,
            title: wf.title,
            subtitle: `${wf.owner} · ${wf.steps.length} adım`,
            badge: wf.docNo,
          });
        }
      }
    }

    if (scope === 'all' || scope === 'room') {
      for (const scene of IIBF_360_SCENES) {
        if (
          scene.title.toLocaleLowerCase('tr').includes(q) ||
          scene.roomCode.toLocaleLowerCase('tr').includes(q) ||
          scene.floor.toLocaleLowerCase('tr').includes(q) ||
          scene.description.toLocaleLowerCase('tr').includes(q)
        ) {
          items.push({
            kind: 'room',
            id: `room-${scene.id}`,
            scene,
            title: scene.title,
            subtitle: `A Blok · ${scene.floor}`,
            badge: scene.roomCode,
          });
        }
      }
    }

    if (scope === 'all' || scope === 'building') {
      for (const building of CAMPUS_BUILDINGS) {
        const matchedDept = building.departments.find((d) =>
          d.toLocaleLowerCase('tr').includes(q)
        );
        if (
          building.name.toLocaleLowerCase('tr').includes(q) ||
          building.blockCode.toLocaleLowerCase('tr').includes(q) ||
          building.locationNote.toLocaleLowerCase('tr').includes(q) ||
          Boolean(matchedDept)
        ) {
          const wfCount = getWorkflowCount(building.id);
          items.push({
            kind: 'building',
            id: `bldg-${building.id}`,
            building,
            title: building.name,
            subtitle: matchedDept
              ? matchedDept
              : wfCount > 0
                ? `${building.departments.length} bölüm · ${wfCount} iş akışı`
                : `${building.departments.length} bölüm`,
            badge: building.blockCode,
          });
        }
      }
    }

    return items.slice(0, 24);
  }, [query, scope, allWorkflowEntries]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, scope]);

  useEffect(() => {
    const listEl = listRef.current;
    if (!listEl) return;
    const activeEl = listEl.children[activeIndex] as HTMLElement | undefined;
    activeEl?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex]);

  const handleActivateItem = (item: SearchResultItem) => {
    onClose();
    if (item.kind === 'workflow') {
      onSelectWorkflow(item.buildingId, item.workflow);
    } else if (item.kind === 'room') {
      onSelectIndoorRoom(item.scene, getRouteToScene(item.scene.id));
    } else {
      onSelectBuilding(item.building);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (results.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % results.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + results.length) % results.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const chosen = results[activeIndex];
      if (chosen) handleActivateItem(chosen);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className="gsearch-dialog"
      aria-label="Kampüs, İş Akışı ve Oda Hızlı Arama"
      {...({ closedby: 'any' } as Record<string, string>)}
    >
      {open && (
        <div ref={sheetRef} className="gsearch-sheet">
          <div className="gsearch-input-row">
            <Search size={18} className="gsearch-input-icon" aria-hidden="true" />
            <input
              ref={inputRef}
              type="search"
              className="gsearch-input"
              placeholder="Süreç, bina veya oda ara..."
              aria-label="İş akışı, bina, bölüm veya oda ara"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleKeyDown}
            />
            <kbd className="gsearch-kbd">ESC</kbd>
            <button
              type="button"
              className="gsearch-close-btn"
              aria-label="Aramayı kapat"
              onClick={onClose}
            >
              <X size={17} aria-hidden="true" />
            </button>
          </div>

          <div className="gsearch-scope-bar" role="tablist" aria-label="Arama kategorisi">
            {(
              [
                { id: 'all', label: 'Tümü' },
                { id: 'workflow', label: `İş Akışları (${allWorkflowEntries.length})` },
                { id: 'room', label: `A Blok Odaları (${IIBF_360_SCENES.length})` },
                { id: 'building', label: `Binalar (${CAMPUS_BUILDINGS.length})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={scope === tab.id}
                className={`gsearch-scope-btn ${scope === tab.id ? 'is-active' : ''}`}
                onClick={() => setScope(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="gsearch-section-label">
            {query.trim() ? (
              <span>{results.length} sonuç</span>
            ) : (
              <span className="gsearch-featured-label">
                <Sparkles size={13} aria-hidden="true" />
                Sık Kullanılanlar
              </span>
            )}
          </div>

          <ul ref={listRef} className="gsearch-list scroller" role="listbox">
            {results.map((item, idx) => {
              const isActive = idx === activeIndex;
              return (
                <li key={item.id} role="option" aria-selected={isActive}>
                  <button
                    type="button"
                    className={`gsearch-item ${isActive ? 'is-active' : ''}`}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => handleActivateItem(item)}
                  >
                    <span className={`gsearch-item-icon is-${item.kind}`} aria-hidden="true">
                      {item.kind === 'workflow' ? (
                        <GitBranch size={16} />
                      ) : item.kind === 'room' ? (
                        <Compass size={16} />
                      ) : (
                        <Building2 size={16} />
                      )}
                    </span>

                    <span className="gsearch-item-copy">
                      <span className="gsearch-item-top">
                        <span className={`gsearch-item-badge is-${item.kind}`}>{item.badge}</span>
                        <strong className="gsearch-item-title">{item.title}</strong>
                      </span>
                      <span className="gsearch-item-sub">
                        {item.kind === 'room' && <MapPin size={11} aria-hidden="true" />}
                        {item.subtitle}
                      </span>
                    </span>

                    <span className="gsearch-item-action">
                      {item.kind === 'workflow'
                        ? 'Şemayı Aç'
                        : item.kind === 'room'
                          ? 'Kroki & 360°'
                          : 'Binaya Git'}
                      <ChevronRight size={14} aria-hidden="true" />
                    </span>
                  </button>
                </li>
              );
            })}

            {results.length === 0 && (
              <li className="gsearch-empty">
                &ldquo;{query}&rdquo; ile eşleşen iş akışı, oda veya bina bulunamadı.
              </li>
            )}
          </ul>

          <footer className="gsearch-footer">
            <span>
              <kbd>↑</kbd> <kbd>↓</kbd> Seç · <kbd>Enter</kbd> Aç · <kbd>Esc</kbd> Kapat
            </span>
            <span>BŞEÜ Kampüs</span>
          </footer>
        </div>
      )}
    </dialog>
  );
};
