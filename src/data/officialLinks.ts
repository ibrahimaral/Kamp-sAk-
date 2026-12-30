import type { IibfWorkflow, WorkflowCategory } from './iibfWorkflows';

export type OfficialFormUnitKey = 'oidb' | 'sksdb' | 'personel' | 'sgdb' | 'fakulte';

export interface OfficialFormLink {
  key: OfficialFormUnitKey;
  label: string;
  url: string;
}

/**
 * Resmî BŞEÜ birim "Formlar ve Belgeler" sayfaları (tekil PDF linki yerine
 * kırılmayan ve her zaman güncel kalan kurumsal form indeks sayfaları).
 */
export const OFFICIAL_FORM_LINKS: Record<OfficialFormUnitKey, OfficialFormLink> = {
  oidb: {
    key: 'oidb',
    label: 'ÖİDB Resmî Formlar',
    url: 'https://bilecik.edu.tr/ogrenciisleri/Icerik/Formlar_ve_Belgeler_f6595',
  },
  sksdb: {
    key: 'sksdb',
    label: 'SKSDB Resmî Formlar',
    url: 'https://bilecik.edu.tr/sks/Icerik/Formlar_8fc6c',
  },
  personel: {
    key: 'personel',
    label: 'Personel Daire Bşk. Formları',
    url: 'https://bilecik.edu.tr/personel/Icerik/Formlar_781',
  },
  sgdb: {
    key: 'sgdb',
    label: 'Mali / Taşınır Formları (SGDB)',
    url: 'https://bilecik.edu.tr/strateji/Icerik/SGDB_FORMLARI_9c3db',
  },
  fakulte: {
    key: 'fakulte',
    label: 'İİBF Resmî Formları',
    url: 'https://bilecik.edu.tr/iibf/Icerik/FORMLAR_VE_BELGELER_d0177',
  },
};

/**
 * KAYSİS süreç doküman koduna göre resmî form sayfaları eşleştirme tablosu.
 */
const OFFICIAL_FORM_KEYS_BY_DOC_NO: Record<string, readonly OfficialFormUnitKey[]> = {
  // Öğrenci İşlemleri (ÖİDB + Fakülte)
  'DİS-042': ['oidb', 'fakulte'],
  'DİS-043': ['oidb', 'fakulte'],
  'DİS-047': ['oidb', 'fakulte'],
  'DİS-050': ['oidb', 'fakulte'],
  'DİS-051': ['oidb', 'fakulte'],
  'DİS-053': ['oidb', 'fakulte'],
  'DİS-054': ['oidb', 'fakulte'],
  'DİS-055': ['oidb', 'fakulte'],

  // Sağlık, Kültür ve Spor Daire Başkanlığı (SKSDB) Süreçleri
  'DİS-044': ['sksdb', 'fakulte'],
  'DİS-045': ['sksdb', 'fakulte'],
  'DİS-046': ['sksdb'],
  'DİS-048': ['sksdb'],

  // Akademik Kadro, Personel & İzin Süreçleri
  'DİS-049': ['fakulte', 'oidb'],
  'DİS-086': ['sgdb', 'personel'],
  'DİS-087': ['personel'],
  'DİS-088': ['personel'],
  'DİS-089': ['personel'],
  'DİS-090': ['personel'],
  'DİS-091': ['personel'],
  'DİS-097': ['personel'],
  'DİS-113': ['personel'],
  'DİS-114': ['personel'],
  'DİS-115': ['personel'],
  'DİS-116': ['personel', 'fakulte'],
  'DİS-117': ['fakulte'],
  'DİS-118': ['fakulte'],

  // Taşınır & Mali İşlemler (SGDB)
  'DİS-039': ['sgdb', 'personel'],
  'DİS-083': ['sgdb'],
  'DİS-084': ['sgdb'],
  'DİS-092': ['sgdb'],
  'DİS-093': ['sgdb'],
  'DİS-094': ['sgdb'],
  'DİS-095': ['sgdb'],
  'DİS-096': ['sgdb'],
  'DİS-098': ['sgdb'],
  'DİS-099': ['sgdb'],
};

