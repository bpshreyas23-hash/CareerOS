import express from 'express';
import {GoogleGenAI, Type} from '@google/genai';

export const MODEL_ID = 'gemini-4-hydrogen';

export interface StudentProfilePayload {
  name: string;
  semester: string;
  targetRole: string;
  comfortLevel: string;
  weeklyHours: number;
  knownTools: string[];
  notes?: string;
}

export interface ActionItemPayload {
  id: string;
  title: string;
  category: string;
  estimatedTime: string;
  completed: boolean;
}

export interface ProjectPayload {
  id: string;
  title: string;
  tagline: string;
  difficulty: string;
  estimatedHours: number;
  whyItMatters: string;
  coreFeatures: string[];
  techStack: string[];
  readmeChecklist: string[];
}

export interface ChatMessagePayload {
  role: 'user' | 'assistant';
  content: string;
}

/**
 * Minimal client interface used by API routes so unit tests can inject a stub
 * without requiring network calls or a real GEMINI_API_KEY.
 */
export interface GeminiContentClient {
  models: {
    generateContent: (params: {
      model: string;
      contents: string;
      config?: Record<string, unknown>;
    }) => Promise<{text?: string}>;
  };
}

export function createGeminiClient(): GeminiContentClient {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      'GEMINI_API_KEY is not configured. Add it in the Settings > Secrets panel.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

/**
 * Maps upstream Gemini SDK / HTTP errors into safe, actionable HTTP status codes and messages.
 */
export function extractGeminiError(err: unknown): {status: number; message: string} {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('GEMINI_API_KEY')) {
    return {status: 500, message: raw};
  }
  if (
    raw.includes('PERMISSION_DENIED') ||
    raw.includes('API_KEY_INVALID') ||
    raw.includes('403') ||
    raw.includes('400')
  ) {
    return {
      status: 400,
      message:
        'Gemini API key error. Please check your API key in the Settings > Secrets panel.',
    };
  }
  if (raw.includes('RESOURCE_EXHAUSTED') || raw.includes('429')) {
    return {
      status: 429,
      message: 'Gemini API rate limit reached. Please try again in a few seconds.',
    };
  }
  return {
    status: 500,
    message: raw || 'Failed to generate recommendation from Gemini.',
  };
}

export const ROADMAP_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    skillGap: {
      type: Type.OBJECT,
      properties: {
        roleSummary: {type: Type.STRING},
        knownSkills: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: {type: Type.STRING},
              levelNote: {type: Type.STRING},
            },
            required: ['name', 'levelNote'],
          },
        },
        nextSkills: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: {type: Type.STRING},
              priority: {type: Type.STRING},
              whyItMatters: {type: Type.STRING},
              estimatedHours: {type: Type.INTEGER},
            },
            required: ['name', 'priority', 'whyItMatters', 'estimatedHours'],
          },
        },
      },
      required: ['roleSummary', 'knownSkills', 'nextSkills'],
    },
    weeklyStudyPlan: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: {type: Type.STRING},
          dayLabel: {type: Type.STRING},
          topic: {type: Type.STRING},
          miniExercise: {type: Type.STRING},
          estimatedMinutes: {type: Type.INTEGER},
          focusArea: {type: Type.STRING},
        },
        required: [
          'id',
          'dayLabel',
          'topic',
          'miniExercise',
          'estimatedMinutes',
          'focusArea',
        ],
      },
    },
    projects: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: {type: Type.STRING},
          title: {type: Type.STRING},
          tagline: {type: Type.STRING},
          difficulty: {type: Type.STRING},
          estimatedHours: {type: Type.INTEGER},
          whyItMatters: {type: Type.STRING},
          coreFeatures: {type: Type.ARRAY, items: {type: Type.STRING}},
          techStack: {type: Type.ARRAY, items: {type: Type.STRING}},
          readmeChecklist: {type: Type.ARRAY, items: {type: Type.STRING}},
        },
        required: [
          'id',
          'title',
          'tagline',
          'difficulty',
          'estimatedHours',
          'whyItMatters',
          'coreFeatures',
          'techStack',
          'readmeChecklist',
        ],
      },
    },
    actionItems: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: {type: Type.STRING},
          title: {type: Type.STRING},
          category: {type: Type.STRING},
          estimatedTime: {type: Type.STRING},
          completed: {type: Type.BOOLEAN},
        },
        required: ['id', 'title', 'category', 'estimatedTime', 'completed'],
      },
    },
  },
  required: ['skillGap', 'weeklyStudyPlan', 'projects', 'actionItems'],
};

