import { useState, useRef } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Sparkles, FileUp, MessageCircle, ArrowRight, Loader2, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import heroImage from "@/assets/hero-illustration.jpg";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

const HeroSection = () => {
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
      if (!apiKey) {
        throw new Error("Gemini API key is missing. Please add it to your .env file.");
      }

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

  return (
    <section className="relative min-h-screen flex items-center pt-16 overflow-hidden">
      {/* Background decorations */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-oasis-light rounded-full blur-3xl opacity-60" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-amber-light rounded-full blur-3xl opacity-40" />
      </div>

      <div className="container mx-auto px-4 lg:px-8 relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left Content */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            className="space-y-6"
          >
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="inline-flex items-center gap-2 bg-oasis-light text-primary px-4 py-1.5 rounded-full text-sm font-medium"
            >
              <Sparkles className="w-4 h-4" />
              AI-Powered Study Assistant
            </motion.div>

            <h1 className="text-4xl md:text-5xl lg:text-6xl font-display font-bold leading-tight">
              Study Smarter with{" "}
              <span className="text-gradient-hero">AI-Powered Notes</span>
            </h1>

            <p className="text-lg text-muted-foreground max-w-lg leading-relaxed">
              Generate structured notes, flashcards, and quizzes instantly.
              Your personal AI study companion that helps you learn faster and
              retain more.
            </p>

            <div className="flex flex-wrap gap-4 pt-2">
              <Link to="/generate">
                <Button variant="hero" size="xl">
                  <Sparkles className="w-5 h-5" />
                  Generate Notes
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              
              <input 
                type="file" 
                accept="application/pdf" 
                className="hidden" 
                ref={fileInputRef} 
                onChange={handleFileUpload} 
              />
              <Button 
                variant="hero-outline" 
                size="xl" 
                onClick={() => fileInputRef.current?.click()}
                disabled={isSummarizing}
              >
                {isSummarizing ? <Loader2 className="w-5 h-5 animate-spin" /> : <FileUp className="w-5 h-5" />}
                Upload PDF
              </Button>
            </div>

            <div className="flex items-center gap-6 pt-4">
              <div className="flex -space-x-2">
                {[1, 2, 3, 4].map((i) => (
                  <div
                    key={i}
                    className="w-8 h-8 rounded-full bg-gradient-oasis border-2 border-background flex items-center justify-center text-xs text-primary-foreground font-bold"
                  >
                    {String.fromCharCode(64 + i)}
                  </div>
                ))}
              </div>
              <p className="text-sm text-muted-foreground">
                <span className="font-semibold text-foreground">2,000+</span>{" "}
                students already studying smarter
              </p>
            </div>
          </motion.div>

          {/* Right Image */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, delay: 0.3, ease: "easeOut" }}
            className="relative"
          >
            <div className="relative rounded-2xl overflow-hidden shadow-hero">
              <img
                src={heroImage}
                alt="Note Oasis - AI study assistant platform"
                className="w-full h-auto rounded-2xl"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-foreground/10 to-transparent rounded-2xl" />
            </div>

            {/* Floating card */}
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -bottom-4 -left-4 bg-card shadow-card rounded-xl p-4 border border-border"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-oasis-light flex items-center justify-center">
                  <MessageCircle className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">AI Chatbot</p>
                  <p className="text-xs text-muted-foreground">Ask any doubt</p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>

      {/* PDF Summary Modal */}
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
    </section>
  );
};

export default HeroSection;
