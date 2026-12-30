import React from 'react';
import {
  Camera,
  Eye,
  EyeOff,
  Landmark,
  RotateCcw,
  Route,
} from 'lucide-react';
import { CAMERA_PRESETS, type CameraPreset } from '../../data/campusData';

interface CameraToolbarProps {
  activePresetId: string | null;
  showPins: boolean;
  showAdminUnits: boolean;
  showOutdoorRoute: boolean;
  onSelectPreset: (preset: CameraPreset) => void;
  onTogglePins: () => void;
  onToggleAdminUnits: () => void;
  onToggleOutdoorRoute: () => void;
}

export const CameraToolbar: React.FC<CameraToolbarProps> = ({
  activePresetId,
  showPins,
  showAdminUnits,
  showOutdoorRoute,
  onSelectPreset,
  onTogglePins,
  onToggleAdminUnits,
  onToggleOutdoorRoute,
}) => {
  return (
    <div className="camera-toolbar-wrap" role="region" aria-label="Kamera ve Görünüm Kontrolleri">
      <div className="camera-toolbar">
        <div className="camera-toolbar-label" aria-hidden="true">
          <Camera size={15} />
          <span>Açılar</span>
        </div>

        <div className="camera-preset-group" role="group" aria-label="Hazır kamera açıları">
          {CAMERA_PRESETS.map((preset, index) => (
            <button
              key={preset.id}
              type="button"
              className={`camera-preset-btn ${activePresetId === preset.id ? 'is-active' : ''}`}
              title={`${preset.label} (Kısayol: ${index + 1})`}
              onClick={() => onSelectPreset(preset)}
            >
              {preset.shortLabel}
            </button>
          ))}
        </div>

        <div className="toolbar-divider" aria-hidden="true" />

        <div className="toolbar-toggles">
          <button
            type="button"
            className={`toolbar-icon-btn ${showPins ? 'is-active' : ''}`}
            onClick={onTogglePins}
            aria-pressed={showPins}
            title={showPins ? 'Fakülte etiketlerini gizle' : 'Fakülte etiketlerini göster'}
          >
            {showPins ? <Eye size={15} aria-hidden="true" /> : <EyeOff size={15} aria-hidden="true" />}
            <span>Etiketler</span>
          </button>

          <button
            type="button"
            className={`toolbar-icon-btn ${showAdminUnits ? 'is-active' : ''}`}
            onClick={onToggleAdminUnits}
            aria-pressed={showAdminUnits}
            title="Rektörlük ve Kütüphane pinlerini aç/kapat"
          >
            <Landmark size={15} aria-hidden="true" />
            <span>İdari</span>
          </button>

          <button
            type="button"
            className={`toolbar-icon-btn ${showOutdoorRoute ? 'is-active' : ''}`}
            onClick={onToggleOutdoorRoute}
            aria-pressed={showOutdoorRoute}
            title="Tarihi Ana Kapı'dan seçili binaya 3D yürüyüş rotasını aç/kapat"
          >
            <Route size={15} aria-hidden="true" />
            <span>Rota</span>
          </button>

          <button
            type="button"
            className="toolbar-icon-btn"
            onClick={() => onSelectPreset(CAMERA_PRESETS[0])}
            title="Kamerayı başlangıç kuş bakışı açısına sıfırla (Kısayol: R)"
            aria-label="Kamerayı sıfırla"
          >
            <RotateCcw size={15} aria-hidden="true" />
          </button>
        </div>
      </div>

      <p className="controls-hint">
        <strong>Sürükle:</strong> Döndür · <strong>Tekerlek:</strong> Yakınlaştır ·{' '}
        <strong>Ctrl+K:</strong> Ara · <strong>1–7:</strong> Açılar · <strong>R:</strong> Sıfırla
      </p>
    </div>
  );
};
