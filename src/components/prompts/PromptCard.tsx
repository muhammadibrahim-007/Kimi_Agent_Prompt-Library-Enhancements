import { useState } from 'react';
import type { Prompt } from '@/types/prompt';
import { AI_PLATFORMS } from '@/types/prompt';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Rating } from '@/components/ui/Rating';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Star,
  Copy,
  MoreVertical,
  Edit2,
  Trash2,
  Clock,
  Check,
  X,
  Bot,
} from 'lucide-react';

interface PromptCardProps {
  prompt: Prompt;
  onDelete: (id: string) => void;
  onEdit: (prompt: Prompt) => void;
  onToggleFavorite: (id: string) => void;
  onCopy: (content: string) => void;
  /** invoked when user rates the prompt (1-5 stars) */
  onRate?: (id: string, stars: number) => void;
}

export function PromptCard({
  prompt,
  onDelete,
  onEdit,
  onToggleFavorite,
  onCopy,
  onRate,
}: PromptCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(prompt.content);
    setCopied(true);
    onCopy(prompt.content);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDelete = () => {
    onDelete(prompt.id);
    setShowDeleteDialog(false);
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const contentPreview = prompt.content.slice(0, 150);
  const hasMoreContent = prompt.content.length > 150;

  // Get AI platform info
  const aiInfo = AI_PLATFORMS.find(ai => ai.value === prompt.aiPlatform) || AI_PLATFORMS[AI_PLATFORMS.length - 1];

  return (
    <>
      <div className="group relative bg-slate-900/50 border border-slate-800 rounded-xl p-5 hover:border-slate-600 hover:bg-slate-800/50 transition-all duration-300 ease-out">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex-1 pr-8">
            <div className="flex items-center gap-2 mb-1.5">
              <h3 className="font-semibold text-slate-100 text-lg leading-tight">
                {prompt.title}
              </h3>
            </div>
            {/* AI Platform Badge */}
            <div 
              className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium border"
              style={{ 
                backgroundColor: `${aiInfo.color}20`,
                borderColor: `${aiInfo.color}40`,
                color: aiInfo.color 
              }}
            >
              <Bot className="h-3 w-3" />
              {aiInfo.label}
            </div>
          </div>
          <div className="absolute top-4 right-4 flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-slate-400 hover:text-amber-400 hover:bg-amber-400/10 transition-colors"
              onClick={() => onToggleFavorite(prompt.id)}
            >
              <Star
                className={`h-4 w-4 transition-all duration-200 ${
                  prompt.isFavorite
                    ? 'fill-amber-400 text-amber-400'
                    : 'group-hover:text-slate-300'
                }`}
              />
            </Button>
          </div>
        </div>

        {/* Content */}
        <div className="mb-4">
          <p className="text-slate-400 text-sm leading-relaxed whitespace-pre-wrap">
            {isExpanded ? prompt.content : contentPreview}
            {!isExpanded && hasMoreContent && '...'}
          </p>
          {hasMoreContent && (
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="text-indigo-400 text-xs mt-2 hover:text-indigo-300 transition-colors font-medium"
            >
              {isExpanded ? 'Show less' : 'Read more'}
            </button>
          )}
        </div>

        {/* Tags */}
        {prompt.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-4">
            {prompt.tags.map((tag) => (
              <Badge
                key={tag}
                variant="secondary"
                className="bg-slate-800 text-slate-300 hover:bg-slate-700 border-0 text-xs"
              >
                #{tag}
              </Badge>
            ))}
          </div>
        )}

        {/* Footer */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pt-3 border-t border-slate-800/50">
          <div className="flex items-center gap-1.5 text-slate-500 text-xs mb-1 sm:mb-0">
            <Clock className="h-3 w-3" />
            <span>{formatDate(prompt.updatedAt)}</span>
          </div>

          {/* rating section: show stars and count, interactive if handler passed */}
          {onRate && (
            <div className="flex items-center gap-1 sm:order-first sm:mr-4">
              <Rating
                value={prompt.userRating || prompt.ratingAvg || 0}
                onChange={(stars) => onRate(prompt.id, stars)}
              />
              <span className="text-xs text-slate-400">
                {prompt.ratingCount ? `(${prompt.ratingCount})` : 'No ratings'}
              </span>
            </div>
          )}

          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              className="h-8 px-2.5 text-slate-400 hover:text-emerald-400 hover:bg-emerald-400/10 transition-all duration-200"
              onClick={handleCopy}
            >
              {copied ? (
                <Check className="h-4 w-4 text-emerald-400" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
              <span className="ml-1.5 text-xs">{copied ? 'Copied' : 'Copy'}</span>
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-slate-400 hover:text-slate-200 hover:bg-slate-700 transition-colors"
                >
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="w-40 bg-slate-900 border-slate-700"
              >
                <DropdownMenuItem
                  onClick={() => onEdit(prompt)}
                  className="text-slate-300 focus:text-slate-100 focus:bg-slate-800 cursor-pointer"
                >
                  <Edit2 className="h-4 w-4 mr-2" />
                  Edit
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => setShowDeleteDialog(true)}
                  className="text-red-400 focus:text-red-300 focus:bg-red-950/30 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent className="bg-slate-900 border-slate-700 text-slate-100 max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-lg font-semibold text-slate-100">
              Delete Prompt
            </DialogTitle>
            <DialogDescription className="text-slate-400">
              Are you sure you want to delete "{prompt.title}"? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-3 mt-4">
            <Button
              variant="outline"
              onClick={() => setShowDeleteDialog(false)}
              className="border-slate-600 text-slate-300 hover:bg-slate-800 hover:text-slate-100"
            >
              <X className="h-4 w-4 mr-1.5" />
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              <Trash2 className="h-4 w-4 mr-1.5" />
              Delete
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
