export type TabId = 'profile' | 'skills' | 'projects' | 'agent';

export type TargetRole =
  | 'Software Engineering'
  | 'AI & Machine Learning'
  | 'Web & App Development'
  | 'Hackathons & Prototyping';

export type ComfortLevel =
  | 'Complete beginner (just started C/Python)'
  | 'Basic coding (loops, arrays, simple scripts)'
  | 'Built small static pages or CLI scripts'
  | 'Comfortable building multi-file apps';

export interface StudentProfile {
  name: string;
  semester: string;
  targetRole: TargetRole;
  comfortLevel: ComfortLevel;
  weeklyHours: number;
  knownTools: string[];
  notes: string;
}

export interface KnownSkill {
  name: string;
  levelNote: string;
}

export interface NextSkill {
  name: string;
  priority: 'Core' | 'Important' | 'Bonus' | string;
  whyItMatters: string;
  estimatedHours: number;
}

export interface SkillGapData {
  roleSummary: string;
  knownSkills: KnownSkill[];
  nextSkills: NextSkill[];
}

export interface StudySession {
  id: string;
  dayLabel: string;
  topic: string;
  miniExercise: string;
  estimatedMinutes: number;
  focusArea: string;
}

export interface ProjectIdea {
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

export interface ActionItem {
  id: string;
  title: string;
  category: 'Learn' | 'Build' | 'Showcase' | string;
  estimatedTime: string;
  completed: boolean;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  planUpdated?: boolean;
  projectNote?: string;
}

export interface CareerOSState {
  profile: StudentProfile;
  skillGap: SkillGapData | null;
  weeklyStudyPlan: StudySession[];
  projects: ProjectIdea[];
  selectedProjectId: string | null;
  actionPlan: ActionItem[];
  completedStudyIds: string[];
  readmeChecked: Record<string, boolean[]>;
  messages: ChatMessage[];
  lastGeneratedAt: string | null;
}
