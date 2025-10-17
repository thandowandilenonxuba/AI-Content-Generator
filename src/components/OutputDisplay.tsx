import { useState } from "react";
import { Copy, Download, Save, Edit2, Check, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';

interface OutputDisplayProps {
  content: string;
  type: 'text' | 'code' | 'image';
  language?: string;
  isLoading?: boolean;
  onEdit?: () => void;
  onClear?: () => void;
}

const OutputDisplay = ({ content, type, language = 'javascript', isLoading, onEdit, onClear }: OutputDisplayProps) => {
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  const handleCopy = () => {
    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast({ title: "Copied to clipboard!" });
  };

  const handleDownload = () => {
    const extension = type === 'code' ? (language || 'txt') : 'txt';
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `generated-content.${extension}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast({ title: "Downloaded successfully!" });
  };

  const handleSave = () => {
    const savedItems = localStorage.getItem('triGenSavedItems');
    const items = savedItems ? JSON.parse(savedItems) : [];
    
    const newItem = {
      id: Date.now().toString(),
      title: `${type} - ${new Date().toLocaleDateString()}`,
      content: content,
      type,
      createdAt: new Date().toISOString()
    };
    
    items.unshift(newItem);
    localStorage.setItem('triGenSavedItems', JSON.stringify(items));
    toast({ title: "Saved to your library!" });
  };

  if (isLoading) {
    return (
      <div className="min-h-[400px] bg-card rounded-xl border border-border p-8 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-muted-foreground">Generating content...</p>
        </div>
      </div>
    );
  }

  if (!content) {
    return (
      <div className="min-h-[400px] bg-card rounded-xl border border-border p-8 flex items-center justify-center">
        <p className="text-muted-foreground">Your generated content will appear here</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end gap-2">
        {onClear && (
          <Button
            variant="secondary"
            size="sm"
            onClick={onClear}
            className="gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            Clear
          </Button>
        )}
        <Button
          variant="secondary"
          size="sm"
          onClick={handleCopy}
          className="gap-2"
        >
          {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
          {copied ? 'Copied' : 'Copy'}
        </Button>
        <Button
          variant="secondary"
          size="sm"
          onClick={handleDownload}
          className="gap-2"
        >
          <Download className="w-4 h-4" />
          Download
        </Button>
        <Button
          variant="secondary"
          size="sm"
          onClick={handleSave}
          className="gap-2"
        >
          <Save className="w-4 h-4" />
          Save
        </Button>
        {onEdit && (
          <Button
            variant="secondary"
            size="sm"
            onClick={onEdit}
            className="gap-2"
          >
            <Edit2 className="w-4 h-4" />
            Edit
          </Button>
        )}
      </div>

      <div className="bg-card rounded-xl border border-border overflow-hidden">
        {type === 'code' ? (
          <SyntaxHighlighter
            language={language}
            style={vscDarkPlus}
            customStyle={{
              margin: 0,
              borderRadius: '0.75rem',
              background: 'hsl(var(--card))',
            }}
          >
            {content}
          </SyntaxHighlighter>
        ) : type === 'image' ? (
          <img src={content} alt="Generated" className="w-full h-auto" />
        ) : (
          <div className="p-6 whitespace-pre-wrap">{content}</div>
        )}
      </div>
    </div>
  );
};

export default OutputDisplay;
