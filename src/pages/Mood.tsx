import { useState, useEffect } from "react";
import { PageWrapper } from "@/components/layout/PageWrapper";
import { MoodSelector } from "@/components/mood/MoodSelector";
import { MoodChart } from "@/components/mood/MoodChart";
import { MoodHistory } from "@/components/mood/MoodHistory";

interface MoodEntry {
  date: string;
  mood: {
    emoji: string;
    label: string;
    value: number;
    color: string;
  };
  note?: string;
}

const Mood = () => {
  const [entries, setEntries] = useState<MoodEntry[]>([]);

  // Load entries from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem("mood-entries");
    if (saved) {
      setEntries(JSON.parse(saved));
    }
  }, []);

  // Save entries to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem("mood-entries", JSON.stringify(entries));
  }, [entries]);

  const handleMoodLogged = (entry: MoodEntry) => {
    setEntries((prev) => [...prev, entry]);
  };

  return (
    <PageWrapper>
      <div className="space-y-6">
        <div className="text-center mb-8">
          <h1 className="font-quicksand font-bold text-3xl md:text-4xl text-foreground mb-2">
            Mood Tracker
          </h1>
          <p className="text-muted-foreground">
            Track your emotional journey and discover patterns
          </p>
        </div>

        <MoodSelector onMoodLogged={handleMoodLogged} />
        <MoodChart entries={entries} />
        <MoodHistory entries={entries} />
      </div>
    </PageWrapper>
  );
};

export default Mood;
