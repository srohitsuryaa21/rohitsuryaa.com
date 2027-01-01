// Every skill and where it shows, for the role check in the AI box (data/fit.ts) and for the assistant in ask/. Each place is
// checked against its own text when the assistant's index is built, so neither can claim a skill for a project that never names it.
// A skill without a place is only on the CV, and says so.
/** as in i18n/content.ts, written out so the assistant can read this file without the site */
type Lang = 'en' | 'de';

export interface Skill {
  name: string; de?: string; /** finds it in a text */ re: RegExp;
  /** projects on the site, by slug */ p?: string[]; /** public repositories that are not on the site */ r?: string[];
  /** certificates, by a part of their name */ c?: string[]; /** used at EigenSecure */ job?: true; /** part of a degree */ study?: true;
  /** one more true sentence */ note?: Record<Lang, string>;
}

const here: Record<Lang, string> = { en: 'Rohit also used it for the assistant that is answering this question.', de: 'Rohit hat es auch für den Assistenten verwendet, der diese Frage beantwortet.' };
const lab: Record<Lang, string> = { en: 'This comes from one small lab cluster, not from a production system.', de: 'Das stammt aus einem kleinen Cluster im Labor, nicht aus einem produktiven System.' };
const jumo = 'jumo-laser-trimming', wind = 'windmill-pitch-prediction', supply = 'supply-chain-intelligence', car = 'luxury-concierge', air = 'airline-analytics', churn = 'powerco-churn',
  filing = 'financial-chatbot', mcp = 'mcp-document-chat', pay = 'finguard-payops', defi = 'defi-farmer-platform', delay = 'aviation-delay-ontology', race = 'silverstone-telemetry', people = 'employee-attrition', fleet = 'fleetproof';

