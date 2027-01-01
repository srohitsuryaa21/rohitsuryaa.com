// Certificates, newest first. `url` opens the original so anyone can check it; leave it out if there is no public page.
import type { Lang } from '../i18n/content';

export interface Cert {
  name: string; by: string; /** colour of its ribbon, the same for one company */ color: string; /** company whose logo becomes the medal (public/images/brands) */ logo: string; /** platform that issued it */ via?: string;
  date?: string; url?: string; /** case study built from it */ project?: string; /** case study that uses the same skill, but was not built from it */ fits?: string; body: Record<Lang, string>;
}

const claude = (id: string) => `https://academy.claude.com/verify/${id}`;

/** the company a certificate hangs under */
export const companies: Record<string, string> = { airbus: 'Airbus', ibm: 'IBM', bcgx: 'BCG X', ba: 'British Airways', claude: 'Claude', microsoft: 'Microsoft', openai: 'OpenAI' };

export const certs: Cert[] = [
  { name: 'Microsoft DevOps Engineering AZ-400 Professional Certificate', by: 'Microsoft, Coursera', color: '#b6e3f6', logo: 'microsoft', via: 'coursera', date: '2027-01-01', url: 'https://coursera.org/verify/professional-cert/716WAUTEK986', fits: 'finguard-payops',
    body: { en: 'Five courses: DevOps Platforms and Source Control, Pipeline Engineering and Automation, Cloud Native and IaC Management, Observability and Metrics, and a career course. A Coursera program, not the AZ-400 exam itself.', de: 'Fünf Kurse: DevOps Plattformen und Versionsverwaltung, Pipelines und Automatisierung, Cloud Native und Infrastruktur als Code, Observability und Metriken sowie ein Karrierekurs. Ein Programm auf Coursera, nicht die Prüfung AZ-400 selbst.' } },
  { name: 'Airbus Supply Chain Specialist Professional Certificate', by: 'Airbus Beyond, Coursera', color: '#8fe0cf', logo: 'airbus', via: 'coursera', date: '2026-12-29', url: 'https://coursera.org/verify/professional-cert/TOHI73KLU6IU', fits: 'supply-chain-intelligence',
    body: { en: 'Four courses: Understanding Global Supply Chains, Procurement Strategies, Demand Forecasting and Inventory Management, and Supply Chain Sustainability.', de: 'Vier Kurse: globale Lieferketten verstehen, Strategien für den Einkauf, Bedarfsprognose und Bestandsmanagement sowie Nachhaltigkeit in der Lieferkette.' } },
  { name: 'IBM Data Science Professional Certificate', by: 'IBM, Coursera', color: '#c8f169', logo: 'ibm', via: 'coursera', date: '2026-12-25', url: 'https://coursera.org/verify/professional-cert/F1YLH4B5XP6V',
    body: { en: 'Twelve courses from Python, SQL and data analysis to visualisation, machine learning and generative AI, with a capstone project at the end.', de: 'Zwölf Kurse von Python, SQL und Datenanalyse bis Visualisierung, Machine Learning und generativer KI, mit einem Abschlussprojekt.' } },
  { name: 'BCG GenAI Job Simulation', by: 'Forage', color: '#ffb0d0', logo: 'bcgx', via: 'forage', date: '2026-12-19', url: '/certificates/bcg-genai-job-simulation.pdf',
    body: { en: 'A financial chatbot in Python that answers questions about the annual and quarterly reports of companies. An online simulation, not a job at BCG.', de: 'Ein Finanz Chatbot in Python, der Fragen zu Geschäftsberichten von Unternehmen beantwortet. Eine Online Simulation, keine Anstellung bei BCG.' } },
  { name: 'BCG Data Science Job Simulation', by: 'Forage', color: '#ffb0d0', logo: 'bcgx', via: 'forage', date: '2026-12-19', url: '/certificates/bcg-data-science-job-simulation.pdf',
    body: { en: 'Customer churn in Python: framing the business problem, cleaning and exploring the data, building features and a random forest that flags customers likely to leave. An online simulation, not a job at BCG.', de: 'Kundenabwanderung in Python: das Geschäftsproblem eingeordnet, die Daten bereinigt und untersucht, Merkmale gebaut und ein Random Forest, der abwanderungsgefährdete Kunden erkennt. Eine Online Simulation, keine Anstellung bei BCG.' } },
  { name: 'British Airways Data Science Job Simulation', by: 'Forage', color: '#ffc24d', logo: 'ba', via: 'forage', date: '2026-12-17', url: '/certificates/british-airways-data-science-job-simulation.pdf', project: 'airline-analytics',
    body: { en: 'Modelling lounge eligibility at Heathrow Terminal 3 and predicting customer buying behaviour. An online simulation, not a job at the airline.', de: 'Anspruch auf Lounge Zugang am Terminal 3 in Heathrow modelliert und das Kaufverhalten von Kunden vorhergesagt. Eine Online Simulation, keine Anstellung bei der Airline.' } },
  { name: 'Model Context Protocol: Advanced topics', by: 'Claude Academy', color: '#f9d3c1', logo: 'claude', date: '2026-12-15', url: claude('bb732a16d4142776a2b9644abcf6f004'), project: 'mcp-document-chat',
    body: { en: 'Sampling, notifications, roots and HTTP transport.', de: 'Sampling, Notifications, Roots und Transport über HTTP.' } },
  { name: 'Introduction to Model Context Protocol', by: 'Claude Academy', color: '#f9d3c1', logo: 'claude', date: '2026-12-15', url: claude('443a036c830c594c6829f8144a8dbaa6'), project: 'mcp-document-chat',
    body: { en: 'Building MCP servers and clients in Python.', de: 'MCP Server und Clients in Python bauen.' } },
  { name: 'Introduction to generative AI and agents', by: 'Microsoft Learn', color: '#b6e3f6', logo: 'microsoft', date: '2026-12-15', url: '/certificates/microsoft-generative-ai-and-agents.pdf',
    body: { en: 'How language models, prompts and AI agents work.', de: 'Wie Sprachmodelle, Prompts und KI Agenten funktionieren.' } },
  { name: 'AI Foundations', by: 'OpenAI Academy', color: '#a9b8ff', logo: 'openai', date: '2026-12-14', url: 'https://www.credential.net/a2da5c6f-281a-4ea5-97a9-4e125786750c',
    body: { en: 'Clear instructions, useful context and checking the output.', de: 'Klare Anweisungen, guter Kontext und geprüfte Ergebnisse.' } },
  { name: 'AI Fluency: Framework and foundations', by: 'Claude Academy', color: '#f9d3c1', logo: 'claude', date: '2026-12-14', url: claude('9d468663612bbefa93a01664cdad0e3d'),
    body: { en: 'Working with AI effectively and responsibly.', de: 'Wirksam und verantwortungsvoll mit KI arbeiten.' } },
];
