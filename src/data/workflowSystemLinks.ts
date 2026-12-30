import type { IibfWorkflow, WorkflowCategory } from './iibfWorkflows';
import {
  resolveStepOfficialForms,
  resolveWorkflowOfficialForms,
  type OfficialFormLink,
  type OfficialFormWorkflowContext,
} from './officialLinks';

export type SystemLinkKind = 'portal' | 'form' | 'law';

export interface SystemLinkInfo {
  id: string;
  label: string;
  buttonLabel: string;
  url: string;
  kind: SystemLinkKind;
}

const SYSTEM_CATALOG = {
  edevlet: {
    id: 'edevlet',
    label: 'e-Devlet Kapısı',
    buttonLabel: "e-Devlet'e Git",
    url: 'https://www.turkiye.gov.tr',
    kind: 'portal',
  },
  kbs: {
    id: 'kbs',
    label: 'Kamu Harcama ve Muhasebe Bilişim Sistemi',
    buttonLabel: "KBS'ye Git",
    url: 'https://www.kbs.gov.tr',
    kind: 'portal',
  },
  tkys: {
    id: 'tkys',
    label: 'Taşınır Kayıt Yönetim Sistemi',
    buttonLabel: "TKYS'ye Git",
    url: 'https://www.kbs.gov.tr',
    kind: 'portal',
  },
  mys: {
    id: 'mys',
    label: 'Mali Yönetim Sistemi',
    buttonLabel: "MYS'ye Git",
    url: 'https://mysv2.hmb.gov.tr',
    kind: 'portal',
  },
  obs: {
    id: 'obs',
    label: 'BŞEÜ Öğrenci Bilgi Sistemi',
    buttonLabel: "OBS'ye Git",
    url: 'https://obs.bilecik.edu.tr',
    kind: 'portal',
  },
  ebys: {
    id: 'ebys',
    label: 'BŞEÜ Elektronik Belge Yönetim Sistemi',
    buttonLabel: "EBYS'ye Git",
    url: 'https://ebys.bilecik.edu.tr',
    kind: 'portal',
  },
  atosis: {
    id: 'atosis',
    label: 'BŞEÜ Akademik Teşvik Sistemi',
    buttonLabel: "ATÖSİS'e Git",
    url: 'https://atosis.bilecik.edu.tr',
    kind: 'portal',
  },
  basvuru: {
    id: 'basvuru',
    label: 'BŞEÜ Başvuru Otomasyon Sistemi',
    buttonLabel: 'Başvuru Sistemi',
    url: 'https://basvuru.bilecik.edu.tr',
    kind: 'portal',
  },
  bpbs: {
    id: 'bpbs',
    label: 'BŞEÜ Personel Web Otomasyonu',
    buttonLabel: 'Personel Otomasyonu',
    url: 'https://bpbs.bilecik.edu.tr',
    kind: 'portal',
  },
  osym: {
    id: 'osym',
    label: 'ÖSYM',
    buttonLabel: "ÖSYM'ye Git",
    url: 'https://www.osym.gov.tr',
    kind: 'portal',
  },
  yoksis: {
    id: 'yoksis',
    label: 'YÖKSİS',
    buttonLabel: "YÖKSİS'e Git",
    url: 'https://yoksis.yok.gov.tr',
    kind: 'portal',
  },
  iibfWeb: {
    id: 'iibf-web',
    label: 'İİBF Web Sayfası',
    buttonLabel: 'İİBF Web',
    url: 'https://iibf.bilecik.edu.tr',
    kind: 'portal',
  },
  bseuWeb: {
    id: 'bseu-web',
    label: 'BŞEÜ Web Sayfası',
    buttonLabel: 'BŞEÜ Web',
    url: 'https://www.bilecik.edu.tr',
    kind: 'portal',
  },
  kanun4734: {
    id: 'kanun-4734',
    label: '4734 Sayılı Kamu İhale Kanunu',
    buttonLabel: '4734 Sayılı Kanun',
    url: 'https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=4734&MevzuatTur=1&MevzuatTertip=5',
    kind: 'law',
  },
  kanun2547: {
    id: 'kanun-2547',
    label: '2547 Sayılı Yükseköğretim Kanunu',
    buttonLabel: '2547 Sayılı Kanun',
    url: 'https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=2547&MevzuatTur=1&MevzuatTertip=5',
    kind: 'law',
  },
  kanun657: {
    id: 'kanun-657',
    label: '657 Sayılı Devlet Memurları Kanunu',
    buttonLabel: '657 Sayılı Kanun',
    url: 'https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=657&MevzuatTur=1&MevzuatTertip=5',
    kind: 'law',
  },
} as const satisfies Record<string, SystemLinkInfo>;

const TR_CHAR = 'a-zçğıöşü0-9';

