import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  FileText,
  BookOpen,
  GraduationCap,
  Copy,
  Download,
  CheckCircle,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import DashboardLayout from "@/components/DashboardLayout";

const noteStyles = [
  {
    id: "simple",
    label: "Simple Explanation",
    icon: BookOpen,
    description: "Easy to understand, beginner-friendly",
  },
  {
    id: "detailed",
    label: "Detailed Notes",
    icon: FileText,
    description: "Comprehensive with examples",
  },
  {
    id: "exam",
    label: "Exam-Oriented",
    icon: GraduationCap,
    description: "Key points, definitions, formulas",
  },
];

interface NotesContent {
  heading: string;
  points: string[];
}

interface GeneratedNotes {
  topic: string;
  style: string;
  content: NotesContent[];
}

const GenerateNotes = () => {
  const [topic, setTopic] = useState("");
  const [selectedStyle, setSelectedStyle] = useState("detailed");
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedNotes, setGeneratedNotes] = useState<GeneratedNotes | null>(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getStyleDescription = (styleId: string) => {
    switch (styleId) {
      case "simple":
        return "Simple Explanation";
      case "detailed":
        return "Detailed Notes";
      case "exam":
        return "Exam-Oriented";
      default:
        return "Detailed Notes";
    }
  };

  const getPromptForStyle = (topic: string, styleId: string, styleLabel: string) => {
    const baseJsonStructure = `{
  "topic": "${topic}",
  "style": "${styleLabel}",
  "content": [
    {
      "heading": "Section Title",
      "points": ["Point 1", "Point 2", "Point 3"]
    }
  ]
}`;

    const commonRules = `

CRITICAL JSON OUTPUT RULES:
1. Output ONLY valid JSON - start with { and end with }
2. NO markdown code blocks, NO explanatory text
3. NO trailing commas
4. Use double quotes for all strings
5. Keep points concise to avoid truncation`;

    if (styleId === "simple") {
      return `Generate simple, beginner-friendly study notes on: "${topic}"

Create 4-5 sections. Each section should have:
- A clear heading
- 3-4 bullet points (1-2 sentences each)
- Use simple language and real-world examples

Output format:
${baseJsonStructure}
${commonRules}`;
    } else if (styleId === "detailed") {
      return `Generate detailed, comprehensive study notes on: "${topic}"

Create 5-6 sections covering different aspects. Each section should have:
- A descriptive heading
- 4-5 detailed points (2 sentences each)
- Include examples and explanations

Output format:
${baseJsonStructure}
${commonRules}`;
    } else if (styleId === "exam") {
      return `Generate exam-focused study notes on: "${topic}"

Create 4-6 sections with testable content. Each section should have:
- A topic heading
- 3-5 concise points with key facts, definitions, or formulas
- Use "Key:", "Important:", or "Remember:" tags

Output format:
${baseJsonStructure}
${commonRules}`;
    }

    return `Generate study notes on: "${topic}" in ${styleLabel} style.

Output format:
${baseJsonStructure}
${commonRules}`;
  };

  const handleGenerate = async (retryCount = 0) => {
    const MAX_RETRIES = 2;
    
    if (!topic.trim()) return;
    
    setIsGenerating(true);
    setError(null);

    try {
      const styleLabel = getStyleDescription(selectedStyle);
      const prompt = getPromptForStyle(topic, selectedStyle, styleLabel);

      const apiKey = "AIzaSyANrEkE-TjP6YVlKARnyeQLNlh8uBBUFZM";
      
      if (!apiKey) {
        throw new Error("Gemini API key not found. Please add VITE_GEMINI_API_KEY to your .env file in the project root");
      }

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  {
                    text: prompt,
                  },
                ],
              },
            ],
            generationConfig: {
              temperature: selectedStyle === "exam" ? 0.3 : selectedStyle === "simple" ? 0.6 : 0.4,
              topK: 40,
              topP: 0.95,
              maxOutputTokens: 4096, // Increased from 2048
              responseMimeType: "application/json",
            },
          }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        
        // Handle specific error cases
        if (response.status === 429) {
          throw new Error("Rate limit exceeded. Please wait a moment and try again.");
        }
        
        if (response.status === 400 && errorData.error?.message?.includes("API key")) {
          throw new Error("Invalid API key. Please check your VITE_GEMINI_API_KEY in the .env file.");
        }
        
        throw new Error(
          errorData.error?.message || 
          `API Error: ${response.status} ${response.statusText}`
        );
      }

      const data = await response.json();
      
      const textContent = data.candidates?.[0]?.content?.parts?.[0]?.text;
      
      if (!textContent) {
        throw new Error("No response generated from API");
      }

      // Aggressive JSON cleaning
      let jsonText = textContent.trim();
      
      // Remove markdown code blocks
      jsonText = jsonText.replace(/^```(?:json)?\s*/gim, "");
      jsonText = jsonText.replace(/\s*```$/gm, "");
      jsonText = jsonText.replace(/```/g, "");
      
      // Remove any text before the first { or after the last }
      const firstBrace = jsonText.indexOf('{');
      const lastBrace = jsonText.lastIndexOf('}');
      
      if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
        jsonText = jsonText.substring(firstBrace, lastBrace + 1);
      }
      
      // Fix common JSON issues
      jsonText = jsonText.replace(/,(\s*[}\]])/g, '$1');
      jsonText = jsonText.replace(/\/\/.*$/gm, '');
      jsonText = jsonText.replace(/\/\*[\s\S]*?\*\//g, '');
      jsonText = jsonText.replace(/[\x00-\x1F\x7F-\x9F]/g, '');
      
      // Check if JSON appears incomplete (ends abruptly without closing braces)
      const openBraces = (jsonText.match(/\{/g) || []).length;
      const closeBraces = (jsonText.match(/\}/g) || []).length;
      const openBrackets = (jsonText.match(/\[/g) || []).length;
      const closeBrackets = (jsonText.match(/\]/g) || []).length;
      
      if (openBraces !== closeBraces || openBrackets !== closeBrackets) {
        console.error("Incomplete JSON detected - mismatched braces/brackets");
        console.error(`Open braces: ${openBraces}, Close braces: ${closeBraces}`);
        console.error(`Open brackets: ${openBrackets}, Close brackets: ${closeBrackets}`);
        
        if (retryCount < MAX_RETRIES) {
          console.log(`Retry attempt ${retryCount + 1} of ${MAX_RETRIES} due to incomplete JSON`);
          setIsGenerating(false);
          await new Promise(resolve => setTimeout(resolve, 1500));
          return handleGenerate(retryCount + 1);
        }
        
        throw new Error("The AI response was incomplete. This might be due to the response being too long. Please try a shorter topic or different style.");
      }
      
      console.log("Cleaned JSON text:", jsonText.substring(0, 500) + "...");

      let parsedNotes;
      try {
        parsedNotes = JSON.parse(jsonText);
      } catch (parseError) {
        console.error("JSON Parse Error:", parseError);
        console.error("Attempted to parse:", jsonText.substring(0, 1000));
        
        // Retry logic for parse errors
        if (retryCount < MAX_RETRIES) {
          console.log(`Retry attempt ${retryCount + 1} of ${MAX_RETRIES}`);
          setIsGenerating(false);
          await new Promise(resolve => setTimeout(resolve, 1500));
          return handleGenerate(retryCount + 1);
        }
        
        throw new Error("Failed to parse AI response. Please try again or try a different topic.");
      }
      
      // Validate the structure thoroughly
      if (!parsedNotes || typeof parsedNotes !== 'object') {
        throw new Error("Invalid notes structure received");
      }
      
      if (!parsedNotes.content || !Array.isArray(parsedNotes.content)) {
        throw new Error("Invalid notes structure: missing content array");
      }
      
      if (parsedNotes.content.length === 0) {
        throw new Error("No content was generated. Please try again.");
      }
      
      // Validate each section
      for (let i = 0; i < parsedNotes.content.length; i++) {
        const section = parsedNotes.content[i];
        if (!section.heading || typeof section.heading !== 'string') {
          console.error(`Section ${i} missing heading:`, section);
          throw new Error(`Invalid section ${i + 1}: missing heading`);
        }
        if (!section.points || !Array.isArray(section.points)) {
          console.error(`Section ${i} missing points:`, section);
          throw new Error(`Invalid section ${i + 1}: missing points`);
        }
        if (section.points.length === 0) {
          console.warn(`Section ${i} has no points, removing it`);
          parsedNotes.content.splice(i, 1);
          i--;
        }
      }
      
      // Ensure topic and style are present
      if (!parsedNotes.topic) {
        parsedNotes.topic = topic;
      }
      if (!parsedNotes.style) {
        parsedNotes.style = styleLabel;
      }

      setGeneratedNotes(parsedNotes);
      localStorage.setItem('latestStudyTopic', topic);
    } catch (err) {
      console.error("Error generating notes:", err);
      setError(
        err instanceof Error 
          ? err.message 
          : "Failed to generate notes. Please try again."
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = () => {
    if (!generatedNotes) return;
    const text = generatedNotes.content
      .map(
        (section) =>
          `## ${section.heading}\n${section.points.map((p) => `• ${p}`).join("\n")}`
      )
      .join("\n\n");
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadPDF = () => {
    if (!generatedNotes) return;
    
    const content = generatedNotes.content
      .map(
        (section) =>
          `${section.heading}\n${section.points.map((p) => `• ${p}`).join("\n")}`
      )
      .join("\n\n");
    
    const fullText = `${generatedNotes.topic}\n${generatedNotes.style}\n\n${content}`;
    
    const blob = new Blob([fullText], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${generatedNotes.topic.replace(/\s+/g, "_")}_notes.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <DashboardLayout>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-4xl mx-auto space-y-6 sm:space-y-8"
      >
        {/* Header */}
        <div>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-foreground">
            AI Notes Generator
          </h1>
          <p className="text-muted-foreground mt-1 text-sm sm:text-base">
            Enter any topic and get structured, AI-generated notes instantly.
          </p>
        </div>

        {/* Input Area */}
        <div className="bg-card rounded-xl p-4 sm:p-6 border border-border shadow-card space-y-4 sm:space-y-6">
          {/* Topic Input */}
          <div>
            <label className="text-sm font-medium text-foreground mb-2 block">
              Enter your topic
            </label>
            <div className="relative">
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g., Photosynthesis, Newton's Laws, World War II..."
                className="w-full h-12 pl-4 pr-12 rounded-lg border border-input bg-background text-foreground placeholder:text-muted-foreground focus:ring-2 focus:ring-ring focus:border-transparent outline-none transition-all"
                onKeyDown={(e) => e.key === "Enter" && handleGenerate()}
              />
              <Sparkles className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            </div>
          </div>

          {/* Note Style */}
          <div>
            <label className="text-sm font-medium text-foreground mb-3 block">
              Note Style
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-3">
              {noteStyles.map((style) => (
                <button
                  key={style.id}
                  onClick={() => setSelectedStyle(style.id)}
                  className={`flex items-center gap-2 sm:gap-3 p-3 sm:p-4 rounded-lg border-2 transition-all duration-200 text-left ${
                    selectedStyle === style.id
                      ? "border-primary bg-oasis-light"
                      : "border-border bg-background hover:border-primary/30"
                  }`}
                >
                  <div
                    className={`w-8 h-8 sm:w-10 sm:h-10 rounded-lg flex items-center justify-center shrink-0 ${
                      selectedStyle === style.id
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    <style.icon className="w-4 h-4 sm:w-5 sm:h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-semibold text-foreground truncate">
                      {style.label}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {style.description}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          {/* Generate Button */}
          <Button
            variant="hero"
            size="xl"
            className="w-full"
            onClick={() => handleGenerate()}
            disabled={!topic.trim() || isGenerating}
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Generating Notes...
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                Generate Notes
              </>
            )}
          </Button>
        </div>

        {/* Generated Notes */}
        <AnimatePresence>
          {generatedNotes && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="bg-card rounded-xl border border-border shadow-card overflow-hidden"
            >
              {/* Notes Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 sm:p-5 border-b border-border">
                <div className="min-w-0">
                  <h2 className="font-display text-lg sm:text-xl font-bold text-foreground truncate">
                    {generatedNotes.topic}
                  </h2>
                  <p className="text-xs sm:text-sm text-muted-foreground">
                    {generatedNotes.style} • Generated just now
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={handleCopy} className="flex-1 sm:flex-none">
                    {copied ? (
                      <CheckCircle className="w-4 h-4 text-primary" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                    <span className="hidden xs:inline">{copied ? "Copied!" : "Copy"}</span>
                  </Button>
                  <Button variant="outline" size="sm" onClick={handleDownloadPDF} className="flex-1 sm:flex-none">
                    <Download className="w-4 h-4" />
                    <span className="hidden xs:inline">Download</span>
                  </Button>
                </div>
              </div>

              {/* Notes Content */}
              <div className="p-4 sm:p-6 space-y-5 sm:space-y-6">
                {generatedNotes.content.map((section, index) => (
                  <motion.div
                    key={section.heading}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <h3 className="text-base sm:text-lg font-display font-semibold text-foreground mb-2 sm:mb-3 flex items-center gap-2">
                      <span className="w-6 h-6 sm:w-7 sm:h-7 rounded-md bg-oasis-light text-primary flex items-center justify-center text-xs font-bold shrink-0">
                        {index + 1}
                      </span>
                      <span className="line-clamp-2">{section.heading}</span>
                    </h3>
                    <ul className="space-y-2 ml-8 sm:ml-9">
                      {section.points.map((point, pIndex) => (
                        <li
                          key={pIndex}
                          className="text-sm text-muted-foreground leading-relaxed flex items-start gap-2"
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-primary mt-2 shrink-0" />
                          {point}
                        </li>
                      ))}
                    </ul>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </DashboardLayout>
  );
};

export default GenerateNotes;