import { useState, useEffect, useCallback } from 'react';
import type { Prompt, PromptFormData, AIPlatform } from '@/types/prompt';
import mammoth from 'mammoth';

const STORAGE_KEY = 'prompt-library-data';

// Extract text from PDF using pdf.js
async function extractPdfText(file: File): Promise<string> {
  const pdfjsLib = await import('pdfjs-dist');
  pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;
  
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  
  let fullText = '';
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const textContent = await page.getTextContent();
    const pageText = textContent.items.map((item: any) => item.str).join(' ');
    fullText += pageText + '\n';
  }
  
  return fullText.trim();
}

// Extract text from DOCX using mammoth
async function extractDocxText(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();
  const result = await mammoth.extractRawText({ arrayBuffer });
  return result.value.trim();
}

// Extract text from various file types
export async function extractTextFromFile(file: File): Promise<{ title: string; content: string } | null> {
  const extension = file.name.split('.').pop()?.toLowerCase();
  const title = file.name.replace(/\.[^/.]+$/, ''); // Remove extension
  
  try {
    switch (extension) {
      case 'json':
        return null; // JSON is handled separately
        
      case 'txt':
      case 'md':
      case 'text':
        const textContent = await file.text();
        return { title, content: textContent.trim() };
        
      case 'pdf':
        const pdfContent = await extractPdfText(file);
        return { title, content: pdfContent };
        
      case 'docx':
      case 'doc':
        const docxContent = await extractDocxText(file);
        return { title, content: docxContent };
        
      default:
        // Try to read as text for unknown formats
        const fallbackContent = await file.text();
        if (fallbackContent && fallbackContent.length > 0) {
          return { title, content: fallbackContent.trim() };
        }
        return null;
    }
  } catch (error) {
    console.error('Failed to extract text from file:', error);
    return null;
  }
}

export function usePrompts() {
  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as Prompt[];
        // ensure rating fields have sensible defaults
        const withRatings = parsed.map((p) => ({
          ratingCount: p.ratingCount ?? 0,
          ratingSum: p.ratingSum ?? 0,
          ratingAvg: p.ratingAvg ?? 0,
          userRating: p.userRating ?? 0,
          ...p,
        }));
        setPrompts(withRatings);
      }
    } catch (error) {
      console.error('Failed to load prompts from localStorage:', error);
    }
    setIsLoaded(true);
  }, []);

  // Save to localStorage whenever prompts change
  useEffect(() => {
    if (isLoaded) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(prompts));
      } catch (error) {
        console.error('Failed to save prompts to localStorage:', error);
      }
    }
  }, [prompts, isLoaded]);

  const addPrompt = useCallback((data: PromptFormData) => {
    const now = Date.now();
    const newPrompt: Prompt = {
      id: crypto.randomUUID(),
      title: data.title.trim(),
      content: data.content.trim(),
      tags: data.tags.map(tag => tag.trim().toLowerCase()).filter(Boolean),
      aiPlatform: data.aiPlatform || 'other',
      isFavorite: false,
      createdAt: now,
      updatedAt: now,
      // rating defaults
      ratingCount: 0,
      ratingSum: 0,
      ratingAvg: 0,
      userRating: 0,
    };
    setPrompts(prev => [newPrompt, ...prev]);
    return newPrompt;
  }, []);

  const updatePrompt = useCallback((id: string, data: PromptFormData) => {
    setPrompts(prev =>
      prev.map(prompt =>
        prompt.id === id
          ? {
              ...prompt,
              title: data.title.trim(),
              content: data.content.trim(),
              tags: data.tags.map(tag => tag.trim().toLowerCase()).filter(Boolean),
              aiPlatform: data.aiPlatform,
              updatedAt: Date.now(),
            }
          : prompt
      )
    );
  }, []);

  const deletePrompt = useCallback((id: string) => {
    setPrompts(prev => prev.filter(prompt => prompt.id !== id));
  }, []);

  const toggleFavorite = useCallback((id: string) => {
    setPrompts(prev =>
      prev.map(prompt =>
        prompt.id === id
          ? { ...prompt, isFavorite: !prompt.isFavorite }
          : prompt
      )
    );
  }, []);

  // update or set a rating for a prompt from the current user
  const ratePrompt = useCallback((id: string, stars: number) => {
    if (stars < 1 || stars > 5) return;
    setPrompts(prev =>
      prev.map((prompt) => {
        if (prompt.id !== id) return prompt;
        const prevUser = prompt.userRating || 0;
        const prevCount = prompt.ratingCount || 0;
        const prevSum = prompt.ratingSum || 0;
        let newCount = prevCount;
        let newSum = prevSum;
        if (prevUser === 0) {
          // first-time rating
          newCount = prevCount + 1;
          newSum = prevSum + stars;
        } else {
          // changed existing rating
          newSum = prevSum + (stars - prevUser);
        }
        const avg = newCount > 0 ? newSum / newCount : 0;
        return {
          ...prompt,
          userRating: stars,
          ratingCount: newCount,
          ratingSum: newSum,
          ratingAvg: avg,
          updatedAt: Date.now(),
        };
      })
    );
  }, []);

  const exportPrompts = useCallback(() => {
    const dataStr = JSON.stringify(prompts, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `prompts-backup-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, [prompts]);

  // Import JSON backup
  const importPrompts = useCallback((jsonString: string) => {
    try {
      const imported = JSON.parse(jsonString) as Prompt[];
      if (Array.isArray(imported)) {
        setPrompts(prev => {
          const existingIds = new Set(prev.map(p => p.id));
          const newPrompts = imported.filter(p => !existingIds.has(p.id));
          return [...newPrompts, ...prev];
        });
        return { success: true, count: imported.length };
      }
      return { success: false, count: 0 };
    } catch (error) {
      console.error('Failed to import prompts:', error);
      return { success: false, count: 0 };
    }
  }, []);

  // Import from extracted text
  const importFromText = useCallback((title: string, content: string, aiPlatform: AIPlatform = 'other') => {
    const now = Date.now();
    const newPrompt: Prompt = {
      id: crypto.randomUUID(),
      title: title.trim() || 'Untitled',
      content: content.trim(),
      tags: [],
      aiPlatform,
      isFavorite: false,
      createdAt: now,
      updatedAt: now,
      ratingCount: 0,
      ratingSum: 0,
      ratingAvg: 0,
      userRating: 0,
    };
    setPrompts(prev => [newPrompt, ...prev]);
    return newPrompt;
  }, []);

  return {
    prompts,
    isLoaded,
    addPrompt,
    updatePrompt,
    deletePrompt,
    toggleFavorite,
    ratePrompt,
    exportPrompts,
    importPrompts,
    importFromText,
  };
}
