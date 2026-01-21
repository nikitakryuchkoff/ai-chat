import { useState, useRef, useCallback, memo, useEffect } from 'react';
import { useChatStore, useIsGenerating } from './store';
import { TextStreamGenerator, defaultStreamingConfig } from './textGenerator';
import { SendIcon, BoltIcon, StopIcon } from './components';

const InputArea = memo(() => {
  const [input, setInput] = useState('');
  const isGenerating = useIsGenerating();
  const { addMessage, appendToMessage, setMessageStreaming, setGenerating, setAutoScroll } = useChatStore();
  
  const generatorRef = useRef<TextStreamGenerator | null>(null);
  const currentMessageIdRef = useRef<string | null>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const [stats, setStats] = useState({ words: 0, time: 0 });
  const startTimeRef = useRef(0);
  const statsIntervalRef = useRef<number | null>(null);
  const wordCountRef = useRef(0);

  const handleSend = useCallback(() => {
    if (!input.trim() || isGenerating) return;
    addMessage({ role: 'user', content: input.trim() });
    setInput('');
    inputRef.current?.focus();
  }, [input, isGenerating, addMessage]);

  const startGeneration = useCallback(() => {
    if (isGenerating) return;
    
    setGenerating(true);
    setAutoScroll(true);
    setStats({ words: 0, time: 0 });
    wordCountRef.current = 0;
    startTimeRef.current = performance.now();
    
    const messageId = addMessage({ role: 'assistant', content: '', isStreaming: true });
    currentMessageIdRef.current = messageId;
    
    statsIntervalRef.current = window.setInterval(() => {
      setStats({
        words: wordCountRef.current,
        time: Math.round((performance.now() - startTimeRef.current) / 1000)
      });
    }, 500);
    
    generatorRef.current = new TextStreamGenerator(
      defaultStreamingConfig,
      (chunk) => {
        appendToMessage(messageId, chunk);
        let count = 0;
        let inWord = false;
        for (let i = 0; i < chunk.length; i++) {
          const c = chunk[i];
          if (c !== ' ' && c !== '\n' && c !== '\t') {
            if (!inWord) { count++; inWord = true; }
          } else {
            inWord = false;
          }
        }
        wordCountRef.current += count;
      },
      () => {
        setMessageStreaming(messageId, false);
        setGenerating(false);
        currentMessageIdRef.current = null;
        if (statsIntervalRef.current) {
          clearInterval(statsIntervalRef.current);
          setStats({ words: wordCountRef.current, time: Math.round((performance.now() - startTimeRef.current) / 1000) });
        }
      }
    );
    
    generatorRef.current.start();
  }, [isGenerating, addMessage, appendToMessage, setMessageStreaming, setGenerating, setAutoScroll]);

  const stopGeneration = useCallback(() => {
    generatorRef.current?.stop();
    if (currentMessageIdRef.current) setMessageStreaming(currentMessageIdRef.current, false);
    setGenerating(false);
    currentMessageIdRef.current = null;
    if (statsIntervalRef.current) clearInterval(statsIntervalRef.current);
  }, [setMessageStreaming, setGenerating]);

  useEffect(() => {
    return () => {
      generatorRef.current?.stop();
      if (statsIntervalRef.current) clearInterval(statsIntervalRef.current);
    };
  }, []);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }, [handleSend]);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    e.target.style.height = 'auto';
    e.target.style.height = `${Math.min(e.target.scrollHeight, 200)}px`;
  }, []);

  return (
    <div className="border-t border-[var(--border)] bg-[var(--bg-secondary)] p-4">
      {isGenerating && (
        <div className="flex items-center justify-between mb-3 px-2 text-sm text-[var(--text-secondary)]">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">
              <span className="text-[var(--accent)] animate-pulse"><BoltIcon /></span>
              Generating...
            </span>
            <span className="tabular-nums">{stats.words.toLocaleString()} words</span>
            <span className="tabular-nums">{stats.time}s</span>
          </div>
          <span className="text-xs">~{Math.round(stats.words / Math.max(stats.time, 1))} words/sec</span>
        </div>
      )}
      
      <div className="flex gap-3 items-end">
        <textarea
          ref={inputRef}
          value={input}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          placeholder="Type a message..."
          disabled={isGenerating}
          rows={1}
          className="flex-1 px-4 py-3 bg-[var(--bg-tertiary)] border border-[var(--border)] rounded-xl text-[var(--text-primary)] placeholder-[var(--text-secondary)] resize-none focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/50 focus:border-[var(--accent)] disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          style={{ minHeight: '48px', maxHeight: '200px' }}
        />
        
        <button
          onClick={handleSend}
          disabled={!input.trim() || isGenerating}
          className="h-12 px-4 rounded-xl bg-[var(--accent)] text-white disabled:opacity-40 disabled:cursor-not-allowed transition-all hover:bg-[var(--accent-dim)] active:scale-95"
        >
          <SendIcon />
        </button>
        
        {isGenerating ? (
          <button
            onClick={stopGeneration}
            className="h-12 px-5 rounded-xl bg-red-500/20 text-red-400 border border-red-500/30 font-medium text-sm transition-all hover:bg-red-500/30 active:scale-95"
          >
            <span className="flex items-center gap-2"><StopIcon /> Stop</span>
          </button>
        ) : (
          <button
            onClick={startGeneration}
            className="h-12 px-5 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-medium text-sm transition-all hover:bg-emerald-500/30 active:scale-95"
          >
            <span className="flex items-center gap-2"><BoltIcon /> Generate</span>
          </button>
        )}
      </div>
      
      <div className="mt-2 flex items-center justify-between px-2 text-xs text-[var(--text-secondary)]">
        <span>Press Enter to send, Shift+Enter for new line</span>
        <span>Target: 10,000 words • Optimized streaming</span>
      </div>
    </div>
  );
});

InputArea.displayName = 'InputArea';

export default InputArea;
