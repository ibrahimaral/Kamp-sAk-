import { IIBF_WORKFLOWS, type IibfWorkflow } from './iibfWorkflows';

export interface BuildingWorkflowModule {
  buildingId: string;
  badgeLabel: string;
  workflows: IibfWorkflow[];
  hasIndoorNavigation: boolean;
  indoorTourTitle?: string;
  indoorTourSubtitle?: string;
  indoorTourContextLabel?: string;
  defaultIndoorSceneId?: string;
  defaultIndoorRoute?: string[];
}

/**
 * Central registry mapping campus building IDs to their live KAYSİS workflows
 * and indoor navigation capabilities. Adding a new faculty in Phase 2 only
 * requires registering a new entry here instead of adding hardcoded ID checks.
 */
export const BUILDING_WORKFLOW_REGISTRY: Record<string, BuildingWorkflowModule> = {
  iibf: {
    buildingId: 'iibf',
    badgeLabel: 'Pilot',
    workflows: IIBF_WORKFLOWS,
    hasIndoorNavigation: true,
    indoorTourTitle: 'A Blok Kroki ve 360°',
    indoorTourSubtitle: 'Kat planları ve oda konumları',
    indoorTourContextLabel: 'A Blok İç Mekân',
    defaultIndoorSceneId: 'ic-kapi',
    defaultIndoorRoute: ['dis-kapi', 'ic-kapi', 'g4', 'g1', 'kat2-sag-ust'],
  },
};

export function getBuildingWorkflowModule(buildingId: string): BuildingWorkflowModule | null {
  return BUILDING_WORKFLOW_REGISTRY[buildingId] ?? null;
}

export function hasActiveWorkflows(buildingId: string): boolean {
  const mod = BUILDING_WORKFLOW_REGISTRY[buildingId];
  return Boolean(mod && mod.workflows.length > 0);
}

export function getWorkflowCount(buildingId: string): number {
  return BUILDING_WORKFLOW_REGISTRY[buildingId]?.workflows.length ?? 0;
}

export function getPrimaryPilotModule(): BuildingWorkflowModule | null {
  const entries = Object.values(BUILDING_WORKFLOW_REGISTRY);
  return entries.find((entry) => entry.workflows.length > 0) ?? null;
}

export function getAllActiveWorkflowEntries(): Array<{
  buildingId: string;
  workflow: IibfWorkflow;
}> {
  return Object.values(BUILDING_WORKFLOW_REGISTRY).flatMap((mod) =>
    mod.workflows.map((workflow) => ({
      buildingId: mod.buildingId,
      workflow,
    }))
  );
}
