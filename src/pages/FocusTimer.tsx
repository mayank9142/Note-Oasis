import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import {
  Timer,
  Play,
  Pause,
  RotateCcw,
  Settings,
  Coffee,
  BookOpen,
  Target,
  CheckCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import DashboardLayout from "@/components/DashboardLayout";

type TimerMode = "focus" | "shortBreak" | "longBreak";

interface TimerSettings {
  focus: number;
  shortBreak: number;
  longBreak: number;
  sessionsBeforeLongBreak: number;
}

const defaultSettings: TimerSettings = {
  focus: 25,
  shortBreak: 5,
  longBreak: 15,
  sessionsBeforeLongBreak: 4,
};

const FocusTimer = () => {
  const [settings, setSettings] = useState<TimerSettings>(() => {
    const saved = localStorage.getItem("timerSettings");
    return saved ? JSON.parse(saved) : defaultSettings;
  });
  const [mode, setMode] = useState<TimerMode>("focus");
  const [timeLeft, setTimeLeft] = useState(settings.focus * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [completedSessions, setCompletedSessions] = useState(() => {
    const saved = localStorage.getItem("completedSessions");
    const lastDate = localStorage.getItem("sessionsDate");
    const today = new Date().toDateString();
    // Reset if it's a new day
    if (lastDate !== today) {
      localStorage.setItem("sessionsDate", today);
      localStorage.setItem("completedSessions", "0");
      return 0;
    }
    return saved ? parseInt(saved) : 0;
  });
  const [showSettings, setShowSettings] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    localStorage.setItem("timerSettings", JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    if (isRunning && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      handleTimerComplete();
    }

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRunning, timeLeft]);

  const handleTimerComplete = () => {
    setIsRunning(false);
    // Play notification sound
    try {
      audioRef.current = new Audio("data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2teleDF0qdDq0HhCEiWI0Nzj0nE1D2K32eq/ZB8AJZi4vMSuexkADb2vvcrFkCQAAJqwu8rCjR0AAK2uvcrCjyAAAACqrrvNwpAdAACrsbvMwI0aAACqsbzLvo0XAACqsrzLvo4VAACqsr3LvYwUAACqsr3LvYwTAACrsr3LvYsRAACrsr3LvYsQAACrsr3LvYsPAACrsr3LvYsOAACrsr3LvYsNAACrsb3LvYsMAACrsb3LvYsLAACrsb3LvYsKAACrsb3LvYsJAACrsb3LvYsIAACrsb3LvYsHAACrsb3LvYsGAACrsb3LvYsFAACrsb3LvYsEAACrsb3LvYsDAACrsb3LvYsCAACrsb3LvYsBAACrsb3LvYsAAA==");
      audioRef.current.play();
    } catch (e) {
      console.log("Audio not supported");
    }

    if (mode === "focus") {
      const newCompletedSessions = completedSessions + 1;
      setCompletedSessions(newCompletedSessions);
      // Persist to localStorage for Dashboard
      localStorage.setItem("completedSessions", newCompletedSessions.toString());
      localStorage.setItem("sessionsDate", new Date().toDateString());
      
      if (newCompletedSessions % settings.sessionsBeforeLongBreak === 0) {
        setMode("longBreak");
        setTimeLeft(settings.longBreak * 60);
      } else {
        setMode("shortBreak");
        setTimeLeft(settings.shortBreak * 60);
      }
    } else {
      setMode("focus");
      setTimeLeft(settings.focus * 60);
    }
  };

  const toggleTimer = () => {
    setIsRunning(!isRunning);
  };

  const resetTimer = () => {
    setIsRunning(false);
    setTimeLeft(settings[mode] * 60);
  };

  const switchMode = (newMode: TimerMode) => {
    setIsRunning(false);
    setMode(newMode);
    setTimeLeft(settings[newMode] * 60);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const getProgress = () => {
    const total = settings[mode] * 60;
    return ((total - timeLeft) / total) * 100;
  };

  const getModeColor = () => {
    switch (mode) {
      case "focus":
        return "from-primary to-green-500";
      case "shortBreak":
        return "from-blue-500 to-cyan-500";
      case "longBreak":
        return "from-purple-500 to-pink-500";
    }
  };

  const getModeIcon = () => {
    switch (mode) {
      case "focus":
        return <Target className="w-6 h-6" />;
      case "shortBreak":
        return <Coffee className="w-6 h-6" />;
      case "longBreak":
        return <BookOpen className="w-6 h-6" />;
    }
  };

  return (
    <DashboardLayout>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-2xl mx-auto space-y-6 sm:space-y-8 px-2 sm:px-0"
      >
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-display font-bold text-foreground flex items-center gap-3">
              <Timer className="w-6 h-6 sm:w-8 sm:h-8 text-primary" />
              Focus Timer
            </h1>
            <p className="text-muted-foreground mt-1 text-sm sm:text-base">
              Stay focused with the Pomodoro technique.
            </p>
          </div>
          <Button
            variant="outline"
            size="icon"
            onClick={() => setShowSettings(!showSettings)}
          >
            <Settings className="w-5 h-5" />
          </Button>
        </div>

        {/* Settings Panel */}
        {showSettings && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-card rounded-xl p-6 border border-border shadow-card"
          >
            <h3 className="font-semibold text-foreground mb-4">Timer Settings</h3>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-muted-foreground mb-2 block">
                  Focus Duration (minutes)
                </label>
                <input
                  type="number"
                  value={settings.focus}
                  onChange={(e) =>
                    setSettings({ ...settings, focus: parseInt(e.target.value) || 25 })
                  }
                  className="w-full h-10 px-3 rounded-lg border border-input bg-background text-foreground"
                  min={1}
                  max={120}
                />
              </div>
              <div>
                <label className="text-sm text-muted-foreground mb-2 block">
                  Short Break (minutes)
                </label>
                <input
                  type="number"
                  value={settings.shortBreak}
                  onChange={(e) =>
                    setSettings({ ...settings, shortBreak: parseInt(e.target.value) || 5 })
                  }
                  className="w-full h-10 px-3 rounded-lg border border-input bg-background text-foreground"
                  min={1}
                  max={30}
                />
              </div>
              <div>
                <label className="text-sm text-muted-foreground mb-2 block">
                  Long Break (minutes)
                </label>
                <input
                  type="number"
                  value={settings.longBreak}
                  onChange={(e) =>
                    setSettings({ ...settings, longBreak: parseInt(e.target.value) || 15 })
                  }
                  className="w-full h-10 px-3 rounded-lg border border-input bg-background text-foreground"
                  min={1}
                  max={60}
                />
              </div>
              <div>
                <label className="text-sm text-muted-foreground mb-2 block">
                  Sessions before long break
                </label>
                <input
                  type="number"
                  value={settings.sessionsBeforeLongBreak}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      sessionsBeforeLongBreak: parseInt(e.target.value) || 4,
                    })
                  }
                  className="w-full h-10 px-3 rounded-lg border border-input bg-background text-foreground"
                  min={1}
                  max={10}
                />
              </div>
            </div>
          </motion.div>
        )}

        {/* Mode Selector */}
        <div className="flex flex-wrap justify-center gap-2">
          {[
            { id: "focus" as TimerMode, label: "Focus", icon: Target },
            { id: "shortBreak" as TimerMode, label: "Short", icon: Coffee },
            { id: "longBreak" as TimerMode, label: "Long", icon: BookOpen },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => switchMode(item.id)}
              className={`flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all ${
                mode === item.id
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:text-foreground"
              }`}
            >
              <item.icon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              {item.label}
            </button>
          ))}
        </div>

        {/* Timer Display */}
        <div className="bg-card rounded-2xl p-4 sm:p-8 border border-border shadow-card">
          <div className="flex flex-col items-center">
            {/* Circular Progress */}
            <div className="relative w-48 h-48 sm:w-64 sm:h-64 mb-6 sm:mb-8">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 256 256">
                <circle
                  cx="128"
                  cy="128"
                  r="120"
                  className="fill-none stroke-muted"
                  strokeWidth="8"
                />
                <circle
                  cx="128"
                  cy="128"
                  r="120"
                  className={`fill-none stroke-current bg-gradient-to-r ${getModeColor()}`}
                  style={{
                    stroke: mode === "focus" ? "#22c55e" : mode === "shortBreak" ? "#3b82f6" : "#a855f7",
                  }}
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={2 * Math.PI * 120}
                  strokeDashoffset={2 * Math.PI * 120 * (1 - getProgress() / 100)}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <div className="flex items-center gap-2 text-muted-foreground mb-2">
                  {getModeIcon()}
                  <span className="text-xs sm:text-sm font-medium capitalize">
                    {mode === "shortBreak" ? "Short Break" : mode === "longBreak" ? "Long Break" : "Focus"}
                  </span>
                </div>
                <span className="text-4xl sm:text-6xl font-display font-bold text-foreground tabular-nums">
                  {formatTime(timeLeft)}
                </span>
              </div>
            </div>

            {/* Controls */}
            <div className="flex items-center gap-4">
              <Button
                variant="outline"
                size="icon"
                onClick={resetTimer}
                className="w-12 h-12 rounded-full"
              >
                <RotateCcw className="w-5 h-5" />
              </Button>
              <Button
                variant="hero"
                size="lg"
                onClick={toggleTimer}
                className="w-24 h-14 rounded-full text-lg"
              >
                {isRunning ? (
                  <Pause className="w-6 h-6" />
                ) : (
                  <Play className="w-6 h-6 ml-1" />
                )}
              </Button>
              <div className="w-12 h-12" /> {/* Spacer for symmetry */}
            </div>
          </div>
        </div>

        {/* Session Counter */}
        <div className="bg-card rounded-xl p-4 sm:p-6 border border-border shadow-card">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-semibold text-foreground text-sm sm:text-base">Today's Progress</h3>
              <p className="text-xs sm:text-sm text-muted-foreground">
                Complete {settings.sessionsBeforeLongBreak} sessions for a long break
              </p>
            </div>
            <div className="flex items-center gap-2">
              {Array.from({ length: settings.sessionsBeforeLongBreak }).map((_, i) => (
                <div
                  key={i}
                  className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                    i < completedSessions % settings.sessionsBeforeLongBreak
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  {i < completedSessions % settings.sessionsBeforeLongBreak ? (
                    <CheckCircle className="w-4 h-4" />
                  ) : (
                    <span className="text-xs">{i + 1}</span>
                  )}
                </div>
              ))}
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-border">
            <p className="text-center text-lg font-display font-semibold text-foreground">
              {completedSessions} sessions completed today
            </p>
          </div>
        </div>
      </motion.div>
    </DashboardLayout>
  );
};

export default FocusTimer;
