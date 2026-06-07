import React, { useState, useEffect } from "react";
import { 
  Sparkles, Flame, BookOpen, Clock, Calendar, HelpCircle, 
  FileText, Award, Layers, Trophy, Menu, X, User, LogIn, LogOut, ChevronRight, GraduationCap
} from "lucide-react";
import { UserProgress, TopicStudyAssets } from "./types";

// Import modular panels
import Dashboard from "./components/Dashboard";
import TopicSearch from "./components/TopicSearch";
import PyqAnalyzer from "./components/PyqAnalyzer";
import DoubtSolver from "./components/DoubtSolver";
import DocumentStudy from "./components/DocumentStudy";
import StudyPlanner from "./components/StudyPlanner";

// Pre-packaged starting badge assets
const INITIAL_BADGES = [
  { id: "beta_tester", title: "EXAM Prep Pioneer", description: "Joined the core EXAM preparation study program.", unlockedAt: new Date().toISOString(), iconName: "Award" },
  { id: "syllabus_master", title: "Topic Scholar", description: "Completed an active topic chapter search.", unlockedAt: new Date().toISOString(), iconName: "BookOpen" }
];

const TAB_STYLES: Record<string, { active: string, hover: string }> = {
  dashboard: {
    active: "bg-gradient-to-r from-indigo-500/15 via-purple-500/15 to-pink-500/15 text-indigo-700 ring-2 ring-indigo-500/35 shadow-md shadow-indigo-100/50",
    hover: "hover:text-indigo-600 hover:bg-indigo-50/50"
  },
  topic: {
    active: "bg-gradient-to-r from-emerald-500/15 via-teal-500/15 to-cyan-500/15 text-emerald-700 ring-2 ring-emerald-500/35 shadow-md shadow-emerald-100/50",
    hover: "hover:text-emerald-600 hover:bg-emerald-50/50"
  },
  pyq: {
    active: "bg-gradient-to-r from-rose-500/15 via-pink-500/15 to-red-500/15 text-rose-700 ring-2 ring-rose-500/35 shadow-md shadow-rose-100/50",
    hover: "hover:text-rose-600 hover:bg-rose-50/50"
  },
  doubt: {
    active: "bg-gradient-to-r from-sky-500/15 via-blue-500/15 to-indigo-500/15 text-sky-700 ring-2 ring-sky-500/35 shadow-md shadow-sky-100/50",
    hover: "hover:text-sky-600 hover:bg-sky-50/50"
  },
  pdf: {
    active: "bg-gradient-to-r from-amber-500/15 via-orange-500/15 to-yellow-500/15 text-amber-700 ring-2 ring-amber-500/35 shadow-md shadow-amber-100/50",
    hover: "hover:text-amber-600 hover:bg-amber-50/50"
  },
  plans: {
    active: "bg-gradient-to-r from-purple-500/15 via-fuchsia-500/15 to-pink-500/15 text-purple-700 ring-2 ring-purple-500/35 shadow-md shadow-purple-100/50",
    hover: "hover:text-purple-600 hover:bg-purple-50/50"
  }
};

