import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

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

interface MoodHistoryProps {
  entries: MoodEntry[];
}

export function MoodHistory({ entries }: MoodHistoryProps) {
  const recentEntries = entries.slice(-5).reverse();

  if (recentEntries.length === 0) {
    return null;
  }

  return (
    <Card className="border-0 shadow-card">
      <CardHeader>
        <CardTitle className="text-xl flex items-center gap-2">
          <span>📝</span>
          Recent Entries
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {recentEntries.map((entry, index) => (
          <div
            key={entry.date}
            className={cn(
              "flex items-start gap-4 p-3 rounded-2xl bg-muted/50 transition-all hover:bg-muted animate-fade-in-up"
            )}
            style={{ animationDelay: `${index * 100}ms` }}
          >
            <div className="w-12 h-12 rounded-xl bg-card flex items-center justify-center text-2xl shadow-soft">
              {entry.mood.emoji}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <p className="font-medium text-foreground">{entry.mood.label}</p>
                <time className="text-xs text-muted-foreground shrink-0">
                  {new Date(entry.date).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </time>
              </div>
              {entry.note && (
                <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                  {entry.note}
                </p>
              )}
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
