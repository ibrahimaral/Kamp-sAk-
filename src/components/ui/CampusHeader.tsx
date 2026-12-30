import React from 'react';
import { Building2, ListTree, Search, Sparkles, X } from 'lucide-react';
import { getPrimaryPilotModule } from '../../data/workflowRegistry';

interface CampusHeaderProps {
  directoryOpen: boolean;
  onToggleDirectory: () => void;
  onOpenSearch: () => void;
  onJumpToPilot: () => void;
  totalFaculties: number;
}

export const CampusHeader: React.FC<CampusHeaderProps> = ({
  directoryOpen,
  onToggleDirectory,
  onOpenSearch,
  onJumpToPilot,
  totalFaculties,
}) => {
  const pilotMod = getPrimaryPilotModule();
  const pilotCount = pilotMod?.workflows.length ?? 0;

  return (
    <header className="hud-header" aria-label="Bilecik Şeyh Edebali Üniversitesi Üst Çubuk">
      <div className="brand-card">
        <div className="brand-emblem" aria-hidden="true">
          <svg viewBox="0 0 40 40" width="34" height="34" fill="none">
            <rect width="40" height="40" rx="10" fill="#7A1628" />
            <rect x="3" y="3" width="34" height="34" rx="7.5" stroke="#FFFFFF" strokeOpacity="0.3" strokeWidth="1.2" />
            {/* Stylized BŞEÜ Dome & Book/B Monogram */}
            <path d="M12 10H16V30H12V10Z" fill="#FFFFFF" />
            <path
              d="M16 10H23.5C26.5 10 28.5 11.7 28.5 14.3C28.5 16.2 27.4 17.6 25.6 18.2C27.9 18.9 29.2 20.6 29.2 23.1C29.2 27 26.6 30 22.4 30H16V10ZM19.8 17.1H22.6C24 17.1 24.9 16.2 24.9 14.9C24.9 13.7 24 13 22.6 13H19.8V17.1ZM19.8 26.8H22.4C24.3 26.8 25.4 25.6 25.4 23.7C25.4 21.8 24.2 20.5 22.2 20.5H19.8V26.8Z"
              fill="#FFFFFF"
            />
          </svg>
        </div>
        <div className="brand-copy">
          <span className="brand-eyebrow">BİLECİK ŞEYH EDEBALİ ÜNİVERSİTESİ</span>
          <h1 className="brand-title">Gülümbe Kampüsü İş Akış Rehberi</h1>
        </div>
        {pilotCount > 0 && (
          <button
            type="button"
            className="stage-pill"
            onClick={onJumpToPilot}
            title="İİBF (A Blok) süreçlerini aç"
          >
            <Sparkles size={12} aria-hidden="true" />
            <span>İİBF · {pilotCount} Süreç</span>
          </button>
        )}
      </div>

      <div className="hud-header-actions">
        <button
          type="button"
          className="global-search-trigger"
          onClick={onOpenSearch}
          title="Ara (Ctrl+K)"
        >
          <Search size={15} aria-hidden="true" />
          <span className="global-search-trigger-label">Süreç veya bina ara...</span>
          <kbd className="global-search-kbd">Ctrl K</kbd>
        </button>

        <button
          type="button"
          className={`directory-toggle-btn ${directoryOpen ? 'is-active' : ''}`}
          onClick={onToggleDirectory}
          aria-expanded={directoryOpen}
          aria-controls="campus-directory-panel"
          title="Birimler (D)"
        >
          {directoryOpen ? <X size={17} aria-hidden="true" /> : <ListTree size={17} aria-hidden="true" />}
          <span>Birimler</span>
          <span className="directory-count">
            <Building2 size={13} aria-hidden="true" />
            {totalFaculties}
          </span>
        </button>
      </div>
    </header>
  );
};
