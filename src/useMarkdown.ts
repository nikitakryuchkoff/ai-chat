import { useEffect, useState, useRef } from 'react';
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

const markdownCache = new LRUCache<string, string>(200);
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

export function useMarkdown(content: string, _isStreaming = false) {
  const [html, setHtml] = useState('');
  const lastContentRef = useRef('');

  useEffect(() => {
    if (!content || content === lastContentRef.current) return;
    lastContentRef.current = content;

    const cacheKey = getCacheKey(content);
    const cached = markdownCache.get(cacheKey);
    
    if (cached) {
      setHtml(cached);
      return;
    }

    const id = `${Date.now()}_${Math.random().toString(36).slice(2)}`;
    pendingRequests.set(id, (result) => {
      markdownCache.set(cacheKey, result);
      setHtml(result);
    });
    
    getWorker().postMessage({ type: 'parse', id, content });
  }, [content]);

  return { html, isLoading: false };
}
