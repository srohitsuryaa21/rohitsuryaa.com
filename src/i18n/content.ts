// All page copy, in English and German. Keep it plain and free of dashes.
export type Lang = 'en' | 'de';
export const langs: Lang[] = ['en', 'de'];

export const site = {
  email: 'Rohitsuryaas21@gmail.com',
  linkedin: 'https://www.linkedin.com/in/rohitsuryaa/',
  github: 'https://github.com/srohitsuryaa21',
  /** every public project repo publishes a browser demo at this address plus its name */
  demos: 'https://srohitsuryaa21.github.io',
  cvEn: '/resumes/Rohit-Suryaa-Saravanan-CV-EN.pdf',
  cvDe: '/resumes/Rohit-Suryaa-Saravanan-CV-DE.pdf',
};

/** Address of the answer server. Until there is one the assistant says that it is still being built: the reasons and the
    finder work, typed questions are not sent anywhere. */
export const askUrl: string = import.meta.env.PUBLIC_ASK_URL ?? '';
export const askSoon = !askUrl;

/** Path of the same page in another language. */
export const localePath = (lang: Lang, path = '/') => (lang === 'en' ? path : `/de${path}`);

export const home = {
  en: {
    htmlTitle: 'Rohit Suryaa Saravanan | Software Developer & Data Scientist',
    description: 'Software developer and data scientist in Fulda, Germany. Backends, data pipelines, machine learning and AI agents, with eight projects told as interactive stories.',
    role: 'Software developer & data scientist',
    loaderWords: ['Code', 'Data', 'Models', 'Systems'],
    nav: { work: 'Work', about: 'Who am I', experience: 'Experience', contact: 'Contact', home: 'Rohit Suryaa, back to top', switchLabel: 'Deutsch', switchText: 'DE', toLight: 'Switch to white mode', toDark: 'Switch to dark mode' },
    hero: {
      sr: 'Rohit Suryaa Saravanan. I turn raw data into forecasts, AI agents, APIs, pipelines and decisions people trust.',
      before: 'I turn raw data', mid: 'into', after: 'people trust.',
      // the flap board: word, the project behind it, why it exists, and two details worth knowing. All from the case studies.
      board: [
        { word: 'Forecasts', slug: 'supply-chain-intelligence', ask: 'Why did you build a demand forecast?', why: 'Order data sat in many tables, so nobody could see demand, delivery and seller risk in one place.', facts: ['I bet on machine learning. XGBoost lost, even to “same as last week”.', 'With only 86 weeks of history, a classic SARIMA model beat them all.'], value: '18.5%', unit: 'forecast error' },
        { word: 'AI agents', slug: 'luxury-concierge', ask: 'Why did you build a car adviser?', why: 'Ask a chatbot what a used car costs and it may give you a confident number from memory.', facts: ['Claude may only quote a price from a web page. Python checks the quote.', 'If a figure is not in the source, the whole sentence is deleted.'], value: '49', unit: 'automated tests' },
        { word: 'APIs', slug: 'finguard-payops', ask: 'Why did you build a payment platform?', why: 'Payment teams in the EU need systems they can audit and control, not just a list of transactions.', facts: ['Seven rules add up risk points, and each one is a reason you can read.', '€8,500 to a new recipient by an unverified customer goes to a person first.'], value: '85', unit: 'risk points for that payment' },
        { word: 'Pipelines', slug: 'aviation-delay-ontology', ask: 'Why did you build a flight delay pipeline?', why: 'Raw flight records answer nothing. They first need a clean model that people can query.', facts: ['Every flight is linked to its airport, so every question becomes a filter.', 'O’Hare averaged 21.1 minutes of delay, Atlanta 13.6.'], value: '63,029', unit: 'flights in June 2018' },
        { word: 'Decisions', slug: 'jumo-laser-trimming', ask: 'Why did your team build a laser model?', why: 'The laser has to be set before the steps that shift a sensor’s resistance. Someone must predict that shift.', facts: ['The first model looked brilliant, but on the wrong target. We went back.', 'Every recommendation is saved with its inputs, and the operator decides.'], value: '99.63%', unit: 'within ±0.1 tolerance' },
      ],
      name: 'Rohit Suryaa Saravanan', sub: 'Software developer & data scientist · Fulda, Germany',
      open: 'Open to opportunities',
      ctaWork: 'See the work', ctaContact: 'Get in touch',
      scroll: 'Scroll ↓',
    },
    about: {
      label: 'Who am I?', aside: 'Engineer by training. Researcher by habit.',
      // {name} becomes that organisation's logo
      manifesto: 'Data science meets software engineering. Learned at {srm}, put to work at {eigensecure}, published with {ieee}, now a master’s at {fulda}.',
      cursor: 'Hallo!', caption: 'Chennai 13.08° N → Fulda 50.55° N',
      lead: 'I like the moment a hard problem starts to make sense.',
      body: [
        'I build the model and the system it lives in. Half backend and .NET, half forecasting, ML and AI agents.',
        'My favourite problems need both.',
      ],
      facts: [['Based', 'Fulda, Germany'], ['From', 'Chennai, India'], ['Languages', 'English · Deutsch'], ['Looking for', 'Software, backend, data and ML roles']],
      cv: [{ label: 'Résumé (English)', href: site.cvEn, lang: 'en' }, { label: 'Lebenslauf (Deutsch)', href: site.cvDe, lang: 'de' }],
    },
    finder: { title: 'Find something', open: 'Find a skill or project', placeholder: 'Python, forecasting, SQL …', close: 'Close', tools: 'Tools', where: 'where I used it', one: 'place', many: 'places', all: 'Pick a tool, or type anything.', groups: ['Projects', 'Papers', 'Certificates', 'Work and study'], none: 'Nothing here names that yet.', ask: 'Ask me directly →' },
    // the role check (src/data/fit.ts, src/scripts/fit.ts)
    fit: {
      ask: 'Which role are you hiring for?', hint: 'Pick one and get a checklist with proof. It also says what is missing.', ad: 'Paste a job ad', bar: 'Hiring? Check if I fit your role.', go: 'Check this role',
      back: '← All roles and projects', kicker: 'Role check', adTitle: 'Your job ad', adLabel: 'The text of your job ad, in English or German', adPlaceholder: 'Paste the whole ad here. It stays in your browser and is not sent anywhere.', check: 'Check it', again: 'Check another ad',
      verdict: { strong: 'Yes, this fits well.', good: 'Yes, with a few gaps.', partly: 'Honestly, only partly.', few: 'There is too little here for me to judge.' },
      sum: '{a} of {n} skills shown in my projects or at work.', none: 'I look for the names of tools and skills, and found fewer than three. Paste the full ad, or pick a role.',
      groups: ['Not there yet', 'Learned, or on my CV', 'Shown in my projects or at work'], also: 'Beyond the skills',
      say: { german: 'Strong German: I am at A2 and improving.', germanPlus: 'German as a plus: I am at A2 and improving.', germanBasic: 'Basic German: A2, and improving.', english: 'English: C1, fluent.', years: 'Years of experience: I have just over one, as a software engineer.', yearsOk: 'Experience: just over one year as a software engineer.',
        student: 'Enrolled in MSc Data Science at Hochschule Fulda, expected until April 2028.', hours: 'Available now, up to 20 hours a week during the semester.', langs: 'English C1, German A2 and improving.', place: 'In Fulda, open to all of Germany or remote.' },
      copy: 'Copy the checklist', copied: 'Copied ✓', cv: 'Open my CV', write: 'Write to me', fail: 'The checklist did not load. Please try again, or open my CV.',
      note: 'No AI guesses here. The list comes from my projects, job and certificates, and every proof is a link. For a role I use the skills such ads usually ask for; for your ad, the ones it names.',
    },
    // the assistant (src/scripts/ask.ts)
    ask: {
      soon: { tag: 'New', title: 'The role check already works.', body: 'Free questions to my AI come soon. Until then, the answers below are in my own words.', placeholder: 'Type a tool or a project …' },
      dock: 'Ask my AI about me', openLong: 'Ask about my work, or find a project', bar: 'Ask my AI anything about me', barGo: 'Ask my AI', why: 'Ask why I built it', own: 'In my own words, taken from the case study on this site.',
      placeholder: 'Ask a question, or type a tool …', again: 'Ask something else …', label: 'Ask the assistant', enter: 'Enter',
      try: 'Employers often ask', examples: ['Has Rohit used SQL at work?', 'How well does Rohit speak German?', 'What was Rohit’s own part in the JUMO project?', 'Which projects use AI agents?'],
      browse: 'Or pick a tool', back: '← All projects and tools', searching: 'Searching my site, CV and code …', reading: 'Reading {n} passages …',
      sources: 'Where this comes from', also: 'These pages may help', kinds: { project: 'Project on this site', paper: 'IEEE paper', certificate: 'Certificate', job: 'CV', cv: 'CV', skill: 'Skill, from my CV', about: 'On this site', readme: 'Code on GitHub', fact: 'From Rohit' },
      note: 'Written by an AI from my site, CV and READMEs. It can be wrong, so check the sources. An open model on Cloudflare reads your question, and this site does not save it.',
      states: {
        unknown: 'My site does not say. Please ask me directly, I am happy to answer.', offtopic: 'I can only answer questions about Rohit and Rohit’s work.',
        withdrawn: 'I could not back that answer up with a source, so I am not showing it. Please ask me directly.', busy: 'Too many questions right now. Please try again in a minute.',
        error: 'The assistant is not answering right now.', off: 'The assistant is taking a break.', rest: 'My AI has answered its share of questions for today and is back tomorrow. These pages may already help.', many: 'That was a lot of questions. Please try again later, or write to me.',
      },
      write: 'Write to me →',
    },
    statsMore: 'The story',
    stats: [
      { value: 96, suffix: '%', label: 'Prediction accuracy', note: 'Windmill pitch model, IEEE 2023', why: 'Pitch error fell from 8.6% to 2.3%.' },
      { value: 98666, suffix: '', label: 'Orders analysed', note: 'Supply chain pipeline', why: 'Orders from a real online store: 92.1% of items on time, 881 sellers scored for risk.' },
      { value: 63, suffix: 'K', label: 'Flights modelled', note: 'Aviation delay model', why: 'O’Hare averaged 21.1 minutes of delay. Atlanta, 13.6.' },
      { value: 2, suffix: '', label: 'IEEE papers', note: 'Machine learning and blockchain finance', pad: true, why: 'Windmill pitch prediction (2023) and blockchain finance for farmers (2024).' },
    ],
    work: {
      label: 'What I built', title: 'Four fields.', titleEm: 'Eight projects.',
      intro: 'One from a real factory line. Seven with all the code on GitHub.',
      index: 'Project index', cursor: 'Play ▶', play: 'Play the story', demo: 'Live demo', tiles: ['The project', 'The question', 'The problem', 'In numbers', 'What I built', 'What came out of it', 'Now watch the whole story'], tilePrev: '← Back', tileNext: 'Next →', scenes: 'scenes', caseStudy: 'Case study', story: 'Interactive story', source: 'Source', more: 'More on GitHub',
    },
    principles: {
      label: 'How I think', aside: 'Three rules, with proof',
      // the words next to the dots, scene by scene (scripts/thinking.ts)
      scenes: [['67 leaving customers reached', '300 calls in total', '140 not reached'], ['Requests', 'One API', 'Versioned model', 'Audit log'], ['Average booking rate', 'Top tenth: 3 times that']],
      items: [
        { title: 'Measure the outcome.', body: 'A model only matters if it improves a decision.', proof: 'With 300 calls, it reaches 67 of the 207 customers who leave.', slug: 'powerco-churn' },
        { title: 'Build for production.', body: 'Clean APIs and readable logs. The boring parts earn trust.', proof: 'An API, versioned models and an audit log an operator can check.', slug: 'jumo-laser-trimming' },
        { title: 'Explain it simply.', body: 'If the team cannot follow it, it is not finished.', proof: 'The top tenth books three times as often as the average.', slug: 'airline-analytics' },
      ],
    },
    experience: {
      label: 'Where I have been', title: 'Built across', titleEm: 'the stack.',
      timeline: [
        { when: '2020 to 2024', what: 'BTech Computer Science and Engineering', where: 'SRM Institute of Science and Technology · Chennai, India', stop: 'Chennai', body: 'Specialization in Big Data Analytics, First Class with Distinction. Both IEEE papers came from here.', tags: [] as string[] },
        { when: '2024 to 2025', what: 'Associate Software Engineer', where: 'EigenSecure · USA, remote', stop: 'Remote · USA', body: 'Backend APIs, access control and compliance workflows for a cybersecurity startup.', tags: ['C# / .NET', 'REST APIs', 'SQL', 'Agile'] },
        { when: '2025 to now', what: 'MSc Data Science', where: 'Hochschule Fulda · Germany', stop: 'Fulda', body: 'Statistics, ML and data engineering. Most projects here grew from it.', tags: [] as string[] },
      ],
      papersLabel: 'Research', papersTitle: 'Published twice.', papersEm: 'Both with IEEE.', papersRead: 'Read the paper', papersCase: 'See the project',
      // the titles exactly as published, in both languages
      papers: ['Windmill Pitch Prediction and Error Correction with Adaptive Control and Current Generation Analysis Using Data Analysis', 'Empowering Small-Scale Farmers with Decentralized Finance (DeFi) via Ethereum Smart Contracts'],
    },
    // the certificates themselves live in src/data/certs.ts
    certificates: { label: 'Certificates', title: 'Always learning.', titleEm: 'With proof.', intro: 'Every link opens the original, so you can check it yourself.', check: 'Check it', built: 'What I built:', fits: 'In practice:', count: ['certificate', 'certificates'] },
    contact: {
      label: 'Say hello', aside: 'Software, backend, data and ML roles. Germany or remote.',
      kicker: 'Have a problem worth solving?', title: 'Let’s build something', titleEm: 'worth using.',
      write: ['Get in', 'touch'], writeCursor: 'Say hi', linkedinCursor: 'Connect',
      copy: 'Copy', copied: 'Copied ✓', copyFail: 'Press Ctrl+C to copy',
      rights: 'Rohit Suryaa Saravanan', time: 'Fulda local time', top: 'Back to top ↑',
    },
    network: {
      label: 'What I use', title: 'From raw data', titleEm: 'to results.', layerWord: 'Layer',
      layers: [
        { name: 'Raw data', title: 'It always starts messy.', body: 'Turbine logs, 98,666 orders, 63,000 flights, race telemetry. Always messy.', nodes: ['Sensors', 'Orders', 'Flights', 'Telemetry', 'Text'] },
        { name: 'Clean and shape', title: 'Most of the work happens here.', body: 'Join, fix, build features. Wrong data in, wrong answers out.', nodes: ['Python', 'Pandas', 'SQL', 'PySpark', 'PostgreSQL'] },
        { name: 'Model', title: 'Then the patterns.', body: 'Forecasts and classifiers, always checked against a simple baseline.', nodes: ['Scikit-learn', 'XGBoost', 'TensorFlow', 'Time series', 'Statistics'] },
        { name: 'Build', title: 'A model nobody can call is just a notebook.', body: 'Services, APIs and agents, so people can actually use the model.', nodes: ['C# / .NET', 'Java', 'FastAPI', 'LangGraph', 'Claude API'] },
        { name: 'Ship', title: 'Deployed, versioned, boring.', body: 'Containers and pipelines that test every change before it goes out.', nodes: ['DevOps', 'Azure', 'Docker', 'CI/CD', 'Git'] },
        { name: 'Results', title: 'The part people see.', body: 'Pitch error down to 2.3%, 18.5% forecast error, an agent that never invents a price.', nodes: ['2.3% pitch error', '18.5% MAPE', '63K flights', 'Supply chain', '2 IEEE papers'] },
      ],
    },
    numberLocale: 'en-US',
  },
  de: {
    htmlTitle: 'Rohit Suryaa Saravanan | Softwareentwickler & Data Scientist',
    description: 'Softwareentwickler und Data Scientist in Fulda. Backends, Datenpipelines, Machine Learning und Agentensysteme, mit acht Projekten als interaktive Stories.',
    role: 'Softwareentwickler & Data Scientist',
    loaderWords: ['Code', 'Daten', 'Modelle', 'Systeme'],
    nav: { work: 'Projekte', about: 'Wer bin ich', experience: 'Erfahrung', contact: 'Kontakt', home: 'Rohit Suryaa, nach oben', switchLabel: 'English', switchText: 'EN', toLight: 'Zum hellen Modus wechseln', toDark: 'Zum dunklen Modus wechseln' },
    hero: {
      sr: 'Rohit Suryaa Saravanan. Ich mache aus Rohdaten Prognosen, Agenten, APIs, Pipelines und Antworten, denen man vertraut.',
      before: 'Ich mache Rohdaten', mid: 'zu', after: 'denen man vertraut.',
      board: [
        { word: 'Prognosen', slug: 'supply-chain-intelligence', ask: 'Warum haben Sie eine Bedarfsprognose gebaut?', why: 'Die Bestelldaten lagen in vielen Tabellen. Niemand sah Nachfrage, Lieferung und Verkäuferrisiko an einem Ort.', facts: ['Ich habe auf Machine Learning gesetzt. XGBoost verlor sogar gegen „wie letzte Woche“.', 'Bei nur 86 Wochen Daten schlug ein klassisches SARIMA Modell alle anderen.'], value: '18,5 %', unit: 'Prognosefehler' },
        { word: 'Agenten', slug: 'luxury-concierge', ask: 'Warum haben Sie einen Autoberater gebaut?', why: 'Fragt man einen Chatbot nach dem Preis eines Gebrauchtwagens, nennt er oft überzeugt eine Zahl aus dem Gedächtnis.', facts: ['Claude darf Preise nur von Webseiten zitieren. Python prüft das Zitat.', 'Steht eine Zahl nicht in der Quelle, wird der ganze Satz gelöscht.'], value: '49', unit: 'automatische Tests' },
        { word: 'APIs', slug: 'finguard-payops', ask: 'Warum haben Sie eine Zahlungsplattform gebaut?', why: 'Zahlungsteams in der EU brauchen Systeme, die sie prüfen und steuern können, nicht nur eine Liste von Buchungen.', facts: ['Sieben Regeln vergeben Risikopunkte, und jede ist ein lesbarer Grund.', '8.500 € an einen neuen Empfänger von einem nicht geprüften Kunden sieht zuerst ein Mensch.'], value: '85', unit: 'Risikopunkte für diese Zahlung' },
        { word: 'Pipelines', slug: 'aviation-delay-ontology', ask: 'Warum haben Sie eine Pipeline für Flüge gebaut?', why: 'Rohe Flugdaten beantworten nichts. Zuerst brauchen sie ein sauberes Modell, das man abfragen kann.', facts: ['Jeder Flug ist mit seinem Flughafen verknüpft, so wird jede Frage zum Filter.', 'O’Hare kam im Schnitt auf 21,1 Minuten Verspätung, Atlanta auf 13,6.'], value: '63.029', unit: 'Flüge im Juni 2018' },
        { word: 'Antworten', slug: 'jumo-laser-trimming', ask: 'Warum hat Ihr Team ein Lasermodell gebaut?', why: 'Der Laser wird eingestellt, bevor weitere Schritte den Widerstand des Sensors verschieben. Das muss man vorhersagen.', facts: ['Das erste Modell sah brillant aus, aber mit dem falschen Ziel. Wir gingen zurück.', 'Jede Empfehlung wird mit ihren Eingaben gespeichert, und der Mensch entscheidet.'], value: '99,63 %', unit: 'innerhalb der Toleranz ±0,1' },
      ],
      name: 'Rohit Suryaa Saravanan', sub: 'Softwareentwickler & Data Scientist · Fulda',
      open: 'Offen für neue Aufgaben',
      ctaWork: 'Projekte ansehen', ctaContact: 'Kontakt aufnehmen',
      scroll: 'Scrollen ↓',
    },
    about: {
      label: 'Wer bin ich?', aside: 'Informatiker von Haus aus. Forscher aus Gewohnheit.',
      // {name} becomes that organisation's logo
      manifesto: 'Data Science trifft Softwareentwicklung. Gelernt an der {srm}, angewandt bei {eigensecure}, veröffentlicht mit {ieee}, jetzt im Master an der {fulda}.',
      cursor: 'Hallo!', caption: 'Chennai 13,08° N → Fulda 50,55° N',
      lead: 'Ich mag den Moment, in dem ein schweres Problem plötzlich Sinn ergibt.',
      body: [
        'Ich baue das Modell und das System drumherum. Halb Backend und .NET, halb Prognosen, ML und KI Agenten.',
        'Die besten Probleme brauchen beides.',
      ],
      facts: [['Wohnort', 'Fulda, Deutschland'], ['Herkunft', 'Chennai, Indien'], ['Sprachen', 'Englisch · Deutsch'], ['Gesucht', 'Stellen in Software, Backend, Data und ML']],
      cv: [{ label: 'Lebenslauf (Deutsch)', href: site.cvDe, lang: 'de' }, { label: 'Résumé (English)', href: site.cvEn, lang: 'en' }],
    },
    finder: { title: 'Etwas finden', open: 'Skill oder Projekt finden', placeholder: 'Python, Prognose, SQL …', close: 'Schließen', tools: 'Tools', where: 'wo ich es benutzt habe', one: 'Treffer', many: 'Treffer', all: 'Wähle ein Tool oder tippe etwas ein.', groups: ['Projekte', 'Veröffentlichungen', 'Zertifikate', 'Beruf und Studium'], none: 'Dazu steht hier noch nichts.', ask: 'Frag mich direkt →' },
    fit: {
      ask: 'Welche Stelle möchten Sie besetzen?', hint: 'Stelle wählen und eine Checkliste mit Belegen bekommen. Sie nennt auch, was fehlt.', ad: 'Stellenanzeige einfügen', bar: 'Sie stellen ein? Prüfen Sie, ob ich passe.', go: 'Diese Stelle prüfen',
      back: '← Alle Stellen und Projekte', kicker: 'Stellen Check', adTitle: 'Ihre Stellenanzeige', adLabel: 'Der Text Ihrer Stellenanzeige, auf Deutsch oder Englisch', adPlaceholder: 'Die ganze Anzeige hier einfügen. Der Text bleibt in Ihrem Browser und wird nirgendwohin gesendet.', check: 'Prüfen', again: 'Andere Anzeige prüfen',
      verdict: { strong: 'Ja, das passt gut.', good: 'Ja, mit ein paar Lücken.', partly: 'Ehrlich gesagt nur teilweise.', few: 'Hier steht zu wenig für ein Urteil.' },
      sum: '{a} von {n} Kenntnissen in Projekten oder im Beruf belegt.', none: 'Ich suche nach Namen von Tools und Kenntnissen und habe weniger als drei gefunden. Bitte die ganze Anzeige einfügen oder eine Stelle wählen.',
      groups: ['Noch nicht da', 'Gelernt oder im Lebenslauf', 'In Projekten oder im Beruf belegt'], also: 'Neben den Kenntnissen',
      say: { german: 'Sehr gutes Deutsch: Ich bin bei A2 und lerne weiter.', germanPlus: 'Deutsch von Vorteil: Ich bin bei A2 und lerne weiter.', germanBasic: 'Grundkenntnisse in Deutsch: A2, ich lerne weiter.', english: 'Englisch: C1, fließend.', years: 'Jahre an Erfahrung: Ich habe gut eines, in der Softwareentwicklung.', yearsOk: 'Erfahrung: gut ein Jahr in der Softwareentwicklung.',
        student: 'Immatrikuliert im Master Data Science an der Hochschule Fulda, voraussichtlich bis April 2028.', hours: 'Ab sofort verfügbar, im Semester bis zu 20 Stunden pro Woche.', langs: 'Englisch C1, Deutsch A2, ich lerne weiter.', place: 'In Fulda, offen für ganz Deutschland oder remote.' },
      copy: 'Checkliste kopieren', copied: 'Kopiert ✓', cv: 'Lebenslauf öffnen', write: 'Mir schreiben', fail: 'Die Checkliste wurde nicht geladen. Bitte noch einmal versuchen oder den Lebenslauf öffnen.',
      note: 'Hier rät keine KI. Die Liste kommt aus meinen Projekten, meinem Beruf und meinen Zertifikaten, und jeder Beleg ist ein Link. Bei einer Stelle gelten die Kenntnisse, die solche Anzeigen meist verlangen, bei Ihrer Anzeige die genannten.',
    },
    ask: {
      soon: { tag: 'Neu', title: 'Der Stellen Check geht schon.', body: 'Freie Fragen an meine KI kommen bald. Bis dahin stehen unten Antworten in meinen eigenen Worten.', placeholder: 'Tool oder Projekt eintippen …' },
      dock: 'Fragen Sie meine KI', openLong: 'Etwas fragen oder ein Projekt finden', bar: 'Fragen Sie meine KI alles über mich', barGo: 'KI fragen', why: 'Fragen, warum ich es gebaut habe', own: 'In meinen eigenen Worten, aus der Fallstudie auf dieser Seite.',
      placeholder: 'Frage stellen oder Tool eintippen …', again: 'Noch eine Frage …', label: 'Den Assistenten fragen', enter: 'Enter',
      try: 'Das fragen Arbeitgeber oft', examples: ['Hat Rohit im Beruf mit SQL gearbeitet?', 'Wie gut spricht Rohit Deutsch?', 'Was war Rohits eigener Teil im Projekt mit JUMO?', 'Welche Projekte nutzen KI Agenten?'],
      browse: 'Oder ein Tool wählen', back: '← Alle Projekte und Tools', searching: 'Suche in Website, Lebenslauf und Code …', reading: 'Lese {n} Textstellen …',
      sources: 'Woher das kommt', also: 'Diese Seiten könnten helfen', kinds: { project: 'Projekt auf dieser Seite', paper: 'IEEE Paper', certificate: 'Zertifikat', job: 'Lebenslauf', cv: 'Lebenslauf', skill: 'Kenntnis, aus dem Lebenslauf', about: 'Auf dieser Seite', readme: 'Code auf GitHub', fact: 'Von Rohit' },
      note: 'Von einer KI aus Website, Lebenslauf und READMEs geschrieben. Sie kann sich irren, also bitte die Quellen prüfen. Ein offenes Modell bei Cloudflare liest Ihre Frage, diese Seite speichert sie nicht.',
      states: {
        unknown: 'Das steht nicht auf meiner Seite. Fragen Sie mich gern direkt.', offtopic: 'Ich beantworte nur Fragen zu Rohit und Rohits Arbeit.',
        withdrawn: 'Für diese Antwort fand sich kein Beleg, deshalb zeige ich sie nicht. Fragen Sie mich gern direkt.', busy: 'Gerade kommen zu viele Fragen. Bitte in einer Minute noch einmal versuchen.',
        error: 'Der Assistent antwortet gerade nicht.', off: 'Der Assistent macht gerade Pause.', rest: 'Meine KI hat für heute genug Fragen beantwortet und ist morgen wieder da. Diese Seiten helfen vielleicht schon.', many: 'Das waren viele Fragen. Bitte später noch einmal versuchen oder mir schreiben.',
      },
      write: 'Mir schreiben →',
    },
    statsMore: 'Hintergrund',
    stats: [
      { value: 96, suffix: ' %', label: 'Vorhersagegenauigkeit', note: 'Pitchmodell für Windkraftanlagen, IEEE 2023', why: 'Der Fehler beim Blattwinkel sank von 8,6 % auf 2,3 %.' },
      { value: 98666, suffix: '', label: 'Analysierte Bestellungen', note: 'Pipeline für Lieferketten', why: 'Bestellungen eines echten Onlineshops: 92,1 % der Artikel pünktlich, 881 Verkäufer bewertet.' },
      { value: 63, suffix: 'K', label: 'Modellierte Flüge', note: 'Modell für Flugverspätungen', why: 'O’Hare: im Schnitt 21,1 Minuten Verspätung. Atlanta: 13,6.' },
      { value: 2, suffix: '', label: 'Veröffentlichungen', note: 'IEEE, Machine Learning und Blockchain', pad: true, why: 'Windrad Pitch Prognose (2023) und Blockchain Finanzierung für Bauern (2024).' },
    ],
    work: {
      label: 'Was ich gebaut habe', title: 'Vier Gebiete.', titleEm: 'Acht Projekte.',
      intro: 'Eins aus einer echten Fertigungslinie. Sieben mit dem ganzen Code auf GitHub.',
      index: 'Projektübersicht', cursor: 'Abspielen ▶', play: 'Story abspielen', demo: 'Live Demo', tiles: ['Das Projekt', 'Die Frage', 'Das Problem', 'In Zahlen', 'Was ich gebaut habe', 'Was dabei herauskam', 'Jetzt die ganze Story ansehen'], tilePrev: '← Zurück', tileNext: 'Weiter →', scenes: 'Szenen', caseStudy: 'Fallstudie', story: 'Interaktive Story', source: 'Code', more: 'Mehr auf GitHub',
    },
    principles: {
      label: 'Wie ich denke', aside: 'Drei Regeln, mit Beleg',
      scenes: [['67 Abgänge erreicht', '300 Anrufe insgesamt', '140 nicht erreicht'], ['Anfragen', 'Eine API', 'Versioniertes Modell', 'Audit Log'], ['Buchungsrate im Schnitt', 'Bestes Zehntel: 3 mal so hoch']],
      items: [
        { title: 'Das Ergebnis messen.', body: 'Ein Modell zählt nur, wenn es eine Entscheidung verbessert.', proof: 'Mit 300 Anrufen erreicht es 67 der 207 Kunden, die gehen.', slug: 'powerco-churn' },
        { title: 'Für den Betrieb bauen.', body: 'Saubere APIs und lesbare Logs. Die langweiligen Teile schaffen Vertrauen.', proof: 'Eine API, versionierte Modelle und ein Audit Log, das ein Bediener prüfen kann.', slug: 'jumo-laser-trimming' },
        { title: 'Einfach erklären.', body: 'Wenn das Team nicht folgen kann, ist es nicht fertig.', proof: 'Im besten Zehntel wird dreimal so oft gebucht wie im Schnitt.', slug: 'airline-analytics' },
      ],
    },
    experience: {
      label: 'Wo ich war', title: 'Vom Backend', titleEm: 'bis zum Modell.',
      timeline: [
        { when: '2020 bis 2024', what: 'B.Tech. Computer Science and Engineering', where: 'SRM Institute of Science and Technology · Chennai, Indien', stop: 'Chennai', body: 'Schwerpunkt Big Data Analytics, Abschluss „First Class with Distinction“. Beide IEEE Paper entstanden hier.', tags: [] as string[] },
        { when: '2024 bis 2025', what: 'Associate Software Engineer', where: 'EigenSecure · USA, remote', stop: 'Remote · USA', body: 'Backend APIs, Zugriffskontrolle und Compliance Abläufe für ein Cybersecurity Startup.', tags: ['C# / .NET', 'REST APIs', 'SQL', 'Agile'] },
        { when: '2025 bis heute', what: 'M.Sc. Data Science', where: 'Hochschule Fulda · Deutschland', stop: 'Fulda', body: 'Statistik, ML und Data Engineering. Die meisten Projekte hier sind daraus entstanden.', tags: [] as string[] },
      ],
      papersLabel: 'Forschung', papersTitle: 'Zweimal veröffentlicht.', papersEm: 'Beide bei IEEE.', papersRead: 'Paper lesen', papersCase: 'Zum Projekt',
      papers: ['Windmill Pitch Prediction and Error Correction with Adaptive Control and Current Generation Analysis Using Data Analysis', 'Empowering Small-Scale Farmers with Decentralized Finance (DeFi) via Ethereum Smart Contracts'],
    },
    certificates: { label: 'Zertifikate', title: 'Immer am Lernen.', titleEm: 'Mit Nachweis.', intro: 'Jeder Link öffnet das Original. So kannst du es selbst prüfen.', check: 'Ansehen', built: 'Daraus gebaut:', fits: 'In der Praxis:', count: ['Zertifikat', 'Zertifikate'] },
    contact: {
      label: 'Sag hallo', aside: 'Stellen in Software, Backend, Data und ML. Deutschland oder remote.',
      kicker: 'Ein Problem, das sich zu lösen lohnt?', title: 'Bauen wir etwas,', titleEm: 'das man gern benutzt.',
      write: ['Nachricht', 'schreiben'], writeCursor: 'Hallo', linkedinCursor: 'Vernetzen',
      copy: 'Kopieren', copied: 'Kopiert ✓', copyFail: 'Mit Strg+C kopieren',
      rights: 'Rohit Suryaa Saravanan', time: 'Ortszeit Fulda', top: 'Nach oben ↑',
    },
    network: {
      label: 'Womit ich arbeite', title: 'Von Rohdaten', titleEm: 'zu Ergebnissen.', layerWord: 'Schicht',
      layers: [
        { name: 'Rohdaten', title: 'Am Anfang ist es immer chaotisch.', body: 'Turbinenlogs, 98.666 Bestellungen, 63.000 Flüge, Telemetrie. Immer chaotisch.', nodes: ['Sensoren', 'Bestellungen', 'Flüge', 'Telemetrie', 'Text'] },
        { name: 'Aufbereiten', title: 'Hier passiert die meiste Arbeit.', body: 'Verbinden, korrigieren, Merkmale bauen. Falsche Daten, falsche Antworten.', nodes: ['Python', 'Pandas', 'SQL', 'PySpark', 'PostgreSQL'] },
        { name: 'Modellieren', title: 'Dann kommen die Muster.', body: 'Prognosen und Klassifikatoren, immer gegen eine einfache Baseline geprüft.', nodes: ['Scikit-learn', 'XGBoost', 'TensorFlow', 'Zeitreihen', 'Statistik'] },
        { name: 'Bauen', title: 'Ein Modell, das niemand aufrufen kann, ist nur ein Notebook.', body: 'Services, APIs und Agenten, damit Menschen das Modell wirklich nutzen.', nodes: ['C# / .NET', 'Java', 'FastAPI', 'LangGraph', 'Claude API'] },
        { name: 'Ausliefern', title: 'Deployt, versioniert, langweilig.', body: 'Container und Pipelines, die jede Änderung testen, bevor sie live geht.', nodes: ['DevOps', 'Azure', 'Docker', 'CI/CD', 'Git'] },
        { name: 'Ergebnisse', title: 'Der Teil, den man sieht.', body: 'Nur noch 2,3 % Fehler beim Blattwinkel, 18,5 % Prognosefehler, ein Agent, der nie einen Preis erfindet.', nodes: ['2,3 % Winkelfehler', '18,5 % MAPE', '63K Flüge', 'Supply Chain', '2 Paper'] },
      ],
    },
    numberLocale: 'de-DE',
  },
};

export const caseCopy = {
  en: { studies: 'Case study', back: '← Back to selected work', all: 'All work', contact: 'Contact', problem: '01 The problem', built: '02 What I built', outcome: '03 What came out of it', demo: 'Try the live demo', code: 'View the code', paper: 'Read the IEEE paper', cert: '{by} certificate', next: 'Next story', play: 'Press play', scroll: 'scroll to watch it unfold', scenes: 'scenes', metaTitle: 'Case study by Rohit Suryaa' },
  de: { studies: 'Fallstudie', back: '← Zurück zu den Projekten', all: 'Alle Projekte', contact: 'Kontakt', problem: '01 Das Problem', built: '02 Was ich gebaut habe', outcome: '03 Was dabei herauskam', demo: 'Live Demo ausprobieren', code: 'Code ansehen', paper: 'Veröffentlichung lesen', cert: '{by} Zertifikat', next: 'Nächste Story', play: 'Auf Play drücken', scroll: 'scrollen und zusehen', scenes: 'Szenen', metaTitle: 'Fallstudie von Rohit Suryaa' },
};
