// Certificates, newest first. `url` opens the original so anyone can check it; leave it out if there is no public page.
import type { Lang } from '../i18n/content';

export interface Cert {
  name: string; by: string; /** word in the middle of the seal */ mark: string; color: string; /** petals in the seal's line pattern */ petals: number;
  date?: string; url?: string; /** case study built from it */ project?: string; body: Record<Lang, string>;
}

const claude = (id: string) => `https://academy.claude.com/verify/${id}`;

export const certs: Cert[] = [
  { name: 'Model Context Protocol: Advanced topics', by: 'Claude Academy', mark: 'MCP+', color: '#f0a488', petals: 9, date: '2026-12-15', url: claude('bb732a16d4142776a2b9644abcf6f004'), project: 'mcp-document-chat',
    body: { en: 'Sampling, notifications, roots and HTTP transport.', de: 'Sampling, Notifications, Roots und Transport über HTTP.' } },
  { name: 'Introduction to Model Context Protocol', by: 'Claude Academy', mark: 'MCP', color: '#f0a488', petals: 6, date: '2026-12-15', url: claude('443a036c830c594c6829f8144a8dbaa6'), project: 'mcp-document-chat',
    body: { en: 'Building MCP servers and clients in Python.', de: 'MCP Server und Clients in Python bauen.' } },
  { name: 'Introduction to generative AI and agents', by: 'Microsoft Learn', mark: 'GenAI', color: '#7fd0ee', petals: 8, date: '2026-12-15', url: '/certificates/microsoft-generative-ai-and-agents.pdf',
    body: { en: 'How language models, prompts and AI agents work.', de: 'Wie Sprachmodelle, Prompts und KI Agenten funktionieren.' } },
  { name: 'AI Foundations', by: 'OpenAI Academy', mark: 'LLM', color: '#9db0ff', petals: 12, date: '2026-12-14', url: 'https://www.credential.net/a2da5c6f-281a-4ea5-97a9-4e125786750c',
    body: { en: 'Clear instructions, useful context and checking the output.', de: 'Klare Anweisungen, guter Kontext und geprüfte Ergebnisse.' } },
  { name: 'AI Fluency: Framework and foundations', by: 'Claude Academy', mark: 'AI', color: '#f0a488', petals: 5, date: '2026-12-14', url: claude('9d468663612bbefa93a01664cdad0e3d'),
    body: { en: 'Working with AI effectively and responsibly.', de: 'Wirksam und verantwortungsvoll mit KI arbeiten.' } },
  { name: 'IBM Data Science Professional', by: 'IBM, Coursera', mark: 'DATA', color: '#c8f169', petals: 7,
    body: { en: 'Python, SQL, data analysis and machine learning.', de: 'Python, SQL, Datenanalyse und Machine Learning.' } },
];
