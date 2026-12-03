import type {CareerOSState, ComfortLevel, TargetRole} from '../types';

export const SEMESTER_OPTIONS = [
  'Semester 1 (1st Year B.Tech CSE)',
  'Semester 2 (1st Year B.Tech CSE)',
  'Summer Break (After 1st Year)',
];

export const TARGET_ROLE_OPTIONS: {
  value: TargetRole;
  summary: string;
}[] = [
  {
    value: 'Software Engineering',
    summary: 'Problem solving, Git, clean code, and full-stack fundamentals',
  },
  {
    value: 'AI & Machine Learning',
    summary: 'Python data fluency, math intuition, and practical API/model apps',
  },
  {
    value: 'Web & App Development',
    summary: 'Interactive UIs, state management, APIs, and shipping live apps',
  },
  {
    value: 'Hackathons & Prototyping',
    summary: 'Rapid MVP scoping, API integration, and demo-ready pitching',
  },
];

export const COMFORT_LEVEL_OPTIONS: ComfortLevel[] = [
  'Complete beginner (just started C/Python)',
  'Basic coding (loops, arrays, simple scripts)',
  'Built small static pages or CLI scripts',
  'Comfortable building multi-file apps',
];

export const TOOL_OPTIONS = [
  'C Basics',
  'Python Basics',
  'HTML & CSS',
  'JavaScript',
  'Git & GitHub',
  'VS Code',
  'SQL Basics',
  'React',
];

export const EMPTY_STATE: CareerOSState = {
  profile: {
    name: '',
    semester: 'Semester 2 (1st Year B.Tech CSE)',
    targetRole: 'Software Engineering',
    comfortLevel: 'Basic coding (loops, arrays, simple scripts)',
    weeklyHours: 8,
    knownTools: ['C Basics', 'VS Code'],
    notes: '',
  },
  skillGap: null,
  weeklyStudyPlan: [],
  projects: [],
  selectedProjectId: null,
  actionPlan: [],
  completedStudyIds: [],
  readmeChecked: {},
  messages: [],
  lastGeneratedAt: null,
};

