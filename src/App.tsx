import {useEffect, useState} from 'react';
import {CareerAgentView} from './components/CareerAgentView';
import {ContextSummaryStrip} from './components/ContextSummaryStrip';
import {ProfileSetupView} from './components/ProfileSetupView';
import {ProjectsView} from './components/ProjectsView';
import {SkillPlanView} from './components/SkillPlanView';
import {TopNav} from './components/TopNav';
import {EMPTY_STATE, SAMPLE_STUDENT_STATE} from './data/sampleStudent';
import type {
  ActionItem,
  CareerOSState,
  ChatMessage,
  ProjectIdea,
  StudentProfile,
  TabId,
} from './types';

const STORAGE_KEY = 'careeros_state_v1';

function loadSavedState(): CareerOSState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_STATE;
    const parsed = JSON.parse(raw) as Partial<CareerOSState>;
    if (!parsed.profile) return EMPTY_STATE;
    return {
      ...EMPTY_STATE,
      ...parsed,
      profile: {
        ...EMPTY_STATE.profile,
        ...parsed.profile,
      },
    };
  } catch {
    return EMPTY_STATE;
  }
}

export default function App() {
  const [state, setState] = useState<CareerOSState>(() => loadSavedState());
  const [activeTab, setActiveTab] = useState<TabId>('profile');
  const [isGenerating, setIsGenerating] = useState(false);
  const [roadmapError, setRoadmapError] = useState<string | null>(null);
  const [isSendingChat, setIsSendingChat] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [justUpdatedPlan, setJustUpdatedPlan] = useState(false);
  const [sampleNotice, setSampleNotice] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const selectedProject =
    state.projects.find((p) => p.id === state.selectedProjectId) ||
    state.projects[0] ||
    null;

  const hasRoadmap = Boolean(state.skillGap && state.projects.length > 0);

  const handleLoadSample = () => {
    const freshCopy: CareerOSState = JSON.parse(
      JSON.stringify(SAMPLE_STUDENT_STATE)
    );
    setState(freshCopy);
    setRoadmapError(null);
    setChatError(null);
    setJustUpdatedPlan(false);
    setSampleNotice(true);
    setTimeout(() => setSampleNotice(false), 5000);
  };

  const handleChangeProfile = (updated: StudentProfile) => {
    setState((prev) => ({...prev, profile: updated}));
  };

  const handleGenerateRoadmap = async () => {
    setIsGenerating(true);
    setRoadmapError(null);
    setSampleNotice(false);

    try {
      const response = await fetch('/api/roadmap/generate', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({profile: state.profile}),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(
          data?.error || 'Could not generate roadmap. Please try again.'
        );
      }

      const generatedProjects: ProjectIdea[] = Array.isArray(data.projects)
        ? data.projects
        : [];
      const firstProject = generatedProjects[0] || null;

      const welcomeMessage: ChatMessage = {
        id: `msg-${Date.now()}`,
        role: 'assistant',
        content: `Generated your ${state.profile.semester} roadmap for ${state.profile.targetRole} (${state.profile.weeklyHours} hrs/week). ${
          firstProject
            ? `Your active focus project is "${firstProject.title}". `
            : ''
        }Ask me what to do today, or let me know if you want a 7-day sprint or smaller scope.`,
      };

      setState((prev) => ({
        ...prev,
        skillGap: data.skillGap,
        weeklyStudyPlan: Array.isArray(data.weeklyStudyPlan)
          ? data.weeklyStudyPlan
          : [],
        projects: generatedProjects,
        selectedProjectId: firstProject ? firstProject.id : null,
        actionPlan: Array.isArray(data.actionItems) ? data.actionItems : [],
        completedStudyIds: [],
        readmeChecked: {},
        messages: [welcomeMessage],
        lastGeneratedAt: new Date().toISOString(),
      }));

      setActiveTab('skills');
    } catch (err) {
      setRoadmapError(
        err instanceof Error ? err.message : 'Failed to generate roadmap.'
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleToggleStudySession = (id: string) => {
    setState((prev) => {
      const exists = prev.completedStudyIds.includes(id);
      return {
        ...prev,
        completedStudyIds: exists
          ? prev.completedStudyIds.filter((item) => item !== id)
          : [...prev.completedStudyIds, id],
      };
    });
  };

  const handleSelectProject = (id: string) => {
    setState((prev) => ({...prev, selectedProjectId: id}));
  };

  const handleToggleReadmeItem = (projectId: string, index: number) => {
    setState((prev) => {
      const existing = prev.readmeChecked[projectId] || [];
      const next = [...existing];
      next[index] = !next[index];
      return {
        ...prev,
        readmeChecked: {
          ...prev.readmeChecked,
          [projectId]: next,
        },
      };
    });
  };

  const handleSendAgentMessage = async (text: string) => {
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: text,
    };

    const nextMessages = [...state.messages, userMsg];
    setState((prev) => ({...prev, messages: nextMessages}));
    setIsSendingChat(true);
    setChatError(null);
    setJustUpdatedPlan(false);

    try {
      const response = await fetch('/api/agent/chat', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          profile: state.profile,
          skillGap: state.skillGap,
          projects: state.projects,
          selectedProjectId: state.selectedProjectId,
          actionPlan: state.actionPlan,
          messages: nextMessages,
          userMessage: text,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(
          data?.error || 'Career Agent failed to respond. Please try again.'
        );
      }

      const assistantMsg: ChatMessage = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content: data.reply || 'Here is your updated plan.',
        planUpdated: Boolean(data.planUpdated),
        projectNote: data.projectNote || undefined,
      };

      const updatedPlan: ActionItem[] | undefined =
        data.planUpdated && Array.isArray(data.updatedActionPlan)
          ? data.updatedActionPlan
          : undefined;

      setState((prev) => ({
        ...prev,
        messages: [...prev.messages, assistantMsg],
        actionPlan: updatedPlan ?? prev.actionPlan,
      }));

      if (updatedPlan) {
        setJustUpdatedPlan(true);
        setTimeout(() => setJustUpdatedPlan(false), 4000);
      }
    } catch (err) {
      setChatError(
        err instanceof Error ? err.message : 'Failed to reach Career Agent.'
      );
    } finally {
      setIsSendingChat(false);
    }
  };

  const handleAskAgentAboutProject = (project: ProjectIdea) => {
    setState((prev) => ({...prev, selectedProjectId: project.id}));
    setActiveTab('agent');
    handleSendAgentMessage(
      `I want to focus on "${project.title}". Give me a practical weekly action plan for it within my ${state.profile.weeklyHours} hrs/week.`
    );
  };

  const handleToggleActionItem = (id: string) => {
    setState((prev) => ({
      ...prev,
      actionPlan: prev.actionPlan.map((item) =>
        item.id === id ? {...item, completed: !item.completed} : item
      ),
    }));
  };

  const handleAddActionItem = (title: string) => {
    const newItem: ActionItem = {
      id: `custom-${Date.now()}`,
      title,
      category: 'Build',
      estimatedTime: '45 mins',
      completed: false,
    };
    setState((prev) => ({
      ...prev,
      actionPlan: [...prev.actionPlan, newItem],
    }));
  };

  const handleDeleteActionItem = (id: string) => {
    setState((prev) => ({
      ...prev,
      actionPlan: prev.actionPlan.filter((item) => item.id !== id),
    }));
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 flex flex-col">
      <TopNav
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onLoadSample={handleLoadSample}
      />

      <ContextSummaryStrip
        profile={state.profile}
        hasRoadmap={hasRoadmap}
        selectedProject={selectedProject}
        actionPlan={state.actionPlan}
        isGenerating={isGenerating}
        onRegenerate={handleGenerateRoadmap}
      />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 pt-6 sm:pt-8 pb-24 md:pb-12">
        {sampleNotice && (
          <div
            role="status"
            className="mb-6 px-4 py-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs sm:text-sm text-emerald-900 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
          >
            <span>
              Loaded sample 1st-year B.Tech CSE student (<strong>Aarav Sharma</strong>
              ). Switch between Skill Plan, Projects, and Career Agent anytime.
            </span>
            <button
              type="button"
              onClick={() => setActiveTab('skills')}
              className="self-start sm:self-auto font-semibold text-emerald-800 hover:text-emerald-950 underline underline-offset-2 whitespace-nowrap shrink-0"
            >
              Inspect Skill Plan
            </button>
          </div>
        )}

        {activeTab === 'profile' && (
          <ProfileSetupView
            profile={state.profile}
            onChangeProfile={handleChangeProfile}
            onGenerateRoadmap={handleGenerateRoadmap}
            onLoadSample={handleLoadSample}
            isGenerating={isGenerating}
            hasRoadmap={hasRoadmap}
            onNavigate={setActiveTab}
            errorMessage={roadmapError}
          />
        )}

        {activeTab === 'skills' && (
          <SkillPlanView
            targetRole={state.profile.targetRole}
            weeklyHours={state.profile.weeklyHours}
            skillGap={state.skillGap}
            weeklyStudyPlan={state.weeklyStudyPlan}
            completedStudyIds={state.completedStudyIds}
            onToggleStudySession={handleToggleStudySession}
            isGenerating={isGenerating}
            onGenerateRoadmap={handleGenerateRoadmap}
            onLoadSample={handleLoadSample}
            onNavigate={setActiveTab}
          />
        )}

        {activeTab === 'projects' && (
          <ProjectsView
            targetRole={state.profile.targetRole}
            projects={state.projects}
            selectedProjectId={state.selectedProjectId}
            onSelectProject={handleSelectProject}
            readmeChecked={state.readmeChecked}
            onToggleReadmeItem={handleToggleReadmeItem}
            isGenerating={isGenerating}
            onGenerateRoadmap={handleGenerateRoadmap}
            onLoadSample={handleLoadSample}
            onAskAgentAboutProject={handleAskAgentAboutProject}
            onNavigate={setActiveTab}
          />
        )}

        {activeTab === 'agent' && (
          <CareerAgentView
            profile={state.profile}
            skillGap={state.skillGap}
            selectedProject={selectedProject}
            actionPlan={state.actionPlan}
            messages={state.messages}
            isSending={isSendingChat}
            errorMessage={chatError}
            justUpdatedPlan={justUpdatedPlan}
            onSendMessage={handleSendAgentMessage}
            onToggleActionItem={handleToggleActionItem}
            onAddActionItem={handleAddActionItem}
            onDeleteActionItem={handleDeleteActionItem}
            onLoadSample={handleLoadSample}
          />
        )}
      </main>
    </div>
  );
}