export default function App() {
  const [activeTab, setActiveTab] = useState<string>("dashboard");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Core level user metrics state loaded from localStorage
  const [progress, setProgress] = useState<UserProgress>({
    userEmail: "student@aistudy.edu",
    userName: "Alex Rivers",
    xp: 1420,
    streak: 5,
    level: 2,
    lastActiveDate: new Date().toISOString(),
    badges: INITIAL_BADGES,
    bookmarks: {
      topics: ["Operating System Deadlock"],
      flashcards: [
        { front: "What is a deadlock?", back: "A situation where two or more processes are blocked forever, each waiting for another to release resources.", difficulty: "easy" }
      ],
      doubts: []
    }
  });

  // Track currently generated topics cache
  const [savedTopics, setSavedTopics] = useState<TopicStudyAssets[]>([
    {
      topic: "Operating System Deadlock",
      summary: "In concurrent programming and operating systems, a deadlock is a state in which each member of a group of actions is waiting for some other member to release locked system resources. Without manual preemption or cancellation, the affected actions remain unresponsive indefinitely.",
      detailedNotes: "### Operating Systems: Deadlock Analysis\n\nDeadlock states are created when four strict architectural criteria are met concurrently (Coffman Conditions):\n\n1. **Mutual Exclusion**: At least one resource must be held in a non-shareable mode.\n2. **Hold and Wait**: A process concurrent holding at least one resource remains waiting to acquire additional resources held by other actions.\n3. **No Preemption**: Resources cannot be forcibly stripped from actions.\n4. **Circular Wait**: A closed loop chain of actions exists, where each action waits for resources held by the next action in the loop.\n\n#### Resolution Strategies\n\n- **Prevention**: Structuring workflows to deny at least one Coffman condition.\n- **Avoidance**: Running dynamic algorithms like the **Banker's Algorithm** to verify safe transitions.\n- **Detection and Recovery**: Letting deadlocks occur, identifying them via Resource Allocation Graphs, and restarting stalled actions.",
      keyConcepts: [
        { title: "Coffman Conditions", description: "The four structural prerequisites that must exist concurrently to trigger blocked deadlock states." },
        { title: "Banker's Algorithm", description: "A classic deadlock avoidance scheduling algorithm testing secure resource allocations." }
      ],
      faqs: [
        { question: "What is the simplest way to resolve deadlocks?", answer: "Process termination and resource preemption. Terminating processes in the cyclic loop frees resources immediately." }
      ],
      flashcards: [
        { front: "Mutual Exclusion", back: "At least one resource must be held in a non-shareable mode.", difficulty: "medium" },
        { front: "Circular Wait", back: "Closed pool of processes waiting dynamically.", difficulty: "hard" }
      ],
      mcqQuiz: [
        { question: "Which of the following is NOT one of the 4 Coffman conditions?", options: ["Hold and Wait", "Mutual Exclusion", "Direct Compressing", "No Preemption"], correctOptionIndex: 2, explanation: "Direct compressing has nothing to do with Coffman deadlock indicators." }
      ],
      mindMap: "Operating System Deadlock\n├── Conditions\n│   ├── Mutual Exclusion\n│   ├── Hold and Wait\n│   ├── No Preemption\n│   └── Circular Wait\n└── Solutions\n    ├── Prevention\n    ├── Avoidance (Banker's Algorithm)\n    └── Recovery",
      interviewQuestions: [
        { question: "Compare Deadlock Prevention and Deadlock Avoidance.", idealAnswer: "Prevention guarantees deadlocks cannot occur by structurally denying Coffman conditions. Avoidance acts dynamically, monitoring resource allocations via Bankers Algorithms to optimize resource utilization." }
      ],
      generatedAt: new Date().toISOString()
    }
  ]);

  // Load state from localStorage on boot
  useEffect(() => {
    const cachedProgress = localStorage.getItem("studymate_progress");
    const cachedTopics = localStorage.getItem("studymate_topics");
    
    if (cachedProgress) {
      try {
        setProgress(JSON.parse(cachedProgress));
      } catch (e) {
        console.error("Stale Cache Progress:", e);
      }
    }
    if (cachedTopics) {
      try {
        setSavedTopics(JSON.parse(cachedTopics));
      } catch (e) {
        console.error("Stale Cache Topics:", e);
      }
    }
  }, []);

  // Sync state to localStorage whenever modified
  const updateProgressState = (newProgress: UserProgress) => {
    // Automatically calculate level index based on cumulative XP (1 level per 1000 XP)
    const computedLevel = Math.floor(newProgress.xp / 1000) + 1;
    const progressWithLevel = {
      ...newProgress,
      level: computedLevel
    };

    // Check achievement unlock on level up!
    if (computedLevel > progress.level) {
      const extraBadge = {
        id: `level_${computedLevel}_unlocked`,
        title: `Level ${computedLevel} Expert`,
        description: `Unlocked dynamic Level ${computedLevel} scholarly honors.`,
        unlockedAt: new Date().toISOString(),
        iconName: "Trophy"
      };
      progressWithLevel.badges = [...progressWithLevel.badges, extraBadge];
      setTimeout(() => {
        alert(`🏆 LEVEL UP! You have advanced to Level ${computedLevel} Scholar! New Achievement trophy unlocked!`);
      }, 500);
    }

    setProgress(progressWithLevel);
    localStorage.setItem("studymate_progress", JSON.stringify(progressWithLevel));
  };

  const saveTopicAssets = (assets: TopicStudyAssets) => {
    // Check if topic already cached
    const exists = savedTopics.some(item => item.topic.toLowerCase() === assets.topic.toLowerCase());
    if (!exists) {
      const updatedList = [assets, ...savedTopics];
      setSavedTopics(updatedList);
      localStorage.setItem("studymate_topics", JSON.stringify(updatedList));
    }
  };

  const handleSignOutReset = () => {
    if (confirm("Reset local study metrics (XP, streak accomplishments)? Your bookmarks will clear.")) {
      localStorage.clear();
      window.location.reload();
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 relative flex flex-col font-sans overflow-x-hidden" id="studymate-application-wrapper">
      
      {/* Immersive Colorful Background Blobs */}
      <div className="absolute top-12 left-10 w-96 h-96 bg-purple-300/35 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-pulse pointer-events-none"></div>
      <div className="absolute top-64 right-12 w-80 h-80 bg-rose-200/35 rounded-full mix-blend-multiply filter blur-2xl opacity-20 animate-pulse pointer-events-none" style={{ animationDelay: "2s" }}></div>
      <div className="absolute bottom-32 left-1/4 w-[500px] h-[500px] bg-indigo-300/25 rounded-full mix-blend-multiply filter blur-3xl opacity-25 animate-pulse pointer-events-none" style={{ animationDelay: "4s" }}></div>
      <div className="absolute top-1/2 right-1/4 w-72 h-72 bg-emerald-200/20 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse pointer-events-none" style={{ animationDelay: "1s" }}></div>

      {/* Dynamic Header Navbar banner */}
      <header className="bg-white/90 backdrop-blur-md border-b border-indigo-100 sticky top-0 z-50 shadow-md" id="main-header">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            
            {/* Logo area */}
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-gradient-to-tr from-indigo-600 via-purple-600 to-rose-500 rounded-xl text-white flex items-center justify-center shadow-lg shadow-indigo-150 animate-bounce-slow" style={{ animationDuration: "5s" }}>
                <GraduationCap className="w-5.5 h-5.5" />
              </div>
              <div>
                <span className="font-display font-extrabold text-lg md:text-xl bg-gradient-to-r from-indigo-600 via-purple-600 to-rose-500 bg-clip-text text-transparent tracking-tight block">EXAM preparation</span>
                <span className="text-[10px] uppercase font-mono tracking-wider text-indigo-600 font-extrabold block">Vibrant Prep Hub</span>
              </div>
            </div>

            {/* Desktop Navigation items with individual colorful button designs */}
            <nav className="hidden md:flex space-x-1.5 items-center">
              {[
                { id: "dashboard", label: "Dashboard", icon: Trophy },
                { id: "topic", label: "Topic Hub", icon: BookOpen },
                { id: "pyq", label: "PYQs Analyzer", icon: Layers },
                { id: "doubt", label: "AI Doubt Solver", icon: HelpCircle },
                { id: "pdf", label: "Study From PDF", icon: FileText },
                { id: "plans", label: "Countdown Planner", icon: Calendar },
              ].map((tab) => {
                const Icon = tab.icon;
                const dynamicStyles = TAB_STYLES[tab.id];
                return (
                  <button
                    key={tab.id}
                    onClick={() => {
                      setActiveTab(tab.id);
                      setIsMobileMenuOpen(false);
                    }}
                    className={`flex items-center gap-1.5 px-3 py-2 text-xs font-bold rounded-xl transition-all duration-300 transform active:scale-95 cursor-pointer ${
                      activeTab === tab.id
                        ? dynamicStyles?.active || "bg-indigo-600 text-white"
                        : `text-slate-600 hover:scale-102 ${dynamicStyles?.hover || "hover:bg-slate-100 hover:text-indigo-600"}`
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {tab.label}
                  </button>
                );
              })}
            </nav>

            {/* Student metadata stats block */}
            <div className="hidden md:flex items-center gap-4">
              {/* Leaderboard stats pill */}
              <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 rounded-lg border border-slate-100 font-sans text-xs">
                <div className="flex items-center gap-1 text-amber-500">
                  <Flame className="w-4 h-4" />
                  <span className="font-bold">{progress.streak} Day streak</span>
                </div>
                <span className="text-slate-350">•</span>
                <span className="font-semibold text-slate-700 font-mono">{progress.xp} XP (Lvl {progress.level})</span>
              </div>

              <button 
                onClick={handleSignOutReset}
                title="Reset Profile Session"
                className="p-2 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded-lg transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>

            {/* Mobile Menu trigger button */}
            <div className="flex items-center md:hidden">
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="p-2 bg-slate-100 rounded-lg border text-slate-700 hover:bg-slate-200"
              >
                {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>

          </div>
        </div>

        {/* Mobile Navigation Dropdown drawer menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t bg-white px-4 pt-2 pb-4 space-y-1 shadow-inner font-sans animate-fade-in">
            {[
              { id: "dashboard", label: "Dashboard", icon: Trophy },
              { id: "topic", label: "Topic Hub & MCQs", icon: BookOpen },
              { id: "pyq", label: "PYQs Analyzer", icon: Layers },
              { id: "doubt", label: "AI Doubt Solver", icon: HelpCircle },
              { id: "pdf", label: "Study From PDF", icon: FileText },
              { id: "plans", label: "Study Countdown Planner", icon: Calendar },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    setActiveTab(tab.id);
                    setIsMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-semibold text-left transition-colors cursor-pointer ${
                    activeTab === tab.id
                      ? "bg-indigo-50 text-indigo-700"
                      : "text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                </button>
              );
            })}

            {/* Mobile Reset trigger */}
            <div className="pt-2 border-t mt-2 flex items-center justify-between text-xs font-mono text-slate-500">
              <span>🔥 Streak: {progress.streak} days • {progress.xp} XP</span>
              <button 
                onClick={handleSignOutReset} 
                className="text-rose-600 hover:underline"
              >
                Reset Session
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Main Container */}
      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Render appropriate segment views */}
        {activeTab === "dashboard" && (
          <Dashboard 
            progress={progress} 
            onNavigate={(tab) => setActiveTab(tab)} 
            onUpdateProgress={updateProgressState} 
          />
        )}

        {activeTab === "topic" && (
          <TopicSearch 
            progress={progress} 
            onUpdateProgress={updateProgressState} 
            onSavedAssets={saveTopicAssets}
            savedTopicsList={savedTopics}
          />
        )}

        {activeTab === "pyq" && (
          <PyqAnalyzer 
            progress={progress} 
            onUpdateProgress={updateProgressState} 
          />
        )}

        {activeTab === "doubt" && (
          <DoubtSolver 
            progress={progress} 
            onUpdateProgress={updateProgressState} 
          />
        )}

        {activeTab === "pdf" && (
          <DocumentStudy 
            progress={progress} 
            onUpdateProgress={updateProgressState} 
          />
        )}

        {activeTab === "plans" && (
          <StudyPlanner 
            progress={progress} 
            onUpdateProgress={updateProgressState} 
          />
        )}

      </main>

      {/* App footer branding */}
      <footer className="bg-slate-900 border-t border-slate-950 text-slate-450 py-6" id="main-footer">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-emerald-500 rounded-full animate-ping"></div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400">AI study network active</span>
          </div>
          <span className="text-xs text-slate-500 font-sans">
            Copyright © {new Date().getFullYear()} EXAM preparation • Google AI Studio Core Workspace • All prep content generated via Gemini series
          </span>
        </div>
      </footer>

    </div>
  );
}
