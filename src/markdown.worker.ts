import { marked } from 'marked';

marked.setOptions({ gfm: true, breaks: true, async: false });

const renderer = new marked.Renderer();
renderer.link = ({ href, title, text }) => {
  const safeHref = href?.startsWith('javascript:') ? '#' : href;
  return `<a href="${safeHref}" title="${title || ''}" target="_blank" rel="noopener noreferrer">${text}</a>`;
};
marked.use({ renderer });

self.onmessage = (e: MessageEvent) => {
  const { type, id, content } = e.data;
  if (type === 'parse') {
    try {
      const html = marked.parse(content, { async: false }) as string;
      self.postMessage({ type: 'result', id, html });
    } catch {
      self.postMessage({ type: 'result', id, html: content.replace(/</g, '&lt;').replace(/>/g, '&gt;') });
    }
  }
};

export {};
