import { Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface KeyValuePair {
  key: string;
  value: string;
}

interface KeyValueInputProps {
  value: KeyValuePair[] | { key?: string; value?: string }[];
  onChange: (value: KeyValuePair[]) => void;
}

export const KeyValueInput = ({ value, onChange }: KeyValueInputProps) => {
  const addPair = () => {
    onChange([...value, { key: "", value: "" }] as KeyValuePair[]);
  };

  const removePair = (index: number) => {
    onChange(value.filter((_, i) => i !== index) as KeyValuePair[]);
  };

  const updatePair = (index: number, field: "key" | "value", newValue: string) => {
    const newPairs = [...value];
    newPairs[index] = {
      ...newPairs[index],
      [field]: newValue
    };
    onChange(newPairs as KeyValuePair[]);
  };

  return (
    <div className="space-y-2">
      {value.map((pair, index) => (
        <div key={index} className="flex gap-2">
          <Input
            placeholder="Key"
            value={pair.key || ""}
            onChange={(e) => updatePair(index, "key", e.target.value)}
            className="flex-1"
          />
          <Input
            placeholder="Value"
            value={pair.value || ""}
            onChange={(e) => updatePair(index, "value", e.target.value)}
            className="flex-1"
          />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => removePair(index)}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      ))}
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={addPair}
        className="w-full gap-2"
      >
        <Plus className="h-4 w-4" />
        Add Header
      </Button>
    </div>
  );
};
