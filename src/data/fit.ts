// The role check in the AI box: which skills a role or a job ad asks for, and where each one shows. It runs in the reader's
// browser (scripts/fit.ts) from the table below, without a model, so it is free, it is instant and a pasted ad stays there.
import { groups, type Skill } from './skills';
import { projects, featured, localize } from './projects';
import { certs } from './certs';
import { localePath, site, type Lang } from '../i18n/content';

/** 2: used at work or in a project, 1: learned in a course or only on the CV, 0: not shown anywhere */
export type Level = 0 | 1 | 2;
/** n: name, k: key, l: level, e: proof with its link, a: how job ads call it, c: capitals count */
export interface Point { k: string; n: string; l: Level; e: { t: string; u: string }[]; a: string; c?: 1 }
export interface Role { id: string; n: string; /** what somebody may type for it */ a: string; s: string[]; /** never more than a good match: a side skill, not what I do most */ side?: 1 }

/** things ads ask for that are too broad for a passage of the assistant */
const broad: Skill[] = [
  { name: 'Machine learning', de: 'Machine Learning', re: /./, p: ['jumo-laser-trimming', 'supply-chain-intelligence', 'windmill-pitch-prediction'], c: ['IBM Data Science'] },
  { name: 'Data analysis', de: 'Datenanalyse', re: /./, p: ['aviation-delay-ontology', 'airline-analytics', 'silverstone-telemetry'], c: ['IBM Data Science'] },
  { name: 'DevOps', re: /./, p: ['fleetproof'], c: ['DevOps'] },
  { name: 'Flask', re: /./, p: ['defi-farmer-platform'] },
];
/** where the list of skills alone would say too much or too little */
const level: Record<string, Level> = { 'C++': 1, Git: 2 };
const proof: Record<string, { en: string; de: string; u: string }> = {
  Git: { en: 'My code on GitHub', de: 'Mein Code auf GitHub', u: site.github },
  PyTorch: { en: 'Coursework, on my CV', de: 'Im Studium, im Lebenslauf', u: 'cv' },
  'Retrieval-augmented generation (RAG)': { en: 'The AI of this site, still being built', de: 'Die KI dieser Seite, noch in Arbeit', u: 'cv' },
  'Vector search and embeddings': { en: 'The AI of this site, still being built', de: 'Die KI dieser Seite, noch in Arbeit', u: 'cv' },
  'C++': { en: 'Firmware draft on GitHub', de: 'Entwurf für Firmware auf GitHub', u: `${site.github}/embedded-vehicle-control` },
};