export const AGENT_CHAT_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    reply: {type: Type.STRING},
    planUpdated: {type: Type.BOOLEAN},
    projectNote: {type: Type.STRING},
    updatedActionPlan: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: {type: Type.STRING},
          title: {type: Type.STRING},
          category: {type: Type.STRING},
          estimatedTime: {type: Type.STRING},
          completed: {type: Type.BOOLEAN},
        },
        required: ['id', 'title', 'category', 'estimatedTime', 'completed'],
      },
    },
  },
  required: ['reply', 'planUpdated', 'updatedActionPlan'],
};

export function buildRoadmapPrompt(profile: StudentProfilePayload): string {
  const knownToolsText =
    Array.isArray(profile.knownTools) && profile.knownTools.length > 0
      ? profile.knownTools.join(', ')
      : 'None yet (complete beginner)';

  return `
Create a personalized, practical, realistic career roadmap for this first-year B.Tech Computer Science student:
- Name: ${profile.name || 'CSE Student'}
- Current Semester/Year: ${profile.semester}
- Target Role / Interest Area: ${profile.targetRole}
- Coding Comfort Level: ${profile.comfortLevel}
- Weekly Hours Available (outside college classes): ${profile.weeklyHours} hours/week
- Tools/Languages Already Touched: ${knownToolsText}
${profile.notes ? `- Student Goal Notes: ${profile.notes}` : ''}

Requirements:
1. Keep everything realistic for a 1st-year B.Tech CSE student balancing college coursework and exams. Avoid overwhelming senior-level buzzwords (no Kubernetes/microservices unless explicitly appropriate; focus on strong fundamentals, small wins, and shipping).
2. In skillGap:
   - roleSummary: 1 crisp sentence explaining what actually matters in Year 1 for ${profile.targetRole}.
   - knownSkills: 3-5 skills/foundations they can already count based on their comfort level and known tools.
   - nextSkills: 4-5 high-leverage skills to learn next, ordered by priority (Core, Important, or Bonus), with whyItMatters and realistic estimatedHours.
3. In weeklyStudyPlan:
   - 5 to 6 focused study blocks/days across a week whose total minutes stay realistic within ~${profile.weeklyHours} hours/week.
   - Each block needs a specific topic, a hands-on miniExercise (not just "watch video"), estimatedMinutes, and focusArea.
4. In projects:
   - Exactly 3 concrete mini-projects calibrated to their exact comfort level and target role.
   - Each project must be buildable in 1–3 weekends, include whyItMatters for internships/hackathons, 4–5 concrete coreFeatures, 3–4 techStack items, and 4–5 GitHub README/showcase checklist items.
5. In actionItems:
   - 5 concrete tasks for "This Week's Action Plan" mixing Learn, Build, and Showcase, each with a clear estimatedTime (e.g. "45 mins", "2 hrs") and completed set to false.
`.trim();
}

