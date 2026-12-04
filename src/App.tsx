import {useEffect, useState} from 'react';
import {CareerAgentView} from './components/CareerAgentView';
import {ContextSummaryStrip} from './components/ContextSummaryStrip';
import {ProfileSetupView} from './components/ProfileSetupView';
import {ProjectsView} from './components/ProjectsView';
import {SkillPlanView} from './components/SkillPlanView';
import {TopNav} from './components/TopNav';
import type {
  CareerOSState,
  ChatMessage,
  ProjectIdea,
  StudentProfile,
  TabId,
} from './types';
import {
  applyAgentChatResponse,
  applyRoadmapResponse,
  createCustomActionItem,
  createSampleStudentState,
  getActiveProject,
  loadSavedState,
  requestAgentChat,
  requestGenerateRoadmap,
  saveCareerState,
  toggleActionItemById,
  toggleItemInList,
  toggleProjectReadmeCheck,
} from './utils/careerState';

export default function App() {
  const [state, setState] = useState<CareerOSState>(() => loadSavedState());
  const [activeTab, setActiveTab] = useState<TabId>('profile');
  const [isGenerating, setIsGenerating] = useState(false);
  const [roadmapError, setRoadmapError] = useState<string | null>(null);
  const [isSendingChat, setIsSendingChat] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [justUpdatedPlan, setJustUpdatedPlan] = useState(false);
  const [sampleNotice, setSampleNotice] = useState(false);

  // Auto-save profile, study progress, selected project, and weekly tasks locally.
  useEffect(() => {
    saveCareerState(state);
  }, [state]);

  const selectedProject = getActiveProject(state.projects, state.selectedProjectId);
  const hasRoadmap = Boolean(state.skillGap && state.projects.length > 0);

  const handleLoadSample = () => {
    setState(createSampleStudentState());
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
      const data = await requestGenerateRoadmap(state.profile);
      setState((prev) => applyRoadmapResponse(prev, data));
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
    setState((prev) => ({
      ...prev,
      completedStudyIds: toggleItemInList(prev.completedStudyIds, id),
    }));
  };

  const handleSelectProject = (id: string) => {
    setState((prev) => ({...prev, selectedProjectId: id}));
  };

  const handleToggleReadmeItem = (projectId: string, index: number) => {
    setState((prev) => ({
      ...prev,
      readmeChecked: toggleProjectReadmeCheck(prev.readmeChecked, projectId, index),
    }));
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
      const data = await requestAgentChat({
        profile: state.profile,
        skillGap: state.skillGap,
        projects: state.projects,
        selectedProjectId: state.selectedProjectId,
        actionPlan: state.actionPlan,
        messages: nextMessages,
        userMessage: text,
      });

      const {nextState, didUpdatePlan} = applyAgentChatResponse(
        {...state, messages: nextMessages},
        data
      );
      setState(nextState);

      if (didUpdatePlan) {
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
      actionPlan: toggleActionItemById(prev.actionPlan, id),
    }));
  };

  const handleAddActionItem = (title: string) => {
    setState((prev) => ({
      ...prev,
      actionPlan: [...prev.actionPlan, createCustomActionItem(title)],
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
