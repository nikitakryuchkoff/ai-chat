import { memo, useMemo } from "react";
import type { Message } from "./types";
import { useMarkdown } from "./useMarkdown";
import { Avatar, LoadingDots } from "./components";

interface Props {
  message: Message;
}

const WordCount = memo(({ content }: { content: string }) => {
  const count = useMemo(() => {
    let words = 0;
    let inWord = false;
    for (let i = 0; i < content.length; i++) {
      const isSpace =
        content[i] === " " || content[i] === "\n" || content[i] === "\t";
      if (!isSpace && !inWord) {
        words++;
        inWord = true;
      } else if (isSpace) {
        inWord = false;
      }
    }
    return words;
  }, [content]);
  return (
    <span className="text-xs text-[var(--text-secondary)] opacity-60">
      {count.toLocaleString()} words
    </span>
  );
});

WordCount.displayName = "WordCount";

const StreamingContent = memo(
  ({ content }: { content: string }) => {
    const escaped = useMemo(() => {
      let result = "";
      for (let i = 0; i < content.length; i++) {
        const char = content[i];
        if (char === "<") result += "&lt;";
        else if (char === ">") result += "&gt;";
        else if (char === "&") result += "&amp;";
        else if (char === "\n") result += "<br>";
        else result += char;
      }
      return result;
    }, [content]);

    return (
      <div
        className="markdown-content text-[var(--text-primary)] text-[15px] typing-cursor whitespace-pre-wrap"
        dangerouslySetInnerHTML={{ __html: escaped || "..." }}
      />
    );
  },
  (prev, next) => prev.content === next.content,
);

StreamingContent.displayName = "StreamingContent";

const ParsedContent = memo(({ content }: { content: string }) => {
  const { html } = useMarkdown(content, false);
  return (
    <div
      className="markdown-content text-[var(--text-primary)] text-[15px]"
      dangerouslySetInnerHTML={{ __html: html || "..." }}
    />
  );
});

ParsedContent.displayName = "ParsedContent";

const MessageItem = memo(
  ({ message }: Props) => {
    const isUser = message.role === "user";

    const formattedTime = useMemo(
      () =>
        new Date(message.timestamp).toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      [message.timestamp],
    );

    return (
      <div
        className={`group flex gap-4 px-4 py-6 transition-colors hover:bg-[var(--bg-tertiary)] ${
          isUser ? "bg-[var(--bg-secondary)]" : "bg-[var(--bg-primary)]"
        }`}
      >
        <Avatar role={message.role} />
        <div className="flex-1 min-w-0 overflow-hidden">
          <div className="flex items-center gap-2 mb-2">
            <span className="font-semibold text-sm text-[var(--text-primary)]">
              {isUser ? "You" : "AI Assistant"}
            </span>
            <span className="text-xs text-[var(--text-secondary)]">
              {formattedTime}
            </span>
            {!isUser && message.content && (
              <WordCount content={message.content} />
            )}
            {message.isStreaming && <LoadingDots />}
          </div>
          {message.isStreaming ? (
            <StreamingContent content={message.content} />
          ) : (
            <ParsedContent content={message.content} />
          )}
        </div>
      </div>
    );
  },
  (prev, next) =>
    prev.message.id === next.message.id &&
    prev.message.content === next.message.content &&
    prev.message.isStreaming === next.message.isStreaming,
);

MessageItem.displayName = "MessageItem";

export default MessageItem;
