import {useEffect, useRef, useState} from 'react';
import {
  CheckCircle2,
  Circle,
  Loader2,
  Plus,
  Send,
  Trash2,
} from 'lucide-react';
import type {
  ActionItem,
  ChatMessage,
  ProjectIdea,
  SkillGapData,
  StudentProfile,
} from '../types';

interface CareerAgentViewProps {
  profile: StudentProfile;
  skillGap: SkillGapData | null;
  selectedProject: ProjectIdea | null;
  actionPlan: ActionItem[];
  messages: ChatMessage[];
  isSending: boolean;
  errorMessage: string | null;
  justUpdatedPlan: boolean;
  onSendMessage: (text: string) => void;
  onToggleActionItem: (id: string) => void;
  onAddActionItem: (title: string) => void;
  onDeleteActionItem: (id: string) => void;
  onLoadSample: () => void;
}

const QUICK_PROMPTS = [
  'What should I do today?',
  'Make my project simpler for this week',
  'Give me a 7-day sprint',
  'I have exams — adjust for 4 hrs this week',
];

export function CareerAgentView({
  profile,
  skillGap,
  selectedProject,
  actionPlan,
  messages,
  isSending,
  errorMessage,
  justUpdatedPlan,
  onSendMessage,
  onToggleActionItem,
  onAddActionItem,
  onDeleteActionItem,
  onLoadSample,
}: CareerAgentViewProps) {
  const [input, setInput] = useState('');
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({behavior: 'smooth'});
  }, [messages.length, isSending]);

  const handleChatSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isSending) return;
    setInput('');
    onSendMessage(trimmed);
  };

  const handleTaskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newTaskTitle.trim();
    if (!trimmed) return;
    setNewTaskTitle('');
    onAddActionItem(trimmed);
  };

  const completedCount = actionPlan.filter((item) => item.completed).length;
  const topGaps = skillGap?.nextSkills.slice(0, 3).map((s) => s.name) || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div className="max-w-3xl">
          <p className="text-xs font-medium text-blue-800 tracking-wide">
            04. AI Career Agent & Weekly Execution
          </p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 [text-wrap:balance]">
            Connected Career Agent
          </h1>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            Memory active:{' '}
            <span className="font-medium text-slate-900">{profile.semester}</span>
            {' · '}
            <span className="font-medium text-slate-900">{profile.targetRole}</span>
            {' · '}
            <span className="font-mono text-xs text-slate-800 tabular-nums">
              {profile.weeklyHours} hrs/wk
            </span>
            {selectedProject && (
              <>
                {' · Focus project: '}
                <span className="font-medium text-slate-900">
                  {selectedProject.title}
                </span>
              </>
            )}
            {topGaps.length > 0 && (
              <>
                {' · Priority gaps: '}
                <span className="text-slate-700">{topGaps.join(', ')}</span>
              </>
            )}
          </p>
        </div>

        {actionPlan.length === 0 && !skillGap && (
          <button
            type="button"
            onClick={onLoadSample}
            className="self-start md:self-auto px-4 py-2.5 min-h-[44px] text-sm font-medium text-slate-800 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            Load Sample Student
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl flex flex-col min-h-[520px] max-h-[680px]">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900">
                Mentor Conversation
              </h2>
              <p className="text-xs text-slate-500">
                Ask for daily priorities, scope trims, or a 7-day sprint.
              </p>
            </div>
            <span className="font-mono text-xs text-slate-500 tabular-nums shrink-0">
              {messages.length} messages
            </span>
          </div>

          <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
            {messages.length === 0 ? (
              <div className="py-8 text-center max-w-md mx-auto space-y-2">
                <p className="text-sm font-medium text-slate-900">
                  Your AI Career Agent is ready.
                </p>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Click one of the quick prompts below or ask any question about your
                  next study block, project scope, or GitHub portfolio.
                </p>
              </div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.role === 'user' ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`max-w-[90%] sm:max-w-[85%] rounded-xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                      msg.role === 'user'
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-50 border border-slate-200 text-slate-800'
                    }`}
                  >
                    {msg.content}
                    {msg.projectNote && (
                      <div className="mt-2.5 pt-2.5 border-t border-slate-200 text-xs text-slate-700">
                        <span className="font-semibold text-slate-900">
                          Simplified Scope Note:{' '}
                        </span>
                        {msg.projectNote}
                      </div>
                    )}
                    {msg.planUpdated && (
                      <div className="mt-2.5 pt-2 border-t border-slate-200 text-xs font-medium text-blue-800">
                        Updated This Week&apos;s Action Plan checklist
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}

            {isSending && (
              <div className="flex items-start">
                <div className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-600 inline-flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-blue-800" />
                  Thinking with your profile & project context...
                </div>
              </div>
            )}

            {errorMessage && (
              <div
                role="alert"
                className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs sm:text-sm text-red-800"
              >
                {errorMessage}
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          <div className="px-5 py-3 border-t border-slate-100 bg-slate-50/50 space-y-3 rounded-b-xl">
            <div className="flex flex-wrap gap-2">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  disabled={isSending}
                  onClick={() => onSendMessage(prompt)}
                  className="px-3 py-1.5 min-h-[36px] text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 disabled:opacity-50 rounded-lg transition-colors text-left"
                >
                  {prompt}
                </button>
              ))}
            </div>

            <form onSubmit={handleChatSubmit} className="flex items-center gap-2">
              <label htmlFor="agent-input" className="sr-only">
                Ask Career Agent
              </label>
              <input
                id="agent-input"
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={isSending}
                placeholder="Ask e.g. 'What should I do today?' or 'Give me a 7-day sprint'"
                className="flex-1 min-h-[44px] px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-700 focus:border-blue-700 disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={isSending || !input.trim()}
                aria-label="Send message"
                className="min-h-[44px] px-4 py-2 bg-blue-800 hover:bg-blue-900 disabled:opacity-50 text-white text-sm font-semibold rounded-lg inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0"
              >
                <Send className="w-4 h-4" />
                <span className="hidden sm:inline">Send</span>
              </button>
            </form>
          </div>
        </section>

        <aside
          className={`lg:col-span-5 bg-white border rounded-xl p-5 sm:p-6 transition-colors ${
            justUpdatedPlan ? 'border-blue-700 ring-1 ring-blue-700' : 'border-slate-200'
          }`}
        >
          <div className="flex items-baseline justify-between gap-2 pb-4 border-b border-slate-100">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900">
                This Week&apos;s Action Plan
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {justUpdatedPlan
                  ? 'Just updated by Career Agent based on your message.'
                  : 'Syncs automatically when you adjust scope in chat.'}
              </p>
            </div>
            <span className="font-mono text-xs font-medium text-slate-700 tabular-nums shrink-0">
              {completedCount}/{actionPlan.length} done
            </span>
          </div>

          {actionPlan.length === 0 ? (
            <div className="py-8 text-center space-y-2">
              <p className="text-sm text-slate-600">
                No weekly tasks yet. Generate a roadmap or ask the Career Agent for a
                7-day sprint.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {actionPlan.map((item) => (
                <li key={item.id} className="py-3 first:pt-4">
                  <div className="flex items-start gap-2">
                    <button
                      type="button"
                      onClick={() => onToggleActionItem(item.id)}
                      className="flex-1 text-left flex items-start gap-3 min-h-[44px] py-1 rounded hover:bg-slate-50/80 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
                    >
                      {item.completed ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 mt-0.5 shrink-0" />
                      ) : (
                        <Circle className="w-5 h-5 text-slate-300 mt-0.5 shrink-0" />
                      )}
                      <div className="min-w-0">
                        <p
                          className={`text-sm font-medium leading-snug ${
                            item.completed
                              ? 'line-through text-slate-400'
                              : 'text-slate-900'
                          }`}
                        >
                          {item.title}
                        </p>
                        <div className="mt-1 flex items-center gap-2 text-xs text-slate-500">
                          <span>{item.category}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">
                            {item.estimatedTime}
                          </span>
                        </div>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => onDeleteActionItem(item.id)}
                      aria-label={`Remove ${item.title}`}
                      className="min-h-[44px] min-w-[40px] flex items-center justify-center text-slate-400 hover:text-red-600 transition-colors rounded"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <form
            onSubmit={handleTaskSubmit}
            className="mt-4 pt-4 border-t border-slate-100 flex items-center gap-2"
          >
            <label htmlFor="new-action-task" className="sr-only">
              Add weekly task
            </label>
            <input
              id="new-action-task"
              type="text"
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              placeholder="Add custom weekly task..."
              className="flex-1 min-h-[44px] px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-700 focus:border-blue-700"
            />
            <button
              type="submit"
              disabled={!newTaskTitle.trim()}
              className="min-h-[44px] px-3.5 py-2 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 disabled:opacity-50 rounded-lg inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              Add
            </button>
          </form>
        </aside>
      </div>
    </div>
  );
}
