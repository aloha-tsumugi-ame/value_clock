import { ComparableItem } from "@/lib/types";
import { getComparableDisplays, formatCurrency } from "@/lib/calculations";
import { Card, CardHeader, CardTitle, CardContent } from "./ui/card";
import { Badge } from "./ui/badge";

type Props = {
  amount: number;
  items: ComparableItem[];
  question?: string;
};

const confidenceLabel: Record<string, string> = {
  fixed: "定価",
  range: "目安",
  rough: "参考",
};

export function ComparableItems({ amount, items, question }: Props) {
  const displays = getComparableDisplays(amount, items);

  if (displays.length === 0) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle>この金額でできること</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <ul className="space-y-2">
          {displays.map(({ item, text }) => (
            <li key={item.id} className="flex items-start gap-2 text-sm">
              <span className="text-gray-300 mt-0.5">・</span>
              <span className="text-gray-700 flex-1">{text}</span>
              {item.confidence !== "fixed" && (
                <Badge variant="outline" className="shrink-0 text-[10px]">
                  {confidenceLabel[item.confidence]}
                </Badge>
              )}
            </li>
          ))}
        </ul>

        {question && (
          <div className="border-t border-gray-100 pt-4">
            <p className="text-sm text-gray-500 italic">
              💬 {question.replace("{amount}", formatCurrency(amount))}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
