import { FileText, Code, Image, FileUp } from "lucide-react";
import { cn } from "@/lib/utils";

interface GenerationModeSelectorProps {
  mode: 'text' | 'code' | 'image' | 'document';
  onModeChange: (mode: 'text' | 'code' | 'image' | 'document') => void;
}

const GenerationModeSelector = ({ mode, onModeChange }: GenerationModeSelectorProps) => {
  const modes = [
    { id: 'text' as const, label: 'Text', icon: FileText },
    { id: 'code' as const, label: 'Code', icon: Code },
    { id: 'image' as const, label: 'Image', icon: Image },
    { id: 'document' as const, label: 'Document', icon: FileUp },
  ];

  return (
    <div className="flex gap-2 p-1 bg-card rounded-xl border border-border">
      {modes.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          onClick={() => onModeChange(id)}
          className={cn(
            "flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-all",
            mode === id
              ? "bg-primary text-primary-foreground shadow-glow"
              : "text-muted-foreground hover:text-foreground hover:bg-secondary"
          )}
        >
          <Icon className="w-4 h-4" />
          {label}
        </button>
      ))}
    </div>
  );
};

export default GenerationModeSelector;