const TR_CHAR = 'a-zçğıöşü0-9';

/**
 * Adımlarda "Evrak", "Dilekçe", "Form", "TİF" veya "Tutanak" geçip geçmediğini
 * Türkçe büyük/küçük harf uyumlu şekilde tespit eder ("format" gibi yanlış pozitifleri hariç tutar).
 */
const OFFICIAL_FORM_TRIGGER_PATTERNS: readonly RegExp[] = [
  new RegExp(`(^|[^${TR_CHAR}])evrak`),
  new RegExp(`(^|[^${TR_CHAR}])dilekçe`),
  new RegExp(`(^|[^${TR_CHAR}])form(?!at)`),
  new RegExp(`(^|[^${TR_CHAR}])tif(?:['’]?[iı]|ler|leri)?(?=$|[^${TR_CHAR}])`),
  new RegExp(`(^|[^${TR_CHAR}])tutana[kğ]`),
];

export type OfficialFormWorkflowContext = Pick<
  IibfWorkflow,
  'docNo' | 'category' | 'title' | 'owner'
>;

export function normalizeWorkflowDocNo(docNo: string): string {
  return docNo.replace(/^DIS-/, 'DİS-').trim();
}

export function hasOfficialFormKeyword(text?: string): boolean {
  if (!text) return false;
  const normalized = text.toLocaleLowerCase('tr').trim();
  if (!normalized) return false;
  return OFFICIAL_FORM_TRIGGER_PATTERNS.some((pattern) => pattern.test(normalized));
}

function resolveFallbackFormKeys(
  category?: WorkflowCategory,
  contextText?: string
): readonly OfficialFormUnitKey[] {
  const lowered = (contextText || '').toLocaleLowerCase('tr');

  if (
    lowered.includes('sks') ||
    lowered.includes('sağlık kültür') ||
    lowered.includes('yemek bursu') ||
    lowered.includes('kulüp') ||
    lowered.includes('kısmi zamanlı')
  ) {
    return ['sksdb'];
  }

  if (category === 'ogrenci') {
    return ['oidb', 'fakulte'];
  }

  if (
    category === 'idari' ||
    lowered.includes('taşınır') ||
    lowered.includes('sgdb') ||
    lowered.includes('strateji') ||
    lowered.includes('doğrudan temin') ||
    lowered.includes('tkys') ||
    lowered.includes('mys')
  ) {
    return ['sgdb'];
  }

  if (category === 'akademik') {
    return ['personel'];
  }

  return ['fakulte'];
}

export function resolveWorkflowOfficialForms(
  workflow: OfficialFormWorkflowContext
): OfficialFormLink[] {
  const normalizedDocNo = normalizeWorkflowDocNo(workflow.docNo);
  const keys =
    OFFICIAL_FORM_KEYS_BY_DOC_NO[normalizedDocNo] ??
    resolveFallbackFormKeys(workflow.category, `${workflow.title} ${workflow.owner}`);

  return keys.map((key) => OFFICIAL_FORM_LINKS[key]);
}

export function resolveStepOfficialForms(
  workflowOrCategory: OfficialFormWorkflowContext | WorkflowCategory | undefined,
  document: string,
  stepText?: string
): OfficialFormLink[] {
  if (!hasOfficialFormKeyword(document) && !hasOfficialFormKeyword(stepText)) {
    return [];
  }

  if (workflowOrCategory && typeof workflowOrCategory === 'object') {
    return resolveWorkflowOfficialForms(workflowOrCategory);
  }

  const keys = resolveFallbackFormKeys(workflowOrCategory, `${document} ${stepText ?? ''}`);
  return keys.map((key) => OFFICIAL_FORM_LINKS[key]);
}