/** The groups follow the rows of the CV. */
export const groups: { en: string; de: string; skills: Skill[] }[] = [
  { en: 'Programming', de: 'Programmierung', skills: [
    { name: 'Python', re: /\bPython\b/, p: [jumo, wind, supply, car, air, churn, filing, mcp, pay, delay, race], c: ['IBM Data Science', 'BCG GenAI', 'BCG Data Science', 'Introduction to Model Context'] },
    { name: 'SQL', re: /\bSQL\b|SQLite|PostgreSQL/, p: [jumo, pay, defi], r: ['SpaceX-Capstone'], c: ['IBM Data Science'], job: true },
    { name: 'C#', re: /C#/, r: ['aerolink-webrtc'], job: true },
    { name: 'Java', re: /\bJava\b/, p: [pay] },
    { name: 'TypeScript', re: /TypeScript/, p: [pay], r: ['guardcart'], note: here },
    { name: 'JavaScript', re: /JavaScript/, p: [car], r: ['embedded-vehicle-control'] },
    { name: 'C++', re: /C\+\+/, r: ['embedded-vehicle-control'], note: { en: 'This is a firmware draft that has not run on a real board.', de: 'Das ist ein Entwurf für die Firmware, der noch nicht auf einer echten Platine lief.' } },
  ] },
  { en: 'Data science and machine learning', de: 'Data Science und Machine Learning', skills: [
    { name: 'pandas', re: /pandas/, p: [supply, air, churn, delay, race] },
    { name: 'NumPy', re: /NumPy/, p: [churn] },
    { name: 'scikit-learn', re: /scikit-learn/i, p: [air, churn, pay, people] },
    { name: 'XGBoost', re: /XGBoost/, p: [jumo, wind, supply] },
    { name: 'CatBoost', re: /CatBoost/, p: [air] },
    { name: 'Optuna', re: /Optuna/, p: [jumo] },
    { name: 'MLflow', re: /MLflow/, p: [jumo] },
    { name: 'PyTorch', re: /PyTorch/, note: { en: 'Rohit used it in coursework, not in a project on this site.', de: 'Rohit hat es im Studium verwendet, nicht in einem Projekt auf dieser Seite.' } },
    { name: 'Time series forecasting', de: 'Zeitreihenprognosen', re: /time series|forecast/i, p: [wind, supply] },
    { name: 'SARIMA', re: /SARIMA/, p: [supply] },
    { name: 'Classification', de: 'Klassifikation', re: /classif|random forest|booking/i, p: [people, churn, air], r: ['SpaceX-Capstone'] },
    { name: 'Regression', re: /regression/i, p: [wind, people] },
    { name: 'Feature engineering', de: 'Feature Engineering', re: /features?\b/i, p: [wind, churn, people], c: ['BCG Data Science'] },
    { name: 'Model evaluation', de: 'Modellbewertung', re: /cross.validation|five.fold|validation|baseline|error|RMSE/i, p: [jumo, supply, air, churn, people] },
    { name: 'Statistics', de: 'Statistik', re: /statistics|correlation/i, p: [race] },
    { name: 'Explainable machine learning', de: 'Erklärbares Machine Learning', re: /explain/i, p: [people] },
    { name: 'Machine learning in industry and manufacturing', de: 'Machine Learning in Industrie und Fertigung', re: /JUMO/, p: [jumo], note: { en: 'This is a real industrial project with real production data: an MSc team project with the sensor maker JUMO. It is not from the job at EigenSecure, which was software development.', de: 'Das ist ein echtes Projekt aus der Industrie mit echten Daten aus der Fertigung: ein Teamprojekt im Master mit dem Sensorhersteller JUMO. Es gehört nicht zur Stelle bei EigenSecure, dort ging es um Softwareentwicklung.' } },
    { name: 'Data mining', de: 'Data Mining', re: /data mining/i, study: true },
    { name: 'Process mining', de: 'Process Mining', re: /process mining/i, study: true },
    { name: 'Deep learning', de: 'Deep Learning', re: /deep learning/i, study: true },
  ] },
  { en: 'AI and large language models', de: 'KI und Sprachmodelle', skills: [
    { name: 'Large language models (LLMs)', de: 'Große Sprachmodelle (LLMs)', re: /language model|Claude|generative AI/i, p: [car, mcp], r: ['guardcart'], c: ['Introduction to generative AI'], note: here },
    { name: 'LLM agents', de: 'KI-Agenten', re: /agent/i, p: [car], r: ['guardcart'], c: ['Introduction to generative AI'] },
    { name: 'LangGraph', re: /LangGraph/, p: [car] },
    { name: 'Retrieval-augmented generation (RAG)', re: /RAG/, note: { en: 'Rohit built a RAG system: the assistant on this site, the one answering this question. It searches the site, the CV and the project READMEs by meaning and by words, and answers only from what it finds.', de: 'Rohit hat ein RAG-System gebaut: den Assistenten auf dieser Seite, der gerade diese Frage beantwortet. Er durchsucht Website, Lebenslauf und READMEs nach Bedeutung und nach Wörtern und antwortet nur aus den Fundstellen.' } },
    { name: 'Vector search and embeddings', de: 'Vektorsuche und Embeddings', re: /embedding/, note: here },
    { name: 'Model Context Protocol (MCP)', re: /MCP|Model Context Protocol/, p: [mcp], c: ['Model Context Protocol: Advanced', 'Introduction to Model Context'] },
    { name: 'Claude API', re: /Claude/, p: [car, mcp], r: ['guardcart'] },
    { name: 'Ollama', re: /Ollama/ },
    { name: 'Rule based natural language processing', de: 'Regelbasierte Sprachverarbeitung (NLP)', re: /Rule based NLP/i, p: [filing] },
  ] },
  { en: 'Data engineering and BI', de: 'Data Engineering und BI', skills: [
    { name: 'ETL and data pipelines', de: 'ETL und Datenpipelines', re: /pipeline|ETL|data workflows/i, p: [supply, delay], job: true },
    { name: 'PostgreSQL', re: /PostgreSQL/, p: [pay], job: true },
    { name: 'MySQL', re: /MySQL/, job: true },
    { name: 'MongoDB', re: /MongoDB/, job: true },
    { name: 'SQLite', re: /SQLite/, p: [jumo, defi] },
    { name: 'Apache Spark (PySpark)', re: /PySpark/, p: [delay] },
    { name: 'Apache Kafka', re: /Kafka/, p: [pay] },
    { name: 'Power BI', re: /Power BI/, p: [delay] },
    { name: 'Plotly Dash', re: /\bDash\b/, p: [supply], r: ['SpaceX-Capstone'] },
    { name: 'Microsoft Excel', re: /Excel/ },
    { name: 'Data visualization', de: 'Datenvisualisierung', re: /dashboard|data visualization/i, p: [supply, delay], r: ['SpaceX-Capstone'], study: true },
  ] },
  { en: 'Supply chain analytics', de: 'Supply-Chain-Analytics', skills: [
    { name: 'Demand forecasting', de: 'Bedarfsprognose', re: /demand forecast/i, p: [supply], c: ['Airbus'] },
    { name: 'Inventory management, safety stock and reorder points', de: 'Bestandsmanagement, Sicherheitsbestand und Bestellpunkte', re: /inventory|safety stock|reorder/i, p: [supply], c: ['Airbus'] },
    { name: 'Procurement', de: 'Beschaffung', re: /procurement/i, c: ['Airbus'] },
    { name: 'Supplier risk', de: 'Lieferantenrisiko', re: /risk/i, p: [supply] },
  ] },
  { en: 'Software development', de: 'Softwareentwicklung', skills: [
    { name: '.NET', re: /\.NET/, job: true },
    { name: 'ASP.NET Core', re: /ASP\.NET Core/ },
    { name: 'Blazor', re: /Blazor/ },
    { name: 'Spring Boot', re: /Spring Boot/, p: [pay] },
    { name: 'FastAPI', re: /FastAPI/, p: [jumo, car, pay] },
    { name: 'React', re: /\bReact\b/, p: [jumo, pay] },
    { name: 'REST APIs', de: 'REST-APIs', re: /REST API/, job: true },
    { name: 'pytest and automated tests', de: 'pytest und automatisierte Tests', re: /pytest|tests?\b/i, p: [car, filing, mcp, churn] },
    { name: 'Agile and Scrum', de: 'Agile Entwicklung und Scrum', re: /Agile|Scrum/, job: true },
    { name: 'WebRTC', re: /WebRTC/, r: ['aerolink-webrtc'] },
    { name: 'Blockchain with Solidity, Ethereum and Web3.py', de: 'Blockchain mit Solidity, Ethereum und Web3.py', re: /Solidity/, p: [defi] },
  ] },
  { en: 'DevOps and cloud', de: 'DevOps und Cloud', skills: [
    { name: 'CI/CD', re: /CI\/CD|GitHub Actions|Pipeline Engineering/, p: [pay, filing, fleet], c: ['DevOps'], job: true },
    { name: 'GitHub Actions', re: /GitHub Actions/, p: [pay, filing, fleet] },
    { name: 'Docker', re: /Docker/, p: [pay, fleet] },
    { name: 'Microsoft Azure', re: /Azure/, p: [jumo, fleet] },
    { name: 'Kubernetes', re: /Kubernetes/, p: [fleet], note: lab },
    { name: 'Terraform', re: /Terraform/, p: [fleet], note: lab },
    { name: 'Azure DevOps', re: /DevOps/, c: ['DevOps'], note: { en: 'Rohit learned it in a course.', de: 'Rohit hat es in einem Kurs gelernt.' } },
    { name: 'Infrastructure as code', de: 'Infrastructure as Code', re: /IaC|Infrastructure as code|Terraform/i, p: [fleet], c: ['DevOps'], note: lab },
    { name: 'Observability', re: /Observability/, c: ['DevOps'], note: { en: 'Rohit learned it in a course.', de: 'Rohit hat es in einem Kurs gelernt.' } },
    { name: 'Git', re: /\bGit\b/, note: { en: 'The code of the public projects is on GitHub.', de: 'Der Code der öffentlichen Projekte liegt auf GitHub.' } },
    { name: 'Linux', re: /Linux/ },
  ] },
];
