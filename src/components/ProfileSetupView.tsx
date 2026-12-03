import {ArrowRight, Check, Loader2} from 'lucide-react';
import {
  COMFORT_LEVEL_OPTIONS,
  SEMESTER_OPTIONS,
  TARGET_ROLE_OPTIONS,
  TOOL_OPTIONS,
} from '../data/sampleStudent';
import type {ComfortLevel, StudentProfile, TabId, TargetRole} from '../types';

interface ProfileSetupViewProps {
  profile: StudentProfile;
  onChangeProfile: (updated: StudentProfile) => void;
  onGenerateRoadmap: () => void;
  onLoadSample: () => void;
  isGenerating: boolean;
  hasRoadmap: boolean;
  onNavigate: (tab: TabId) => void;
  errorMessage: string | null;
}

export function ProfileSetupView({
  profile,
  onChangeProfile,
  onGenerateRoadmap,
  onLoadSample,
  isGenerating,
  hasRoadmap,
  onNavigate,
  errorMessage,
}: ProfileSetupViewProps) {
  const toggleTool = (tool: string) => {
    const exists = profile.knownTools.includes(tool);
    const nextTools = exists
      ? profile.knownTools.filter((t) => t !== tool)
      : [...profile.knownTools, tool];
    onChangeProfile({...profile, knownTools: nextTools});
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onGenerateRoadmap();
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-blue-800 tracking-wide">
            01. Onboarding & Goal Calibration
          </p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 [text-wrap:balance]">
            Turn first-year confusion into a clear weekly plan.
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
            Set your current semester, target engineering track, and realistic weekly
            hours outside classes. CareerOS tailors your skill gaps, mini-projects, and
            AI mentor memory around your exact schedule.
          </p>
        </div>

        <button
          type="button"
          onClick={onLoadSample}
          className="self-start md:self-auto px-4 py-2.5 min-h-[44px] text-sm font-medium text-slate-800 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
        >
          Load Sample 1st-Year CSE Student
        </button>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-800"
        >
          <strong className="font-semibold">Unable to generate plan: </strong>
          {errorMessage}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-6"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="student-name"
                className="block text-sm font-medium text-slate-800 mb-1.5"
              >
                Your Name
              </label>
              <input
                id="student-name"
                type="text"
                value={profile.name}
                onChange={(e) =>
                  onChangeProfile({...profile, name: e.target.value})
                }
                placeholder="e.g., Aarav Sharma"
                className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-700 focus:border-blue-700"
              />
            </div>

            <div>
              <label
                htmlFor="student-semester"
                className="block text-sm font-medium text-slate-800 mb-1.5"
              >
                Current Semester / Stage
              </label>
              <select
                id="student-semester"
                value={profile.semester}
                onChange={(e) =>
                  onChangeProfile({...profile, semester: e.target.value})
                }
                className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700 focus:border-blue-700"
              >
                {SEMESTER_OPTIONS.map((sem) => (
                  <option key={sem} value={sem}>
                    {sem}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <span className="block text-sm font-medium text-slate-800 mb-2">
              Target Role or Interest Area
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {TARGET_ROLE_OPTIONS.map((option) => {
                const selected = profile.targetRole === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() =>
                      onChangeProfile({
                        ...profile,
                        targetRole: option.value as TargetRole,
                      })
                    }
                    className={`text-left p-3.5 min-h-[44px] rounded-lg border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 ${
                      selected
                        ? 'border-blue-800 bg-blue-50/60'
                        : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/70'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-slate-900">
                        {option.value}
                      </span>
                      {selected && (
                        <Check className="w-4 h-4 text-blue-800 shrink-0" />
                      )}
                    </div>
                    <p className="mt-1 text-xs text-slate-600 leading-snug">
                      {option.summary}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label
              htmlFor="comfort-level"
              className="block text-sm font-medium text-slate-800 mb-2"
            >
              Current Coding & Tool Comfort Level
            </label>
            <div className="space-y-2" id="comfort-level">
              {COMFORT_LEVEL_OPTIONS.map((level) => {
                const selected = profile.comfortLevel === level;
                return (
                  <button
                    key={level}
                    type="button"
                    onClick={() =>
                      onChangeProfile({
                        ...profile,
                        comfortLevel: level as ComfortLevel,
                      })
                    }
                    className={`w-full text-left px-3.5 py-2.5 min-h-[44px] rounded-lg border text-sm flex items-center justify-between gap-3 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 ${
                      selected
                        ? 'border-blue-800 bg-blue-50/60 text-slate-900 font-medium'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span>{level}</span>
                    <span
                      aria-hidden="true"
                      className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                        selected
                          ? 'border-blue-800 bg-blue-800'
                          : 'border-slate-300 bg-white'
                      }`}
                    >
                      {selected && (
                        <span className="w-1.5 h-1.5 rounded-full bg-white" />
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label
                htmlFor="weekly-hours"
                className="text-sm font-medium text-slate-800"
              >
                Weekly Hours Available Outside Classes
              </label>
              <span className="font-mono text-sm font-semibold text-blue-800 tabular-nums">
                {profile.weeklyHours} hrs/week
              </span>
            </div>
            <input
              id="weekly-hours"
              type="range"
              min={3}
              max={24}
              step={1}
              value={profile.weeklyHours}
              onChange={(e) =>
                onChangeProfile({
                  ...profile,
                  weeklyHours: Number(e.target.value),
                })
              }
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-800"
            />
            <div className="flex justify-between text-xs text-slate-500 mt-1.5 font-mono tabular-nums">
              <span>3 hrs (Exam week)</span>
              <span>10 hrs (Balanced)</span>
              <span>24 hrs (Sprint)</span>
            </div>
          </div>

          <div>
            <span className="block text-sm font-medium text-slate-800 mb-2">
              Tools & Languages Already Touched
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {TOOL_OPTIONS.map((tool) => {
                const selected = profile.knownTools.includes(tool);
                return (
                  <button
                    key={tool}
                    type="button"
                    onClick={() => toggleTool(tool)}
                    className={`px-3 py-2 min-h-[44px] rounded-lg border text-xs font-medium text-left flex items-center justify-between gap-2 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 ${
                      selected
                        ? 'border-slate-900 bg-slate-900 text-white'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span className="truncate">{tool}</span>
                    {selected && <Check className="w-3.5 h-3.5 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label
              htmlFor="student-notes"
              className="block text-sm font-medium text-slate-800 mb-1.5"
            >
              Immediate Goal or Constraint (optional)
            </label>
            <input
              id="student-notes"
              type="text"
              value={profile.notes}
              onChange={(e) =>
                onChangeProfile({...profile, notes: e.target.value})
              }
              placeholder="e.g., Mid-sems in 2 weeks, want a beginner hackathon project first"
              className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-700 focus:border-blue-700"
            />
          </div>

          <div className="pt-2 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center gap-3">
            <button
              type="submit"
              disabled={isGenerating}
              className="w-full sm:w-auto px-5 py-3 min-h-[46px] inline-flex items-center justify-center gap-2 text-sm font-semibold text-white bg-blue-800 hover:bg-blue-900 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Generating AI Roadmap...
                </>
              ) : (
                <>
                  Save & Generate AI Roadmap
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            <span className="text-xs text-slate-500">
              Your profile and progress auto-save locally in your browser.
            </span>
          </div>
        </form>

        <aside className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-6">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              How CareerOS Works
            </h2>
            <p className="mt-1 text-sm text-slate-600 leading-relaxed">
              Every section shares one connected student profile so your study plan,
              portfolio projects, and AI advice never drift out of sync.
            </p>
          </div>

          <div className="divide-y divide-slate-100">
            <div className="py-3.5 first:pt-0">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-slate-900">
                  1. Learn & Upskill
                </h3>
                <span className="font-mono text-xs text-slate-500">Skill Gap</span>
              </div>
              <p className="mt-1 text-xs sm:text-sm text-slate-600 leading-relaxed">
                Separates what you already know from the 4–5 skills that actually
                matter in Year 1, paired with a daily study schedule that fits{' '}
                <span className="font-mono font-medium text-slate-900 tabular-nums">
                  {profile.weeklyHours} hrs/wk
                </span>
                .
              </p>
            </div>

            <div className="py-3.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-slate-900">
                  2. Build & Showcase
                </h3>
                <span className="font-mono text-xs text-slate-500">3 Mini-Projects</span>
              </div>
              <p className="mt-1 text-xs sm:text-sm text-slate-600 leading-relaxed">
                Picks concrete weekend-sized builds matched to your comfort level,
                complete with core features and a GitHub README checklist.
              </p>
            </div>

            <div className="py-3.5 last:pb-0">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-slate-900">
                  3. AI Career Agent
                </h3>
                <span className="font-mono text-xs text-slate-500">Connected Memory</span>
              </div>
              <p className="mt-1 text-xs sm:text-sm text-slate-600 leading-relaxed">
                Remembers your chosen project, gaps, and completed tasks. Ask for a
                7-day sprint or smaller scope and watch your weekly checklist update.
              </p>
            </div>
          </div>

          {hasRoadmap && (
            <div className="pt-4 border-t border-slate-200 space-y-2.5">
              <p className="text-xs font-medium text-slate-500">
                Roadmap ready — jump straight in:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-2">
                <button
                  type="button"
                  onClick={() => onNavigate('skills')}
                  className="w-full min-h-[44px] px-3.5 py-2 text-sm font-medium text-slate-800 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg flex items-center justify-between transition-colors"
                >
                  <span>Open Skill Plan</span>
                  <ArrowRight className="w-4 h-4 text-slate-500" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('projects')}
                  className="w-full min-h-[44px] px-3.5 py-2 text-sm font-medium text-slate-800 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg flex items-center justify-between transition-colors"
                >
                  <span>Explore Mini-Projects</span>
                  <ArrowRight className="w-4 h-4 text-slate-500" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('agent')}
                  className="w-full min-h-[44px] px-3.5 py-2 text-sm font-medium text-blue-800 bg-blue-50/70 hover:bg-blue-50 border border-blue-200 rounded-lg flex items-center justify-between transition-colors"
                >
                  <span>Ask AI Career Agent</span>
                  <ArrowRight className="w-4 h-4 text-blue-800" />
                </button>
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
