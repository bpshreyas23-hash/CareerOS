import {describe, expect, it} from 'vitest';
import {EMPTY_STATE, SAMPLE_STUDENT_STATE} from '../data/sampleStudent';
import {
  applyAgentChatResponse,
  applyRoadmapResponse,
  createCustomActionItem,
  createSampleStudentState,
  getActiveProject,
  loadSavedState,
  saveCareerState,
  summarizeStudyDuration,
  toggleActionItemById,
  toggleItemInList,
  toggleProfileTool,
  toggleProjectReadmeCheck,
} from './careerState';

describe('careerState utilities', () => {
  it('saves and loads student state cleanly, falling back on malformed JSON', () => {
    const store = new Map<string, string>();
    const mockStorage = {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => {
        store.set(k, v);
      },
    };

    const sample = createSampleStudentState();
    saveCareerState(sample, mockStorage);
    const restored = loadSavedState(mockStorage);
    expect(restored.profile.name).toBe('Aarav Sharma');
    expect(restored.projects).toHaveLength(3);

    store.set('careeros_state_v1', '{invalid-json');
    expect(loadSavedState(mockStorage)).toEqual(EMPTY_STATE);
  });

  it('toggles profile tools and study session IDs immutably', () => {
    const updated = toggleProfileTool(EMPTY_STATE.profile, 'Python Basics');
    expect(updated.knownTools).toContain('Python Basics');

    const removed = toggleProfileTool(updated, 'Python Basics');
    expect(removed.knownTools).not.toContain('Python Basics');

    const sessions = toggleItemInList(['study-mon'], 'study-wed');
    expect(sessions).toEqual(['study-mon', 'study-wed']);
    expect(toggleItemInList(sessions, 'study-mon')).toEqual(['study-wed']);
  });

  it('applies generated roadmap payload and resets completion checklists', () => {
    const next = applyRoadmapResponse(EMPTY_STATE, {
      skillGap: SAMPLE_STUDENT_STATE.skillGap!,
      weeklyStudyPlan: SAMPLE_STUDENT_STATE.weeklyStudyPlan,
      projects: SAMPLE_STUDENT_STATE.projects,
      actionItems: SAMPLE_STUDENT_STATE.actionPlan,
    });

    expect(next.skillGap?.knownSkills.length).toBeGreaterThan(0);
    expect(next.projects).toHaveLength(3);
    expect(next.selectedProjectId).toBe(SAMPLE_STUDENT_STATE.projects[0].id);
    expect(next.completedStudyIds).toEqual([]);
    expect(next.messages).toHaveLength(1);
    expect(next.messages[0].content).toContain(SAMPLE_STUDENT_STATE.projects[0].title);
  });

  it('calculates study duration, active project fallback, and README checklist state', () => {
    const summary = summarizeStudyDuration(SAMPLE_STUDENT_STATE.weeklyStudyPlan);
    expect(summary.totalMinutes).toBe(600);
    expect(summary.formattedHours).toBe('10.0');

    const fallbackProject = getActiveProject(SAMPLE_STUDENT_STATE.projects, 'missing-id');
    expect(fallbackProject?.id).toBe(SAMPLE_STUDENT_STATE.projects[0].id);

    const toggled = toggleProjectReadmeCheck({}, 'proj-1', 1);
    expect(toggled['proj-1'][1]).toBe(true);
    const toggledBack = toggleProjectReadmeCheck(toggled, 'proj-1', 1);
    expect(toggledBack['proj-1'][1]).toBe(false);
  });

  it('updates weekly action plan items via user toggles and AI Career Agent responses', () => {
    const customItem = createCustomActionItem('Push first commit', 'custom-1');
    const toggled = toggleActionItemById([customItem], 'custom-1');
    expect(toggled[0].completed).toBe(true);

    const {nextState: unchangedState, didUpdatePlan: didChange1} = applyAgentChatResponse(
      SAMPLE_STUDENT_STATE,
      {
        reply: 'Focus on Git commits first.',
        planUpdated: false,
      },
      'msg-1'
    );
    expect(didChange1).toBe(false);
    expect(unchangedState.actionPlan).toEqual(SAMPLE_STUDENT_STATE.actionPlan);

    const sprintTasks = [
      {
        id: 'sprint-1',
        title: 'Day 1: Initialize repo & README',
        category: 'Build',
        estimatedTime: '45 mins',
        completed: false,
      },
    ];
    const {nextState: updatedState, didUpdatePlan: didChange2} = applyAgentChatResponse(
      SAMPLE_STUDENT_STATE,
      {
        reply: 'Here is a focused 7-day sprint.',
        planUpdated: true,
        projectNote: 'Trimmed to core MVP only.',
        updatedActionPlan: sprintTasks,
      },
      'msg-2'
    );
    expect(didChange2).toBe(true);
    expect(updatedState.actionPlan).toEqual(sprintTasks);
    expect(updatedState.messages.at(-1)?.projectNote).toBe('Trimmed to core MVP only.');
  });
});
