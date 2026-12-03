import {RefreshCw} from 'lucide-react';
import type {ActionItem, ProjectIdea, StudentProfile} from '../types';

interface ContextSummaryStripProps {
  profile: StudentProfile;
  hasRoadmap: boolean;
  selectedProject: ProjectIdea | null;
  actionPlan: ActionItem[];
  isGenerating: boolean;
  onRegenerate: () => void;
}

export function ContextSummaryStrip({
  profile,
  hasRoadmap,
  selectedProject,
  actionPlan,
  isGenerating,
  onRegenerate,
}: ContextSummaryStripProps) {
  const completedCount = actionPlan.filter((item) => item.completed).length;

  return (
    <div className="border-b border-slate-200 bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm text-slate-600">
          <span className="font-semibold text-slate-900">
            {profile.name.trim() || '1st-Year CSE Student'}
          </span>
          <span aria-hidden="true" className="text-slate-300">
            ·
          </span>
          <span>{profile.semester}</span>
          <span aria-hidden="true" className="text-slate-300">
            ·
          </span>
          <span className="text-slate-800 font-medium">{profile.targetRole}</span>
          <span aria-hidden="true" className="text-slate-300">
            ·
          </span>
          <span className="font-mono text-xs text-slate-600 tabular-nums">
            {profile.weeklyHours} hrs/week
          </span>
          {selectedProject && (
            <>
              <span aria-hidden="true" className="text-slate-300 hidden lg:inline">
                ·
              </span>
              <span className="hidden lg:inline text-slate-600 truncate max-w-[260px]">
                Focus project: <strong className="font-medium text-slate-900">{selectedProject.title}</strong>
              </span>
            </>
          )}
        </div>

        {hasRoadmap && (
          <div className="flex items-center gap-4 shrink-0">
            <span className="font-mono text-xs text-slate-600 tabular-nums">
              {completedCount}/{actionPlan.length} weekly tasks done
            </span>
            <button
              type="button"
              onClick={onRegenerate}
              disabled={isGenerating}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-800 hover:text-blue-900 disabled:opacity-50 whitespace-nowrap shrink-0 py-1 px-2 rounded hover:bg-slate-50 transition-colors"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${isGenerating ? 'animate-spin' : ''}`}
              />
              {isGenerating ? 'Updating plan...' : 'Refresh with Gemini'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
