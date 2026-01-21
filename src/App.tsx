import { memo, useCallback, useMemo } from 'react';
import MessageList from './MessageList';
import InputArea from './InputArea';
import { useMessages, useChatStore, useIsGenerating, useAutoScroll } from './store';
import { ChatIcon } from './components';
import type { Message } from './types';

function generateSampleMessages(count: number): Omit<Message, 'id' | 'timestamp'>[] {
  const messages: Omit<Message, 'id' | 'timestamp'>[] = [];
  
  for (let i = 0; i < count; i++) {
    const isUser = i % 2 === 0;
    
    if (isUser) {
      messages.push({ role: 'user', content: `Test message #${i + 1}. Can you help me with **something**?` });
    } else {
      const paragraphs = 1 + Math.floor(Math.random() * 5);
      let content = '';
      
      for (let p = 0; p < paragraphs; p++) {
        content += `Paragraph ${p + 1}: This is a detailed response with **bold text** and \`inline code\`. `;
        content += 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.\n\n';
      }
      
      if (Math.random() > 0.7) {
        content += '```javascript\nconst example = () => {\n  return "Hello, World!";\n};\n```\n\n';
      }
      
      messages.push({ role: 'assistant', content: content.trim() });
    }
  }
  
  return messages;
}

const Header = memo(() => {
  const messages = useMessages();
  const isGenerating = useIsGenerating();
  const autoScroll = useAutoScroll();
  const { clearMessages, addMessage, setAutoScroll } = useChatStore();
  
  const stats = useMemo(() => {
    let totalWords = 0;
    let totalChars = 0;
    
    messages.forEach((msg) => {
      totalChars += msg.content.length;
      totalWords += msg.content.split(/\s+/).filter(Boolean).length;
    });
    
    return {
      messageCount: messages.length,
      totalWords,
      estimatedMB: (totalChars / 1024 / 1024).toFixed(2),
    };
  }, [messages]);

  const loadSampleHistory = useCallback(() => {
    generateSampleMessages(100).forEach((msg) => addMessage(msg));
  }, [addMessage]);

  return (
    <header className="flex items-center justify-between px-4 py-3 border-b border-[var(--border)] bg-[var(--bg-secondary)]">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
          <ChatIcon />
        </div>
        <div>
          <h1 className="text-lg font-semibold text-[var(--text-primary)]">AI Chat Interface</h1>
          <p className="text-xs text-[var(--text-secondary)]">High-Performance Streaming Demo</p>
        </div>
      </div>
      
      <div className="flex items-center gap-6">
        <div className="hidden sm:flex items-center gap-4 text-xs text-[var(--text-secondary)]">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            {stats.messageCount} messages
          </span>
          <span>{stats.totalWords.toLocaleString()} words</span>
          <span>{stats.estimatedMB} MB</span>
          {isGenerating && <span className="text-[var(--accent)] animate-pulse">● Streaming</span>}
        </div>
        
        <button
          onClick={() => setAutoScroll(!autoScroll)}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
            autoScroll 
              ? 'bg-[var(--accent)]/20 text-[var(--accent)] border border-[var(--accent)]/30' 
              : 'bg-[var(--bg-tertiary)] text-[var(--text-secondary)] border border-[var(--border)]'
          }`}
        >
          Auto-scroll {autoScroll ? 'ON' : 'OFF'}
        </button>
        
        <button
          onClick={loadSampleHistory}
          disabled={isGenerating}
          className="px-3 py-1.5 rounded-lg text-xs font-medium bg-[var(--bg-tertiary)] text-[var(--text-secondary)] border border-[var(--border)] transition-all hover:bg-[var(--bg-primary)] hover:text-[var(--text-primary)] disabled:opacity-50 disabled:cursor-not-allowed"
        >
          +100 Messages
        </button>
        
        <button
          onClick={clearMessages}
          disabled={isGenerating || messages.length === 0}
          className="px-3 py-1.5 rounded-lg text-xs font-medium bg-red-500/10 text-red-400 border border-red-500/20 transition-all hover:bg-red-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Clear
        </button>
      </div>
    </header>
  );
});

Header.displayName = 'Header';

export default function App() {
  return (
    <div className="h-screen flex flex-col bg-[var(--bg-primary)]">
      <Header />
      <MessageList />
      <InputArea />
    </div>
  );
}
