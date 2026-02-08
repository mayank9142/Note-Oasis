import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Settings as SettingsIcon,
  User,
  Bell,
  Palette,
  Shield,
  HelpCircle,
  Moon,
  Sun,
  Monitor,
  Save,
  Check,
  Volume2,
  VolumeX,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import DashboardLayout from "@/components/DashboardLayout";

interface UserSettings {
  displayName: string;
  email: string;
  theme: "light" | "dark" | "system";
  notifications: {
    timerComplete: boolean;
    dailyReminder: boolean;
    weeklyProgress: boolean;
  };
  sound: {
    enabled: boolean;
    volume: number;
  };
  studyGoal: number; // minutes per day
}

const defaultSettings: UserSettings = {
  displayName: "",
  email: "",
  theme: "system",
  notifications: {
    timerComplete: true,
    dailyReminder: false,
    weeklyProgress: true,
  },
  sound: {
    enabled: true,
    volume: 80,
  },
  studyGoal: 120,
};

const Settings = () => {
  const [settings, setSettings] = useState<UserSettings>(() => {
    const saved = localStorage.getItem("userSettings");
    return saved ? { ...defaultSettings, ...JSON.parse(saved) } : defaultSettings;
  });
  const [activeSection, setActiveSection] = useState("profile");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    localStorage.setItem("userSettings", JSON.stringify(settings));

    // Apply theme
    const root = document.documentElement;
    if (settings.theme === "dark") {
      root.classList.add("dark");
    } else if (settings.theme === "light") {
      root.classList.remove("dark");
    } else {
      // System preference
      if (window.matchMedia("(prefers-color-scheme: dark)").matches) {
        root.classList.add("dark");
      } else {
        root.classList.remove("dark");
      }
    }
  }, [settings]);

  const handleSave = () => {
    localStorage.setItem("userSettings", JSON.stringify(settings));
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const sections = [
    { id: "profile", label: "Profile", icon: User },
    { id: "appearance", label: "Appearance", icon: Palette },
    { id: "notifications", label: "Notifications", icon: Bell },
    { id: "sound", label: "Sound", icon: Volume2 },
    { id: "goals", label: "Study Goals", icon: Shield },
    { id: "help", label: "Help & Support", icon: HelpCircle },
  ];

  return (
    <DashboardLayout>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-5xl mx-auto px-1 sm:px-0"
      >
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 sm:mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-display font-bold text-foreground flex items-center gap-2 sm:gap-3">
              <SettingsIcon className="w-6 h-6 sm:w-8 sm:h-8 text-primary" />
              Settings
            </h1>
            <p className="text-muted-foreground mt-1 text-sm hidden sm:block">
              Customize your Note Oasis experience.
            </p>
          </div>
          <Button variant="hero" onClick={handleSave} className="w-full sm:w-auto">
            {saved ? (
              <>
                <Check className="w-5 h-5 mr-2" />
                Saved!
              </>
            ) : (
              <>
                <Save className="w-5 h-5 mr-2" />
                Save Changes
              </>
            )}
          </Button>
        </div>

        {/* Settings Layout */}
        <div className="flex flex-col md:flex-row gap-4 md:gap-6">
          {/* Mobile Section Selector */}
          <div className="md:hidden overflow-x-auto pb-2 -mx-1 px-1">
            <div className="flex gap-2 min-w-max">
              {sections.map((section) => (
                <button
                  key={section.id}
                  onClick={() => setActiveSection(section.id)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                    activeSection === section.id
                      ? "bg-oasis-light text-primary"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  <section.icon className="w-4 h-4" />
                  {section.label}
                </button>
              ))}
            </div>
          </div>

          {/* Desktop Sidebar */}
          <div className="hidden md:block w-56 shrink-0">
            <nav className="space-y-1">
              {sections.map((section) => (
                <button
                  key={section.id}
                  onClick={() => setActiveSection(section.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                    activeSection === section.id
                      ? "bg-oasis-light text-primary"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  <section.icon className="w-5 h-5" />
                  {section.label}
                </button>
              ))}
            </nav>
          </div>

          {/* Content */}
          <div className="flex-1 bg-card rounded-xl border border-border shadow-card p-4 sm:p-6">
            {activeSection === "profile" && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-6"
              >
                <div>
                  <h2 className="text-xl font-display font-semibold text-foreground mb-4">
                    Profile Settings
                  </h2>
                  <p className="text-sm text-muted-foreground mb-6">
                    Update your personal information.
                  </p>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-foreground mb-2 block">
                      Display Name
                    </label>
                    <input
                      type="text"
                      value={settings.displayName}
                      onChange={(e) =>
                        setSettings({ ...settings, displayName: e.target.value })
                      }
                      placeholder="Your name"
                      className="w-full h-11 px-4 rounded-lg border border-input bg-background text-foreground placeholder:text-muted-foreground focus:ring-2 focus:ring-ring focus:border-transparent outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium text-foreground mb-2 block">
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={settings.email}
                      onChange={(e) =>
                        setSettings({ ...settings, email: e.target.value })
                      }
                      placeholder="your@email.com"
                      className="w-full h-11 px-4 rounded-lg border border-input bg-background text-foreground placeholder:text-muted-foreground focus:ring-2 focus:ring-ring focus:border-transparent outline-none"
                    />
                  </div>
                </div>
              </motion.div>
            )}

            {activeSection === "appearance" && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-6"
              >
                <div>
                  <h2 className="text-xl font-display font-semibold text-foreground mb-4">
                    Appearance
                  </h2>
                  <p className="text-sm text-muted-foreground mb-6">
                    Customize how Note Oasis looks.
                  </p>
                </div>

                <div>
                  <label className="text-sm font-medium text-foreground mb-3 block">
                    Theme
                  </label>
                  <div className="grid grid-cols-3 gap-2 sm:gap-3">
                    {[
                      { id: "light", label: "Light", icon: Sun },
                      { id: "dark", label: "Dark", icon: Moon },
                      { id: "system", label: "System", icon: Monitor },
                    ].map((theme) => (
                      <button
                        key={theme.id}
                        onClick={() =>
                          setSettings({
                            ...settings,
                            theme: theme.id as "light" | "dark" | "system",
                          })
                        }
                        className={`flex flex-col items-center gap-1 sm:gap-2 p-2 sm:p-4 rounded-xl border-2 transition-all ${
                          settings.theme === theme.id
                            ? "border-primary bg-oasis-light"
                            : "border-border hover:border-primary/30"
                        }`}
                      >
                        <theme.icon
                          className={`w-5 h-5 sm:w-6 sm:h-6 ${
                            settings.theme === theme.id
                              ? "text-primary"
                              : "text-muted-foreground"
                          }`}
                        />
                        <span
                          className={`text-xs sm:text-sm font-medium ${
                            settings.theme === theme.id
                              ? "text-primary"
                              : "text-foreground"
                          }`}
                        >
                          {theme.label}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {activeSection === "notifications" && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-6"
              >
                <div>
                  <h2 className="text-xl font-display font-semibold text-foreground mb-4">
                    Notifications
                  </h2>
                  <p className="text-sm text-muted-foreground mb-6">
                    Control when and how you receive notifications.
                  </p>
                </div>

                <div className="space-y-4">
                  {[
                    {
                      id: "timerComplete",
                      label: "Timer Complete",
                      description: "Notify when a focus session ends",
                    },
                    {
                      id: "dailyReminder",
                      label: "Daily Reminder",
                      description: "Remind me to study every day",
                    },
                    {
                      id: "weeklyProgress",
                      label: "Weekly Progress",
                      description: "Send weekly study progress summary",
                    },
                  ].map((notification) => (
                    <div
                      key={notification.id}
                      className="flex items-center justify-between p-4 bg-muted/50 rounded-lg"
                    >
                      <div>
                        <p className="font-medium text-foreground">
                          {notification.label}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {notification.description}
                        </p>
                      </div>
                      <button
                        onClick={() =>
                          setSettings({
                            ...settings,
                            notifications: {
                              ...settings.notifications,
                              [notification.id]:
                                !settings.notifications[
                                  notification.id as keyof typeof settings.notifications
                                ],
                            },
                          })
                        }
                        className={`relative w-12 h-6 rounded-full transition-colors ${
                          settings.notifications[
                            notification.id as keyof typeof settings.notifications
                          ]
                            ? "bg-primary"
                            : "bg-muted"
                        }`}
                      >
                        <span
                          className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform ${
                            settings.notifications[
                              notification.id as keyof typeof settings.notifications
                            ]
                              ? "translate-x-7"
                              : "translate-x-1"
                          }`}
                        />
                      </button>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {activeSection === "sound" && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-6"
              >
                <div>
                  <h2 className="text-xl font-display font-semibold text-foreground mb-4">
                    Sound Settings
                  </h2>
                  <p className="text-sm text-muted-foreground mb-6">
                    Configure sound preferences.
                  </p>
                </div>

                <div className="space-y-6">
                  <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                    <div className="flex items-center gap-3">
                      {settings.sound.enabled ? (
                        <Volume2 className="w-5 h-5 text-primary" />
                      ) : (
                        <VolumeX className="w-5 h-5 text-muted-foreground" />
                      )}
                      <div>
                        <p className="font-medium text-foreground">Sound Effects</p>
                        <p className="text-sm text-muted-foreground">
                          Enable or disable all sounds
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() =>
                        setSettings({
                          ...settings,
                          sound: { ...settings.sound, enabled: !settings.sound.enabled },
                        })
                      }
                      className={`relative w-12 h-6 rounded-full transition-colors ${
                        settings.sound.enabled ? "bg-primary" : "bg-muted"
                      }`}
                    >
                      <span
                        className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform ${
                          settings.sound.enabled ? "translate-x-7" : "translate-x-1"
                        }`}
                      />
                    </button>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-foreground mb-3 block">
                      Volume: {settings.sound.volume}%
                    </label>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={settings.sound.volume}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          sound: { ...settings.sound, volume: parseInt(e.target.value) },
                        })
                      }
                      className="w-full h-2 bg-muted rounded-lg appearance-none cursor-pointer accent-primary"
                      disabled={!settings.sound.enabled}
                    />
                  </div>
                </div>
              </motion.div>
            )}

            {activeSection === "goals" && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-6"
              >
                <div>
                  <h2 className="text-xl font-display font-semibold text-foreground mb-4">
                    Study Goals
                  </h2>
                  <p className="text-sm text-muted-foreground mb-6">
                    Set your daily study targets.
                  </p>
                </div>

                <div>
                  <label className="text-sm font-medium text-foreground mb-3 block">
                    Daily Study Goal
                  </label>
                  <div className="flex items-center gap-4">
                    <input
                      type="number"
                      value={settings.studyGoal}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          studyGoal: parseInt(e.target.value) || 60,
                        })
                      }
                      min={15}
                      max={480}
                      className="w-24 h-11 px-4 rounded-lg border border-input bg-background text-foreground text-center focus:ring-2 focus:ring-ring focus:border-transparent outline-none"
                    />
                    <span className="text-muted-foreground">minutes per day</span>
                  </div>
                  <p className="text-sm text-muted-foreground mt-2">
                    That's {Math.floor(settings.studyGoal / 60)} hours and{" "}
                    {settings.studyGoal % 60} minutes of focused study time.
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-4">
                  {[30, 60, 120, 180].map((mins) => (
                    <button
                      key={mins}
                      onClick={() => setSettings({ ...settings, studyGoal: mins })}
                      className={`py-2 px-4 rounded-lg text-sm font-medium transition-all ${
                        settings.studyGoal === mins
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted text-muted-foreground hover:bg-muted/80"
                      }`}
                    >
                      {mins >= 60 ? `${mins / 60}h` : `${mins}m`}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {activeSection === "help" && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-6"
              >
                <div>
                  <h2 className="text-xl font-display font-semibold text-foreground mb-4">
                    Help & Support
                  </h2>
                  <p className="text-sm text-muted-foreground mb-6">
                    Get help with Note Oasis.
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="p-4 bg-muted/50 rounded-lg">
                    <h3 className="font-medium text-foreground mb-2">About Note Oasis</h3>
                    <p className="text-sm text-muted-foreground">
                      Note Oasis is your AI-powered study companion. Generate notes,
                      practice with flashcards, chat with AI, and stay focused with the
                      Pomodoro timer.
                    </p>
                  </div>

                  <div className="p-4 bg-muted/50 rounded-lg">
                    <h3 className="font-medium text-foreground mb-2">Version</h3>
                    <p className="text-sm text-muted-foreground">v1.0.0</p>
                  </div>

                  <div className="p-4 bg-muted/50 rounded-lg">
                    <h3 className="font-medium text-foreground mb-2">Keyboard Shortcuts</h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Start/Pause Timer</span>
                        <kbd className="px-2 py-1 bg-background rounded text-foreground">
                          Space
                        </kbd>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Send Message</span>
                        <kbd className="px-2 py-1 bg-background rounded text-foreground">
                          Enter
                        </kbd>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">New Line</span>
                        <kbd className="px-2 py-1 bg-background rounded text-foreground">
                          Shift + Enter
                        </kbd>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </motion.div>
    </DashboardLayout>
  );
};

export default Settings;
