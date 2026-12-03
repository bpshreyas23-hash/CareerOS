import {
  ArrowRight,
  Check,
  CheckSquare,
  RefreshCw,
  Square,
} from 'lucide-react';
import type {ProjectIdea, TabId} from '../types';

interface ProjectsViewProps {
  targetRole: string;
  projects: ProjectIdea[];
  selectedProjectId: string | null;
  onSelectProject: (id: string) => void;
  readmeChecked: Record<string, boolean[]>;
  onToggleReadmeItem: (projectId: string, index: number) => void;
  isGenerating: boolean;
  onGenerateRoadmap: () => void;
  onLoadSample: () => void;
  onAskAgentAboutProject: (project: ProjectIdea) => void;
  onNavigate: (tab: TabId) => void;
}

export function ProjectsView({
  targetRole,
  projects,
  selectedProjectId,
  onSelectProject,
  readmeChecked,
  onToggleReadmeItem,
  isGenerating,
  onGenerateRoadmap,
  onLoadSample,
  onAskAgentAboutProject,
}: ProjectsViewProps) {
  if (isGenerating && projects.length === 0) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 w-72 bg-slate-200 rounded" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-96 bg-white border border-slate-200 rounded-xl p-6"
            />
          ))}
        </div>
      </div>
    );
  }

  if (projects.length === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-8 text-center max-w-2xl mx-auto">
        <h2 className="font-display text-xl font-bold text-slate-900">
          No mini-projects generated yet
        </h2>
        <p className="mt-2 text-sm text-slate-600 leading-relaxed">
          Generate your roadmap to receive 3 concrete, weekend-sized projects tailored
          to <strong className="font-medium text-slate-900">{targetRole}</strong>, or
          load the sample student to inspect them immediately.
        </p>
        <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            type="button"
            onClick={onGenerateRoadmap}
            className="w-full sm:w-auto px-5 py-2.5 min-h-[44px] text-sm font-semibold text-white bg-blue-800 hover:bg-blue-900 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            Generate Projects with Gemini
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

  const activeProject =
    projects.find((p) => p.id === selectedProjectId) || projects[0];
  const checkedArray = readmeChecked[activeProject.id] || [];

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div className="max-w-3xl">
          <p className="text-xs font-medium text-blue-800 tracking-wide">
            03. Build & Showcase
          </p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 [text-wrap:balance]">
            Concrete Mini-Projects Worth Shipping
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
            Pick one project as your active focus. Your AI Career Agent remembers your
            selection so you can break it into weekly tasks or trim scope during exam
            weeks.
          </p>
        </div>

        <button
          type="button"
          onClick={onGenerateRoadmap}
          disabled={isGenerating}
          className="self-start md:self-auto inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] text-sm font-medium text-slate-800 bg-white border border-slate-300 hover:bg-slate-50 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0"
        >
          <RefreshCw className={`w-4 h-4 ${isGenerating ? 'animate-spin' : ''}`} />
          {isGenerating ? 'Refreshing...' : 'Refresh Ideas'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {projects.map((project, idx) => {
          const isSelected = project.id === activeProject.id;
          return (
            <button
              key={project.id}
              type="button"
              onClick={() => onSelectProject(project.id)}
              className={`text-left p-5 rounded-xl border transition-colors flex flex-col justify-between min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 ${
                isSelected
                  ? 'bg-white border-blue-800 ring-1 ring-blue-800'
                  : 'bg-white border-slate-200 hover:border-slate-300'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                  <span className="font-mono tabular-nums">
                    0{idx + 1} · {project.difficulty}
                  </span>
                  <span className="font-mono tabular-nums">
                    ~{project.estimatedHours} hrs
                  </span>
                </div>
                <h2 className="mt-2 font-display text-base font-bold text-slate-900">
                  {project.title}
                </h2>
                <p className="mt-1.5 text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {project.tagline}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
                <span className="text-slate-500 truncate">
                  {project.techStack.join(' · ')}
                </span>
                <span
                  className={`font-semibold shrink-0 inline-flex items-center gap-1 ${
                    isSelected ? 'text-blue-800' : 'text-slate-600'
                  }`}
                >
                  {isSelected ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      Active Focus
                    </>
                  ) : (
                    'Inspect'
                  )}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-7 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4 pb-5 border-b border-slate-100">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="font-semibold text-blue-800">Active Focus Project</span>
              <span aria-hidden="true">·</span>
              <span>{activeProject.difficulty}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                Estimated {activeProject.estimatedHours} hrs total
              </span>
            </div>
            <h2 className="mt-1.5 font-display text-xl sm:text-2xl font-bold text-slate-900">
              {activeProject.title}
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
              {activeProject.whyItMatters}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onAskAgentAboutProject(activeProject)}
            className="self-start inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] text-sm font-semibold text-white bg-blue-800 hover:bg-blue-900 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            Plan This Week in Career Agent
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 space-y-6">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Core Features to Build
              </h3>
              <ul className="mt-3 divide-y divide-slate-100 border-t border-b border-slate-100">
                {activeProject.coreFeatures.map((feat, i) => (
                  <li
                    key={feat}
                    className="py-3 flex items-baseline gap-3 text-sm text-slate-700"
                  >
                    <span className="font-mono text-xs text-slate-400 tabular-nums shrink-0">
                      0{i + 1}
                    </span>
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Recommended Tech Stack
              </h3>
              <p className="mt-2 font-mono text-sm text-slate-700">
                {activeProject.techStack.join('  ·  ')}
              </p>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="text-sm font-semibold text-slate-900">
                GitHub README & Showcase Checklist
              </h3>
              <span className="font-mono text-xs text-slate-500 tabular-nums">
                {
                  activeProject.readmeChecklist.filter((_, idx) =>
                    Boolean(checkedArray[idx])
                  ).length
                }
                /{activeProject.readmeChecklist.length}
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Complete these before sharing your repository on LinkedIn or resumes.
            </p>

            <ul className="mt-3 divide-y divide-slate-100 border-t border-b border-slate-100">
              {activeProject.readmeChecklist.map((item, idx) => {
                const checked = Boolean(checkedArray[idx]);
                return (
                  <li key={item}>
                    <button
                      type="button"
                      onClick={() => onToggleReadmeItem(activeProject.id, idx)}
                      className="w-full text-left py-3 min-h-[44px] flex items-start gap-3 hover:bg-slate-50/70 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 rounded"
                    >
                      {checked ? (
                        <CheckSquare className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                      ) : (
                        <Square className="w-4 h-4 text-slate-300 mt-0.5 shrink-0" />
                      )}
                      <span
                        className={`text-sm leading-snug ${
                          checked ? 'line-through text-slate-400' : 'text-slate-700'
                        }`}
                      >
                        {item}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
