import { FileText, Plus, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface EmptyStateProps {
  onAddClick: () => void;
  hasFilters?: boolean;
  onClearFilters?: () => void;
}

export function EmptyState({ onAddClick, hasFilters, onClearFilters }: EmptyStateProps) {
  if (hasFilters) {
    return (
      <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
        <div className="w-16 h-16 bg-slate-800/50 rounded-full flex items-center justify-center mb-4">
          <FileText className="h-8 w-8 text-slate-500" />
        </div>
        <h3 className="text-lg font-medium text-slate-300 mb-2">
          No prompts found
        </h3>
        <p className="text-slate-500 text-sm max-w-sm mb-4">
          No prompts match your current filters. Try adjusting your search or filters.
        </p>
        <Button
          variant="outline"
          onClick={onClearFilters}
          className="border-slate-600 text-slate-300 hover:bg-slate-800 hover:text-slate-100"
        >
          Clear filters
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <div className="relative mb-6">
        <div className="w-20 h-20 bg-gradient-to-br from-indigo-500/20 to-purple-500/20 rounded-2xl flex items-center justify-center">
          <Sparkles className="h-10 w-10 text-indigo-400" />
        </div>
        <div className="absolute -top-1 -right-1 w-6 h-6 bg-emerald-500/20 rounded-full flex items-center justify-center">
          <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
        </div>
      </div>
      
      <h3 className="text-xl font-semibold text-slate-100 mb-2">
        No prompts yet
      </h3>
      <p className="text-slate-400 text-sm max-w-sm mb-6 leading-relaxed">
        Start building your prompt library. Save your favorite AI prompts for quick access anytime.
      </p>
      
      <Button
        onClick={onAddClick}
        className="bg-indigo-600 hover:bg-indigo-500 text-white transition-all duration-200 hover:scale-105"
      >
        <Plus className="h-4 w-4 mr-2" />
        Add your first prompt
      </Button>
    </div>
  );
}
