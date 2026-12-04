import {fireEvent, render, screen, waitFor} from '@testing-library/react';
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import App from './App';
import {SAMPLE_STUDENT_STATE} from './data/sampleStudent';

describe('CareerOS App Integration', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('loads the sample 1st-year CSE student in one click and renders all sections', () => {
    render(<App />);

    const loadButtons = screen.getAllByRole('button', {
      name: /Load Sample/i,
    });
    fireEvent.click(loadButtons[0]);

    expect(screen.getByDisplayValue('Aarav Sharma')).toBeInTheDocument();

    // Navigate to Skill Plan
    fireEvent.click(screen.getByRole('button', {name: 'Skill Plan'}));
    expect(
      screen.getByText(/Skill-Gap Breakdown for Software Engineering/i)
    ).toBeInTheDocument();
    expect(screen.getByText('Git & GitHub Workflow')).toBeInTheDocument();

    // Navigate to Projects and switch active focus project
    fireEvent.click(screen.getAllByRole('button', {name: 'Projects'})[0]);
    expect(
      screen.getAllByText('Attendance Guard & Bunk Planner').length
    ).toBeGreaterThan(0);
    fireEvent.click(screen.getByText('Hostel Expense & Chai Split Ledger'));
    expect(
      screen.getAllByRole('heading', {
        name: 'Hostel Expense & Chai Split Ledger',
      })
    ).toHaveLength(2);

    // Toggle a GitHub README checklist item
    const readmeBtn = screen.getByRole('button', {
      name: /Architecture note explaining the debt-simplification algorithm/i,
    });
    fireEvent.click(readmeBtn);
    expect(readmeBtn.querySelector('span')?.className).toContain('line-through');
  });

  it('updates student profile, generates an AI roadmap, and updates weekly action plan via Career Agent', async () => {
    const fetchMock = vi.fn(
      async (input: RequestInfo | URL, _init?: RequestInit) => {
      const url = String(input);
      if (url.includes('/api/roadmap/generate')) {
        return new Response(
          JSON.stringify({
            skillGap: {
              ...SAMPLE_STUDENT_STATE.skillGap,
              roleSummary: 'Tailored Year 1 AI & ML foundation plan.',
            },
            weeklyStudyPlan: SAMPLE_STUDENT_STATE.weeklyStudyPlan,
            projects: SAMPLE_STUDENT_STATE.projects,
            actionItems: SAMPLE_STUDENT_STATE.actionPlan,
          }),
          {status: 200, headers: {'Content-Type': 'application/json'}}
        );
      }

      if (url.includes('/api/agent/chat')) {
        return new Response(
          JSON.stringify({
            reply: 'Here is a streamlined 7-day sprint for your active project.',
            planUpdated: true,
            projectNote: 'Keep only core attendance tracking for this sprint.',
            updatedActionPlan: [
              {
                id: 'sprint-task-1',
                title: 'Day 1-2: Build core subject input & 75% math',
                category: 'Build',
                estimatedTime: '90 mins',
                completed: false,
              },
            ],
          }),
          {status: 200, headers: {'Content-Type': 'application/json'}}
        );
      }

      return new Response('{}', {status: 404});
    });

    vi.stubGlobal('fetch', fetchMock);

    render(<App />);

    // Update student profile fields
    fireEvent.change(screen.getByLabelText('Your Name'), {
      target: {value: 'Diya Nair'},
    });
    fireEvent.click(screen.getByRole('button', {name: /AI & Machine Learning/i}));
    fireEvent.change(
      screen.getByLabelText('Weekly Hours Available Outside Classes'),
      {target: {value: '12'}}
    );

    // Submit form to generate AI roadmap
    fireEvent.click(
      screen.getByRole('button', {name: /Save & Generate AI Roadmap/i})
    );

    await waitFor(() => {
      expect(
        screen.getByText('Tailored Year 1 AI & ML foundation plan.')
      ).toBeInTheDocument();
    });

    // Open Career Agent and trigger a quick prompt that updates "This Week's Action Plan"
    fireEvent.click(screen.getByRole('button', {name: 'Career Agent'}));
    expect(screen.getByText(/Memory active:/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', {name: 'Give me a 7-day sprint'}));

    await waitFor(() => {
      expect(
        screen.getByText('Day 1-2: Build core subject input & 75% math')
      ).toBeInTheDocument();
    });
    expect(
      screen.getByText(/Keep only core attendance tracking for this sprint\./i)
    ).toBeInTheDocument();

    // Verify Career Agent call sent the updated student profile memory
    const agentCall = fetchMock.mock.calls.find((call) =>
      String(call[0]).includes('/api/agent/chat')
    );
    expect(agentCall).toBeDefined();
    const sentPayload = JSON.parse((agentCall![1] as RequestInit).body as string);
    expect(sentPayload.profile.name).toBe('Diya Nair');
    expect(sentPayload.profile.targetRole).toBe('AI & Machine Learning');
    expect(sentPayload.profile.weeklyHours).toBe(12);
  });
});
