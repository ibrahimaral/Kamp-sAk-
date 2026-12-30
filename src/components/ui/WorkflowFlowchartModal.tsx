import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  CalendarCheck,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Compass,
  ExternalLink,
  FileText,
  GitBranch,
  Globe,
  MapPin,
  RotateCcw,
  Scale,
  ShieldCheck,
  UserCheck,
  X,
} from 'lucide-react';
import type { IibfWorkflow, IibfWorkflowStep } from '../../data/iibfWorkflows';
import { resolveStepLocation, type PhysicalLocationInfo } from '../../data/iibfIndoor360';
import { resolveWorkflowGovernance } from '../../data/workflowGovernance';
import {
  resolveStepSystemLinks,
  resolveWorkflowSystemLinks,
} from '../../data/workflowSystemLinks';

interface WorkflowFlowchartModalProps {
  workflow: IibfWorkflow | null;
  onClose: () => void;
  onOpen360: (location: PhysicalLocationInfo, stepLabel: string) => void;
}

export const WorkflowFlowchartModal: React.FC<WorkflowFlowchartModalProps> = ({
  workflow,
  onClose,
  onOpen360,
}) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [decisions, setDecisions] = useState<Record<string, 'yes' | 'no'>>({});
  const [metaExpanded, setMetaExpanded] = useState<boolean>(false);
  const [selectedStepId, setSelectedStepId] = useState<string | null>(null);

  useEffect(() => {
    setDecisions({});
    setMetaExpanded(false);
    setSelectedStepId(workflow?.steps[0]?.id ?? null);
  }, [workflow]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (workflow && !dialog.open) {
      dialog.showModal();
    } else if (!workflow && dialog.open) {
      dialog.close();
    }
  }, [workflow]);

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

  // Compute which steps are active vs halted by an interactive EVET/HAYIR decision stop branch
  const stepStates = useMemo(() => {
    if (!workflow) return new Map<string, 'active' | 'branch-stop' | 'dimmed'>();
    const map = new Map<string, 'active' | 'branch-stop' | 'dimmed'>();
    let halted = false;

    for (const step of workflow.steps) {
      if (halted) {
        map.set(step.id, 'dimmed');
        continue;
      }
      if (step.type === 'decision') {
        const chosen = decisions[step.id];
        const cont = step.continueBranch ?? 'yes';
        if (chosen && chosen !== cont) {
          map.set(step.id, 'branch-stop');
          halted = true;
        } else {
          map.set(step.id, 'active');
        }
      } else {
        map.set(step.id, 'active');
      }
    }
    return map;
  }, [workflow, decisions]);

  const decisionCount = useMemo(
    () => workflow?.steps.filter((s) => s.type === 'decision').length ?? 0,
    [workflow]
  );

  const workflowLinks = useMemo(
    () => (workflow ? resolveWorkflowSystemLinks(workflow) : []),
    [workflow]
  );

  const quickSystemLinks = useMemo(
    () => workflowLinks.filter((link) => link.kind !== 'form'),
    [workflowLinks]
  );

  const quickOfficialFormLinks = useMemo(
    () => workflowLinks.filter((link) => link.kind === 'form'),
    [workflowLinks]
  );

  const governance = useMemo(
    () => (workflow ? resolveWorkflowGovernance(workflow) : null),
    [workflow]
  );

  const hasCustomDecisions = Object.keys(decisions).length > 0;

  const handleChooseDecision = (stepId: string, choice: 'yes' | 'no') => {
    setDecisions((prev) => ({ ...prev, [stepId]: choice }));
    setSelectedStepId(stepId);
  };

  const renderStepNode = (step: IibfWorkflowStep, idx: number) => {
    const state = stepStates.get(step.id) ?? 'active';
    const isSelected = selectedStepId === step.id;
    const location = resolveStepLocation(step.actor, step.document, step.text, {
      locationId: step.locationId,
      locationMode: step.locationMode,
    });
    const stepLinks = resolveStepSystemLinks(step.document, step.text, workflow ?? undefined);
    const chosen = decisions[step.id];
    const contBranch = step.continueBranch ?? 'yes';
    const isLast = workflow ? idx === workflow.steps.length - 1 : true;

    return (
      <div
        key={step.id}
        className={`wf-row is-${state} ${isSelected ? 'is-selected' : ''}`}
      >
        {/* Column 1: SORUMLU */}
        <div className="wf-col-actor">
          <span className="wf-actor-pill">
            <UserCheck size={13} aria-hidden="true" />
            <span>{step.actor}</span>
          </span>
        </div>

        {/* Column 2: İŞ AKIŞI NODE + DECISION INTERACTION */}
        <div className="wf-col-flow">
          {step.type === 'decision' ? (
            <div className="wf-decision-wrap">
              <div
                className={`wf-node-card is-decision ${chosen ? 'has-choice' : ''}`}
                onClick={() => setSelectedStepId(step.id)}
              >
                <div className="wf-decision-head">
                  <span className="wf-step-badge is-decision">KARAR NOKTASI</span>
                  <span className="wf-step-index">Adım {idx + 1}</span>
                </div>
                <p className="wf-node-text">{step.text}</p>

                {/* Interactive EVET / HAYIR Path Highlight Controls */}
                <div className="wf-decision-buttons" role="group" aria-label={`${step.text} karar seçimi`}>
                  <button
                    type="button"
                    className={`wf-choice-btn ${chosen === 'yes' ? 'is-chosen' : ''} ${contBranch === 'yes' ? 'is-continue' : 'is-stop'}`}
                    aria-pressed={chosen === 'yes'}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleChooseDecision(step.id, 'yes');
                    }}
                  >
                    EVET
                    <small>{contBranch === 'yes' ? 'Devam →' : 'Alternatif Dal'}</small>
                  </button>
                  <button
                    type="button"
                    className={`wf-choice-btn ${chosen === 'no' ? 'is-chosen' : ''} ${contBranch === 'no' ? 'is-continue' : 'is-stop'}`}
                    aria-pressed={chosen === 'no'}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleChooseDecision(step.id, 'no');
                    }}
                  >
                    HAYIR
                    <small>{contBranch === 'no' ? 'Devam →' : 'Alternatif Dal'}</small>
                  </button>
                </div>

                {/* Branch Outcomes Box */}
                <div className="wf-branch-outcomes">
                  <div
                    className={`wf-branch-card ${chosen === 'yes' ? 'is-highlighted' : chosen === 'no' ? 'is-muted' : ''}`}
                  >
                    <strong>EVET ise:</strong>{' '}
                    <span>{step.yesAction || 'Süreç bir sonraki adımdan devam eder.'}</span>
                  </div>
                  <div
                    className={`wf-branch-card ${chosen === 'no' ? 'is-highlighted' : chosen === 'yes' ? 'is-muted' : ''}`}
                  >
                    <strong>HAYIR ise:</strong>{' '}
                    <span>{step.noAction || 'Süreç bir sonraki adımdan devam eder.'}</span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <button
              type="button"
              className={`wf-node-card is-${step.type}`}
              onClick={() => setSelectedStepId(step.id)}
            >
              <div className="wf-node-meta-row">
                <span className={`wf-step-badge is-${step.type}`}>
                  {step.type === 'start'
                    ? 'BAŞLANGIÇ'
                    : step.type === 'end'
                      ? 'TAMAMLANDI'
                      : `ADIM ${idx + 1}`}
                </span>
                {step.type === 'end' && <CheckCircle2 size={15} className="wf-end-icon" aria-hidden="true" />}
              </div>
              <p className="wf-node-text">{step.text}</p>
            </button>
          )}

          {!isLast && (
            <div
              className={`wf-connector ${state === 'branch-stop' || state === 'dimmed' ? 'is-halted' : ''}`}
              aria-hidden="true"
            >
              <span className="wf-connector-line" />
              <ArrowDown size={15} />
            </div>
          )}
        </div>

        {/* Column 3: BELGE / MEVZUAT + A BLOK PHYSICAL WAYFINDING & 360° LAUNCH */}
        <div className="wf-col-meta">
          {step.document && (
            <span className="wf-doc-tag" title="Kullanılan Sistem / Belge / Mevzuat">
              <FileText size={12} aria-hidden="true" />
              <span>{step.document}</span>
            </span>
          )}

          {stepLinks.length > 0 && (
            <div className="wf-system-links">
              {stepLinks.map((link) => (
                <a
                  key={link.id}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`wf-system-link-btn is-${link.kind}`}
                  title={link.label}
                >
                  {link.kind === 'form' && <FileText size={11} aria-hidden="true" />}
                  <span>{link.buttonLabel}</span>
                  <ExternalLink size={12} aria-hidden="true" />
                </a>
              ))}
            </div>
          )}

          <div className={`wf-location-card is-${location.mode}`}>
            <div className="wf-location-top">
              {location.mode === 'digital' ? (
                <Globe size={13} aria-hidden="true" />
              ) : (
                <MapPin size={13} aria-hidden="true" />
              )}
              <span>
                {location.floor ? `${location.floor} · ${location.roomCode}` : location.building}
              </span>
            </div>
            <strong className="wf-location-office">{location.officeName}</strong>
            {location.targetSceneId && (
              <button
                type="button"
                className="wf-360-btn"
                onClick={() => onOpen360(location, `Adım ${idx + 1}: ${step.actor}`)}
              >
                <Compass size={13} aria-hidden="true" />
                <span>Kroki &amp; 360°</span>
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <dialog
      ref={dialogRef}
      className="wf-modal-dialog"
      aria-labelledby="wf-modal-title"
      {...({ closedby: 'any' } as Record<string, string>)}
    >
      {workflow && (
        <div className="wf-modal-sheet">
          {/* Header */}
          <header className="wf-modal-header">
            <div className="wf-modal-header-main">
              <div className="wf-modal-badges">
                <span className="wf-kaysis-badge">{workflow.docNo}</span>
                <span className={`wf-cat-pill is-${workflow.category}`}>
                  {workflow.category === 'ogrenci'
                    ? 'Öğrenci Süreci'
                    : workflow.category === 'akademik'
                      ? 'Akademik Süreç'
                      : 'İdari & Mali Süreç'}
                </span>
                <span className="wf-step-count-pill">
                  <GitBranch size={12} aria-hidden="true" />
                  {workflow.steps.length} Adım
                  {decisionCount > 0 ? ` · ${decisionCount} Karar Noktası` : ''}
                </span>
                {governance && (
                  <span
                    className={`wf-rev-badge ${governance.revision.isCurrent ? 'is-current' : 'is-legacy'}`}
                    title={`İlk Yayın: ${workflow.publishDate || '-'} · ${governance.revision.detailLabel}`}
                  >
                    <CalendarCheck size={12} aria-hidden="true" />
                    <span>{governance.revision.badgeLabel}</span>
                  </span>
                )}
              </div>

              <h1 id="wf-modal-title" className="wf-modal-title">
                {workflow.title}
              </h1>
              <p className="wf-modal-owner">
                <strong>Süreç Sahibi:</strong> {workflow.owner}
                {workflow.publishDate ? ` · İlk Yayın: ${workflow.publishDate}` : ''}
                {governance?.revision.revDate
                  ? ` · Revizyon: ${governance.revision.revDate} (Rev. ${governance.revision.revNo})`
                  : ''}
              </p>
            </div>

            <div className="wf-modal-actions">
              <a
                href={`/pdfs/${workflow.file}`}
                target="_blank"
                rel="noopener noreferrer"
                className="wf-pdf-link-btn"
              >
                <ExternalLink size={15} aria-hidden="true" />
                <span>Orijinal PDF</span>
              </a>
              <button
                type="button"
                className="drawer-close-btn"
                aria-label="İş akış şemasını kapat"
                autoFocus
                onClick={onClose}
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>
          </header>

          {/* Compact Always-Visible KAYSİS Risk & Legislation Alert Strip */}
          {governance && (
            <div className="wf-governance-band" aria-label="Süreç riski ve dayanak mevzuat">
              <div className="wf-risk-alert" role="note">
                <div className="wf-gov-head">
                  <span className="wf-gov-label is-risk">
                    <AlertTriangle size={13} aria-hidden="true" />
                    <span>Süreç Riski</span>
                  </span>
                  {governance.keyDeadline && (
                    <span className="wf-deadline-pill">
                      <Clock size={11} aria-hidden="true" />
                      <span>Süre: {governance.keyDeadline}</span>
                    </span>
                  )}
                </div>
                <p className="wf-gov-text">{governance.riskText}</p>
              </div>

              <div className="wf-law-card">
                <div className="wf-gov-head">
                  <span className="wf-gov-label is-law">
                    <Scale size={13} aria-hidden="true" />
                    <span>Dayanak Mevzuat</span>
                  </span>
                  {governance.legislation.url && (
                    <a
                      href={governance.legislation.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="wf-law-ext-link"
                    >
                      <span>Mevzuat</span>
                      <ExternalLink size={11} aria-hidden="true" />
                    </a>
                  )}
                </div>
                <p className="wf-gov-text">{governance.legislation.text}</p>
              </div>
            </div>
          )}

          {/* Collapsible KAYSİS Metadata Strip (Amaç / Kapsam / Kontrol) */}
          <div className="wf-meta-strip">
            <button
              type="button"
              className="wf-meta-toggle"
              aria-expanded={metaExpanded}
              onClick={() => setMetaExpanded((prev) => !prev)}
            >
              <span className="wf-meta-toggle-left">
                <ShieldCheck size={15} aria-hidden="true" />
                <strong>KAYSİS Süreç Künyesi</strong>
                <span className="wf-meta-preview">{workflow.purpose}</span>
              </span>
              {metaExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>

            {metaExpanded && (
              <div className="wf-meta-grid">
                <div className="wf-meta-box">
                  <h3>Amaç ve Kapsam</h3>
                  <p>{workflow.purpose}</p>
                  {workflow.scope && <p className="wf-meta-sub">{workflow.scope}</p>}
                </div>
                <div className="wf-meta-box">
                  <h3>
                    <AlertTriangle size={13} aria-hidden="true" /> Süreç Riskleri &amp; Kontrol
                  </h3>
                  <p>
                    <strong>Risk:</strong> {workflow.risks || 'Belirtilmemiş'}
                  </p>
                  <p className="wf-meta-sub">
                    <strong>Kontrol:</strong> {workflow.controls || 'İlgili mevzuata göre kontrol edilir.'}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Quick Portal / Official Forms / Law Links Bar */}
          {workflowLinks.length > 0 && (
            <div className="wf-quick-links-bar" aria-label="Süreçte kullanılan sistemler ve resmî formlar">
              {quickSystemLinks.length > 0 && (
                <div className="wf-quick-links-group">
                  <span className="wf-quick-links-label">Hızlı Erişim:</span>
                  <div className="wf-quick-links-list">
                    {quickSystemLinks.map((link) => (
                      <a
                        key={link.id}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`wf-quick-link-pill is-${link.kind}`}
                        title={link.label}
                      >
                        <span>{link.buttonLabel}</span>
                        <ExternalLink size={12} aria-hidden="true" />
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {quickSystemLinks.length > 0 && quickOfficialFormLinks.length > 0 && (
                <span className="wf-quick-links-divider" aria-hidden="true" />
              )}

              {quickOfficialFormLinks.length > 0 && (
                <div className="wf-quick-links-group">
                  <span className="wf-quick-links-label is-form">
                    <FileText size={12} aria-hidden="true" />
                    <span>Resmî Formlar:</span>
                  </span>
                  <div className="wf-quick-links-list">
                    {quickOfficialFormLinks.map((link) => (
                      <a
                        key={link.id}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="wf-quick-link-pill is-form"
                        title={link.label}
                      >
                        <span>{link.buttonLabel}</span>
                        <ExternalLink size={12} aria-hidden="true" />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Interactive Decision Helper Bar */}
          {decisionCount > 0 && (
            <div className="wf-sim-bar">
              <span>
                Karar adımlarında <strong>EVET / HAYIR</strong> seçerek akışı takip edebilirsiniz.
              </span>
              {hasCustomDecisions && (
                <button
                  type="button"
                  className="wf-reset-btn"
                  onClick={() => setDecisions({})}
                >
                  <RotateCcw size={13} aria-hidden="true" />
                  <span>Sıfırla</span>
                </button>
              )}
            </div>
          )}

          {/* 3-Column Swimlane Header */}
          <div className="wf-table-head" aria-hidden="true">
            <span>SORUMLU</span>
            <span>İŞ AKIŞI</span>
            <span>BELGE VE KONUM</span>
          </div>

          {/* Scrollable Interactive Flowchart Canvas */}
          <div className="wf-canvas-body scroller">
            {workflow.steps.map((step, idx) => renderStepNode(step, idx))}
          </div>
        </div>
      )}
    </dialog>
  );
};
