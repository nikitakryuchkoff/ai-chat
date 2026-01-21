import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import type { ChatStore } from './types';

const generateId = () => `msg_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;

class BatchQueue {
  private queue = new Map<string, string[]>();
  private scheduled = false;
  private callback: ((id: string, chunks: string[]) => void) | null = null;

  setCallback(cb: (id: string, chunks: string[]) => void) {
    this.callback = cb;
  }

  enqueue(id: string, chunk: string) {
    if (!this.queue.has(id)) this.queue.set(id, []);
    this.queue.get(id)!.push(chunk);
    this.scheduleFlush();
  }

  private scheduleFlush() {
    if (this.scheduled) return;
    this.scheduled = true;
    requestAnimationFrame(() => this.flush());
  }

  private flush() {
    this.scheduled = false;
    if (!this.callback) return;
    this.queue.forEach((chunks, id) => {
      if (chunks.length > 0) this.callback!(id, chunks);
    });
    this.queue.clear();
  }
}

const batchQueue = new BatchQueue();

export const useChatStore = create<ChatStore>()(
  immer((set) => {
    batchQueue.setCallback((id, chunks) => {
      set((state) => {
        const message = state.messages.find((m) => m.id === id);
        if (message) message.content += chunks.join('');
      });
    });

    return {
      messages: [],
      isGenerating: false,
      autoScroll: true,

      addMessage: (message) => {
        const id = generateId();
        set((state) => {
          state.messages.push({ ...message, id, timestamp: Date.now() });
        });
        return id;
      },

      appendToMessage: (id, chunk) => batchQueue.enqueue(id, chunk),

      setMessageStreaming: (id, isStreaming) => {
        set((state) => {
          const message = state.messages.find((m) => m.id === id);
          if (message) message.isStreaming = isStreaming;
        });
      },

      setGenerating: (isGenerating) => set((state) => { state.isGenerating = isGenerating; }),
      setAutoScroll: (autoScroll) => set((state) => { state.autoScroll = autoScroll; }),
      clearMessages: () => set((state) => { state.messages = []; }),
    };
  })
);

export const useMessages = () => useChatStore((state) => state.messages);
export const useIsGenerating = () => useChatStore((state) => state.isGenerating);
export const useAutoScroll = () => useChatStore((state) => state.autoScroll);
