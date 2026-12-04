import type {ReactNode} from 'react';

interface EmptyRoadmapCardProps {
  title: string;
  description: ReactNode;
  primaryLabel: string;
  onPrimaryAction: () => void;
  onLoadSample: () => void;
}

/**
 * Shared empty-state panel shown before a student generates a roadmap or loads the sample preset.
 */
export function EmptyRoadmapCard({
  title,
  description,
  primaryLabel,
  onPrimaryAction,
  onLoadSample,
}: EmptyRoadmapCardProps) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-8 text-center max-w-2xl mx-auto">
      <h2 className="font-display text-xl font-bold text-slate-900">{title}</h2>
      <p className="mt-2 text-sm text-slate-600 leading-relaxed">{description}</p>
      <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
        <button
          type="button"
          onClick={onPrimaryAction}
          className="w-full sm:w-auto px-5 py-2.5 min-h-[44px] text-sm font-semibold text-white bg-blue-800 hover:bg-blue-900 rounded-lg transition-colors whitespace-nowrap shrink-0"
        >
          {primaryLabel}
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
