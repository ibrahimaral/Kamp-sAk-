import type { IibfWorkflow } from './iibfWorkflows';

export interface WorkflowRevisionInfo {
  revNo: string;
  revDate: string | null;
  year: number | null;
  isCurrent: boolean;
  badgeLabel: string;
  detailLabel: string;
}

export interface WorkflowLegislationInfo {
  text: string;
  url?: string;
}

export interface WorkflowGovernanceInfo {
  revision: WorkflowRevisionInfo;
  legislation: WorkflowLegislationInfo;
  riskText: string;
  keyDeadline: string | null;
}

const MEVZUAT_657 = 'https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=657&MevzuatTur=1&MevzuatTertip=5';
const MEVZUAT_2547 = 'https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=2547&MevzuatTur=1&MevzuatTertip=5';
const MEVZUAT_4734 = 'https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=4734&MevzuatTur=1&MevzuatTertip=5';

const LEGISLATION_BY_DOC_NO: Record<string, WorkflowLegislationInfo> = {
  'DİS-039': {
    text: '657 Sayılı Devlet Memurları Kanunu (Md. 202–206)',
    url: MEVZUAT_657,
  },
  'DİS-042': {
    text: 'BŞEÜ Ön Lisans ve Lisans Eğitim-Öğretim ve Sınav Yönetmeliği',
  },
  'DİS-043': {
    text: 'BŞEÜ Ön Lisans ve Lisans Eğitim-Öğretim ve Sınav Yönetmeliği',
  },
  'DİS-044': {
    text: 'Yükseköğretim Kurumları Kısmi Zamanlı Öğrenci Çalıştırma Usul ve Esasları',
  },
  'DİS-045': {
    text: 'BŞEÜ Öğrenci Konseyi Yönergesi',
  },
  'DİS-046': {
    text: 'BŞEÜ Yemek Bursu Yönergesi',
  },
  'DİS-047': {
    text: 'Yükseköğretim Kurumları Öğrenci Disiplin Yönetmeliği',
  },
  'DİS-048': {
    text: 'BŞEÜ Öğrenci Kulüpleri Yönergesi',
  },
  'DİS-049': {
    text: 'YÖK Yönetmelik ve Yönergeleri',
  },
  'DİS-050': {
    text: 'BŞEÜ Eğitim-Öğretim ve Sınav Yönetmeliği',
  },
  'DİS-051': {
    text: 'BŞEÜ Eğitim-Öğretim ve Sınav Yönetmeliği · Haklı ve Geçerli Nedenler Yönergesi',
  },
  'DİS-053': {
    text: 'BŞEÜ Ön Lisans ve Lisans Eğitim-Öğretim ve Sınav Yönetmeliği',
  },
  'DİS-054': {
    text: 'BŞEÜ Ön Lisans ve Lisans Eğitim-Öğretim ve Sınav Yönetmeliği',
  },
  'DİS-055': {
    text: 'BŞEÜ Ön Lisans ve Lisans Eğitim-Öğretim ve Sınav Yönetmeliği',
  },
  'DİS-083': {
    text: '4734 Sayılı Kamu İhale Kanunu (Md. 22)',
    url: MEVZUAT_4734,
  },
  'DİS-084': {
    text: '4734 Sayılı Kamu İhale Kanunu (Md. 22)',
    url: MEVZUAT_4734,
  },
  'DİS-086': {
    text: 'Akademik Teşvik Ödeneği Yönetmeliği',
  },
  'DİS-087': {
    text: '2547 Sayılı Kanun · Öğretim Üyesi Dışındaki Öğretim Elemanı Kadrolarına Atama Yönetmeliği',
    url: MEVZUAT_2547,
  },
  'DİS-088': {
    text: '2547 Sayılı Kanun · Akademik Teşkilat Yönetmeliği',
    url: MEVZUAT_2547,
  },
  'DİS-089': {
    text: '2547 Sayılı Kanun (Md. 23) · Öğretim Üyeliğine Yükseltilme ve Atanma Yönetmeliği',
    url: MEVZUAT_2547,
  },
  'DİS-090': {
    text: '657 Sayılı Devlet Memurları Kanunu',
    url: MEVZUAT_657,
  },
  'DİS-091': {
    text: '2547 Sayılı Yükseköğretim Kanunu (Md. 39)',
    url: MEVZUAT_2547,
  },
  'DİS-092': {
    text: 'Taşınır Mal Yönetmeliği',
  },
  'DİS-093': {
    text: 'Taşınır Mal Yönetmeliği',
  },
  'DİS-094': {
    text: 'Taşınır Mal Yönetmeliği',
  },
  'DİS-095': {
    text: 'Taşınır Mal Yönetmeliği',
  },
  'DİS-096': {
    text: 'Taşınır Mal Yönetmeliği',
  },
  'DİS-097': {
    text: '2547 Sayılı Kanun · Öğretim Üyesi Dışındaki Öğretim Elemanı Kadrolarına Atama Yönetmeliği',
    url: MEVZUAT_2547,
  },
  'DİS-098': {
    text: 'Taşınır Mal Yönetmeliği',
  },
  'DİS-099': {
    text: 'Taşınır Mal Yönetmeliği',
  },
  'DİS-113': {
    text: '2547 Sayılı Kanun · Öğretim Üyeliğine Yükseltilme ve Atanma Yönetmeliği',
    url: MEVZUAT_2547,
  },
  'DİS-114': {
    text: '2547 Sayılı Yükseköğretim Kanunu (Md. 23 & 34)',
    url: MEVZUAT_2547,
  },
  'DİS-115': {
    text: '657 Sayılı Devlet Memurları Kanunu (Md. 105)',
    url: MEVZUAT_657,
  },
  'DİS-116': {
    text: '2547 Sayılı Yükseköğretim Kanunu · Akademik Teşkilat Yönetmeliği',
    url: MEVZUAT_2547,
  },
  'DİS-117': {
    text: '2547 Sayılı Yükseköğretim Kanunu · Akademik Teşkilat Yönetmeliği',
    url: MEVZUAT_2547,
  },
  'DİS-118': {
    text: '2547 Sayılı Yükseköğretim Kanunu · Akademik Teşkilat Yönetmeliği',
    url: MEVZUAT_2547,
  },
};

