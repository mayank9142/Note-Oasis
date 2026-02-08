import { motion } from "framer-motion";
import {
  Sparkles,
  FileText,
  Brain,
  MessageCircle,
  Timer,
  Download,
  Layers,
  Zap,
} from "lucide-react";

const features = [
  {
    icon: Sparkles,
    title: "AI Notes Generation",
    description:
      "Enter any topic and get structured notes with headings, bullet points, and exam-oriented summaries.",
    color: "bg-oasis-light text-primary",
  },
  {
    icon: FileText,
    title: "PDF to Notes",
    description:
      "Upload PDF files and convert them into clean, summarized notes automatically.",
    color: "bg-amber-light text-accent",
  },
  {
    icon: Layers,
    title: "Smart Flashcards",
    description:
      "Auto-generate flashcards from your notes with a beautiful flip-card interface for revision.",
    color: "bg-oasis-light text-primary",
  },
  {
    icon: Brain,
    title: "Exam Prep Tools",
    description:
      "Generate revision sheets, key points, important questions, and practice quizzes.",
    color: "bg-amber-light text-accent",
  },
  {
    icon: MessageCircle,
    title: "AI Doubt Solver",
    description:
      "Chat with an AI tutor that answers your questions with context-aware explanations.",
    color: "bg-oasis-light text-primary",
  },
  {
    icon: Timer,
    title: "Focus Timer",
    description:
      "Built-in Pomodoro timer with study goals and daily streak tracking.",
    color: "bg-amber-light text-accent",
  },
  {
    icon: Download,
    title: "Export & Share",
    description:
      "Download notes as PDF, copy formatted text, or save to cloud for access anywhere.",
    color: "bg-oasis-light text-primary",
  },
  {
    icon: Zap,
    title: "Multi-language",
    description:
      "Generate notes and get AI answers in English, Hindi, and more languages.",
    color: "bg-amber-light text-accent",
  },
];

const container = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.08 },
  },
};

const item = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

const FeaturesSection = () => {
  return (
    <section id="features" className="py-24 relative">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-oasis-light rounded-full blur-3xl opacity-30" />
      </div>

      <div className="container mx-auto px-4 lg:px-8 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <span className="inline-flex items-center gap-2 bg-oasis-light text-primary px-4 py-1.5 rounded-full text-sm font-medium mb-4">
            <Zap className="w-4 h-4" />
            Powerful Features
          </span>
          <h2 className="text-3xl md:text-4xl font-display font-bold mb-4">
            Everything You Need to{" "}
            <span className="text-gradient-hero">Ace Your Exams</span>
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            From AI-generated notes to smart flashcards and exam prep — Note
            Oasis is your all-in-one study toolkit.
          </p>
        </motion.div>

        <motion.div
          variants={container}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          {features.map((feature) => (
            <motion.div
              key={feature.title}
              variants={item}
              className="group bg-card rounded-xl p-6 border border-border shadow-card hover:shadow-card-hover transition-all duration-300 hover:-translate-y-1"
            >
              <div
                className={`w-12 h-12 rounded-lg ${feature.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}
              >
                <feature.icon className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-semibold font-display mb-2 text-foreground">
                {feature.title}
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default FeaturesSection;
