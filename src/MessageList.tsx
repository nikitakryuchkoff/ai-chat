import { useRef, useEffect, useCallback, memo, useState } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import { useMessages, useAutoScroll, useChatStore } from './store';
import { ArrowDownIcon, ChatIcon } from './components';
import MessageItem from './MessageItem';

const MessageList = memo(() => {
  const messages = useMessages();
  const autoScroll = useAutoScroll();
  const setAutoScroll = useChatStore((s) => s.setAutoScroll);
  
  const parentRef = useRef<HTMLDivElement>(null);
  const [isUserScrolling, setIsUserScrolling] = useState(false);
  const scrollTimeoutRef = useRef<number | null>(null);
  const lastScrollTop = useRef(0);
  const lastMessageCount = useRef(messages.length);
  
  const estimateSize = useCallback((index: number) => {
    const message = messages[index];
    if (!message) return 100;
    const estimatedLines = Math.ceil(message.content.length / 60);
    return Math.max(80, 80 + estimatedLines * 24);
  }, [messages]);

  const virtualizer = useVirtualizer({
    count: messages.length,
    getScrollElement: () => parentRef.current,
    estimateSize,
    overscan: 5,
    getItemKey: (index) => messages[index]?.id || index,
  });

  const handleScroll = useCallback(() => {
    const container = parentRef.current;
    if (!container) return;
    
    const { scrollTop, scrollHeight, clientHeight } = container;
    const isAtBottom = scrollHeight - scrollTop - clientHeight < 100;
    
    if (scrollTop < lastScrollTop.current && !isAtBottom) {
      setIsUserScrolling(true);
      setAutoScroll(false);
    }
    
    if (isAtBottom && isUserScrolling) {
      setIsUserScrolling(false);
      setAutoScroll(true);
    }
    
    lastScrollTop.current = scrollTop;
    
    if (scrollTimeoutRef.current) clearTimeout(scrollTimeoutRef.current);
    scrollTimeoutRef.current = window.setTimeout(() => setIsUserScrolling(false), 150);
  }, [isUserScrolling, setAutoScroll]);

  useEffect(() => {
    if (!autoScroll || messages.length === 0) return;
    
    const shouldScroll = messages.length !== lastMessageCount.current || messages[messages.length - 1]?.isStreaming;
    
    if (shouldScroll) {
      requestAnimationFrame(() => {
        virtualizer.scrollToIndex(messages.length - 1, { align: 'end', behavior: 'auto' });
      });
    }
    
    lastMessageCount.current = messages.length;
  }, [messages, autoScroll, virtualizer]);

  const scrollToBottom = useCallback(() => {
    setAutoScroll(true);
    setIsUserScrolling(false);
    virtualizer.scrollToIndex(messages.length - 1, { align: 'end', behavior: 'smooth' });
  }, [messages.length, setAutoScroll, virtualizer]);

  const virtualItems = virtualizer.getVirtualItems();

  return (
    <div className="relative flex-1 overflow-hidden">
      <div ref={parentRef} onScroll={handleScroll} className="h-full overflow-y-auto overflow-x-hidden" style={{ contain: 'strict' }}>
        <div style={{ height: `${virtualizer.getTotalSize()}px`, width: '100%', position: 'relative' }}>
          {virtualItems.map((virtualItem) => {
            const message = messages[virtualItem.index];
            if (!message) return null;
            
            return (
              <div
                key={virtualItem.key}
                data-index={virtualItem.index}
                ref={virtualizer.measureElement}
                style={{ position: 'absolute', top: 0, left: 0, width: '100%', transform: `translateY(${virtualItem.start}px)` }}
              >
                <MessageItem message={message} />
              </div>
            );
          })}
        </div>
      </div>
      
      {!autoScroll && messages.length > 0 && (
        <button
          onClick={scrollToBottom}
          className="absolute bottom-4 right-4 w-10 h-10 rounded-full bg-[var(--accent)] text-white shadow-lg shadow-[var(--accent)]/30 flex items-center justify-center transition-all hover:scale-110 active:scale-95"
        >
          <ArrowDownIcon />
        </button>
      )}
      
      {messages.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center px-4">
            <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 flex items-center justify-center">
              <ChatIcon />
            </div>
            <h3 className="text-lg font-semibold text-[var(--text-primary)] mb-2">Start a conversation</h3>
            <p className="text-sm text-[var(--text-secondary)] max-w-sm">Type a message or click "Generate" to start streaming</p>
          </div>
        </div>
      )}
    </div>
  );
});

MessageList.displayName = 'MessageList';

export default MessageList;