export function parseWorkflowRevision(
  publishDate?: string,
  revision?: string
): WorkflowRevisionInfo {
  const revRaw = (revision || '').trim();
  const pubRaw = (publishDate || '').trim();

  const revDateMatch = revRaw.match(/(\d{2}\.\d{2}\.(20\d{2}))/);
  const pubYearMatch = pubRaw.match(/(20\d{2})/);

  const revDate = revDateMatch ? revDateMatch[1] : null;
  const year = revDateMatch
    ? Number(revDateMatch[2])
    : pubYearMatch
      ? Number(pubYearMatch[1])
      : null;

  // Remove parenthesized "(dd.mm.yyyy/sayı)" or standalone "dd.mm.yyyy" without consuming "/ 01"
  const revWithoutDate = revRaw
    .replace(/\([^)]*\)/g, ' ')
    .replace(/\d{2}\.\d{2}\.20\d{2}/g, ' ')
    .trim();
  const revNumMatch = revWithoutDate.match(/\d{1,2}/);
  const revNo = revNumMatch ? revNumMatch[0].padStart(2, '0') : '00';

  const isCurrent = year !== null && year >= 2025;
  const badgeLabel = isCurrent
    ? `${year} Güncel`
    : year !== null
      ? `${year} · Rev. ${revNo}`
      : `Rev. ${revNo}`;

  const detailLabel = revDate
    ? `Rev. ${revNo} (${revDate})`
    : `Rev. ${revNo}`;

  return {
    revNo,
    revDate,
    year,
    isCurrent,
    badgeLabel,
    detailLabel,
  };
}

function resolveLegislationFallback(workflow: IibfWorkflow): WorkflowLegislationInfo {
  const combined = `${workflow.controls ?? ''} ${workflow.steps.map((s) => s.document).join(' ')}`;
  if (combined.includes('4734')) {
    return { text: '4734 Sayılı Kamu İhale Kanunu', url: MEVZUAT_4734 };
  }
  if (combined.includes('657')) {
    return { text: '657 Sayılı Devlet Memurları Kanunu', url: MEVZUAT_657 };
  }
  if (combined.includes('2547')) {
    return { text: '2547 Sayılı Yükseköğretim Kanunu', url: MEVZUAT_2547 };
  }
  const ctrl = (workflow.controls || '').trim();
  if (/(kanun|yönetmelik|yönerge)/i.test(ctrl)) {
    return { text: ctrl.replace(/\.$/, '') };
  }
  return { text: 'İlgili Yükseköğretim ve BŞEÜ Mevzuatı' };
}

function extractKeyDeadline(workflow: IibfWorkflow): string | null {
  const joinedSteps = workflow.steps.map((s) => s.text).join(' ');

  const patterns: Array<[RegExp, string]> = [
    [/5\s*\(beş\)\s*iş\s*günü/i, '5 iş günü'],
    [/(\d+)\s*iş\s*günü/i, ''],
    [/15\s*gün\s*önce/i, '15 gün önce'],
    [/on\s*beş\s*gün\s*içinde/i, '15 gün'],
    [/2\s*ay\s*önceden/i, '2 ay önceden'],
    [/3['’]er\s*aylık/i, '3 aylık dönem'],
  ];

  for (const [regex, fixedLabel] of patterns) {
    const m = joinedSteps.match(regex);
    if (m) {
      return fixedLabel || `${m[1]} iş günü`;
    }
  }
  return null;
}

export function resolveWorkflowGovernance(workflow: IibfWorkflow): WorkflowGovernanceInfo {
  const normalizedDocNo = workflow.docNo.replace(/^DIS-/, 'DİS-').trim();
  const revision = parseWorkflowRevision(workflow.publishDate, workflow.revision);
  const legislation =
    LEGISLATION_BY_DOC_NO[normalizedDocNo] ?? resolveLegislationFallback(workflow);
  const riskText = (workflow.risks || 'İlgili mevzuat ve süre şartlarına uyulması gerekir.').trim();
  const keyDeadline = extractKeyDeadline(workflow);

  return {
    revision,
    legislation,
    riskText,
    keyDeadline,
  };
}
