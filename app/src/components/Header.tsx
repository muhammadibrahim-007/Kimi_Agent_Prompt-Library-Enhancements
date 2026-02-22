import { Sparkles, Download, Upload, Github, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useState, useRef } from 'react';
import { AI_PLATFORMS, type AIPlatform } from '@/types/prompt';
import { extractTextFromFile } from '@/hooks/usePrompts';

interface HeaderProps {
  onExport: () => void;
  onImportJson: (json: string) => { success: boolean; count: number };
  onImportText: (title: string, content: string, aiPlatform: AIPlatform) => void;
}

export function Header({ onExport, onImportJson, onImportText }: HeaderProps) {
  const [showImportDialog, setShowImportDialog] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const [importSuccess, setImportSuccess] = useState<string | null>(null);
  const [selectedAI, setSelectedAI] = useState<AIPlatform>('other');
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsProcessing(true);
    setImportError(null);
    setImportSuccess(null);

    try {
      const extension = file.name.split('.').pop()?.toLowerCase();
      
      // Handle JSON files (backup import)
      if (extension === 'json') {
        const text = await file.text();
        const result = onImportJson(text);
        if (result.success) {
          setImportSuccess(`Successfully imported ${result.count} prompt(s) from backup`);
          setTimeout(() => {
            setShowImportDialog(false);
            setImportSuccess(null);
          }, 2000);
        } else {
          setImportError('Invalid JSON file format. Please select a valid prompts backup file.');
        }
        setIsProcessing(false);
        return;
      }

      // Handle other file types (PDF, DOCX, TXT, etc.)
      const extracted = await extractTextFromFile(file);
      
      if (extracted && extracted.content.trim().length > 0) {
        onImportText(extracted.title, extracted.content, selectedAI);
        setImportSuccess(`Successfully imported "${extracted.title}"`);
        setTimeout(() => {
          setShowImportDialog(false);
          setImportSuccess(null);
        }, 2000);
      } else {
        setImportError('Could not extract text from this file. Please try a different file format.');
      }
    } catch (error) {
      console.error('Import error:', error);
      setImportError('Failed to process file. Please try again.');
    } finally {
      setIsProcessing(false);
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const getAcceptedFileTypes = () => {
    return '.json,.txt,.md,.pdf,.docx,.doc,.text';
  };

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-slate-800 bg-slate-950/80 backdrop-blur-xl">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-100 tracking-tight">
                Prompt Library
              </h1>
              <p className="text-xs text-slate-500 hidden sm:block">
                Save & organize your AI prompts
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowImportDialog(true)}
              className="text-slate-400 hover:text-slate-100 hover:bg-slate-800 hidden sm:flex"
            >
              <Upload className="h-4 w-4 mr-2" />
              Import
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={onExport}
              className="text-slate-400 hover:text-slate-100 hover:bg-slate-800 hidden sm:flex"
            >
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
            <div className="h-4 w-px bg-slate-800 hidden sm:block" />
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded-md transition-colors"
            >
              <Github className="h-5 w-5" />
            </a>
          </div>
        </div>
      </header>

      {/* Import Dialog */}
      <Dialog open={showImportDialog} onOpenChange={setShowImportDialog}>
        <DialogContent className="bg-slate-900 border-slate-700 text-slate-100 max-w-md">
          <DialogHeader>
            <DialogTitle className="text-lg font-semibold text-slate-100">
              Import Prompts
            </DialogTitle>
            <DialogDescription className="text-slate-400">
              Import from backup (JSON) or extract text from PDF, Word, or text files.
            </DialogDescription>
          </DialogHeader>
          
          <div className="mt-4 space-y-4">
            {/* AI Platform Selection */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-300">
                AI Platform (for text files)
              </label>
              <Select value={selectedAI} onValueChange={(v) => setSelectedAI(v as AIPlatform)}>
                <SelectTrigger className="bg-slate-800 border-slate-700 text-slate-100">
                  <SelectValue placeholder="Select AI platform" />
                </SelectTrigger>
                <SelectContent className="bg-slate-800 border-slate-700">
                  {AI_PLATFORMS.map((ai) => (
                    <SelectItem 
                      key={ai.value} 
                      value={ai.value}
                      className="text-slate-100 focus:bg-slate-700 focus:text-slate-100"
                    >
                      <div className="flex items-center gap-2">
                        <span 
                          className="w-2 h-2 rounded-full" 
                          style={{ backgroundColor: ai.color }}
                        />
                        {ai.label}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-slate-500">
                This AI will be assigned to prompts imported from text files
              </p>
            </div>

            {/* File Upload */}
            <input
              type="file"
              accept={getAcceptedFileTypes()}
              ref={fileInputRef}
              onChange={handleFileSelect}
              className="hidden"
            />
            <Button
              variant="outline"
              onClick={() => fileInputRef.current?.click()}
              disabled={isProcessing}
              className="w-full h-24 border-dashed border-2 border-slate-600 hover:border-indigo-500 hover:bg-indigo-500/5 text-slate-400 hover:text-indigo-400 transition-all disabled:opacity-50"
            >
              {isProcessing ? (
                <div className="flex flex-col items-center gap-2">
                  <div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                  <span>Processing file...</span>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2">
                  <FileText className="h-6 w-6" />
                  <span>Click to select file</span>
                  <span className="text-xs text-slate-500">
                    Supports: JSON, PDF, DOCX, TXT, MD
                  </span>
                </div>
              )}
            </Button>
            
            {importError && (
              <p className="text-sm text-red-400 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 bg-red-400 rounded-full" />
                {importError}
              </p>
            )}
            
            {importSuccess && (
              <p className="text-sm text-emerald-400 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full" />
                {importSuccess}
              </p>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