export const SAMPLE_STUDENT_STATE: CareerOSState = {
  profile: {
    name: 'Aarav Sharma',
    semester: 'Semester 2 (1st Year B.Tech CSE)',
    targetRole: 'Software Engineering',
    comfortLevel: 'Basic coding (loops, arrays, simple scripts)',
    weeklyHours: 10,
    knownTools: ['C Basics', 'Python Basics', 'HTML & CSS', 'VS Code'],
    notes:
      'Want to build 2 real GitHub projects before Semester 3 and be ready for campus hackathons.',
  },
  skillGap: {
    roleSummary:
      'In Year 1 Software Engineering, focus on moving from single-file classroom scripts to version-controlled multi-file projects, core data structures, and shipping a real web app.',
    knownSkills: [
      {
        name: 'C & Python Control Flow',
        levelNote: 'Loops, conditionals, functions, and basic array problems',
      },
      {
        name: 'Static Web Foundations',
        levelNote: 'Structuring pages with HTML5 and styling layouts with CSS',
      },
      {
        name: 'Editor Workflow',
        levelNote: 'Writing and running code locally inside VS Code',
      },
    ],
    nextSkills: [
      {
        name: 'Git & GitHub Workflow',
        priority: 'Core',
        whyItMatters:
          'Every internship, hackathon team, and portfolio review expects clean commits, branches, and documented repositories.',
        estimatedHours: 4,
      },
      {
        name: 'JavaScript DOM & Async Fetch',
        priority: 'Core',
        whyItMatters:
          'Turns static HTML/CSS pages into interactive software that talks to real APIs and stores user state.',
        estimatedHours: 10,
      },
      {
        name: 'Core Data Structures (Arrays, HashMaps, Stacks)',
        priority: 'Important',
        whyItMatters:
          'Builds problem-solving speed for 2nd-year coding rounds without drowning in advanced competitive programming.',
        estimatedHours: 12,
      },
      {
        name: 'REST APIs & JSON Persistence',
        priority: 'Important',
        whyItMatters:
          'Essential for connecting frontends to real backends or saving data cleanly across sessions.',
        estimatedHours: 6,
      },
      {
        name: 'Command Line & Debugging',
        priority: 'Bonus',
        whyItMatters:
          'Cuts debugging time in half when working with Node, Python packages, and terminal tools.',
        estimatedHours: 3,
      },
    ],
  },
  weeklyStudyPlan: [
    {
      id: 'study-mon',
      dayLabel: 'Mon · 90 mins',
      topic: 'Git Basics & First Clean Repository',
      miniExercise:
        'Initialize a repo locally, make 3 atomic commits for a small utility script, and push it to GitHub with a short README.',
      estimatedMinutes: 90,
      focusArea: 'Tooling',
    },
    {
      id: 'study-wed',
      dayLabel: 'Wed · 120 mins',
      topic: 'JavaScript Arrays, Objects & DOM Events',
      miniExercise:
        'Build an interactive subject-wise attendance calculator that updates percentages live on input without page reload.',
      estimatedMinutes: 120,
      focusArea: 'Web Core',
    },
    {
      id: 'study-fri',
      dayLabel: 'Fri · 90 mins',
      topic: 'HashMaps / Dictionaries in Python or JS',
      miniExercise:
        'Solve 3 frequency-counting problems (Two Sum, Valid Anagram, Group Items) and write edge-case tests for empty inputs.',
      estimatedMinutes: 90,
      focusArea: 'Problem Solving',
    },
    {
      id: 'study-sat',
      dayLabel: 'Sat · 180 mins',
      topic: 'Weekend Build Sprint: Core Feature Slice',
      miniExercise:
        'Implement localStorage persistence and filter tabs for your chosen mini-project, committing after each working milestone.',
      estimatedMinutes: 180,
      focusArea: 'Project Build',
    },
    {
      id: 'study-sun',
      dayLabel: 'Sun · 120 mins',
      topic: 'Fetch API + GitHub Showcase Polish',
      miniExercise:
        'Deploy your project on Vercel or GitHub Pages, capture 2 clean screenshots, and write a clear README Problem/Solution section.',
      estimatedMinutes: 120,
      focusArea: 'Showcase',
    },
  ],
  projects: [
    {
      id: 'proj-attendance-guard',
      title: 'Attendance Guard & Bunk Planner',
      tagline:
        'A clean tracker that tells B.Tech students how many classes they can safely skip or must attend to stay above 75%.',
      difficulty: 'Beginner-Friendly',
      estimatedHours: 8,
      whyItMatters:
        'Solves a real campus problem immediately, teaches state updates, edge-case math, and localStorage persistence without needing a complex backend.',
      coreFeatures: [
        'Add subjects with total classes held and attended',
        'Live 75% threshold calculator showing safe skips or recovery classes needed',
        'Quick +1 Attended / +1 Missed buttons with undo history',
        'Export and import semester backup as JSON',
      ],
      techStack: ['HTML & CSS', 'JavaScript', 'localStorage', 'GitHub Pages'],
      readmeChecklist: [
        'Clear 2-line problem statement and live demo link at the top',
        'Annotated screenshot of the subject breakdown table',
        'Formula explanation for how recovery classes are calculated',
        'Local setup instructions (3 commands or fewer)',
      ],
    },
    {
      id: 'proj-mess-split',
      title: 'Hostel Expense & Chai Split Ledger',
      tagline:
        'Lightweight roommate bill splitter for hostel snacks, printouts, and shared cab rides with simplified settlement.',
      difficulty: 'Intermediate-Lite',
      estimatedHours: 12,
      whyItMatters:
        'Demonstrates algorithmic thinking (minimizing cash-flow settlements using greedy/map logic) inside a practical everyday web interface.',
      coreFeatures: [
        'Create a hostel group and log shared expenses by payer',
        'Automatic per-person balance summary',
        'Minimal-transaction settlement calculator (who pays whom)',
        'Filter expense history by category or roommate',
      ],
      techStack: ['TypeScript', 'React', 'Tailwind CSS', 'Vite'],
      readmeChecklist: [
        'Architecture note explaining the debt-simplification algorithm',
        'Sample seed button so reviewers can test without typing data',
        'Before/after screenshot of balance settlement view',
        'Known limitations and planned v2 features section',
      ],
    },
    {
      id: 'proj-dsa-drills',
      title: 'First-Year Pattern Drill CLI & Log',
      tagline:
        'A Python terminal study companion that tracks solved array/string problems and schedules spaced-repetition reviews.',
      difficulty: 'Beginner-Friendly',
      estimatedHours: 6,
      whyItMatters:
        'Strengthens Python file I/O, JSON handling, and CLI argument parsing while directly supporting your Sem 2–3 DSA practice.',
      coreFeatures: [
        'Log solved problem title, pattern tag, and confidence rating (1–3)',
        'Due-for-review queue based on days since last attempt',
        'Weekly consistency summary printed as a clean terminal table',
        'Markdown export to paste weekly progress into GitHub',
      ],
      techStack: ['Python 3', 'JSON Storage', 'argparse', 'pytest'],
      readmeChecklist: [
        'Terminal output snippet or GIF showing the CLI commands',
        'Command reference table (--add, --review, --stats)',
        'Unit test instructions using pytest',
        'Folder structure overview',
      ],
    },
  ],
  selectedProjectId: 'proj-attendance-guard',
  actionPlan: [
    {
      id: 'act-1',
      title: 'Set up Git & push Attendance Guard skeleton repo to GitHub',
      category: 'Build',
      estimatedTime: '45 mins',
      completed: true,
    },
    {
      id: 'act-2',
      title: 'Build the 75% recovery-class formula & test 3 edge cases',
      category: 'Learn',
      estimatedTime: '60 mins',
      completed: false,
    },
    {
      id: 'act-3',
      title: 'Add +1 Attended / +1 Missed buttons with localStorage save',
      category: 'Build',
      estimatedTime: '90 mins',
      completed: false,
    },
    {
      id: 'act-4',
      title: 'Solve 3 HashMap warm-up problems in Python',
      category: 'Learn',
      estimatedTime: '75 mins',
      completed: false,
    },
    {
      id: 'act-5',
      title: 'Deploy live on GitHub Pages & add screenshot to README.md',
      category: 'Showcase',
      estimatedTime: '45 mins',
      completed: false,
    },
  ],
  completedStudyIds: ['study-mon'],
  readmeChecked: {
    'proj-attendance-guard': [true, false, false, false],
  },
  messages: [
    {
      id: 'msg-welcome',
      role: 'assistant',
      content:
        'Loaded your Semester 2 Software Engineering plan (10 hrs/week). You already have C, Python, and HTML/CSS foundations—this week we are bridging into Git and shipping "Attendance Guard & Bunk Planner" as your first live GitHub project. Ask me what to do today, or tell me if exams are coming up and we will simplify the week.',
    },
  ],
  lastGeneratedAt: new Date().toISOString(),
};
