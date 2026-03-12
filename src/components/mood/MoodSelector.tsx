import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface Mood {
  emoji: string;
  label: string;
  value: number;
  color: string;
}

const moods: Mood[] = [
  { emoji: "😢", label: "Very Sad", value: 1, color: "bg-blue-100 border-blue-300 hover:bg-blue-200" },
  { emoji: "😔", label: "Sad", value: 2, color: "bg-indigo-100 border-indigo-300 hover:bg-indigo-200" },
  { emoji: "😐", label: "Neutral", value: 3, color: "bg-gray-100 border-gray-300 hover:bg-gray-200" },
  { emoji: "🙂", label: "Good", value: 4, color: "bg-amber-100 border-amber-300 hover:bg-amber-200" },
  { emoji: "😊", label: "Happy", value: 5, color: "bg-green-100 border-green-300 hover:bg-green-200" },
];

interface MoodEntry {
  date: string;
  mood: Mood;
  note?: string;
}

interface MoodSelectorProps {
  onMoodLogged: (entry: MoodEntry) => void;
}

export function MoodSelector({ onMoodLogged }: MoodSelectorProps) {
  const [selectedMood, setSelectedMood] = useState<Mood | null>(null);
  const [note, setNote] = useState("");

  const handleLogMood = () => {
    if (!selectedMood) return;

    const entry: MoodEntry = {
      date: new Date().toISOString(),
      mood: selectedMood,
      note: note.trim() || undefined,
    };

    onMoodLogged(entry);
    toast.success("Mood logged successfully! 🌿", {
      description: `You're feeling ${selectedMood.label.toLowerCase()} today.`,
    });

    setSelectedMood(null);
    setNote("");
  };

  return (
    <Card className="border-0 shadow-card">
      <CardHeader className="text-center pb-4">
        <CardTitle className="flex items-center justify-center gap-2 text-2xl">
          <span className="animate-float">💚</span>
          How are you feeling today?
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Mood buttons */}
        <div className="flex justify-center gap-3 flex-wrap">
          {moods.map((mood) => (
            <button
              key={mood.value}
              onClick={() => setSelectedMood(mood)}
              className={cn(
                "w-16 h-16 md:w-20 md:h-20 rounded-2xl border-2 flex flex-col items-center justify-center transition-all duration-300 hover:scale-110",
                mood.color,
                selectedMood?.value === mood.value && "ring-2 ring-primary ring-offset-2 scale-110"
              )}
            >
              <span className="text-3xl md:text-4xl">{mood.emoji}</span>
            </button>
          ))}
        </div>

        {/* Selected mood label */}
        {selectedMood && (
          <p className="text-center text-lg font-medium text-foreground animate-fade-in-up">
            You're feeling <span className="text-primary">{selectedMood.label.toLowerCase()}</span>
          </p>
        )}

        {/* Note input */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-muted-foreground">
            Add a note (optional)
          </label>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="What's on your mind today?"
            rows={3}
            className="w-full rounded-2xl border border-border bg-background px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all resize-none"
          />
        </div>

        {/* Submit button */}
        <Button
          onClick={handleLogMood}
          disabled={!selectedMood}
          variant="hope"
          className="w-full"
          size="lg"
        >
          Log My Mood
        </Button>
      </CardContent>
    </Card>
  );
}