/** how job ads write it, English and German. The ones in `capitals` are also ordinary words when written small. */
const ads: Record<string, string> = {
  SQL: 'SQL|relational databases?|Datenbank\\p{L}*', 'C#': 'C#|C-Sharp|CSharp', 'scikit-learn': 'scikit-?learn|sklearn', XGBoost: 'XGBoost|gradient boosting',
  'Time series forecasting': 'time.series|Zeitreihen\\p{L}*|forecasting|Prognose\\p{L}*', SARIMA: 'S?ARIMA', Classification: 'classification|Klassifi\\p{L}+', Regression: 'regression(?! tests?)|Regressions(modell|analyse)\\p{L}*',
  'Feature engineering': 'feature engineering', 'Model evaluation': 'model (evaluation|validation)|cross.validation|Modell(bewertung|evaluierung|validierung)', Statistics: 'statisti\\p{L}+',
  'Explainable machine learning': 'explainab\\p{L}+|interpretab\\p{L}+|SHAP|erklärbar\\p{L}*', 'Machine learning in industry and manufacturing': 'manufacturing|Fertigung\\p{L}*|Produktionsdaten|Industrie 4\\.0|industrial (data|AI)', 'Data mining': 'data.mining', 'Process mining': 'process.mining', 'Deep learning': 'deep.learning|neural net\\p{L}*|neuronale\\p{L}* Netz\\p{L}*',
  'Large language models (LLMs)': 'LLMs?|(large )?language models?|Sprachmodell\\p{L}*|generative\\p{L}* (AI|KI)|GenAI|GPT|prompt\\p{L}*', 'LLM agents': 'AI.agents?|KI.?Agent\\p{L}*|LLM.agents?|agentic|multi.agent\\p{L}*',
  'Retrieval-augmented generation (RAG)': 'RAG|retrieval.augmented', 'Vector search and embeddings': 'embeddings?|vector (search|databases?|stores?)|Vektor(suche|datenbank\\p{L}*)', 'Model Context Protocol (MCP)': 'MCP|Model Context Protocol',
  'Claude API': 'Claude|Anthropic', 'Rule based natural language processing': 'NLP|natural language processing|Sprachverarbeitung', 'ETL and data pipelines': 'ETL|ELT|data.pipelines?|Datenpipelines?|data.engineering|Datenaufbereitung',
  PostgreSQL: 'PostgreSQL|Postgres', 'Apache Spark (PySpark)': '(Apache )?Spark|PySpark', 'Apache Kafka': 'Kafka', 'Power BI': 'Power.?BI', 'Plotly Dash': 'Plotly( Dash)?', 'Microsoft Excel': 'Excel',
  'Data visualization': 'dashboards?|visuali[sz]\\p{L}+|Visualisier\\p{L}+|Datenvisualisier\\p{L}+', 'Demand forecasting': 'demand (forecast|plann)\\p{L}*|Bedarfs(prognose|planung)\\p{L}*|Absatzplanung', 'Inventory management, safety stock and reorder points': 'inventory|safety stock|Bestands(management|planung|führung)|Lagerbestand\\p{L}*',
  Procurement: 'procurement|purchasing|Beschaffung\\p{L}*|Einkauf\\p{L}*', 'Supplier risk': 'supplier\\p{L}*|Lieferanten\\p{L}*', '.NET': '\\.NET|dotnet', 'ASP.NET Core': 'ASP\\.NET( Core)?', 'Spring Boot': 'Spring.?Boot|Spring Framework',
  React: 'React(\\.?JS)?', 'REST APIs': 'REST(ful)?|APIs?|REST-APIs?|Schnittstellen\\p{L}*', 'pytest and automated tests': 'pytest|unit.tests?|automated test\\p{L}*|test automation|Testautomatisierung|automatisierte\\p{L}* Tests?|TDD',
  'Agile and Scrum': 'agile\\p{L}*|Scrum|Kanban', 'Blockchain with Solidity, Ethereum and Web3.py': 'blockchain|Solidity|Ethereum|smart contracts?', 'CI/CD': 'CI ?/ ?CD|CI-CD|continuous (integration|delivery|deployment)',
  Docker: 'Docker|container\\p{L}*', 'Microsoft Azure': 'Azure(?! DevOps)|cloud\\p{L}*', 'Azure DevOps': 'Azure DevOps', 'Infrastructure as code': 'infrastructure.as.code|IaC|Bicep', Observability: 'observability|monitoring', Kubernetes: 'Kubernetes|K8s|AKS|Helm',
  Git: 'Git|GitHub|version control|Versions(verwaltung|kontrolle)', Linux: 'Linux|Unix', 'Machine learning': 'machine.learning|maschinelle\\p{L}* Lernen\\p{L}*|ML|predictive\\p{L}*', 'Data analysis': 'data.anal\\p{L}+|Datenanaly\\p{L}+|Datenauswertung\\p{L}*', DevOps: '(?:DevOps)',
};
const capitals = ['Java', 'React', 'Microsoft Excel', 'Apache Spark (PySpark)', 'Retrieval-augmented generation (RAG)', 'Flask', 'Blazor', 'Machine learning'];

/** common tools that are on none of my pages. An honest check names them. */
const gaps: [name: string, ad?: string][] = [['AWS', 'AWS|Amazon Web Services'], ['Google Cloud', 'GCP|Google Cloud( Platform)?'], ['Tableau'], ['Looker', 'Looker( Studio)?'], ['Qlik', 'Qlik(View|Sense)?'], ['Snowflake'], ['Databricks'], ['BigQuery'], ['Redshift'], ['Airflow', '(Apache )?Airflow'], ['dbt'], ['Hadoop'],
  ['Rust'], ['Go', 'Golang|Go(?=[,/;)])'], ['PHP'], ['Ruby'], ['Scala'], ['Kotlin'], ['Swift'], ['MATLAB'], ['SAS'], ['SPSS'], ['R', 'R(?! ?& ?D)'], ['VBA'], ['Angular'], ['Vue', 'Vue(\\.js)?'], ['Node.js', 'Node(\\.js|JS)'], ['Django'], ['Ansible'], ['Jenkins'], ['GitLab'],
  ['LangChain'], ['LlamaIndex'], ['CrewAI'], ['OpenAI API', 'OpenAI'], ['Hugging Face', 'Hugging ?Face'], ['Oracle'], ['Redis'], ['Elasticsearch'], ['Neo4j'], ['SAP', 'SAP|S/4HANA'], ['Salesforce'], ['Jira'], ['LightGBM'], ['OpenCV', 'OpenCV|[Cc]omputer [Vv]ision'], ['spaCy'], ['Power Apps', 'Power (Apps|Automate|Platform)']];

