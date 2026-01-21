export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  isStreaming?: boolean;
}

export interface ChatStore {
  messages: Message[];
  isGenerating: boolean;
  autoScroll: boolean;
  addMessage: (message: Omit<Message, 'id' | 'timestamp'>) => string;
  appendToMessage: (id: string, chunk: string) => void;
  setMessageStreaming: (id: string, isStreaming: boolean) => void;
  setGenerating: (isGenerating: boolean) => void;
  setAutoScroll: (autoScroll: boolean) => void;
  clearMessages: () => void;
}

export interface StreamingConfig {
  chunkInterval: number;
  targetWordCount: number;
  wordsPerChunk: number;
}
