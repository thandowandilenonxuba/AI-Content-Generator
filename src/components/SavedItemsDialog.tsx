import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { FolderOpen, Trash2, FileText } from "lucide-react";
import { Card } from "@/components/ui/card";

interface SavedItem {
  id: string;
  title: string;
  content: string;
  type: string;
  createdAt: string;
}

const SavedItemsDialog = () => {
  const [savedItems, setSavedItems] = useState<SavedItem[]>([]);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (open) {
      loadSavedItems();
    }
  }, [open]);

  const loadSavedItems = () => {
    const items = localStorage.getItem('triGenSavedItems');
    if (items) {
      setSavedItems(JSON.parse(items));
    }
  };

  const deleteItem = (id: string) => {
    const updatedItems = savedItems.filter(item => item.id !== id);
    setSavedItems(updatedItems);
    localStorage.setItem('triGenSavedItems', JSON.stringify(updatedItems));
  };

  const copyToClipboard = (content: string) => {
    navigator.clipboard.writeText(content);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="lg" className="gap-2">
          <FolderOpen className="w-5 h-5" />
          Saved Items
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-3xl max-h-[80vh]">
        <DialogHeader>
          <DialogTitle>Your Saved Items</DialogTitle>
        </DialogHeader>
        <ScrollArea className="h-[600px] pr-4">
          {savedItems.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <FileText className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No saved items yet</p>
            </div>
          ) : (
            <div className="space-y-4">
              {savedItems.map((item) => (
                <Card key={item.id} className="p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h3 className="font-semibold">{item.title}</h3>
                      <p className="text-sm text-muted-foreground">
                        {new Date(item.createdAt).toLocaleString()}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => copyToClipboard(item.content)}
                      >
                        Copy
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => deleteItem(item.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                  <div className="bg-secondary p-3 rounded-lg">
                    <pre className="text-sm whitespace-pre-wrap max-h-32 overflow-auto">
                      {item.content.slice(0, 200)}
                      {item.content.length > 200 && '...'}
                    </pre>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
};

export default SavedItemsDialog;