export function buildAgentChatPrompt(params: {
  profile: StudentProfilePayload;
  skillGap?: unknown;
  projects?: ProjectPayload[];
  selectedProjectId?: string | null;
  actionPlan?: ActionItemPayload[];
  messages?: ChatMessagePayload[];
  userMessage: string;
}): string {
  const {
    profile,
    skillGap,
    projects,
    selectedProjectId,
    actionPlan,
    messages,
    userMessage,
  } = params;

  // Resolve the active project so the Career Agent always reasons about the student's pinned build.
  const chosenProject =
    projects?.find((p) => p.id === selectedProjectId) || projects?.[0] || null;

  const recentHistory = (messages || [])
    .slice(-8)
    .map((m) => `${m.role === 'user' ? 'Student' : 'Career Agent'}: ${m.content}`)
    .join('\n');

  const knownToolsText =
    Array.isArray(profile.knownTools) && profile.knownTools.length > 0
      ? profile.knownTools.join(', ')
      : 'Beginner';

  return `
STUDENT MEMORY CONTEXT:
- Student: ${profile.name || 'CSE Student'} (${profile.semester})
- Target Role: ${profile.targetRole}
- Comfort Level: ${profile.comfortLevel}
- Weekly Budget: ${profile.weeklyHours} hrs/week
- Known Tools: ${knownToolsText}
- Skill Gap Summary: ${JSON.stringify(skillGap || {})}
- Active Chosen Project: ${chosenProject ? JSON.stringify(chosenProject) : 'None selected yet'}
- Current "This Week's Action Plan" Checklist: ${JSON.stringify(actionPlan || [])}

RECENT CONVERSATION:
${recentHistory || 'No prior messages yet.'}

NEW STUDENT MESSAGE:
"${userMessage.trim()}"

INSTRUCTIONS:
1. Respond directly to the student's message using the connected memory above (reference their actual target role, weekly hours, skill gaps, or active project by name).
2. Keep the reply crisp, scannable, and practical (3–6 short sentences or clean bullet points; avoid generic platitudes).
3. Decide whether "This Week's Action Plan" should be updated based on their request:
   - If they ask for a 7-day sprint, ask to simplify their project for this week, ask "what should I do today?", ask to adjust for exams/less time, or ask to add/reprioritize tasks, set planUpdated = true and return a refreshed updatedActionPlan (4–7 concrete items, preserving any already-completed items where sensible, with realistic estimatedTime).
   - If it's purely a conceptual question that doesn't need changing their checklist, set planUpdated = false and return the existing actionPlan unchanged.
4. If they specifically ask to simplify their chosen project for this week, also include a concise 1–2 sentence "projectNote" explaining the trimmed MVP scope.
`.trim();
}

/**
 * Builds the Express API application routes with injectable Gemini client factory for testing.
 */
export function createApiApp(getAiClient: () => GeminiContentClient = createGeminiClient) {
  const app = express();
  app.use(express.json({limit: '1mb'}));

  app.get('/api/health', (_req, res) => {
    res.json({status: 'ok'});
  });

  app.post('/api/roadmap/generate', async (req, res) => {
    try {
      const profile = req.body?.profile as StudentProfilePayload | undefined;
      if (!profile || !profile.targetRole || !profile.semester) {
        return res.status(400).json({error: 'Missing required student profile fields.'});
      }

      const ai = getAiClient();
      const response = await ai.models.generateContent({
        model: MODEL_ID,
        contents: buildRoadmapPrompt(profile),
        config: {
          systemInstruction:
            'You are CareerOS, a pragmatic, encouraging senior CS mentor advising a first-year B.Tech Computer Science student. Be concrete, structured, jargon-light, and time-aware.',
          responseMimeType: 'application/json',
          responseSchema: ROADMAP_RESPONSE_SCHEMA,
        },
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        return res.status(502).json({error: 'Gemini returned an empty response.'});
      }

      return res.json(JSON.parse(rawText));
    } catch (err) {
      const {status, message} = extractGeminiError(err);
      return res.status(status).json({error: message});
    }
  });

  app.post('/api/agent/chat', async (req, res) => {
    try {
      const {
        profile,
        skillGap,
        projects,
        selectedProjectId,
        actionPlan,
        messages,
        userMessage,
      } = req.body as {
        profile?: StudentProfilePayload;
        skillGap?: unknown;
        projects?: ProjectPayload[];
        selectedProjectId?: string | null;
        actionPlan?: ActionItemPayload[];
        messages?: ChatMessagePayload[];
        userMessage?: string;
      };

      if (!profile || !userMessage?.trim()) {
        return res.status(400).json({error: 'Profile and user message are required.'});
      }

      const ai = getAiClient();
      const response = await ai.models.generateContent({
        model: MODEL_ID,
        contents: buildAgentChatPrompt({
          profile,
          skillGap,
          projects,
          selectedProjectId,
          actionPlan,
          messages,
          userMessage,
        }),
        config: {
          systemInstruction:
            'You are CareerOS Agent, a sharp, supportive mentor with full memory of the student profile, skill gaps, chosen project, and weekly checklist. Always give concrete next actions rather than vague encouragement.',
          responseMimeType: 'application/json',
          responseSchema: AGENT_CHAT_RESPONSE_SCHEMA,
        },
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        return res.status(502).json({error: 'Gemini returned an empty response.'});
      }

      return res.json(JSON.parse(rawText));
    } catch (err) {
      const {status, message} = extractGeminiError(err);
      return res.status(status).json({error: message});
    }
  });

  return app;
}
