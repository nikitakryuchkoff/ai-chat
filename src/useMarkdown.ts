import { useEffect, useState, useRef, useCallback } from 'react';
import MarkdownWorker from './markdown.worker?worker';

class LRUCache<K, V> {
  private cache = new Map<K, V>();
  private maxSize: number;

  constructor(maxSize: number) {
    this.maxSize = maxSize;
  }

  get(key: K): V | undefined {
    const value = this.cache.get(key);
    if (value !== undefined) {
      this.cache.delete(key);
      this.cache.set(key, value);
    }
    return value;
  }

  set(key: K, value: V): void {
    if (this.cache.has(key)) {
      this.cache.delete(key);
    } else if (this.cache.size >= this.maxSize) {
      const firstKey = this.cache.keys().next().value;
      if (firstKey !== undefined) this.cache.delete(firstKey);
    }
    this.cache.set(key, value);
  }
}

const markdownCache = new LRUCache<string, string>(500);
let sharedWorker: Worker | null = null;
const pendingRequests = new Map<string, (html: string) => void>();

function getWorker(): Worker {
  if (!sharedWorker) {
    sharedWorker = new MarkdownWorker();
    sharedWorker.onmessage = (e: MessageEvent) => {
      const { type, id, html } = e.data;
      if (type === 'result') {
        pendingRequests.get(id)?.(html);
        pendingRequests.delete(id);
      }
    };
  }
  return sharedWorker;
}

function getCacheKey(content: string): string {
  const len = content.length;
  return len < 100 ? content : `${len}:${content.slice(0, 50)}:${content.slice(-50)}`;
}

async function parseMarkdownInWorker(content: string): Promise<string> {
  const cacheKey = getCacheKey(content);
  const cached = markdownCache.get(cacheKey);
  if (cached) return cached;

  return new Promise((resolve) => {
    const id = `${Date.now()}_${Math.random().toString(36).slice(2)}`;
    pendingRequests.set(id, (html) => {
      markdownCache.set(cacheKey, html);
      resolve(html);
    });
    getWorker().postMessage({ type: 'parse', id, content });
  });
}

function parseInlineMarkdown(content: string): string {
  return content
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/__(.+?)__/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/_(.+?)_/g, '<em>$1</em>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\n/g, '<br>');
}

export function useMarkdown(content: string, isStreaming = false) {
  const [html, setHtml] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const lastContentRef = useRef('');
  const debounceRef = useRef<number | null>(null);

  const parseContent = useCallback(async (text: string) => {
    if (isStreaming) {
      setHtml(parseInlineMarkdown(text));
    } else {
      setIsLoading(true);
      try {
        setHtml(await parseMarkdownInWorker(text));
      } finally {
        setIsLoading(false);
      }
    }
  }, [isStreaming]);

  useEffect(() => {
    if (content === lastContentRef.current) return;
    lastContentRef.current = content;

    if (isStreaming) {
      if (debounceRef.current) cancelAnimationFrame(debounceRef.current);
      debounceRef.current = requestAnimationFrame(() => parseContent(content));
    } else {
      parseContent(content);
    }

    return () => {
      if (debounceRef.current) cancelAnimationFrame(debounceRef.current);
    };
  }, [content, isStreaming, parseContent]);

  return { html, isLoading };
}
