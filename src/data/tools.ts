/** The tools in the program, with their real logos (public/logos). The names and logos belong to their owners. */
import { readFileSync } from 'node:fs';

export const tools = {
  chatgpt: 'ChatGPT',
  claude: 'Claude',
  gemini: 'Gemini',
  perplexity: 'Perplexity',
  copilot: 'Microsoft Copilot',
  canva: 'Canva',
  ideogram: 'Ideogram',
  elevenlabs: 'ElevenLabs',
  docs: 'Google Docs',
  sheets: 'Google Sheets',
  gdrive: 'Google Drive',
  gmail: 'Gmail',
  gcal: 'Google Calendar',
  n8n: 'n8n',
  zapier: 'Zapier',
  make: 'Make',
  dify: 'Dify',
  slack: 'Slack',
  telegram: 'Telegram',
  tavily: 'Tavily',
  pinecone: 'Pinecone',
  lovable: 'Lovable',
  cursor: 'Cursor',
  antigravity: 'Google Antigravity',
} as const;
export type ToolName = keyof typeof tools;

/** Width and height of a logo, read from its file, so that the page keeps the right space for it. */
export function sizeOf(name: ToolName): [number, number] {
  const box = readFileSync(`public/logos/${name}.svg`, 'utf8').match(/viewBox="([^"]+)"/)?.[1].trim().split(/[\s,]+/).map(Number);
  return box ? [box[2], box[3]] : [24, 24];
}

/** Finds the tools that a line of text talks about, in the order of the text. */
const spoken: [RegExp, ToolName][] = [
  [/ChatGPT/, 'chatgpt'], [/Claude/, 'claude'], [/Gemini/, 'gemini'], [/Perplexity/, 'perplexity'], [/Copilot/, 'copilot'],
  [/Canva/, 'canva'], [/Ideogram/, 'ideogram'], [/ElevenLabs/, 'elevenlabs'], [/Docs/, 'docs'], [/Sheets/, 'sheets'], [/Drive/, 'gdrive'],
  [/Gmail/, 'gmail'], [/Google Calendar/, 'gcal'], [/n8n/, 'n8n'], [/Zapier/, 'zapier'], [/\bMake\b/, 'make'], [/Dify/, 'dify'],
  [/Slack/, 'slack'], [/Telegram/, 'telegram'], [/Pinecone/, 'pinecone'], [/Lovable/, 'lovable'], [/Cursor/, 'cursor'], [/Antigravity/, 'antigravity'],
];
export const toolsIn = (text: string): ToolName[] =>
  spoken.map(([word, name]): [number, ToolName] => [text.search(word), name]).filter(([at]) => at >= 0).sort((a, b) => a[0] - b[0]).map(([, name]) => name);
