import { create } from "zustand";
import { immer } from "zustand/middleware/immer";
import type { ChatStore } from "./types";

const generateId = () =>
  `msg_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;

class ThrottledBatchQueue {
  private buffer = new Map<string, string>();
  private scheduled = false;
  private callback: ((id: string, content: string) => void) | null = null;
  private lastFlush = 0;
  private minInterval = 50;

  setCallback(cb: (id: string, content: string) => void) {
    this.callback = cb;
  }

  append(id: string, chunk: string) {
    this.buffer.set(id, (this.buffer.get(id) || "") + chunk);
    this.scheduleFlush();
  }

  private scheduleFlush() {
    if (this.scheduled) return;
    this.scheduled = true;

    const now = performance.now();
    const elapsed = now - this.lastFlush;
    const delay = Math.max(0, this.minInterval - elapsed);

    setTimeout(() => {
      requestAnimationFrame(() => this.flush());
    }, delay);
  }

  private flush() {
    this.scheduled = false;
    this.lastFlush = performance.now();
    if (!this.callback) return;

    this.buffer.forEach((content, id) => {
      this.callback!(id, content);
    });
    this.buffer.clear();
  }

  getBuffered(id: string): string {
    return this.buffer.get(id) || "";
  }

  clear() {
    this.buffer.clear();
  }
}

const batchQueue = new ThrottledBatchQueue();

export const useChatStore = create<ChatStore>()(
  immer((set) => {
    batchQueue.setCallback((id, content) => {
      set((state) => {
        const message = state.messages.find((m) => m.id === id);
        if (message) message.content += content;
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

      appendToMessage: (id, chunk) => batchQueue.append(id, chunk),

      setMessageStreaming: (id, isStreaming) => {
        if (!isStreaming) batchQueue.clear();
        set((state) => {
          const message = state.messages.find((m) => m.id === id);
          if (message) message.isStreaming = isStreaming;
        });
      },

      setGenerating: (isGenerating) =>
        set((state) => {
          state.isGenerating = isGenerating;
        }),
      setAutoScroll: (autoScroll) =>
        set((state) => {
          state.autoScroll = autoScroll;
        }),
      clearMessages: () =>
        set((state) => {
          state.messages = [];
        }),
    };
  }),
);

export const useMessages = () => useChatStore((state) => state.messages);
export const useIsGenerating = () =>
  useChatStore((state) => state.isGenerating);
export const useAutoScroll = () => useChatStore((state) => state.autoScroll);
