import type { Prompt } from '@/types/prompt';
import { FileText, Star, Bot } from 'lucide-react';

interface StatsProps {
  prompts: Prompt[];
}

export function Stats({ prompts }: StatsProps) {
  const totalPrompts = prompts.length;
  const favoriteCount = prompts.filter(p => p.isFavorite).length;
  const uniqueAIs = new Set(prompts.map(p => p.aiPlatform)).size;

  // compute average rating across all rated prompts (ignore zero-count)
  const ratedPrompts = prompts.filter(p => p.ratingCount && p.ratingCount > 0);
  const averageRating =
    ratedPrompts.length > 0
      ? ratedPrompts.reduce((sum, p) => sum + (p.ratingAvg || 0), 0) / ratedPrompts.length
      : 0;

  const stats = [
    {
      label: 'Total Prompts',
      value: totalPrompts,
      icon: FileText,
      color: 'text-indigo-400',
      bgColor: 'bg-indigo-500/10',
    },
    {
      label: 'Favorites',
      value: favoriteCount,
      icon: Star,
      color: 'text-amber-400',
      bgColor: 'bg-amber-500/10',
    },
    {
      label: 'AI Platforms',
      value: uniqueAIs,
      icon: Bot,
      color: 'text-emerald-400',
      bgColor: 'bg-emerald-500/10',
    },
    {
      label: 'Avg. Rating',
      value: averageRating.toFixed(1),
      icon: Star,
      color: 'text-amber-400',
      bgColor: 'bg-amber-500/10',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="bg-slate-900/50 border border-slate-800 rounded-xl p-3 sm:p-4 hover:border-slate-700 transition-colors"
        >
          <div className="flex items-center gap-2 sm:gap-3">
            <div className={`w-8 h-8 sm:w-10 sm:h-10 ${stat.bgColor} rounded-lg flex items-center justify-center`}>
              <stat.icon className={`h-4 w-4 sm:h-5 sm:w-5 ${stat.color}`} />
            </div>
            <div>
              <p className="text-xl sm:text-2xl font-bold text-slate-100">{stat.value}</p>
              <p className="text-xs text-slate-500">{stat.label}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
