import { useState, useMemo } from 'react';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from '@/components/ui/dialog';
import { usePrompts } from '@/hooks/usePrompts';
import { useToast } from '@/hooks/useToast';
import type { Prompt, PromptFormData, AIPlatform } from '@/types/prompt';
import { Header } from '@/components/Header';
import { Stats } from '@/components/Stats';
import { PromptForm } from '@/components/prompts/PromptForm';
import { PromptCard } from '@/components/prompts/PromptCard';
import { SearchBar } from '@/components/prompts/SearchBar';
import { EmptyState } from '@/components/prompts/EmptyState';
import { ToastContainer } from '@/components/ui/Toast';
import './App.css';

function App() {
  const { prompts, isLoaded, addPrompt, updatePrompt, deletePrompt, toggleFavorite, ratePrompt, exportPrompts, importPrompts, importFromText } = usePrompts();
  const { toasts, showToast, removeToast } = useToast();
  
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingPrompt, setEditingPrompt] = useState<Prompt | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterFavorites, setFilterFavorites] = useState(false);
  const [filterAI, setFilterAI] = useState<AIPlatform | null>(null);
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'alphabetical' | 'rating'>('newest');

  // Filter and sort prompts
  const filteredPrompts = useMemo(() => {
    let result = [...prompts];

    // Search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (p) =>
          p.title.toLowerCase().includes(query) ||
          p.content.toLowerCase().includes(query) ||
          p.tags.some((t) => t.includes(query))
      );
    }

    // Favorites filter
    if (filterFavorites) {
      result = result.filter((p) => p.isFavorite);
    }

    // AI Platform filter
    if (filterAI) {
      result = result.filter((p) => p.aiPlatform === filterAI);
    }

    // Sort
    result.sort((a, b) => {
      switch (sortBy) {
        case 'newest':
          return b.updatedAt - a.updatedAt;
        case 'oldest':
          return a.updatedAt - b.updatedAt;
        case 'alphabetical':
          return a.title.localeCompare(b.title);
        case 'rating':
          return (b.ratingAvg || 0) - (a.ratingAvg || 0);
        default:
          return 0;
      }
    });

    return result;
  }, [prompts, searchQuery, filterFavorites, filterAI, sortBy]);

  const handleSubmit = (data: PromptFormData) => {
    if (editingPrompt) {
      updatePrompt(editingPrompt.id, data);
      showToast('Prompt updated successfully', 'success');
    } else {
      addPrompt(data);
      showToast('Prompt saved successfully', 'success');
    }
    setIsFormOpen(false);
    setEditingPrompt(null);
  };

  const handleEdit = (prompt: Prompt) => {
    setEditingPrompt(prompt);
    setIsFormOpen(true);
  };

  const handleDelete = (id: string) => {
    deletePrompt(id);
    showToast('Prompt deleted', 'info');
  };

  const handleCopy = () => {
    showToast('Copied to clipboard', 'success');
  };

  const handleCancel = () => {
    setIsFormOpen(false);
    setEditingPrompt(null);
  };

  const handleImportJson = (json: string) => {
    const result = importPrompts(json);
    if (result.success) {
      showToast(`Imported ${result.count} prompt(s)`, 'success');
    } else {
      showToast('Failed to import prompts', 'error');
    }
    return result;
  };

  const handleImportText = (title: string, content: string, aiPlatform: AIPlatform) => {
    importFromText(title, content, aiPlatform);
    showToast(`Imported "${title}"`, 'success');
  };

  const hasActiveFilters = Boolean(searchQuery) || filterFavorites || filterAI !== null;

  const clearAllFilters = () => {
    setSearchQuery('');
    setFilterFavorites(false);
    setFilterAI(null);
  };

  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          <span className="text-slate-400">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950">
      <Header 
        onExport={exportPrompts} 
        onImportJson={handleImportJson}
        onImportText={handleImportText}
      />

      <main className="container mx-auto px-4 py-6 sm:py-8 max-w-5xl">
        {/* Stats */}
        <div className="mb-6 sm:mb-8">
          <Stats prompts={prompts} />
        </div>

        {/* Search and Add */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="flex-1">
            <SearchBar
              value={searchQuery}
              onChange={setSearchQuery}
              filterFavorites={filterFavorites}
              onFilterFavoritesChange={setFilterFavorites}
              filterAI={filterAI}
              onFilterAIChange={setFilterAI}
              sortBy={sortBy}
              onSortChange={setSortBy}
            />
          </div>
          <Button
            onClick={() => setIsFormOpen(true)}
            className="bg-indigo-600 hover:bg-indigo-500 text-white transition-all duration-200 hover:scale-105 shadow-lg shadow-indigo-600/20"
          >
            <Plus className="h-4 w-4 mr-2" />
            New Prompt
          </Button>
        </div>

        {/* Prompts List */}
        {filteredPrompts.length > 0 ? (
          <div className="grid gap-4">
            {filteredPrompts.map((prompt) => (
              <PromptCard
                key={prompt.id}
                prompt={prompt}
                onDelete={handleDelete}
                onEdit={handleEdit}
                onToggleFavorite={toggleFavorite}
                onCopy={handleCopy}
                onRate={ratePrompt}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            onAddClick={() => setIsFormOpen(true)}
            hasFilters={hasActiveFilters}
            onClearFilters={clearAllFilters}
          />
        )}
      </main>

      {/* Form Dialog */}
      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="bg-slate-900 border-slate-700 text-slate-100 max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogTitle className="sr-only">
            {editingPrompt ? 'Edit Prompt' : 'New Prompt'}
          </DialogTitle>
          <PromptForm
            editingPrompt={editingPrompt}
            onSubmit={handleSubmit}
            onCancel={handleCancel}
          />
        </DialogContent>
      </Dialog>

      {/* Toast Notifications */}
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </div>
  );
}

export default App;
