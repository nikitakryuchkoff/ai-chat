import type { StreamingConfig } from './types';

const CODE_SNIPPETS = [
  `\`\`\`typescript
interface User {
  id: string;
  name: string;
  email: string;
  createdAt: Date;
}

async function fetchUsers(): Promise<User[]> {
  const response = await fetch('/api/users');
  if (!response.ok) throw new Error('Failed to fetch users');
  return response.json();
}
\`\`\``,
  `\`\`\`python
def quicksort(arr: list) -> list:
    if len(arr) <= 1:
        return arr
    pivot = arr[len(arr) // 2]
    left = [x for x in arr if x < pivot]
    middle = [x for x in arr if x == pivot]
    right = [x for x in arr if x > pivot]
    return quicksort(left) + middle + quicksort(right)
\`\`\``,
  `\`\`\`javascript
const debounce = (fn, delay) => {
  let timeoutId;
  return (...args) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn(...args), delay);
  };
};
\`\`\``,
];

const TECH_WORDS = [
  'implementation', 'architecture', 'optimization', 'performance', 'scalability',
  'latency', 'throughput', 'concurrency', 'parallelism', 'asynchronous',
  'middleware', 'microservices', 'containerization', 'orchestration', 'deployment',
  'monitoring', 'observability', 'resilience', 'redundancy', 'load-balancing',
];

const CONNECTORS = ['Furthermore,', 'Additionally,', 'Moreover,', 'However,', 'Therefore,', 'Consequently,'];
const STARTERS = ['The system', 'This approach', 'The implementation', 'Our solution', 'The algorithm', 'This technique'];
const ACTIONS = ['utilizes', 'implements', 'provides', 'enables', 'supports', 'handles', 'processes', 'manages'];

const random = <T>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

function generateSentence(): string {
  const patterns = [
    `${random(STARTERS)} ${random(ACTIONS)} **${random(TECH_WORDS)}** to ensure optimal ${random(TECH_WORDS)}.`,
    `${random(STARTERS)} ${random(ACTIONS)} a robust ${random(TECH_WORDS)} mechanism for improved ${random(TECH_WORDS)}.`,
    `${random(STARTERS)} ${random(ACTIONS)} advanced ${random(TECH_WORDS)} strategies, enhancing overall ${random(TECH_WORDS)}.`,
  ];
  return random(patterns);
}

function generateParagraph(): string {
  const sentences: string[] = [];
  const count = 3 + Math.floor(Math.random() * 4);
  for (let i = 0; i < count; i++) {
    if (i > 0 && Math.random() > 0.6) sentences.push(random(CONNECTORS));
    sentences.push(generateSentence());
  }
  return sentences.join(' ');
}

function generateSection(): string {
  const sections: string[] = [];
  const headers = ['## Implementation Details', '## Performance Considerations', '## Architecture Overview', '## Technical Approach'];
  
  sections.push(random(headers), '');
  
  const paragraphCount = 2 + Math.floor(Math.random() * 2);
  for (let i = 0; i < paragraphCount; i++) {
    sections.push(generateParagraph(), '');
  }
  
  if (Math.random() > 0.5) sections.push(random(CODE_SNIPPETS), '');
  
  if (Math.random() > 0.6) {
    sections.push('Key points to consider:', '');
    for (let i = 0; i < 3 + Math.floor(Math.random() * 3); i++) {
      sections.push(`- ${generateSentence()}`);
    }
    sections.push('');
  }
  
  return sections.join('\n');
}

export function generateFullContent(wordCount: number): string {
  const sections: string[] = ['# AI Response\n', generateParagraph(), ''];
  let currentWords = sections.join(' ').split(/\s+/).length;
  
  while (currentWords < wordCount) {
    sections.push(generateSection());
    currentWords = sections.join(' ').split(/\s+/).length;
  }
  
  sections.push('## Summary\n', generateParagraph());
  return sections.join('\n');
}

export class TextStreamGenerator {
  private content = '';
  private position = 0;
  private intervalId: number | null = null;
  private buffer = '';
  private lastFlush = 0;
  private config: StreamingConfig;
  private onChunk: (chunk: string) => void;
  private onComplete: () => void;

  constructor(
    config: StreamingConfig,
    onChunk: (chunk: string) => void,
    onComplete: () => void
  ) {
    this.config = config;
    this.onChunk = onChunk;
    this.onComplete = onComplete;
  }

  start(): void {
    this.content = generateFullContent(this.config.targetWordCount);
    this.position = 0;
    this.buffer = '';
    this.lastFlush = performance.now();

    const chunkSize = Math.ceil(this.config.wordsPerChunk * 6);
    
    this.intervalId = window.setInterval(() => {
      if (this.position >= this.content.length) {
        this.stop();
        if (this.buffer) {
          this.onChunk(this.buffer);
          this.buffer = '';
        }
        this.onComplete();
        return;
      }

      const end = Math.min(this.position + chunkSize, this.content.length);
      this.buffer += this.content.slice(this.position, end);
      this.position = end;
      
      const now = performance.now();
      if (now - this.lastFlush >= 16 || this.buffer.length > 500) {
        this.onChunk(this.buffer);
        this.buffer = '';
        this.lastFlush = now;
      }
    }, this.config.chunkInterval);
  }

  stop(): void {
    if (this.intervalId !== null) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }
}

export const defaultStreamingConfig: StreamingConfig = {
  chunkInterval: 15,
  targetWordCount: 10000,
  wordsPerChunk: 5,
};
