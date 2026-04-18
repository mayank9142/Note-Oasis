import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import {
  Flame,
  FileText,
  Clock,
  ArrowRight,
  Zap,
  Target,
  MessageCircle,
  Timer,
  FolderOpen,
  Sparkles,
  Layers,
  TrendingUp,
  Plus,
  CheckCircle,
  FileUp,
  Loader2,
  Download,
} from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import DashboardLayout from "@/components/DashboardLayout";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

interface Note {
  id: string;
  title: string;
  content: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

interface UserSettings {
  displayName: string;
  studyGoal: number;
}

const Dashboard = () => {
  const [notes, setNotes] = useState<Note[]>([]);
  const [completedSessions, setCompletedSessions] = useState(0);
  const [userName, setUserName] = useState("");
  const [studyGoal, setStudyGoal] = useState(120);
  const [streak, setStreak] = useState(0);

  // PDF Upload State
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [showSummaryModal, setShowSummaryModal] = useState(false);
  const [pdfResult, setPdfResult] = useState<{
    summary: string;
    keyPoints: string[];
    questions: string[];
    fileName: string;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== "application/pdf") {
      setError("Please upload a valid PDF file.");
      setShowSummaryModal(true);
      return;
    }

    setIsSummarizing(true);
    setShowSummaryModal(true);
    setError(null);
    setPdfResult(null);

    try {
      // Convert file to base64
      const reader = new FileReader();
      const base64Promise = new Promise<string>((resolve, reject) => {
        reader.onload = () => {
          const base64String = (reader.result as string).split(',')[1];
          resolve(base64String);
        };
        reader.onerror = reject;
      });
      reader.readAsDataURL(file);
      const base64Data = await base64Promise;

      const apiKey = "AIzaSyANrEkE-TjP6YVlKARnyeQLNlh8uBBUFZM";

      const prompt = `You are an AI study assistant. Extract information from the provided PDF document.
Return ONLY valid JSON with the following structure:
{
  "summary": "A 2-3 paragraph comprehensive summary of the document",
  "keyPoints": ["Point 1", "Point 2", "Point 3", ...],
  "questions": ["Practice question 1", "Practice question 2", ...]
}`;

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  { text: prompt },
                  {
                    inlineData: {
                      mimeType: "application/pdf",
                      data: base64Data
                    }
                  }
                ]
              }
            ],
            generationConfig: {
              temperature: 0.3,
              responseMimeType: "application/json"
            }
          })
        }
      );

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error?.message || "Failed to process PDF. Check if it's too large.");
      }

      const data = await response.json();
      const textResponse = data.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!textResponse) throw new Error("No response generated");

      const parsed = JSON.parse(textResponse);
      setPdfResult({
        ...parsed,
        fileName: file.name
      });
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "An unexpected error occurred parsing the PDF.");
    } finally {
      setIsSummarizing(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDownloadPDFResult = () => {
    if (!pdfResult) return;
    const content = `Document Summary: ${pdfResult.fileName}

--- SUMMARY ---
${pdfResult.summary}

--- KEY POINTS ---
${pdfResult.keyPoints.map((p: string) => `- ${p}`).join('\n')}

--- PRACTICE QUESTIONS ---
${pdfResult.questions.map((q: string, i: number) => `${i + 1}. ${q}`).join('\n')}
`;

    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${pdfResult.fileName.replace('.pdf', '')}_summary.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  useEffect(() => {
    // Load notes from localStorage
    const savedNotes = localStorage.getItem("userNotes");
    if (savedNotes) {
      try {
        setNotes(JSON.parse(savedNotes));
      } catch (e) {
        console.error("Failed to parse notes", e);
      }
    }

    // Load user settings
    const savedSettings = localStorage.getItem("userSettings");
    if (savedSettings) {
      try {
        const settings: UserSettings = JSON.parse(savedSettings);
        setUserName(settings.displayName || "");
        setStudyGoal(settings.studyGoal || 120);
      } catch (e) {
        console.error("Failed to parse settings", e);
      }
    }

    // Calculate streak from localStorage
    const lastVisit = localStorage.getItem("lastVisitDate");
    const currentStreak = parseInt(localStorage.getItem("studyStreak") || "0");
    const today = new Date().toDateString();

    if (lastVisit === today) {
      setStreak(currentStreak);
    } else if (lastVisit) {
      const lastDate = new Date(lastVisit);
      const todayDate = new Date(today);
      const diffDays = Math.floor((todayDate.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24));
      
      if (diffDays === 1) {
        const newStreak = currentStreak + 1;
        setStreak(newStreak);
        localStorage.setItem("studyStreak", newStreak.toString());
      } else if (diffDays > 1) {
        setStreak(1);
        localStorage.setItem("studyStreak", "1");
      }
    } else {
      setStreak(1);
      localStorage.setItem("studyStreak", "1");
    }
    
    localStorage.setItem("lastVisitDate", today);

    // Get completed timer sessions
    const sessions = parseInt(localStorage.getItem("completedSessions") || "0");
    setCompletedSessions(sessions);
  }, []);

  // Calculate study time from completed sessions (25 min each)
  const studyMinutes = completedSessions * 25;
  const studyHours = Math.floor(studyMinutes / 60);
  const remainingMinutes = studyMinutes % 60;

  // Get recent notes (last 4)
  const recentNotes = notes
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 4);

  // Calculate progress towards daily goal
  const goalProgress = Math.min((studyMinutes / studyGoal) * 100, 100);

  // Format relative time
  const formatRelativeTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins} min ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? "s" : ""} ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? "s" : ""} ago`;
    return date.toLocaleDateString();
  };

  // Quick actions
  const quickActions = [
    {
      label: "Generate Notes",
      icon: Sparkles,
      href: "/generate",
      color: "bg-gradient-oasis text-white",
      description: "Create AI-powered notes",
    },
    {
      label: "Flashcards",
      icon: Layers,
      href: "/flashcards",
      color: "bg-amber-500 text-white",
      description: "Study with flashcards",
    },
    {
      label: "AI Chatbot",
      icon: MessageCircle,
      href: "/chatbot",
      color: "bg-purple-500 text-white",
      description: "Ask study questions",
    },
    {
      label: "Focus Timer",
      icon: Timer,
      href: "/timer",
      color: "bg-blue-500 text-white",
      description: "Start a focus session",
    },
  ];

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  };

  return (
    <DashboardLayout>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="space-y-6 lg:space-y-8"
      >
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-display font-bold text-foreground">
              {greeting()}{userName ? `, ${userName}` : ""}! 👋
            </h1>
            <p className="text-muted-foreground mt-1 text-sm sm:text-base">
              Ready for another productive study session?
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto mt-4 sm:mt-0">
            <input 
              type="file" 
              accept="application/pdf" 
              className="hidden" 
              ref={fileInputRef} 
              onChange={handleFileUpload} 
            />
            <Button 
              variant="outline" 
              size="lg" 
              className="w-full sm:w-auto bg-background hover:bg-muted"
              onClick={() => fileInputRef.current?.click()}
              disabled={isSummarizing}
            >
              {isSummarizing ? <Loader2 className="w-5 h-5 mr-2 animate-spin" /> : <FileUp className="w-5 h-5 mr-2" />}
              <span className="hidden xs:inline">Upload</span> PDF
            </Button>
            <Link to="/generate" className="w-full sm:w-auto">
              <Button variant="hero" size="lg" className="w-full sm:w-auto">
                <Zap className="w-5 h-5 mr-1" />
                <span className="hidden xs:inline">Generate</span> Notes
              </Button>
            </Link>
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-card rounded-xl p-4 sm:p-5 border border-border shadow-card"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-lg bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center shrink-0">
                <Flame className="w-5 h-5 sm:w-6 sm:h-6 text-amber-500" />
              </div>
              <div className="min-w-0">
                <p className="text-xl sm:text-2xl font-bold text-foreground">{streak}</p>
                <p className="text-xs sm:text-sm text-muted-foreground truncate">Day Streak 🔥</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-card rounded-xl p-4 sm:p-5 border border-border shadow-card"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-lg bg-oasis-light flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5 sm:w-6 sm:h-6 text-primary" />
              </div>
              <div className="min-w-0">
                <p className="text-xl sm:text-2xl font-bold text-foreground">{notes.length}</p>
                <p className="text-xs sm:text-sm text-muted-foreground truncate">Notes</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-card rounded-xl p-4 sm:p-5 border border-border shadow-card"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center shrink-0">
                <Clock className="w-5 h-5 sm:w-6 sm:h-6 text-blue-500" />
              </div>
              <div className="min-w-0">
                <p className="text-xl sm:text-2xl font-bold text-foreground">
                  {studyHours > 0 ? `${studyHours}h` : `${remainingMinutes}m`}
                </p>
                <p className="text-xs sm:text-sm text-muted-foreground truncate">Study Time</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-card rounded-xl p-4 sm:p-5 border border-border shadow-card"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-lg bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center shrink-0">
                <Target className="w-5 h-5 sm:w-6 sm:h-6 text-purple-500" />
              </div>
              <div className="min-w-0">
                <p className="text-xl sm:text-2xl font-bold text-foreground">{completedSessions}</p>
                <p className="text-xs sm:text-sm text-muted-foreground truncate">Sessions</p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Quick Actions */}
        <div>
          <h2 className="text-lg sm:text-xl font-display font-bold text-foreground mb-3 sm:mb-4">
            Quick Actions
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {quickActions.map((action, index) => (
              <motion.div
                key={action.label}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.1 + index * 0.05 }}
              >
                <Link to={action.href}>
                  <div className="bg-card rounded-xl p-4 sm:p-5 border border-border shadow-card hover:shadow-card-hover transition-all duration-300 hover:-translate-y-1 cursor-pointer h-full">
                    <div
                      className={`w-10 h-10 sm:w-12 sm:h-12 rounded-lg ${action.color} flex items-center justify-center mb-3`}
                    >
                      <action.icon className="w-5 h-5 sm:w-6 sm:h-6" />
                    </div>
                    <h3 className="text-sm sm:text-base font-semibold text-foreground mb-1">
                      {action.label}
                    </h3>
                    <p className="text-xs text-muted-foreground hidden sm:block">
                      {action.description}
                    </p>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Recent Notes & Progress */}
        <div className="grid lg:grid-cols-3 gap-4 sm:gap-6">
          {/* Recent Notes */}
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-3 sm:mb-4">
              <h2 className="text-lg sm:text-xl font-display font-bold text-foreground">
                Recent Notes
              </h2>
              <Link to="/notes">
                <Button variant="ghost" size="sm" className="text-primary text-xs sm:text-sm">
                  View All <ArrowRight className="w-3 h-3 sm:w-4 sm:h-4 ml-1" />
                </Button>
              </Link>
            </div>
            
            {recentNotes.length > 0 ? (
              <div className="space-y-2 sm:space-y-3">
                {recentNotes.map((note, index) => (
                  <motion.div
                    key={note.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 + index * 0.08 }}
                  >
                    <Link to="/notes">
                      <div className="bg-card rounded-xl p-3 sm:p-4 border border-border shadow-card hover:shadow-card-hover transition-all duration-200 cursor-pointer flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0 flex-1">
                          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-oasis-light flex items-center justify-center shrink-0">
                            <FileText className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="font-medium text-xs sm:text-sm text-foreground truncate">
                              {note.title}
                            </p>
                            <p className="text-xs text-muted-foreground truncate">
                              {formatRelativeTime(note.updatedAt)}
                              {note.tags.length > 0 && ` • ${note.tags[0]}`}
                            </p>
                          </div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-muted-foreground shrink-0 hidden sm:block" />
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="bg-card rounded-xl p-6 sm:p-8 border border-border shadow-card text-center">
                <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                  <FolderOpen className="w-6 h-6 sm:w-8 sm:h-8 text-muted-foreground" />
                </div>
                <h3 className="font-semibold text-foreground mb-2 text-sm sm:text-base">No notes yet</h3>
                <p className="text-muted-foreground text-xs sm:text-sm mb-4">
                  Start creating notes to see them here
                </p>
                <Link to="/notes">
                  <Button variant="outline" size="sm">
                    <Plus className="w-4 h-4 mr-1" />
                    Create Note
                  </Button>
                </Link>
              </div>
            )}
          </div>

          {/* Progress */}
          <div>
            <h2 className="text-lg sm:text-xl font-display font-bold text-foreground mb-3 sm:mb-4">
              Today's Progress
            </h2>
            <div className="bg-card rounded-xl p-4 sm:p-5 border border-border shadow-card space-y-4 sm:space-y-5">
              {/* Daily Goal Progress */}
              <div>
                <div className="flex justify-between text-xs sm:text-sm mb-2">
                  <span className="text-muted-foreground">Daily Study Goal</span>
                  <span className="font-semibold text-foreground">
                    {studyMinutes}/{studyGoal} min
                  </span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${goalProgress}%` }}
                    transition={{ duration: 1, delay: 0.5 }}
                    className="h-full bg-gradient-oasis rounded-full"
                  />
                </div>
              </div>

              {/* Focus Sessions */}
              <div>
                <div className="flex justify-between text-xs sm:text-sm mb-2">
                  <span className="text-muted-foreground">Focus Sessions</span>
                  <span className="font-semibold text-foreground">{completedSessions} completed</span>
                </div>
                <div className="flex gap-1 flex-wrap">
                  {Array.from({ length: Math.min(completedSessions, 8) }).map((_, i) => (
                    <div
                      key={i}
                      className="w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-primary/20 flex items-center justify-center"
                    >
                      <CheckCircle className="w-3 h-3 sm:w-4 sm:h-4 text-primary" />
                    </div>
                  ))}
                  {completedSessions === 0 && (
                    <p className="text-xs text-muted-foreground">No sessions today</p>
                  )}
                </div>
              </div>

              {/* Notes Created Today */}
              <div>
                <div className="flex justify-between text-xs sm:text-sm mb-2">
                  <span className="text-muted-foreground">Notes Today</span>
                  <span className="font-semibold text-foreground">
                    {notes.filter(n => 
                      new Date(n.createdAt).toDateString() === new Date().toDateString()
                    ).length}
                  </span>
                </div>
              </div>

              {/* Motivation */}
              <div className="pt-2 border-t border-border">
                <div className="flex items-center gap-2 bg-oasis-light rounded-lg p-3">
                  <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5 text-primary shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-semibold text-foreground">
                      {goalProgress >= 100 
                        ? "Goal achieved! 🎉" 
                        : goalProgress >= 50 
                          ? "Great progress!" 
                          : "Keep going!"}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">
                      {goalProgress >= 100 
                        ? "You've reached your daily goal" 
                        : `${Math.round(100 - goalProgress)}% more to reach your goal`}
                    </p>
                  </div>
                </div>
              </div>

              {/* Quick Start Timer */}
              <Link to="/timer" className="block">
                <Button variant="outline" className="w-full" size="sm">
                  <Timer className="w-4 h-4 mr-2" />
                  Start Focus Session
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </motion.div>

      {/* PDF Summary Modal added from Landing Page */}
      <Dialog open={showSummaryModal} onOpenChange={setShowSummaryModal}>
        <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>PDF Document Summary</DialogTitle>
            <DialogDescription>
              {isSummarizing ? "Analyzing document..." : pdfResult?.fileName || ""}
            </DialogDescription>
          </DialogHeader>

          {isSummarizing ? (
            <div className="flex flex-col items-center justify-center py-12 space-y-4">
              <Loader2 className="w-12 h-12 text-primary animate-spin" />
              <p className="text-muted-foreground text-sm">Reading document and extracting key insights with AI...</p>
            </div>
          ) : error ? (
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
              {error}
            </div>
          ) : pdfResult ? (
            <div className="space-y-6 mt-4">
              <div>
                <h3 className="text-lg font-semibold flex items-center gap-2 mb-2 text-foreground">
                  <Sparkles className="w-5 h-5 text-primary" />
                  Summary
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{pdfResult.summary}</p>
              </div>

              <div>
                <h3 className="text-lg font-semibold flex items-center gap-2 mb-3 text-foreground">
                  <MessageCircle className="w-5 h-5 text-primary" />
                  Key Points
                </h3>
                <ul className="space-y-2">
                  {pdfResult.keyPoints.map((point, i) => (
                    <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" />
                      {point}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-lg font-semibold flex items-center gap-2 mb-3 text-foreground">
                  <FileUp className="w-5 h-5 text-primary" />
                  Practice Questions
                </h3>
                <ul className="space-y-2">
                  {pdfResult.questions.map((q, i) => (
                    <li key={i} className="text-sm text-muted-foreground bg-muted/50 p-3 rounded-lg border border-border">
                      <span className="font-semibold text-foreground mr-2">Q{i + 1}:</span>
                      {q}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-4 flex justify-end gap-3 border-t border-border mt-4">
                <Button variant="outline" onClick={() => setShowSummaryModal(false)}>Close</Button>
                <Button onClick={handleDownloadPDFResult}>
                  <Download className="w-4 h-4 mr-2" />
                  Download Notes
                </Button>
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
};

export default Dashboard;
