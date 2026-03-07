import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EXAM_BOARD_CONFIG, type ExamBoard } from "../types";

interface ExamBoardSelectorProps {
  value: ExamBoard;
  onChange: (board: ExamBoard) => void;
}

const boardIcons: Record<ExamBoard, string> = {
  jamb: "🟢",
  waec: "🔵",
  neco: "🟡",
  custom: "⚙️",
};

export default function ExamBoardSelector({ value, onChange }: ExamBoardSelectorProps) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      {(Object.keys(EXAM_BOARD_CONFIG) as ExamBoard[]).map((board) => {
        const config = EXAM_BOARD_CONFIG[board];
        const isSelected = value === board;
        return (
          <Card
            key={board}
            className={`cursor-pointer transition-all hover:shadow-md ${
              isSelected
                ? "ring-2 ring-primary border-primary bg-primary/5"
                : "hover:border-primary/50"
            }`}
            onClick={() => onChange(board)}
          >
            <CardContent className="p-4 text-center space-y-2">
              <span className="text-2xl">{boardIcons[board]}</span>
              <h3 className="font-semibold text-sm">{config.label}</h3>
              <p className="text-xs text-muted-foreground line-clamp-2">{config.description}</p>
              {isSelected && (
                <Badge variant="default" className="text-xs">Selected</Badge>
              )}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
