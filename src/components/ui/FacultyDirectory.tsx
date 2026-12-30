import React, { useMemo, useState } from 'react';
import { ChevronRight, MapPin, Search, Sparkles } from 'lucide-react';
import type { BuildingCategory, CampusBuilding } from '../../data/campusData';
import { getWorkflowCount } from '../../data/workflowRegistry';

interface FacultyDirectoryProps {
  open: boolean;
  buildings: CampusBuilding[];
  selectedId: string | null;
  hoveredId: string | null;
  onHover: (id: string | null) => void;
  onSelect: (building: CampusBuilding) => void;
}

export const FacultyDirectory: React.FC<FacultyDirectoryProps> = ({
  open,
  buildings,
  selectedId,
  hoveredId,
  onHover,
  onSelect,
}) => {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | BuildingCategory>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLocaleLowerCase('tr');
    return buildings.filter((b) => {
      if (filter !== 'all' && b.category !== filter) return false;
      if (!q) return true;
      return (
        b.name.toLocaleLowerCase('tr').includes(q) ||
        b.blockCode.toLocaleLowerCase('tr').includes(q) ||
        b.departments.some((d) => d.toLocaleLowerCase('tr').includes(q))
      );
    });
  }, [buildings, filter, query]);

  if (!open) return null;

  return (
    <aside
      id="campus-directory-panel"
      className="directory-panel"
      aria-label="Kampüs Fakülte ve Birim Rehberi"
    >
      <div className="directory-search-wrap">
        <Search size={15} className="directory-search-icon" aria-hidden="true" />
        <input
          type="search"
          className="directory-search-input"
          placeholder="Fakülte, blok veya bölüm ara..."
          aria-label="Fakülte, blok veya bölüm ara"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      <div className="directory-filter-row" role="tablist" aria-label="Birim türü filtresi">
        {(
          [
            { id: 'all', label: 'Tümü' },
            { id: 'faculty', label: 'Fakülteler' },
            { id: 'admin', label: 'İdari / Merkez' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={filter === tab.id}
            className={`directory-filter-btn ${filter === tab.id ? 'is-active' : ''}`}
            onClick={() => setFilter(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <ul className="directory-list scroller">
        {filtered.map((building) => {
          const isSelected = selectedId === building.id;
          const isHovered = hoveredId === building.id;
          const workflowCount = getWorkflowCount(building.id);
          return (
            <li key={building.id}>
              <button
                type="button"
                className={`directory-item ${isSelected ? 'is-selected' : ''} ${isHovered ? 'is-hovered' : ''}`}
                onMouseEnter={() => onHover(building.id)}
                onMouseLeave={() => onHover(null)}
                onClick={() => onSelect(building)}
              >
                <span
                  className={`directory-block-tag ${building.category === 'admin' ? 'is-admin' : ''}`}
                >
                  {building.blockCode}
                </span>
                <span className="directory-item-body">
                  <span className="directory-item-name">{building.name}</span>
                  <span className={`directory-item-meta ${workflowCount > 0 ? 'is-pilot' : ''}`}>
                    {workflowCount > 0 ? (
                      <>
                        <Sparkles size={11} aria-hidden="true" />
                        {workflowCount} iş akışı
                      </>
                    ) : (
                      <>
                        <MapPin size={11} aria-hidden="true" />
                        {building.departments.length} bölüm
                      </>
                    )}
                  </span>
                </span>
                <ChevronRight size={15} className="directory-chevron" aria-hidden="true" />
              </button>
            </li>
          );
        })}
        {filtered.length === 0 && (
          <li className="directory-empty">Aramanızla eşleşen birim bulunamadı.</li>
        )}
      </ul>
    </aside>
  );
};
