import { useState } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sparkles, Upload } from "lucide-react";
import { Label } from "@/components/ui/label";

interface PromptInputProps {
  mode: 'text' | 'code' | 'image' | 'document';
  onGenerate: (prompt: string, language?: string, file?: File) => void;
  isLoading?: boolean;
}

const PromptInput = ({ mode, onGenerate, isLoading }: PromptInputProps) => {
  const [prompt, setPrompt] = useState("");
  const [language, setLanguage] = useState("javascript");
  const [file, setFile] = useState<File | null>(null);

  const languages = [
    "javascript", "typescript", "python", "java", "cpp", "csharp", 
    "go", "rust", "php", "ruby", "swift", "kotlin", "html", "css",
    "sql", "bash", "powershell", "r", "scala", "dart", "lua", "perl",
    "haskell", "elixir", "clojure", "fsharp", "objective-c", "matlab"
  ];

  const handleSubmit = () => {
    if ((prompt.trim() || file) && !isLoading) {
      onGenerate(prompt, language, file || undefined);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
    }
  };

  return (
    <div className="space-y-4">
      {mode === 'code' && (
        <div className="space-y-2">
          <Label>Programming Language</Label>
          <Select value={language} onValueChange={setLanguage}>
            <SelectTrigger className="bg-secondary border-border">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-popover border-border">
              {languages.map((lang) => (
                <SelectItem key={lang} value={lang} className="capitalize">
                  {lang}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      {mode === 'document' && (
        <div className="space-y-2">
          <Label>Upload Document or Image</Label>
          <div className="flex items-center gap-4">
            <input
              type="file"
              id="file-upload"
              className="hidden"
              onChange={handleFileChange}
              accept=".pdf,.doc,.docx,.txt,.png,.jpg,.jpeg"
            />
            <label
              htmlFor="file-upload"
              className="flex items-center gap-2 px-4 py-2 bg-secondary hover:bg-secondary/80 rounded-lg cursor-pointer transition-colors border border-border"
            >
              <Upload className="w-4 h-4" />
              Choose File
            </label>
            {file && <span className="text-sm text-muted-foreground">{file.name}</span>}
          </div>
        </div>
      )}

      <div className="space-y-2">
        <Label>Prompt</Label>
        <Textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder={
            mode === 'text' ? "Describe what you want to generate..." :
            mode === 'code' ? "Describe the code you want to generate..." :
            mode === 'image' ? "Describe the image you want to generate..." :
            "Add instructions for processing the document (e.g., 'Convert to PDF', 'Summarize', 'Translate to Spanish')..."
          }
          className="min-h-[120px] bg-secondary border-border resize-none"
          onKeyDown={(e) => {
            if (e.key === 'Enter' && e.ctrlKey) {
              handleSubmit();
            }
          }}
        />
      </div>

      <Button
        onClick={handleSubmit}
        disabled={(!prompt.trim() && !file) || isLoading}
        className="w-full bg-gradient-to-r from-primary to-accent hover:opacity-90 text-primary-foreground gap-2"
        size="lg"
      >
        <Sparkles className="w-5 h-5" />
        {isLoading ? 'Generating...' : 'Generate Content'}
      </Button>
    </div>
  );
};

export default PromptInput;