function hasToken(haystack: string, token: string): boolean {
  const escaped = token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(^|[^${TR_CHAR}])${escaped}($|[^${TR_CHAR}])`).test(haystack);
}

function toOfficialFormSystemLink(form: OfficialFormLink): SystemLinkInfo {
  return {
    id: `official-form-${form.key}`,
    label: `${form.label} (Resmî BŞEÜ Form Sayfası)`,
    buttonLabel: form.label,
    url: form.url,
    kind: 'form',
  };
}

function collectMatches(
  source: string,
  includeWeb: boolean,
  fullTextForContext: string,
  bucket: SystemLinkInfo[],
  seen: Set<string>
): void {
  const add = (item: SystemLinkInfo) => {
    if (!seen.has(item.id)) {
      seen.add(item.id);
      bucket.push(item);
    }
  };

  if (source.includes('e-devlet') || source.includes('edevlet')) {
    add(SYSTEM_CATALOG.edevlet);
  }
  if (hasToken(source, 'tkys') || source.includes('taşınır kayıt')) {
    add(SYSTEM_CATALOG.tkys);
  }
  if (hasToken(source, 'kbs')) {
    add(SYSTEM_CATALOG.kbs);
  }
  if (hasToken(source, 'mys') || source.includes('mali yönetim sistemi')) {
    add(SYSTEM_CATALOG.mys);
  }
  if (hasToken(source, 'obs') || source.includes('öğrenci bilgi sistemi')) {
    add(SYSTEM_CATALOG.obs);
  }
  if (hasToken(source, 'ebys')) {
    add(SYSTEM_CATALOG.ebys);
  }
  if (source.includes('atösis') || source.includes('atosis')) {
    add(SYSTEM_CATALOG.atosis);
  }
  if (source.includes('başvuru otomasyon') || source.includes('ilan ve başvuru')) {
    add(SYSTEM_CATALOG.basvuru);
  }
  if (source.includes('personel web otomasyon') || hasToken(source, 'bpbs')) {
    add(SYSTEM_CATALOG.bpbs);
  }
  if (hasToken(source, 'ösym')) {
    add(SYSTEM_CATALOG.osym);
  }
  if (
    source.includes('yöksis') ||
    (hasToken(source, 'yök') &&
      (fullTextForContext.includes('gönder') ||
        fullTextForContext.includes('bildir') ||
        fullTextForContext.includes('onay')))
  ) {
    add(SYSTEM_CATALOG.yoksis);
  }
  if (source.includes('4734')) {
    add(SYSTEM_CATALOG.kanun4734);
  }
  if (source.includes('2547')) {
    add(SYSTEM_CATALOG.kanun2547);
  }
  if (hasToken(source, '657')) {
    add(SYSTEM_CATALOG.kanun657);
  }

  if (includeWeb) {
    if (
      !source.includes('web otomasyon') &&
      (source === 'web' ||
        source.includes('web sayfası') ||
        source.includes('web sitesi') ||
        hasToken(source, 'web'))
    ) {
      const isFacultyWeb =
        fullTextForContext.includes('fakülte') ||
        fullTextForContext.includes('birim') ||
        fullTextForContext.includes('iibf');
      add(isFacultyWeb ? SYSTEM_CATALOG.iibfWeb : SYSTEM_CATALOG.bseuWeb);
    }
  }
}

/**
 * Resolves clickable external portal/document links for a single workflow step.
 * Prioritizes explicit references in `document`, then falls back to mentions in `stepText`,
 * and appends official BŞEÜ unit form page link(s) whenever Evrak/Dilekçe/Form/TİF/Tutanak appears.
 */
export function resolveStepSystemLinks(
  document: string,
  stepText: string,
  workflowOrCategory?: OfficialFormWorkflowContext | WorkflowCategory
): SystemLinkInfo[] {
  const doc = (document || '').toLocaleLowerCase('tr').trim();
  const txt = (stepText || '').toLocaleLowerCase('tr').trim();
  const combined = `${doc} ${txt}`;

  const matches: SystemLinkInfo[] = [];
  const seen = new Set<string>();

  // 1. Primary: inspect the step's Belge / Sistem field
  collectMatches(doc, true, combined, matches, seen);

  // 2. Secondary: inspect step text for explicit portals/laws not repeated in `document`
  collectMatches(txt, false, combined, matches, seen);

  // Keep per-step portal/law actions focused (at most 2), then append matched official form links
  const stepLinks = matches.slice(0, 2);

  for (const form of resolveStepOfficialForms(workflowOrCategory, document, stepText)) {
    const formLink = toOfficialFormSystemLink(form);
    if (!seen.has(formLink.id)) {
      seen.add(formLink.id);
      stepLinks.push(formLink);
    }
  }

  return stepLinks;
}

const KIND_ORDER: Record<SystemLinkKind, number> = {
  portal: 0,
  form: 1,
  law: 2,
};

/**
 * Aggregates unique external links referenced across all steps of a workflow
 * plus the workflow's official BŞEÜ unit form page(s) for the top summary bar.
 */
export function resolveWorkflowSystemLinks(workflow: IibfWorkflow): SystemLinkInfo[] {
  const seen = new Set<string>();
  const links: SystemLinkInfo[] = [];

  for (const step of workflow.steps) {
    for (const link of resolveStepSystemLinks(step.document, step.text, workflow)) {
      if (!seen.has(link.id)) {
        seen.add(link.id);
        links.push(link);
      }
    }
  }

  // Always include the workflow's official unit form page(s) in the top summary band
  for (const form of resolveWorkflowOfficialForms(workflow)) {
    const formLink = toOfficialFormSystemLink(form);
    if (!seen.has(formLink.id)) {
      seen.add(formLink.id);
      links.push(formLink);
    }
  }

  // Also capture statutory laws referenced in KAYSİS controls/risks (e.g. 657 / 2547 / 4734)
  if (workflow.controls || workflow.risks) {
    const metaText = `${workflow.controls ?? ''} ${workflow.risks ?? ''}`.toLocaleLowerCase('tr');
    collectMatches(metaText, false, metaText, links, seen);
  }

  return links.sort((a, b) => KIND_ORDER[a.kind] - KIND_ORDER[b.kind]);
}
