import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { MessageCircle, Heart, Sparkles } from "lucide-react";

export function HeroSection() {
  return (
    <section className="relative overflow-hidden py-12 md:py-20">
      {/* Background decorative elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-hope-sage/10 rounded-full blur-3xl animate-breathe" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-hope-lavender/10 rounded-full blur-3xl animate-breathe animation-delay-200" />
        <div className="absolute top-40 right-20 w-48 h-48 bg-hope-sky/10 rounded-full blur-2xl animate-float" />
      </div>

      <div className="relative z-10 text-center px-4">
        {/* Logo animation */}
        <div className="mb-8 flex justify-center">
          <div className="relative">
            <div className="w-24 h-24 md:w-32 md:h-32 rounded-full gradient-hope flex items-center justify-center shadow-glow animate-breathe">
              <span className="text-5xl md:text-6xl">🌿</span>
            </div>
            <div className="absolute -inset-4 rounded-full gradient-hope opacity-20 blur-xl animate-pulse-glow" />
          </div>
        </div>

        {/* Main heading */}
        <h1 className="font-quicksand text-4xl md:text-6xl lg:text-7xl font-bold text-foreground mb-6 animate-fade-in-up">
          Hello{" "}
          <span className="text-gradient-hope">Hope</span>
        </h1>

        <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 animate-fade-in-up animation-delay-100">
          Your compassionate AI companion for mental wellness. 
          Share your thoughts, track your emotions, and discover inner peace.
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16 animate-fade-in-up animation-delay-200">
          <Link to="/chat">
            <Button variant="hope" size="xl" className="w-full sm:w-auto">
              <MessageCircle className="w-5 h-5" />
              Start Talking
            </Button>
          </Link>
          <Link to="/mood">
            <Button variant="calm" size="xl" className="w-full sm:w-auto">
              <Heart className="w-5 h-5" />
              Track My Mood
            </Button>
          </Link>
        </div>

        {/* Feature cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-fade-in-up animation-delay-300">
          <FeatureCard
            icon={<MessageCircle className="w-6 h-6" />}
            title="AI Support Chat"
            description="Talk to an empathetic AI that understands and supports you"
            color="sage"
          />
          <FeatureCard
            icon={<Heart className="w-6 h-6" />}
            title="Mood Tracking"
            description="Log your daily emotions and visualize your wellness journey"
            color="coral"
          />
          <FeatureCard
            icon={<Sparkles className="w-6 h-6" />}
            title="Relaxation Tools"
            description="Personalized techniques to help you find calm and peace"
            color="lavender"
          />
        </div>
      </div>
    </section>
  );
}

interface FeatureCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  color: "sage" | "coral" | "lavender";
}

function FeatureCard({ icon, title, description, color }: FeatureCardProps) {
  const colorClasses = {
    sage: "bg-hope-sage/10 text-hope-sage border-hope-sage/20",
    coral: "bg-hope-coral/10 text-hope-coral border-hope-coral/20",
    lavender: "bg-hope-lavender/10 text-hope-lavender border-hope-lavender/20",
  };

  return (
    <div className="group p-6 rounded-3xl bg-card border border-border hover:shadow-card transition-all duration-300 hover:-translate-y-1">
      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-4 ${colorClasses[color]} border transition-transform group-hover:scale-110`}>
        {icon}
      </div>
      <h3 className="font-quicksand font-bold text-lg text-foreground mb-2">
        {title}
      </h3>
      <p className="text-muted-foreground text-sm">
        {description}
      </p>
    </div>
  );
}