const rag = 'Retrieval-augmented generation (RAG)', vec = 'Vector search and embeddings', tests = 'pytest and automated tests', etl = 'ETL and data pipelines', stock = 'Inventory management, safety stock and reorder points';
export const roles = (lang: Lang): Role[] => ([
  ['scientist', 'Data Scientist', 'data.?scien|datenwissenschaft', ['Python', 'SQL', 'Machine learning', 'scikit-learn', 'pandas', 'Statistics', 'Time series forecasting', 'Model evaluation', 'Data visualization', 'Deep learning', 'R']],
  ['analyst', 'Data Analyst', 'data.?analy|datenanaly|business.?analy|\\bBI\\b', ['SQL', 'Python', 'Data analysis', 'Power BI', 'Data visualization', 'Statistics', etl, 'Microsoft Excel', 'Agile and Scrum', 'Tableau']],
  ['ml', 'Machine Learning Engineer', 'machine.?learning|\\bML\\b|MLOps', ['Python', 'Machine learning', 'scikit-learn', 'XGBoost', 'MLflow', 'FastAPI', 'Docker', 'CI/CD', tests, 'Microsoft Azure', 'PyTorch', 'AWS']],
  ['ai', lang === 'en' ? 'AI Engineer' : 'KI Entwicklung', '\\b(AI|KI|LLM|GenAI)\\b|agent', ['Python', 'Large language models (LLMs)', 'LLM agents', 'LangGraph', 'Model Context Protocol (MCP)', 'Claude API', 'FastAPI', tests, rag, vec, 'LangChain']],
  ['data', 'Data Engineer', 'data.?engineer', ['Python', 'SQL', etl, 'PostgreSQL', 'Apache Spark (PySpark)', 'Apache Kafka', 'Docker', 'Microsoft Azure', 'CI/CD', 'Git', 'Airflow', 'dbt']],
  ['software', lang === 'en' ? 'Software Developer' : 'Softwareentwicklung', 'software|back.?end|full.?stack|entwickler|developer|\\.net', ['C#', '.NET', 'Java', 'Spring Boot', 'REST APIs', 'SQL', 'React', 'Docker', 'CI/CD', tests, 'Git', 'Agile and Scrum', 'Angular']],
  ['devops', 'DevOps Engineer', 'dev.?ops|platform|cloud|\\bSRE\\b', ['CI/CD', 'GitHub Actions', 'Docker', 'Kubernetes', 'Terraform', 'Microsoft Azure', 'Git', 'Infrastructure as code', 'Observability', 'Linux', 'AWS', 'Ansible'], 1],
  ['supply', lang === 'en' ? 'Supply Chain Analyst' : 'Supply Chain Analyse', 'supply|logisti|lieferkette|einkauf|procure', ['Demand forecasting', stock, 'Supplier risk', 'SQL', 'Python', 'Power BI', 'Data visualization', 'Procurement', 'Microsoft Excel', 'SAP']],
] as [string, string, string, string[], 1?][]).map(([id, n, a, s, side]) => ({ id, n, a, s, ...(side ? { side } : {}) }));

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');

/** every skill with its proof, in the language of the page */
export function points(lang: Lang): Point[] {
  const en = lang === 'en', cv = en ? site.cvEn : site.cvDe, out: Point[] = [];
  const work = localePath(lang, '/#experience');
  for (const s of [...broad, ...groups.flatMap((g) => g.skills)]) {
    const e: Point['e'] = [], used = [...(s.p ?? [])].sort((a, b) => +!featured.some((f) => f.slug === a) - +!featured.some((f) => f.slug === b));
    if (s.job) e.push({ t: 'EigenSecure', u: work });
    for (const slug of used) { const p = localize(projects.find((x) => x.slug === slug)!, lang); e.push({ t: p.short, u: localePath(lang, `/work/${slug}/`) }); }
    for (const r of s.r ?? []) e.push({ t: `${r} (GitHub)`, u: `${site.github}/${r}` });
    const l = level[s.name] ?? (e.length ? 2 : 1), own = proof[s.name];
    if (own) e.splice(0, e.length, { t: own[lang], u: own.u === 'cv' ? cv : own.u });
    if (!e.length) for (const part of s.c ?? []) { const c = certs.find((x) => x.name.includes(part)); if (!c) throw new Error(`fit.ts: no certificate "${part}"`); e.push({ t: c.name, u: c.url ?? localePath(lang, '/#certificates') }); }
    if (!e.length && s.study) e.push({ t: en ? 'Part of my degree' : 'Teil meines Studiums', u: work });
    if (!e.length) e.push({ t: en ? 'Named on my CV' : 'Steht im Lebenslauf', u: cv });
    out.push({ k: s.name, n: en ? s.name : s.de ?? s.name, l, e: e.slice(0, 3), a: ads[s.name] ?? escape(s.name), ...(capitals.includes(s.name) ? { c: 1 as const } : {}) });
  }
  out.push({ k: 'TensorFlow', n: 'TensorFlow', l: 1, e: [{ t: en ? 'Named under “What I use”, no project yet' : 'Steht unter „Was ich benutze“, noch kein Projekt', u: localePath(lang, '/#toolkit') }], a: 'TensorFlow|Keras' });
  for (const [n, a] of gaps) out.push({ k: n, n, l: 0, e: [], a: a ?? escape(n), c: 1 });
  for (const r of roles(lang)) for (const k of r.s) if (!out.some((p) => p.k === k)) throw new Error(`fit.ts: the role ${r.n} asks for "${k}", which is not a skill`);
  for (const k of Object.keys(ads)) if (!out.some((p) => p.k === k)) throw new Error(`fit.ts: "${k}" has words for job ads but is not a skill`);
  return out;
}
