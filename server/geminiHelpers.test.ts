import type {AddressInfo} from 'net';
import {describe, expect, it, vi} from 'vitest';
import {SAMPLE_STUDENT_STATE} from '../src/data/sampleStudent';
import {
  buildAgentChatPrompt,
  buildRoadmapPrompt,
  createApiApp,
  extractGeminiError,
  type GeminiContentClient,
} from './geminiHelpers';

function startTestServer(aiClient?: GeminiContentClient) {
  const app = createApiApp(aiClient ? () => aiClient : undefined);
  return new Promise<{url: string; close: () => Promise<void>}>((resolve) => {
    const server = app.listen(0, '127.0.0.1', () => {
      const {port} = server.address() as AddressInfo;
      resolve({
        url: `http://127.0.0.1:${port}`,
        close: () => new Promise<void>((res) => server.close(() => res())),
      });
    });
  });
}

describe('server geminiHelpers', () => {
  it('builds roadmap and connected-memory agent prompts with student context', () => {
    const roadmapPrompt = buildRoadmapPrompt(SAMPLE_STUDENT_STATE.profile);
    expect(roadmapPrompt).toContain('Aarav Sharma');
    expect(roadmapPrompt).toContain('Software Engineering');
    expect(roadmapPrompt).toContain('10 hours/week');

    const agentPrompt = buildAgentChatPrompt({
      profile: SAMPLE_STUDENT_STATE.profile,
      skillGap: SAMPLE_STUDENT_STATE.skillGap,
      projects: SAMPLE_STUDENT_STATE.projects,
      selectedProjectId: 'proj-mess-split',
      actionPlan: SAMPLE_STUDENT_STATE.actionPlan,
      messages: [{role: 'user', content: 'Hi'}],
      userMessage: 'Make my project simpler for this week',
    });
    expect(agentPrompt).toContain('Hostel Expense & Chai Split Ledger');
    expect(agentPrompt).toContain('Make my project simpler for this week');
    expect(agentPrompt).toContain('Attendance Guard');
  });

  it('maps Gemini error codes into safe HTTP responses', () => {
    expect(extractGeminiError(new Error('GEMINI_API_KEY is not configured')).status).toBe(500);
    expect(extractGeminiError(new Error('PERMISSION_DENIED 403')).status).toBe(400);
    expect(extractGeminiError(new Error('RESOURCE_EXHAUSTED 429')).status).toBe(429);
  });

  it('handles /api/roadmap/generate validation and structured Gemini responses', async () => {
    const generateContent = vi.fn().mockResolvedValue({
      text: JSON.stringify({
        skillGap: SAMPLE_STUDENT_STATE.skillGap,
        weeklyStudyPlan: SAMPLE_STUDENT_STATE.weeklyStudyPlan,
        projects: SAMPLE_STUDENT_STATE.projects,
        actionItems: SAMPLE_STUDENT_STATE.actionPlan,
      }),
    });

    const srv = await startTestServer({models: {generateContent}});
    try {
      const badRes = await fetch(`${srv.url}/api/roadmap/generate`, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({profile: {}}),
      });
      expect(badRes.status).toBe(400);

      const okRes = await fetch(`${srv.url}/api/roadmap/generate`, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({profile: SAMPLE_STUDENT_STATE.profile}),
      });
      expect(okRes.status).toBe(200);
      const data = await okRes.json();
      expect(data.projects).toHaveLength(3);
      expect(data.skillGap.nextSkills.length).toBeGreaterThan(0);
      expect(generateContent).toHaveBeenCalledTimes(1);
    } finally {
      await srv.close();
    }
  });

  it('handles /api/agent/chat and returns updated weekly action plan', async () => {
    const updatedTasks = [
      {
        id: 'sprint-1',
        title: 'Write core CLI parser',
        category: 'Build',
        estimatedTime: '60 mins',
        completed: false,
      },
    ];
    const generateContent = vi.fn().mockResolvedValue({
      text: JSON.stringify({
        reply: 'Simplified this week to the core parser.',
        planUpdated: true,
        projectNote: 'Defer export feature to next week.',
        updatedActionPlan: updatedTasks,
      }),
    });

    const srv = await startTestServer({models: {generateContent}});
    try {
      const res = await fetch(`${srv.url}/api/agent/chat`, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          profile: SAMPLE_STUDENT_STATE.profile,
          skillGap: SAMPLE_STUDENT_STATE.skillGap,
          projects: SAMPLE_STUDENT_STATE.projects,
          selectedProjectId: 'proj-attendance-guard',
          actionPlan: SAMPLE_STUDENT_STATE.actionPlan,
          messages: [],
          userMessage: 'Make my project simpler for this week',
        }),
      });
      expect(res.status).toBe(200);
      const body = await res.json();
      expect(body.planUpdated).toBe(true);
      expect(body.updatedActionPlan).toEqual(updatedTasks);
    } finally {
      await srv.close();
    }
  });
});
