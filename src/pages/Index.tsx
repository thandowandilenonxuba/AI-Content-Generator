import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import GenerationModeSelector from "@/components/GenerationModeSelector";
import PromptInput from "@/components/PromptInput";
import OutputDisplay from "@/components/OutputDisplay";
import SavedItemsDialog from "@/components/SavedItemsDialog";
import heroBg from "@/assets/hero-bg.jpg";

const Index = () => {
  const [mode, setMode] = useState<'text' | 'code' | 'image' | 'document'>('text');
  const [content, setContent] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [language, setLanguage] = useState("javascript");
  const { toast } = useToast();

  const handleGenerate = async (prompt: string, selectedLanguage?: string, file?: File) => {
    setIsLoading(true);
    setContent("");

    try {
      if (mode === 'image') {
        const { data, error } = await supabase.functions.invoke('generate-image', {
          body: { prompt }
        });

        if (error) throw error;

        if (data.error) {
          toast({
            title: "Error",
            description: data.error,
            variant: "destructive"
          });
          return;
        }

        setContent(data.imageUrl);
      } else if (mode === 'document' && file) {
        const fileContent = await file.text();
        
        if (selectedLanguage) {
          setLanguage(selectedLanguage);
        }

        const response = await fetch(
          `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/generate-content`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
            },
            body: JSON.stringify({
              type: mode,
              prompt,
              fileContent,
              fileName: file.name
            }),
          }
        );

        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.error || 'Generation failed');
        }

        const reader = response.body?.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        let accumulatedContent = "";

        while (reader) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() || "";

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const data = line.slice(6);
              if (data === '[DONE]') break;

              try {
                const parsed = JSON.parse(data);
                const delta = parsed.choices?.[0]?.delta?.content;
                if (delta) {
                  accumulatedContent += delta;
                  setContent(accumulatedContent);
                }
              } catch (e) {
                console.error('Parse error:', e);
              }
            }
          }
        }
      } else {
        if (selectedLanguage) {
          setLanguage(selectedLanguage);
        }

        const response = await fetch(
          `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/generate-content`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
            },
            body: JSON.stringify({
              type: mode,
              prompt,
              language: selectedLanguage
            }),
          }
        );

        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.error || 'Generation failed');
        }

        const reader = response.body?.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        let accumulatedContent = "";

        while (reader) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() || "";

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const data = line.slice(6);
              if (data === '[DONE]') break;

              try {
                const parsed = JSON.parse(data);
                const delta = parsed.choices?.[0]?.delta?.content;
                if (delta) {
                  accumulatedContent += delta;
                  setContent(accumulatedContent);
                }
              } catch (e) {
                console.error('Parse error:', e);
              }
            }
          }
        }
      }

      toast({
        title: "Generated successfully!",
        description: "Your content is ready"
      });
    } catch (error: any) {
      console.error('Generation error:', error);
      toast({
        title: "Generation failed",
        description: error.message || "Please try again",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div 
        className="absolute inset-0 opacity-20 bg-cover bg-center"
        style={{ backgroundImage: `url(${heroBg})` }}
      />
      
      <div className="relative z-10">
        <div className="container mx-auto px-4 py-12">
          <div className="max-w-6xl mx-auto space-y-8">
            <div className="text-center space-y-4">
              <div className="flex justify-between items-center">
                <div className="flex-1" />
                <h1 className="text-5xl font-bold text-foreground">
                  TriGen
                </h1>
                <div className="flex-1 flex justify-end">
                  <SavedItemsDialog />
                </div>
              </div>
              <p className="text-xl text-foreground/80 max-w-2xl mx-auto">
                Generate text, code, and images with advanced AI. Upload documents for intelligent processing.
              </p>
            </div>

            <GenerationModeSelector mode={mode} onModeChange={setMode} />

            <div className="grid lg:grid-cols-2 gap-8">
              <div className="bg-card/50 backdrop-blur-lg rounded-2xl border border-border p-6 shadow-elevated">
                <PromptInput
                  mode={mode}
                  onGenerate={handleGenerate}
                  isLoading={isLoading}
                />
              </div>

              <div className="bg-card/50 backdrop-blur-lg rounded-2xl border border-border p-6 shadow-elevated">
                <OutputDisplay
                  content={content}
                  type={mode === 'image' ? 'image' : mode === 'code' ? 'code' : 'text'}
                  language={language}
                  isLoading={isLoading}
                  onEdit={() => toast({ title: "Edit mode activated" })}
                  onClear={() => setContent('')}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;
