import { useState, useEffect } from 'react';
import type { Prompt, PromptFormData } from '@/types/prompt';
import { AI_PLATFORMS } from '@/types/prompt';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { X, Plus, Save, Sparkles, Bot } from 'lucide-react';

interface PromptFormProps {
  editingPrompt?: Prompt | null;
  onSubmit: (data: PromptFormData) => void;
  onCancel: () => void;
}

export function PromptForm({ editingPrompt, onSubmit, onCancel }: PromptFormProps) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [aiPlatform, setAiPlatform] = useState<string>('other');

  // Populate form when editing
  useEffect(() => {
    if (editingPrompt) {
      setTitle(editingPrompt.title);
      setContent(editingPrompt.content);
      setTags(editingPrompt.tags);
      setAiPlatform(editingPrompt.aiPlatform);
    } else {
      setTitle('');
      setContent('');
      setTags([]);
      setAiPlatform('other');
    }
  }, [editingPrompt]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;

    onSubmit({
      title: title.trim(),
      content: content.trim(),
      tags,
      aiPlatform: aiPlatform as any,
    });

    if (!editingPrompt) {
      // Reset form only when adding new
      setTitle('');
      setContent('');
      setTags([]);
      setAiPlatform('other');
    }
  };

  const handleAddTag = () => {
    const trimmed = tagInput.trim().toLowerCase();
    if (trimmed && !tags.includes(trimmed) && tags.length < 5) {
      setTags([...tags, trimmed]);
      setTagInput('');
    }
  };

  const handleTagKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddTag();
    }
  };

  const removeTag = (tagToRemove: string) => {
    setTags(tags.filter(tag => tag !== tagToRemove));
  };

  const charCount = content.length;
  const isValid = title.trim().length > 0 && content.trim().length > 0;

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex items-center gap-2 mb-4">
        <div className="p-2 bg-indigo-500/10 rounded-lg">
          <Sparkles className="h-5 w-5 text-indigo-400" />
        </div>
        <h2 className="text-xl font-semibold text-slate-100">
          {editingPrompt ? 'Edit Prompt' : 'New Prompt'}
        </h2>
      </div>

      {/* Title Input */}
      <div className="space-y-2">
        <Label htmlFor="title" className="text-slate-300 text-sm font-medium">
          Title
        </Label>
        <Input
          id="title"
          placeholder="Enter a descriptive title..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="bg-slate-900/50 border-slate-700 text-slate-100 placeholder:text-slate-500 focus:border-indigo-500 focus:ring-indigo-500/20 transition-all"
        />
      </div>

      {/* AI Platform Selection */}
      <div className="space-y-2">
        <Label htmlFor="ai-platform" className="text-slate-300 text-sm font-medium flex items-center gap-2">
          <Bot className="h-4 w-4" />
          AI Platform
        </Label>
        <Select value={aiPlatform} onValueChange={setAiPlatform}>
          <SelectTrigger 
            id="ai-platform"
            className="bg-slate-900/50 border-slate-700 text-slate-100 focus:border-indigo-500 focus:ring-indigo-500/20"
          >
            <SelectValue placeholder="Select AI platform" />
          </SelectTrigger>
          <SelectContent className="bg-slate-900 border-slate-700">
            {AI_PLATFORMS.map((ai) => (
              <SelectItem 
                key={ai.value} 
                value={ai.value}
                className="text-slate-100 focus:bg-slate-800 focus:text-slate-100"
              >
                <div className="flex items-center gap-2">
                  <span 
                    className="w-2.5 h-2.5 rounded-full" 
                    style={{ backgroundColor: ai.color }}
                  />
                  {ai.label}
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Content Textarea */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="content" className="text-slate-300 text-sm font-medium">
            Content
          </Label>
          <span
            className={`text-xs ${
              charCount > 1000 ? 'text-amber-400' : 'text-slate-500'
            }`}
          >
            {charCount} chars
          </span>
        </div>
        <Textarea
          id="content"
          placeholder="Write your prompt here..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={6}
          className="bg-slate-900/50 border-slate-700 text-slate-100 placeholder:text-slate-500 focus:border-indigo-500 focus:ring-indigo-500/20 resize-none transition-all"
        />
      </div>

      {/* Tags Input */}
      <div className="space-y-2">
        <Label htmlFor="tags" className="text-slate-300 text-sm font-medium">
          Tags <span className="text-slate-500">(max 5)</span>
        </Label>
        <div className="flex gap-2">
          <Input
            id="tags"
            placeholder="Add a tag..."
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={handleTagKeyDown}
            disabled={tags.length >= 5}
            className="bg-slate-900/50 border-slate-700 text-slate-100 placeholder:text-slate-500 focus:border-indigo-500 focus:ring-indigo-500/20 transition-all disabled:opacity-50"
          />
          <Button
            type="button"
            variant="outline"
            onClick={handleAddTag}
            disabled={!tagInput.trim() || tags.length >= 5}
            className="border-slate-600 text-slate-300 hover:bg-slate-800 hover:text-slate-100 disabled:opacity-50"
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>
        {tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-2">
            {tags.map((tag) => (
              <Badge
                key={tag}
                variant="secondary"
                className="bg-indigo-500/10 text-indigo-300 hover:bg-indigo-500/20 border border-indigo-500/20 cursor-pointer transition-colors"
                onClick={() => removeTag(tag)}
              >
                #{tag}
                <X className="h-3 w-3 ml-1" />
              </Badge>
            ))}
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          className="border-slate-600 text-slate-300 hover:bg-slate-800 hover:text-slate-100"
        >
          <X className="h-4 w-4 mr-1.5" />
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={!isValid}
          className="bg-indigo-600 hover:bg-indigo-500 text-white disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
        >
          <Save className="h-4 w-4 mr-1.5" />
          {editingPrompt ? 'Update' : 'Save'} Prompt
        </Button>
      </div>
    </form>
  );
}
