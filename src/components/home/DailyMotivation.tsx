import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RefreshCw, Quote } from "lucide-react";

const motivationalQuotes = [
  {
    text: "You are stronger than you know, braver than you believe, and more loved than you can imagine.",
    author: "A.A. Milne",
  },
  {
    text: "Every day may not be good, but there is something good in every day.",
    author: "Alice Morse Earle",
  },
  {
    text: "Be gentle with yourself. You're doing the best you can.",
    author: "Unknown",
  },
  {
    text: "Your feelings are valid. Your story matters. You matter.",
    author: "Unknown",
  },
  {
    text: "Healing is not linear, and that's okay. Every step forward counts.",
    author: "Unknown",
  },
  {
    text: "You don't have to control your thoughts. You just have to stop letting them control you.",
    author: "Dan Millman",
  },
  {
    text: "The sun will rise, and we will try again.",
    author: "Unknown",
  },
  {
    text: "It's okay to take a break. Rest is productive too.",
    author: "Unknown",
  },
];

export function DailyMotivation() {
  const [quote, setQuote] = useState(motivationalQuotes[0]);
  const [isAnimating, setIsAnimating] = useState(false);

  const getNewQuote = () => {
    setIsAnimating(true);
    setTimeout(() => {
      const newQuote = motivationalQuotes[Math.floor(Math.random() * motivationalQuotes.length)];
      setQuote(newQuote);
      setIsAnimating(false);
    }, 300);
  };

  useEffect(() => {
    // Get a random quote on mount
    const randomQuote = motivationalQuotes[Math.floor(Math.random() * motivationalQuotes.length)];
    setQuote(randomQuote);
  }, []);

  return (
    <section className="py-8">
      <Card className="relative overflow-hidden bg-gradient-to-br from-hope-sage-light to-hope-lavender-light border-0">
        {/* Decorative elements */}
        <div className="absolute top-4 left-4 text-hope-sage/20">
          <Quote className="w-16 h-16" />
        </div>
        <div className="absolute bottom-4 right-4 text-hope-lavender/20 rotate-180">
          <Quote className="w-12 h-12" />
        </div>

        <CardContent className="relative z-10 p-8 md:p-12 text-center">
          <h2 className="font-quicksand font-bold text-lg text-hope-sage mb-6">
            ✨ Daily Inspiration
          </h2>

          <div className={`transition-all duration-300 ${isAnimating ? 'opacity-0 transform scale-95' : 'opacity-100 transform scale-100'}`}>
            <blockquote className="text-xl md:text-2xl font-medium text-foreground mb-4 leading-relaxed">
              "{quote.text}"
            </blockquote>
            <cite className="text-muted-foreground text-sm">
              — {quote.author}
            </cite>
          </div>

          <Button
            variant="ghost"
            size="sm"
            onClick={getNewQuote}
            className="mt-6 text-hope-sage hover:bg-hope-sage/10"
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${isAnimating ? 'animate-spin' : ''}`} />
            New Quote
          </Button>
        </CardContent>
      </Card>
    </section>
  );
}
