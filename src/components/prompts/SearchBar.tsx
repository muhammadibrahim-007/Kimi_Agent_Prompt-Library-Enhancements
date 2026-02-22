import { Search, X, SlidersHorizontal } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuCheckboxItem,
  DropdownMenuSeparator,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { AI_PLATFORMS, type AIPlatform } from '@/types/prompt';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  filterFavorites: boolean;
  onFilterFavoritesChange: (value: boolean) => void;
  filterAI: AIPlatform | null;
  onFilterAIChange: (value: AIPlatform | null) => void;
  sortBy: 'newest' | 'oldest' | 'alphabetical' | 'rating';
  onSortChange: (value: 'newest' | 'oldest' | 'alphabetical' | 'rating') => void;
}

export function SearchBar({
  value,
  onChange,
  filterFavorites,
  onFilterFavoritesChange,
  filterAI,
  onFilterAIChange,
  sortBy,
  onSortChange,
}: SearchBarProps) {
  const hasActiveFilters = filterFavorites || filterAI !== null;

  return (
    <div className="flex gap-2">
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
        <Input
          placeholder="Search prompts..."
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="pl-10 pr-10 bg-slate-900/50 border-slate-700 text-slate-100 placeholder:text-slate-500 focus:border-indigo-500 focus:ring-indigo-500/20 transition-all"
        />
        {value && (
          <button
            onClick={() => onChange('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="outline"
            className={`border-slate-600 hover:bg-slate-800 transition-colors ${
              hasActiveFilters 
                ? 'text-indigo-400 border-indigo-500/50 bg-indigo-500/10' 
                : 'text-slate-300 hover:text-slate-100'
            }`}
          >
            <SlidersHorizontal className="h-4 w-4 mr-2" />
            Filter
            {hasActiveFilters && (
              <span className="ml-1.5 w-2 h-2 bg-indigo-400 rounded-full" />
            )}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-52 bg-slate-900 border-slate-700">
          <DropdownMenuLabel className="text-slate-400 text-xs font-medium">
            Filters
          </DropdownMenuLabel>
          
          <DropdownMenuCheckboxItem
            checked={filterFavorites}
            onCheckedChange={onFilterFavoritesChange}
            className="text-slate-300 focus:text-slate-100 focus:bg-slate-800"
          >
            Favorites only
          </DropdownMenuCheckboxItem>

          <DropdownMenuSeparator className="bg-slate-800" />
          
          <DropdownMenuLabel className="text-slate-400 text-xs font-medium">
            AI Platform
          </DropdownMenuLabel>
          
          <DropdownMenuCheckboxItem
            checked={filterAI === null}
            onCheckedChange={() => onFilterAIChange(null)}
            className="text-slate-300 focus:text-slate-100 focus:bg-slate-800"
          >
            All platforms
          </DropdownMenuCheckboxItem>
          
          {AI_PLATFORMS.map((ai) => (
            <DropdownMenuCheckboxItem
              key={ai.value}
              checked={filterAI === ai.value}
              onCheckedChange={() => onFilterAIChange(ai.value)}
              className="text-slate-300 focus:text-slate-100 focus:bg-slate-800"
            >
              <div className="flex items-center gap-2">
                <span 
                  className="w-2 h-2 rounded-full" 
                  style={{ backgroundColor: ai.color }}
                />
                {ai.label}
              </div>
            </DropdownMenuCheckboxItem>
          ))}

          <DropdownMenuSeparator className="bg-slate-800" />
          
          <DropdownMenuLabel className="text-slate-400 text-xs font-medium">
            Sort by
          </DropdownMenuLabel>
          
          <DropdownMenuCheckboxItem
            checked={sortBy === 'newest'}
            onCheckedChange={() => onSortChange('newest')}
            className="text-slate-300 focus:text-slate-100 focus:bg-slate-800"
          >
            Newest first
          </DropdownMenuCheckboxItem>
          <DropdownMenuCheckboxItem
            checked={sortBy === 'oldest'}
            onCheckedChange={() => onSortChange('oldest')}
            className="text-slate-300 focus:text-slate-100 focus:bg-slate-800"
          >
            Oldest first
          </DropdownMenuCheckboxItem>
          <DropdownMenuCheckboxItem
            checked={sortBy === 'alphabetical'}
            onCheckedChange={() => onSortChange('alphabetical')}
            className="text-slate-300 focus:text-slate-100 focus:bg-slate-800"
          >
            Alphabetical
          </DropdownMenuCheckboxItem>
          <DropdownMenuCheckboxItem
            checked={sortBy === 'rating'}
            onCheckedChange={() => onSortChange('rating')}
            className="text-slate-300 focus:text-slate-100 focus:bg-slate-800"
          >
            Rating (high → low)
          </DropdownMenuCheckboxItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
