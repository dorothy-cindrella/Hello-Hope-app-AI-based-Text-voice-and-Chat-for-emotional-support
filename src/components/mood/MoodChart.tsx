import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Area, AreaChart } from "recharts";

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

interface MoodChartProps {
  entries: MoodEntry[];
}

export function MoodChart({ entries }: MoodChartProps) {
  const chartData = entries.slice(-7).map((entry) => ({
    date: new Date(entry.date).toLocaleDateString("en-US", { weekday: "short" }),
    value: entry.mood.value,
    emoji: entry.mood.emoji,
    label: entry.mood.label,
  }));

  if (chartData.length === 0) {
    return (
      <Card className="border-0 shadow-card">
        <CardHeader>
          <CardTitle className="text-xl flex items-center gap-2">
            <span>📊</span>
            Your Mood Journey
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-48 flex items-center justify-center text-muted-foreground">
            <p className="text-center">
              Start logging your moods to see your emotional journey visualized here! 🌱
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-card border border-border rounded-xl px-3 py-2 shadow-card">
          <p className="text-lg">{data.emoji}</p>
          <p className="text-sm font-medium">{data.label}</p>
          <p className="text-xs text-muted-foreground">{data.date}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <Card className="border-0 shadow-card">
      <CardHeader>
        <CardTitle className="text-xl flex items-center gap-2">
          <span>📊</span>
          Your Mood Journey
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="moodGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(155, 35%, 45%)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(155, 35%, 45%)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis 
                dataKey="date" 
                axisLine={false} 
                tickLine={false}
                tick={{ fontSize: 12, fill: 'hsl(160, 15%, 45%)' }}
              />
              <YAxis 
                domain={[1, 5]} 
                hide 
              />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey="value"
                stroke="hsl(155, 35%, 45%)"
                strokeWidth={3}
                fill="url(#moodGradient)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="flex justify-between mt-4 text-xs text-muted-foreground">
          <span>😢 Low</span>
          <span>😊 High</span>
        </div>
      </CardContent>
    </Card>
  );
}
