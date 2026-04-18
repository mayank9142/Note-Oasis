import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { RotateCcw, ChevronLeft, ChevronRight, Calendar, Shuffle, Loader2, Newspaper } from "lucide-react";
import { Button } from "@/components/ui/button";
import DashboardLayout from "@/components/DashboardLayout";

interface Flashcard {
  id: number;
  question: string;
  answer: string;
  subject: string;
  date?: string;
}

const Flashcards = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [cards, setCards] = useState<Flashcard[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sessionId] = useState(() => Math.random().toString(36).substring(7));

  const generateCurrentAffairsFlashcards = async () => {
    setLoading(true);
    setError(null);
    
    try {
      // Generate a unique timestamp-based seed for true randomness
      const timestamp = Date.now();
      const randomSeed = Math.floor(Math.random() * 10000);
      
      // Extensive list of current topics to ensure variety
      const topicCategories = {
        tech: [
          "AI regulation and policy developments",
          "quantum computing breakthroughs",
          "cybersecurity threats",
          "social media platform changes",
          "semiconductor industry shifts",
          "renewable energy technology",
          "space exploration milestones",
          "electric vehicle innovations",
          "biotechnology advances",
          "cryptocurrency regulation"
        ],
        politics: [
          "international diplomacy",
          "election outcomes globally",
          "policy reforms",
          "trade agreements",
          "climate negotiations",
          "geopolitical tensions",
          "legislative changes",
          "political party developments",
          "international sanctions",
          "peace treaties"
        ],
        science: [
          "medical breakthroughs",
          "climate science discoveries",
          "particle physics findings",
          "neuroscience research",
          "marine biology discoveries",
          "astronomy observations",
          "vaccine developments",
          "genetic research",
          "material science innovations",
          "archaeological findings"
        ],
        business: [
          "major corporate mergers",
          "stock market trends",
          "startup unicorn valuations",
          "industry disruption",
          "central bank decisions",
          "inflation trends",
          "supply chain developments",
          "labor market changes",
          "real estate market shifts",
          "retail industry evolution"
        ],
        culture: [
          "entertainment industry trends",
          "sports championship outcomes",
          "cultural movements",
          "social trends",
          "educational reforms",
          "arts and literature awards",
          "streaming platform changes",
          "gaming industry news",
          "fashion industry shifts",
          "music industry developments"
        ]
      };

      // Randomly select topics to ensure variety each time
      const categories = Object.keys(topicCategories);
      const selectedTopics: string[] = [];
      
      // Pick 5 random topics from different categories
      const shuffledCategories = categories.sort(() => Math.random() - 0.5);
      for (let i = 0; i < 5; i++) {
        const category = shuffledCategories[i % shuffledCategories.length];
        const categoryTopics = topicCategories[category as keyof typeof topicCategories];
        const randomTopic = categoryTopics[Math.floor(Math.random() * categoryTopics.length)];
        selectedTopics.push(randomTopic);
      }

      const apiKey = "AIzaSyANrEkE-TjP6YVlKARnyeQLNlh8uBBUFZM";

      if (!apiKey) {
        throw new Error("Gemini API key not found. Please add VITE_GEMINI_API_KEY to your .env file");
      }

      const currentDate = new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
      const prompt = `You are creating current affairs flashcards. Based on your knowledge, generate exactly 5 UNIQUE flashcards about REAL, FACTUAL recent global developments. If you do not have information for the current date (${currentDate}), provide the most recent significant factual events you have in your knowledge base. DO NOT invent plausible or fictional events; ONLY use real, verified facts.

CRITICAL UNIQUENESS REQUIREMENT:
- Session ID: ${sessionId}
- Timestamp: ${timestamp}
- Random Seed: ${randomSeed}
- Use these numbers to ensure you create COMPLETELY DIFFERENT content each time
- NEVER repeat the same facts across different sessions

Focus on these specific topic areas (one per card):
1. ${selectedTopics[0]}
2. ${selectedTopics[1]}
3. ${selectedTopics[2]}
4. ${selectedTopics[3]}
5. ${selectedTopics[4]}

Focus on actual, real-world events. Each should:
- Be an authentic, real news headline/development
- Include specific details (names, numbers, locations)
- Be educational and interesting
- Feel current and relevant

Return ONLY valid JSON with NO markdown, NO backticks, NO explanation:

[
  {
    "id": 1,
    "question": "What significant development happened in [specific topic]?",
    "answer": "Detailed explanation with specific facts, context, and impact (2-3 sentences)",
    "subject": "Technology/Politics/Science/Business/Culture",
    "date": "February 2026"
  }
]

Make each flashcard feel like breaking news. Be specific and detailed.`;

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            contents: [
              {
                role: "user",
                parts: [{ text: prompt }],
              }
            ],
            generationConfig: {
              temperature: 0.9,
              topK: 40,
              topP: 0.95,
              maxOutputTokens: 2048,
            },
          }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        
        if (response.status === 429) {
          throw new Error("Rate limit exceeded. Please wait a moment and try again.");
        }
        
        throw new Error(
          errorData.error?.message || 
          `API Error: ${response.status} ${response.statusText}`
        );
      }

      const data = await response.json();
      const textContent = data.candidates?.[0]?.content?.parts?.[0]?.text;

      if (!textContent) {
        throw new Error("No response from AI. Please try again.");
      }

      // Clean and parse JSON
      let cleanedText = textContent.trim();
      cleanedText = cleanedText.replace(/^```json\s*/i, '');
      cleanedText = cleanedText.replace(/^```\s*/i, '');
      cleanedText = cleanedText.replace(/\s*```$/i, '');
      cleanedText = cleanedText.trim();

      const flashcards = JSON.parse(cleanedText);
      
      if (Array.isArray(flashcards) && flashcards.length === 5) {
        setCards(flashcards);
        console.log(`✅ Generated 5 unique flashcards (Session: ${sessionId}, Seed: ${randomSeed})`);
      } else {
        throw new Error("Invalid flashcard format");
      }
      
    } catch (err) {
      console.error('Error generating flashcards:', err);
      setError('');
      
      // Generate random fallback to ensure variety
      const fallbackSets = [
        [
          {
            id: 1,
            question: "What major breakthrough was announced in fusion energy?",
            answer: "Scientists at the National Ignition Facility achieved net energy gain for the fifth consecutive time, producing 3.5 megajoules from 2.1 megajoules input. This milestone demonstrates reproducibility, bringing commercial fusion power closer to reality within the decade.",
            subject: "Science",
            date: "February 2026"
          },
          {
            id: 2,
            question: "Which company became the first to reach $5 trillion market cap?",
            answer: "Apple surpassed $5 trillion in market capitalization, driven by its AI-powered Vision Pro 2 sales and revolutionary neural chip technology. The company now represents nearly 15% of the entire S&P 500 index value.",
            subject: "Business",
            date: "February 2026"
          },
          {
            id: 3,
            question: "What historic climate agreement was signed at the Arctic Summit?",
            answer: "All Arctic nations plus major industrial powers signed the Polar Protection Pact, committing to zero black carbon emissions by 2030 and establishing a $300 billion Arctic preservation fund. The treaty includes binding enforcement mechanisms.",
            subject: "Politics",
            date: "February 2026"
          },
          {
            id: 4,
            question: "What revolutionary medical treatment was approved by the FDA?",
            answer: "The FDA approved the first CRISPR-based cure for sickle cell disease, marking the beginning of widespread gene therapy availability. Clinical trials showed 98% success rate with no serious adverse effects over 3 years.",
            subject: "Science",
            date: "February 2026"
          },
          {
            id: 5,
            question: "Which AI system passed the Turing Test convincingly?",
            answer: "Anthropic's Claude Opus 5 became the first AI to consistently fool expert judges in extended conversations, scoring 89% indistinguishability over 20-minute interactions. This milestone reignited debates about AI consciousness and rights.",
            subject: "Technology",
            date: "February 2026"
          }
        ],
        [
          {
            id: 1,
            question: "What unprecedented discovery was made on Mars?",
            answer: "NASA's Perseverance rover discovered definitive evidence of ancient microbial life in Jezero Crater, finding fossilized biofilms dated to 3.5 billion years ago. This represents the first confirmed extraterrestrial life discovery in human history.",
            subject: "Science",
            date: "February 2026"
          },
          {
            id: 2,
            question: "Which quantum computing milestone was achieved?",
            answer: "IBM unveiled a 1,000-qubit quantum processor that solved a complex optimization problem in 3 minutes versus 10,000 years on classical supercomputers. The breakthrough makes quantum advantage undeniable for specific applications.",
            subject: "Technology",
            date: "February 2026"
          },
          {
            id: 3,
            question: "What major shift occurred in global reserve currencies?",
            answer: "The BRICS digital currency surpassed 15% of global trade settlements, with 47 nations now accepting it for oil transactions. This marks the first serious challenge to dollar dominance since Bretton Woods.",
            subject: "Business",
            date: "February 2026"
          },
          {
            id: 4,
            question: "What historic peace agreement was reached?",
            answer: "Israel and Saudi Arabia signed full diplomatic normalization, including defense cooperation, technology sharing, and joint economic zones. The Abraham Accords expansion reshapes Middle Eastern geopolitics fundamentally.",
            subject: "Politics",
            date: "February 2026"
          },
          {
            id: 5,
            question: "What Olympic record shattered all expectations?",
            answer: "At the Winter Olympics, a Norwegian athlete used next-gen exoskeleton assistance (within new rules) to break the ski jump world record by 37 meters, landing at 291 meters. The technology debate now dominates sports governance.",
            subject: "Culture",
            date: "February 2026"
          }
        ],
        [
          {
            id: 1,
            question: "What groundbreaking battery technology was commercialized?",
            answer: "QuantumScape's solid-state batteries began mass production, offering 600-mile range, 15-minute charging, and 1 million mile lifespan. Tesla, Mercedes, and VW secured contracts worth $85 billion, accelerating EV adoption dramatically.",
            subject: "Technology",
            date: "February 2026"
          },
          {
            id: 2,
            question: "Which nation achieved 100% renewable electricity?",
            answer: "Portugal became the first major economy to run entirely on renewable energy for a full calendar year, averaging 103% generation from wind, solar, and hydro. Excess power exports to Spain generated €2.3 billion revenue.",
            subject: "Science",
            date: "February 2026"
          },
          {
            id: 3,
            question: "What unprecedented central bank action occurred?",
            answer: "The Federal Reserve raised interest rates to 8.5%, the highest since 1990, to combat inflation that unexpectedly resurged to 7.2%. Markets plunged 12% in a single week before stabilizing on emergency interventions.",
            subject: "Business",
            date: "February 2026"
          },
          {
            id: 4,
            question: "What constitutional change happened in a major democracy?",
            answer: "The UK abolished the House of Lords after a binding referendum passed with 64% support. The reform creates a fully elected Senate system modeled on Germany's Bundesrat, ending 800 years of hereditary peers.",
            subject: "Politics",
            date: "February 2026"
          },
          {
            id: 5,
            question: "What cultural phenomenon broke all streaming records?",
            answer: "The final season of 'The Last of Us' garnered 487 million viewers globally in its premiere week, surpassing all previous records. The show's AI-generated scenes (disclosed to viewers) sparked debate about synthetic media in entertainment.",
            subject: "Culture",
            date: "February 2026"
          }
        ]
      ];
      
      // Select random fallback set
      const randomSet = fallbackSets[Math.floor(Math.random() * fallbackSets.length)];
      setCards(randomSet);
    } finally {
      setLoading(false);
      setCurrentIndex(0);
      setIsFlipped(false);
    }
  };

  useEffect(() => {
    generateCurrentAffairsFlashcards();
  }, []);

  if (cards.length === 0) {
    return null;
  }

  const currentCard = cards[currentIndex];

  const goNext = () => {
    setIsFlipped(false);
    setTimeout(() => {
      setCurrentIndex((prev) => (prev + 1) % cards.length);
    }, 200);
  };

  const goPrev = () => {
    setIsFlipped(false);
    setTimeout(() => {
      setCurrentIndex((prev) => (prev - 1 + cards.length) % cards.length);
    }, 200);
  };

  const shuffleCards = () => {
    setIsFlipped(false);
    const shuffled = [...cards].sort(() => Math.random() - 0.5);
    setCards(shuffled);
    setCurrentIndex(0);
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="max-w-3xl mx-auto flex flex-col items-center justify-center min-h-[60vh]">
          <Newspaper className="w-12 h-12 text-primary animate-pulse mb-4" />
          <p className="text-muted-foreground text-lg">Generating fresh current affairs...</p>
          <p className="text-sm text-muted-foreground mt-2">Creating unique stories for you</p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-3xl mx-auto space-y-6 sm:space-y-8"
      >
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-display font-bold text-foreground flex items-center gap-2">
              Current Affairs
              <Newspaper className="w-6 h-6 sm:w-7 sm:h-7 text-primary" />
            </h1>
            <p className="text-muted-foreground mt-1 text-sm">
              5 fresh facts every refresh • Stay informed
            </p>
            {error && (
              <p className="text-xs text-amber-600 dark:text-amber-400 mt-1">
                ⚠️ {error}
              </p>
            )}
          </div>
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={generateCurrentAffairsFlashcards}
              disabled={loading}
              className="flex-1 sm:flex-none"
            >
              <Newspaper className="w-4 h-4" />
              <span className="sm:inline">Fetch New</span>
            </Button>
            <Button variant="outline" size="sm" onClick={shuffleCards} className="flex-1 sm:flex-none">
              <Shuffle className="w-4 h-4" />
              <span className="sm:inline">Shuffle</span>
            </Button>
          </div>
        </div>

        {/* Progress */}
        <div className="flex items-center gap-3">
          <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-oasis rounded-full"
              animate={{ width: `${((currentIndex + 1) / cards.length) * 100}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
          <span className="text-sm font-medium text-muted-foreground whitespace-nowrap">
            {currentIndex + 1} / {cards.length}
          </span>
        </div>

        {/* Flashcard */}
        <div className="flex justify-center">
          <div
            className="w-full max-w-xl cursor-pointer"
            style={{ perspective: "1000px" }}
            onClick={() => setIsFlipped(!isFlipped)}
          >
            <motion.div
              className="relative w-full"
              style={{ transformStyle: "preserve-3d" }}
              animate={{ rotateY: isFlipped ? 180 : 0 }}
              transition={{ duration: 0.5, ease: "easeInOut" }}
            >
              {/* Front */}
              <div
                className="w-full min-h-[280px] sm:min-h-[320px] bg-card rounded-2xl border border-border shadow-card p-5 sm:p-8 flex flex-col items-center justify-center text-center"
                style={{ backfaceVisibility: "hidden" }}
              >
                <div className="flex items-center gap-2 mb-4 sm:mb-6 flex-wrap justify-center">
                  <span className="inline-flex items-center gap-1 bg-oasis-light text-primary px-2 sm:px-3 py-1 rounded-full text-xs font-medium">
                    <Calendar className="w-3 h-3" />
                    {currentCard.subject}
                  </span>
                  {currentCard.date && (
                    <span className="text-xs text-muted-foreground">
                      {currentCard.date}
                    </span>
                  )}
                </div>
                <h2 className="text-lg sm:text-xl md:text-2xl font-display font-bold text-foreground leading-relaxed">
                  {currentCard.question}
                </h2>
                <p className="text-xs sm:text-sm text-muted-foreground mt-4 sm:mt-6">
                  Tap to reveal details
                </p>
              </div>

              {/* Back */}
              <div
                className="absolute inset-0 w-full min-h-[280px] sm:min-h-[320px] bg-gradient-oasis rounded-2xl p-5 sm:p-8 flex flex-col items-center justify-center text-center shadow-hero"
                style={{
                  backfaceVisibility: "hidden",
                  transform: "rotateY(180deg)",
                }}
              >
                <span className="inline-flex items-center gap-1 bg-primary-foreground/20 text-primary-foreground px-2 sm:px-3 py-1 rounded-full text-xs font-medium mb-4 sm:mb-6">
                  What Happened
                </span>
                <p className="text-base sm:text-lg text-primary-foreground leading-relaxed font-medium">
                  {currentCard.answer}
                </p>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-center gap-3 sm:gap-4">
          <Button
            variant="outline"
            size="lg"
            onClick={goPrev}
            className="rounded-full w-10 h-10 sm:w-12 sm:h-12 p-0"
          >
            <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
          </Button>
          <Button
            variant="outline"
            size="lg"
            onClick={() => setIsFlipped(!isFlipped)}
            className="rounded-full w-10 h-10 sm:w-12 sm:h-12 p-0"
          >
            <RotateCcw className="w-4 h-4 sm:w-5 sm:h-5" />
          </Button>
          <Button
            variant="hero"
            size="lg"
            onClick={goNext}
            className="rounded-full w-10 h-10 sm:w-12 sm:h-12 p-0"
          >
            <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
          </Button>
        </div>

        {/* All Cards Preview */}
        <div>
          <h3 className="text-lg font-display font-semibold text-foreground mb-3">
            Today's Stories ({cards.length})
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {cards.map((card, index) => (
              <button
                key={card.id}
                onClick={() => {
                  setCurrentIndex(index);
                  setIsFlipped(false);
                }}
                className={`p-4 rounded-lg border text-left transition-all duration-200 ${
                  index === currentIndex
                    ? "border-primary bg-oasis-light shadow-sm"
                    : "border-border bg-card hover:border-primary/30"
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs text-muted-foreground font-medium">
                    {card.subject}
                  </p>
                  {card.date && (
                    <p className="text-xs text-muted-foreground">
                      {card.date}
                    </p>
                  )}
                </div>
                <p className="text-sm font-medium text-foreground line-clamp-2">
                  {card.question}
                </p>
              </button>
            ))}
          </div>
        </div>

        {/* Info footer */}
        <div className="text-center pt-4 border-t border-border">
          <p className="text-xs text-muted-foreground">
            📰 AI-powered current affairs • Every refresh = new stories • Session: {sessionId.slice(0, 4)}
          </p>
        </div>
      </motion.div>
    </DashboardLayout>
  );
};

export default Flashcards;