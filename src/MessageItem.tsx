import { memo, useMemo } from 'react';
import type { Message } from './types';
import { useMarkdown } from './useMarkdown';
import { Avatar, LoadingDots } from './components';

interface Props {
  message: Message;
}

const WordCount = memo(({ content }: { content: string }) => {
  const count = useMemo(() => content.split(/\s+/).filter(Boolean).length, [content]);
  return <span className="text-xs text-[var(--text-secondary)] opacity-60">{count.toLocaleString()} words</span>;
});

WordCount.displayName = 'WordCount';

const MessageItem = memo(({ message }: Props) => {
  const { html } = useMarkdown(message.content, message.isStreaming);
  const isUser = message.role === 'user';
  
  const formattedTime = useMemo(() => 
    new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), 
    [message.timestamp]
  );

  return (
    <div className={`group flex gap-4 px-4 py-6 transition-colors hover:bg-[var(--bg-tertiary)] ${
      isUser ? 'bg-[var(--bg-secondary)]' : 'bg-[var(--bg-primary)]'
    }`}>
      <Avatar role={message.role} />
      <div className="flex-1 min-w-0 overflow-hidden">
        <div className="flex items-center gap-2 mb-2">
          <span className="font-semibold text-sm text-[var(--text-primary)]">
            {isUser ? 'You' : 'AI Assistant'}
          </span>
          <span className="text-xs text-[var(--text-secondary)]">{formattedTime}</span>
          {!isUser && message.content && <WordCount content={message.content} />}
          {message.isStreaming && <LoadingDots />}
        </div>
        <div 
          className={`markdown-content text-[var(--text-primary)] text-[15px] ${message.isStreaming ? 'typing-cursor' : ''}`}
          dangerouslySetInnerHTML={{ __html: html || '...' }}
        />
      </div>
    </div>
  );
}, (prev, next) => 
  prev.message.id === next.message.id &&
  prev.message.content === next.message.content &&
  prev.message.isStreaming === next.message.isStreaming
);

MessageItem.displayName = 'MessageItem';

export default MessageItem;
