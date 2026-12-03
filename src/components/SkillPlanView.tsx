import {useState} from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Circle,
  Clock,
  RefreshCw,
} from 'lucide-react';
import type {SkillGapData, StudySession, TabId} from '../types';

interface SkillPlanViewProps {
  targetRole: string;
  weeklyHours: number;
  skillGap: SkillGapData | null;
  weeklyStudyPlan: StudySession[];
  completedStudyIds: string[];
  onToggleStudySession: (id: string) => void;
  isGenerating: boolean;
  onGenerateRoadmap: () => void;
  onLoadSample: () => void;
  onNavigate: (tab: TabId) => void;
}

export function SkillPlanView({
  targetRole,
  weeklyHours,
  skillGap,
  weeklyStudyPlan,
  completedStudyIds,
  onToggleStudySession,
  isGenerating,
  onGenerateRoadmap,
  onLoadSample,
  onNavigate,
}: SkillPlanViewProps) {
  const [priorityFilter, setPriorityFilter] = useState<'All' | 'Core' | 'Important'>('All');

  if (isGenerating && !skillGap) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 w-64 bg-slate-200 rounded" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 h-64 bg-white border border-slate-200 rounded-xl p-6" />
          <div className="lg:col-span-7 h-64 bg-white border border-slate-200 rounded-xl p-6" />
        </div>
        <div className="h-72 bg-white border border-slate-200 rounded-xl p-6" />
      </div>
    );
  }

  if (!skillGap) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-8 text-center max-w-2xl mx-auto">
        <h2 className="font-display text-xl font-bold text-slate-900">
          No skill-gap roadmap generated yet
        </h2>
        <p className="mt-2 text-sm text-slate-600 leading-relaxed">
          Save your profile to diagnose what you already know versus what to learn
          next for <strong className="font-medium text-slate-900">{targetRole}</strong>,
          or load the 1st-year sample student to inspect a complete plan immediately.
        </p>
        <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            type="button"
            onClick={onGenerateRoadmap}
            className="w-full sm:w-auto px-5 py-2.5 min-h-[44px] text-sm font-semibold text-white bg-blue-800 hover:bg-blue-900 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            Generate Skill Plan with Gemini
          </button>
          <button
            type="button"
            onClick={onLoadSample}
            className="w-full sm:w-auto px-5 py-2.5 min-h-[44px] text-sm font-medium text-slate-800 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            Load Sample 1st-Year CSE Student
          </button>
        </div>
      </div>
    );
  }

  const totalStudyMinutes = weeklyStudyPlan.reduce(
    (sum, s) => sum + s.estimatedMinutes,
    0
  );
  const totalStudyHours = (totalStudyMinutes / 60).toFixed(1);
  const completedCount = weeklyStudyPlan.filter((s) =>
    completedStudyIds.includes(s.id)
  ).length;

  const filteredNextSkills = skillGap.nextSkills.filter((skill) => {
    if (priorityFilter === 'All') return true;
    return skill.priority.toLowerCase() === priorityFilter.toLowerCase();
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div className="max-w-3xl">
          <p className="text-xs font-medium text-blue-800 tracking-wide">
            02. Learn & Upskill
          </p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 [text-wrap:balance]">
            Skill-Gap Breakdown for {targetRole}
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
            {skillGap.roleSummary}
          </p>
        </div>

        <button
          type="button"
          onClick={onGenerateRoadmap}
          disabled={isGenerating}
          className="self-start md:self-auto inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] text-sm font-medium text-slate-800 bg-white border border-slate-300 hover:bg-slate-50 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0"
        >
          <RefreshCw className={`w-4 h-4 ${isGenerating ? 'animate-spin' : ''}`} />
          {isGenerating ? 'Regenerating...' : 'Regenerate Plan'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
          <div className="flex items-baseline justify-between gap-2 pb-4 border-b border-slate-100">
            <h2 className="font-display text-base font-semibold text-slate-900">
              What You Already Know
            </h2>
            <span className="font-mono text-xs text-emerald-700 font-medium tabular-nums">
              {skillGap.knownSkills.length} foundations ready
            </span>
          </div>

          <ul className="divide-y divide-slate-100">
            {skillGap.knownSkills.map((skill) => (
              <li key={skill.name} className="py-3.5 first:pt-4 last:pb-0">
                <div className="flex items-start gap-2.5">
                  <CheckCircle2
                    className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0"
                    aria-hidden="true"
                  />
                  <div>
                    <div className="flex flex-wrap items-baseline gap-2">
                      <span className="text-sm font-semibold text-slate-900">
                        {skill.name}
                      </span>
                      <span className="text-xs font-medium text-emerald-700">
                        · Ready
                      </span>
                    </div>
                    <p className="mt-1 text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {skill.levelNote}
                    </p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-slate-100">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900">
                Core Skills to Learn Next
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Prioritized for a 1st-year schedule — learn only what unlocks building.
              </p>
            </div>

            <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg self-start">
              {(['All', 'Core', 'Important'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setPriorityFilter(tab)}
                  className={`px-3 py-1.5 min-h-[34px] text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    priorityFilter === tab
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <ul className="divide-y divide-slate-100">
            {filteredNextSkills.map((skill) => {
              const isCore = skill.priority.toLowerCase() === 'core';
              const isImportant = skill.priority.toLowerCase() === 'important';
              return (
                <li key={skill.name} className="py-4 first:pt-4 last:pb-0">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div className="flex flex-wrap items-baseline gap-2">
                      <span className="text-sm font-semibold text-slate-900">
                        {skill.name}
                      </span>
                      <span
                        className={`text-xs font-medium ${
                          isCore
                            ? 'text-blue-800'
                            : isImportant
                            ? 'text-amber-700'
                            : 'text-slate-500'
                        }`}
                      >
                        · {skill.priority} priority
                      </span>
                    </div>
                    <span className="font-mono text-xs text-slate-500 tabular-nums shrink-0">
                      ~{skill.estimatedHours} hrs
                    </span>
                  </div>
                  <p className="mt-1 text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {skill.whyItMatters}
                  </p>
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-slate-100">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Weekly Study Plan & Mini-Exercises
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
              Practical blocks calibrated to your{' '}
              <span className="font-mono font-medium text-slate-900 tabular-nums">
                {weeklyHours} hrs/week
              </span>{' '}
              budget ({totalStudyHours} hrs scheduled). Check off sessions as you complete them.
            </p>
          </div>
          <div className="font-mono text-xs font-medium text-slate-700 tabular-nums shrink-0">
            {completedCount}/{weeklyStudyPlan.length} sessions completed
          </div>
        </div>

        <ul className="divide-y divide-slate-100">
          {weeklyStudyPlan.map((session) => {
            const done = completedStudyIds.includes(session.id);
            return (
              <li key={session.id}>
                <button
                  type="button"
                  onClick={() => onToggleStudySession(session.id)}
                  className="w-full text-left py-4 px-2 -mx-2 rounded-lg hover:bg-slate-50/80 transition-colors flex items-start gap-3.5 min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
                >
                  {done ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 mt-0.5 shrink-0" />
                  ) : (
                    <Circle className="w-5 h-5 text-slate-300 mt-0.5 shrink-0" />
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <div className="flex flex-wrap items-baseline gap-2 text-xs text-slate-500">
                        <span className="font-mono font-medium text-slate-700">
                          {session.dayLabel}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{session.focusArea}</span>
                      </div>
                      <span className="inline-flex items-center gap-1 font-mono text-xs text-slate-500 tabular-nums">
                        <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                        {session.estimatedMinutes} min
                      </span>
                    </div>
                    <p
                      className={`mt-1 text-sm font-semibold ${
                        done ? 'line-through text-slate-400' : 'text-slate-900'
                      }`}
                    >
                      {session.topic}
                    </p>
                    <p
                      className={`mt-1 text-xs sm:text-sm leading-relaxed ${
                        done ? 'text-slate-400' : 'text-slate-600'
                      }`}
                    >
                      Exercise: {session.miniExercise}
                    </p>
                  </div>
                </button>
              </li>
            );
          })}
        </ul>

        <div className="mt-5 pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <p className="text-xs sm:text-sm text-slate-600">
            Ready to put these skills into a portfolio piece?
          </p>
          <button
            type="button"
            onClick={() => onNavigate('projects')}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            View Actionable Projects
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>
    </div>
  );
}
