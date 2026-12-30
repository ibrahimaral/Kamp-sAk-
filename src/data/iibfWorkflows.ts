import rawWorkflows from './iibfWorkflowsRaw.json';

export type WorkflowCategory = 'ogrenci' | 'akademik' | 'idari';

export interface IibfWorkflowStep {
  id: string;
  type: 'start' | 'process' | 'decision' | 'end';
  actor: string;
  text: string;
  document: string;
  continueBranch?: 'yes' | 'no';
  yesAction?: string;
  noAction?: string;
  /** Optional explicit A Blok indoor scene ID overriding keyword heuristics */
  locationId?: string;
  /** Optional explicit physical/digital mode overriding keyword heuristics */
  locationMode?: 'physical' | 'digital';
}

export interface IibfWorkflow {
  id: string;
  file: string;
  docNo: string;
  title: string;
  rawTitle: string;
  category: WorkflowCategory;
  publishDate?: string;
  revision?: string;
  purpose: string;
  scope?: string;
  owner: string;
  risks?: string;
  controls?: string;
  steps: IibfWorkflowStep[];
}

function toCleanTurkishTitle(raw: string): string {
  const cleaned = raw
    .replace(/^AKADEMİK BİRİMLER\s+/i, '')
    .replace(/\s+İŞ AKIŞ SÜRECİ$/i, '')
    .replace(/\s+/g, ' ')
    .trim();

  const lowerWords = new Set(['ve', 'ile', 'veya', 'ya', 'da', 'de']);
  const keepUpper = new Set(['DR.', 'MYS', 'KBS', 'EBYS', 'OBS', 'BŞEÜ', 'FYK']);

  return cleaned
    .split(' ')
    .map((word, idx) => {
      const upper = word.toLocaleUpperCase('tr');
      if (keepUpper.has(upper)) return upper;
      const lower = word.toLocaleLowerCase('tr');
      if (idx > 0 && lowerWords.has(lower)) return lower;
      if (lower.includes('/')) {
        return lower
          .split('/')
          .map((p) => (p ? p[0].toLocaleUpperCase('tr') + p.slice(1) : ''))
          .join(' / ');
      }
      return lower ? lower[0].toLocaleUpperCase('tr') + lower.slice(1) : '';
    })
    .join(' ');
}

export const IIBF_WORKFLOWS: IibfWorkflow[] = (rawWorkflows as Array<Omit<IibfWorkflow, 'id' | 'rawTitle'>>).map(
  (wf) => ({
    ...wf,
    id: wf.file.replace(/\.pdf$/i, ''),
    docNo: wf.docNo.replace(/^DIS-/, 'DİS-'),
    rawTitle: wf.title,
    title: toCleanTurkishTitle(wf.title),
  })
);
