
import { useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";

type DomainType =
  | "depression"
  | "stress"
  | "anxiety"
  | "mindfulness";

interface RelaxationTechnique {
  id: string;
  title: string;
  description: string;
  duration: string;
  icon: string;
  color: "sage" | "lavender" | "coral" | "sky";
  domains: DomainType[];
  steps: string[];
}

interface RelaxationCardProps {
  technique: RelaxationTechnique;
}

const colorStyles = {
  sage: "bg-green-50 border-green-200",
  lavender: "bg-purple-50 border-purple-200",
  coral: "bg-orange-50 border-orange-200",
  sky: "bg-sky-50 border-sky-200",
};

export const RelaxationCard = ({
  technique,
}: RelaxationCardProps) => {
  const [showSteps, setShowSteps] = useState(false);

  return (
    <Card
      className={`border rounded-xl shadow-sm ${
        colorStyles[technique.color]
      }`}
    >
      <CardHeader>
        <div className="flex items-center gap-3">
          <span className="text-3xl">
            {technique.icon}
          </span>

          <div>
            <CardTitle className="text-lg">
              {technique.title}
            </CardTitle>

            <p className="text-sm text-muted-foreground mt-1">
              Duration: {technique.duration}
            </p>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground">
          {technique.description}
        </p>

        <Button
          variant="outline"
          className="w-full rounded-lg"
          onClick={() => setShowSteps((previous) => !previous)}
        >
          {showSteps ? "Hide Instructions" : "Start Exercise"}
        </Button>

        {showSteps && (
          <div className="space-y-3">
            <h3 className="font-semibold text-sm">
              Follow these steps:
            </h3>

            <ol className="list-decimal list-inside space-y-2">
              {technique.steps.map((step, index) => (
                <li
                  key={index}
                  className="text-sm text-muted-foreground"
                >
                  {step}
                </li>
              ))}
            </ol>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default RelaxationCard;
