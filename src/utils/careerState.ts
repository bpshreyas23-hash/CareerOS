import {EMPTY_STATE, SAMPLE_STUDENT_STATE} from '../data/sampleStudent';
import type {
  ActionItem,
  CareerOSState,
  ChatMessage,
  ProjectIdea,
  SkillGapData,
  StudentProfile,
  StudySession,
} from '../types';

export const STORAGE_KEY = 'careeros_state_v1';

export interface GeneratedRoadmapResponse {
  skillGap: SkillGapData;
  weeklyStudyPlan: StudySession[];
  projects: ProjectIdea[];
  actionItems: ActionItem[];
}

export interface AgentChatResponse {
  reply: string;
  planUpdated: boolean;
  projectNote?: string;
  updatedActionPlan?: ActionItem[];
}

/**
 * Restores persisted CareerOS state from localStorage, falling back cleanly to
 * EMPTY_STATE if storage is unavailable or contains malformed JSON.
 */
export function loadSavedState(storage: Pick<Storage, 'getItem'> | undefined = globalThis.localStorage): CareerOSState {
  try {
    const raw = storage?.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_STATE;
    const parsed = JSON.parse(raw) as Partial<CareerOSState>;
    if (!parsed.profile) return EMPTY_STATE;
    return {
      ...EMPTY_STATE,
      ...parsed,
      profile: {
        ...EMPTY_STATE.profile,
        ...parsed.profile,
      },
    };
  } catch {
    return EMPTY_STATE;
  }
}

/**
 * Persists CareerOS state to localStorage without throwing on quota/private-mode restrictions.
 */
export function saveCareerState(
  state: CareerOSState,
  storage: Pick<Storage, 'setItem'> | undefined = globalThis.localStorage
): void {
  try {
    storage?.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or restricted environment errors
  }
}

/**
 * Returns a fresh deep copy of the 1st-year B.Tech CSE sample student preset.
 */
export function createSampleStudentState(): CareerOSState {
  return JSON.parse(JSON.stringify(SAMPLE_STUDENT_STATE)) as CareerOSState;
}

/**
 * Toggles membership of a string ID/tag inside an array immutably.
 */
export function toggleItemInList(items: string[], target: string): string[] {
  return items.includes(target)
    ? items.filter((item) => item !== target)
    : [...items, target];
}

/**
 * Toggles a tool/language inside the student's profile.
 */
export function toggleProfileTool(profile: StudentProfile, tool: string): StudentProfile {
  return {
    ...profile,
    knownTools: toggleItemInList(profile.knownTools, tool),
  };
}

/**
 * Computes total scheduled study minutes and formatted hours for display.
 */
export function summarizeStudyDuration(sessions: StudySession[]): {
  totalMinutes: number;
  formattedHours: string;
} {
  const totalMinutes = sessions.reduce((sum, s) => sum + s.estimatedMinutes, 0);
  return {
    totalMinutes,
    formattedHours: (totalMinutes / 60).toFixed(1),
  };
}

/**
 * Resolves the active focus project, falling back to the first project when none is pinned.
 */
export function getActiveProject(
  projects: ProjectIdea[],
  selectedProjectId: string | null
): ProjectIdea | null {
  return projects.find((p) => p.id === selectedProjectId) || projects[0] || null;
}

/**
 * Toggles a single GitHub README checklist item for a given project.
 */
export function toggleProjectReadmeCheck(
  readmeChecked: Record<string, boolean[]>,
  projectId: string,
  index: number
): Record<string, boolean[]> {
  const existing = readmeChecked[projectId] || [];
  const next = [...existing];
  next[index] = !next[index];
  return {
    ...readmeChecked,
    [projectId]: next,
  };
}

export function toggleActionItemById(items: ActionItem[], id: string): ActionItem[] {
  return items.map((item) =>
    item.id === id ? {...item, completed: !item.completed} : item
  );
}

export function createCustomActionItem(title: string, id = `custom-${Date.now()}`): ActionItem {
  return {
    id,
    title,
    category: 'Build',
    estimatedTime: '45 mins',
    completed: false,
  };
}

/**
 * Applies a freshly generated Gemini roadmap payload onto the current state,
 * resetting session/README checkmarks and seeding a context-aware Agent greeting.
 */
export function applyRoadmapResponse(
  prev: CareerOSState,
  data: GeneratedRoadmapResponse,
  timestamp = new Date().toISOString()
): CareerOSState {
  const generatedProjects = Array.isArray(data.projects) ? data.projects : [];
  const firstProject = generatedProjects[0] || null;

  const welcomeMessage: ChatMessage = {
    id: `msg-${Date.now()}`,
    role: 'assistant',
    content: `Generated your ${prev.profile.semester} roadmap for ${prev.profile.targetRole} (${prev.profile.weeklyHours} hrs/week). ${
      firstProject ? `Your active focus project is "${firstProject.title}". ` : ''
    }Ask me what to do today, or let me know if you want a 7-day sprint or smaller scope.`,
  };

  return {
    ...prev,
    skillGap: data.skillGap,
    weeklyStudyPlan: Array.isArray(data.weeklyStudyPlan) ? data.weeklyStudyPlan : [],
    projects: generatedProjects,
    selectedProjectId: firstProject ? firstProject.id : null,
    actionPlan: Array.isArray(data.actionItems) ? data.actionItems : [],
    completedStudyIds: [],
    readmeChecked: {},
    messages: [welcomeMessage],
    lastGeneratedAt: timestamp,
  };
}

/**
 * Applies an AI Career Agent reply and conditionally replaces the weekly action plan
 * when the agent signals `planUpdated: true`.
 */
export function applyAgentChatResponse(
  prev: CareerOSState,
  data: AgentChatResponse,
  messageId = `assistant-${Date.now()}`
): {nextState: CareerOSState; didUpdatePlan: boolean} {
  const assistantMsg: ChatMessage = {
    id: messageId,
    role: 'assistant',
    content: data.reply || 'Here is your updated plan.',
    planUpdated: Boolean(data.planUpdated),
    projectNote: data.projectNote || undefined,
  };

  const didUpdatePlan =
    Boolean(data.planUpdated) && Array.isArray(data.updatedActionPlan);

  return {
    didUpdatePlan,
    nextState: {
      ...prev,
      messages: [...prev.messages, assistantMsg],
      actionPlan: didUpdatePlan ? data.updatedActionPlan! : prev.actionPlan,
    },
  };
}

export async function requestGenerateRoadmap(
  profile: StudentProfile
): Promise<GeneratedRoadmapResponse> {
  const response = await fetch('/api/roadmap/generate', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({profile}),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.error || 'Could not generate roadmap. Please try again.');
  }
  return data as GeneratedRoadmapResponse;
}

export async function requestAgentChat(payload: {
  profile: StudentProfile;
  skillGap: SkillGapData | null;
  projects: ProjectIdea[];
  selectedProjectId: string | null;
  actionPlan: ActionItem[];
  messages: ChatMessage[];
  userMessage: string;
}): Promise<AgentChatResponse> {
  const response = await fetch('/api/agent/chat', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify(payload),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.error || 'Career Agent failed to respond. Please try again.');
  }
  return data as AgentChatResponse;
}
