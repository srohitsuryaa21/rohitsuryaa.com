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

/** Path of the same page in another language. */
export const localePath = (lang: Lang, path = '/') => (lang === 'en' ? path : `/de${path}`);

export const home = {
  en: {
    htmlTitle: 'Rohit Suryaa Saravanan | Software Developer & Data Scientist',
    description: 'Software developer and data scientist in Fulda, Germany. Backends, data pipelines, machine learning and AI agents, with thirteen projects told as interactive stories.',
    role: 'Software developer & data scientist',
    loaderWords: ['Code', 'Data', 'Models', 'Systems'],
    nav: { cv: 'CV', work: 'Work', about: 'Who am I', experience: 'Experience', contact: 'Contact', home: 'Rohit Suryaa, back to top', switchLabel: 'Deutsch', switchText: 'DE', toLight: 'Switch to white mode', toDark: 'Switch to dark mode' },
    hero: {
      sr: 'Rohit Suryaa Saravanan. I turn raw data into forecasts, AI agents, APIs, pipelines and decisions people trust.',
      before: 'I turn raw data', mid: 'into', after: 'people trust.',
      words: ['forecasts', 'AI agents', 'APIs', 'pipelines', 'decisions'],
      sub: 'Software developer & data scientist · Fulda, Germany',
      open: 'Open to opportunities',
      ctaWork: 'See the work', ctaContact: 'Get in touch',
      scroll: 'Scroll ↓', found: 'Signal found.',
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
    statsMore: 'The story',
    stats: [
      { value: 96, suffix: '%', label: 'Prediction accuracy', note: 'Windmill pitch model, IEEE 2023', why: 'Pitch error fell from 8.6% to 2.3%. Modelled power output rose by 21%.' },
      { value: 98666, suffix: '', label: 'Orders analysed', note: 'Supply chain pipeline', why: 'Orders from a real online store: 92.1% of items on time, 881 sellers scored for risk.' },
      { value: 63, suffix: 'K', label: 'Flights modelled', note: 'Aviation delay model', why: 'O’Hare averaged 21.1 minutes of delay. Atlanta, 13.6.' },
      { value: 2, suffix: '', label: 'IEEE papers', note: 'Machine learning and blockchain finance', pad: true, why: 'Windmill pitch prediction (2023) and blockchain finance for farmers (2024).' },
    ],
    work: {
      label: 'What I built', title: 'Thirteen projects.', titleEm: 'Real questions.',
      intro: 'One from a real factory line. Twelve with all the code on GitHub.',
      index: 'Project index', cursor: 'Play ▶', play: 'Play the story', demo: 'Live demo', tiles: ['The project', 'The question', 'The problem', 'In numbers', 'What I built', 'What came out of it', 'Now watch the whole story'], tilePrev: '← Back', tileNext: 'Next →', scenes: 'scenes', caseStudy: 'Case study', story: 'Interactive story', source: 'Source', more: 'More on GitHub',
    },
    principles: {
      label: 'How I think', aside: 'Three rules, with proof', usual: 'The usual answer', mine: 'What I show instead',
      items: [
        { title: 'Measure the outcome.', body: 'A model only matters if it improves a decision.', usual: 'The model is 93.1% accurate.', proof: 'With 300 calls, it reaches 67 of the 207 customers who leave.', slug: 'powerco-churn' },
        { title: 'Build for production.', body: 'Clean APIs and readable logs. The boring parts earn trust.', usual: 'It works in my notebook.', proof: 'An API, versioned models and an audit log an operator can check.', slug: 'jumo-laser-trimming' },
        { title: 'Explain it simply.', body: 'If the team cannot follow it, it is not finished.', usual: 'A ROC AUC of 0.798.', proof: 'The top tenth books three times as often as the average.', slug: 'airline-analytics' },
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
      papers: ['Windmill Pitch Prediction and Error Correction with Adaptive Control and Current Generation Analysis Using Data Analysis', 'Empowering Small-Scale Farmers with Decentralized Finance (DeFi) via Ethereum Smart Contracts'],
      more: 'More coming',
      leg: 'Leg', years: 'Years', status: 'Status', done: 'Completed', now: 'Now', next: 'Next stop', nextVal: 'Your team',
    },
    // the certificates themselves live in src/data/certs.ts
    certificates: { label: 'Certificates', title: 'Always learning.', titleEm: 'With proof.', intro: 'Every link opens the original, so you can check it yourself.', check: 'Check it', built: 'What I built:' },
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
        { name: 'Clean and shape', title: 'Most of the work happens here.', body: 'Join, fix, build features. Wrong data in, wrong answers out.', nodes: ['Python', 'Pandas', 'SQL', 'PySpark'] },
        { name: 'Model', title: 'Then the patterns.', body: 'Forecasts and classifiers, always checked against a simple baseline.', nodes: ['Scikit-learn', 'XGBoost', 'TensorFlow', 'Time series', 'Statistics'] },
        { name: 'Build', title: 'A model nobody can call is just a notebook.', body: 'Services, APIs and agents, so people can actually use the model.', nodes: ['C# / .NET', 'Java', 'FastAPI', 'LangGraph', 'Claude API'] },
        { name: 'Ship', title: 'Deployed, versioned, boring.', body: 'Containers, pipelines and databases that keep running.', nodes: ['Azure', 'Docker', 'CI/CD', 'PostgreSQL', 'Git'] },
        { name: 'Results', title: 'The part people see.', body: '+21% modelled turbine power, 18.5% forecast error, an agent that never invents a price.', nodes: ['+21% power', '18.5% MAPE', '63K flights', '2 IEEE papers'] },
      ],
    },
    numberLocale: 'en-US',
  },
  de: {
    htmlTitle: 'Rohit Suryaa Saravanan | Softwareentwickler & Data Scientist',
    description: 'Softwareentwickler und Data Scientist in Fulda. Backends, Datenpipelines, Machine Learning und Agentensysteme, mit dreizehn Projekten als interaktive Stories.',
    role: 'Softwareentwickler & Data Scientist',
    loaderWords: ['Code', 'Daten', 'Modelle', 'Systeme'],
    nav: { cv: 'Lebenslauf', work: 'Projekte', about: 'Wer bin ich', experience: 'Erfahrung', contact: 'Kontakt', home: 'Rohit Suryaa, nach oben', switchLabel: 'English', switchText: 'EN', toLight: 'Zum hellen Modus wechseln', toDark: 'Zum dunklen Modus wechseln' },
    hero: {
      sr: 'Rohit Suryaa Saravanan. Ich mache aus Rohdaten Prognosen, Agenten, APIs, Pipelines und Entscheidungen, denen man vertraut.',
      before: 'Ich mache Rohdaten', mid: 'zu', after: 'denen man vertraut.',
      words: ['Prognosen,', 'Agenten,', 'APIs,', 'Pipelines,', 'Entscheidungen,'],
      sub: 'Softwareentwickler & Data Scientist · Fulda',
      open: 'Offen für neue Aufgaben',
      ctaWork: 'Projekte ansehen', ctaContact: 'Kontakt aufnehmen',
      scroll: 'Scrollen ↓', found: 'Signal gefunden.',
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
    statsMore: 'Hintergrund',
    stats: [
      { value: 96, suffix: ' %', label: 'Vorhersagegenauigkeit', note: 'Pitchmodell für Windkraftanlagen, IEEE 2023', why: 'Der Fehler beim Blattwinkel sank von 8,6 % auf 2,3 %. Die modellierte Leistung stieg um 21 %.' },
      { value: 98666, suffix: '', label: 'Analysierte Bestellungen', note: 'Pipeline für Lieferketten', why: 'Bestellungen eines echten Onlineshops: 92,1 % der Artikel pünktlich, 881 Verkäufer bewertet.' },
      { value: 63, suffix: 'K', label: 'Modellierte Flüge', note: 'Modell für Flugverspätungen', why: 'O’Hare: im Schnitt 21,1 Minuten Verspätung. Atlanta: 13,6.' },
      { value: 2, suffix: '', label: 'Veröffentlichungen', note: 'IEEE, Machine Learning und Blockchain', pad: true, why: 'Windrad Pitch Prognose (2023) und Blockchain Finanzierung für Bauern (2024).' },
    ],
    work: {
      label: 'Was ich gebaut habe', title: 'Dreizehn Projekte.', titleEm: 'Echte Fragen.',
      intro: 'Eins aus einer echten Fertigungslinie. Zwölf mit dem ganzen Code auf GitHub.',
      index: 'Projektübersicht', cursor: 'Abspielen ▶', play: 'Story abspielen', demo: 'Live Demo', tiles: ['Das Projekt', 'Die Frage', 'Das Problem', 'In Zahlen', 'Was ich gebaut habe', 'Was dabei herauskam', 'Jetzt die ganze Story ansehen'], tilePrev: '← Zurück', tileNext: 'Weiter →', scenes: 'Szenen', caseStudy: 'Fallstudie', story: 'Interaktive Story', source: 'Code', more: 'Mehr auf GitHub',
    },
    principles: {
      label: 'Wie ich denke', aside: 'Drei Regeln, mit Beleg', usual: 'Die übliche Antwort', mine: 'Was ich stattdessen zeige',
      items: [
        { title: 'Das Ergebnis messen.', body: 'Ein Modell zählt nur, wenn es eine Entscheidung verbessert.', usual: 'Das Modell liegt zu 93,1 % richtig.', proof: 'Mit 300 Anrufen erreicht es 67 der 207 Kunden, die gehen.', slug: 'powerco-churn' },
        { title: 'Für den Betrieb bauen.', body: 'Saubere APIs und lesbare Logs. Die langweiligen Teile schaffen Vertrauen.', usual: 'Im Notebook läuft es.', proof: 'Eine API, versionierte Modelle und ein Audit Log, das ein Bediener prüfen kann.', slug: 'jumo-laser-trimming' },
        { title: 'Einfach erklären.', body: 'Wenn das Team nicht folgen kann, ist es nicht fertig.', usual: 'Ein ROC AUC von 0,798.', proof: 'Im besten Zehntel wird dreimal so oft gebucht wie im Schnitt.', slug: 'airline-analytics' },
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
      more: 'Fortsetzung folgt',
      leg: 'Etappe', years: 'Jahre', status: 'Status', done: 'Abgeschlossen', now: 'Jetzt', next: 'Nächster Halt', nextVal: 'Ihr Team',
    },
    certificates: { label: 'Zertifikate', title: 'Immer am Lernen.', titleEm: 'Mit Nachweis.', intro: 'Jeder Link öffnet das Original. So kannst du es selbst prüfen.', check: 'Ansehen', built: 'Daraus gebaut:' },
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
        { name: 'Aufbereiten', title: 'Hier passiert die meiste Arbeit.', body: 'Verbinden, korrigieren, Merkmale bauen. Falsche Daten, falsche Antworten.', nodes: ['Python', 'Pandas', 'SQL', 'PySpark'] },
        { name: 'Modellieren', title: 'Dann kommen die Muster.', body: 'Prognosen und Klassifikatoren, immer gegen eine einfache Baseline geprüft.', nodes: ['Scikit-learn', 'XGBoost', 'TensorFlow', 'Zeitreihen', 'Statistik'] },
        { name: 'Bauen', title: 'Ein Modell, das niemand aufrufen kann, ist nur ein Notebook.', body: 'Services, APIs und Agenten, damit Menschen das Modell wirklich nutzen.', nodes: ['C# / .NET', 'Java', 'FastAPI', 'LangGraph', 'Claude API'] },
        { name: 'Ausliefern', title: 'Deployt, versioniert, langweilig.', body: 'Container, Pipelines und Datenbanken, die einfach weiterlaufen.', nodes: ['Azure', 'Docker', 'CI/CD', 'PostgreSQL', 'Git'] },
        { name: 'Ergebnisse', title: 'Der Teil, den man sieht.', body: '+21 % modellierte Turbinenleistung, 18,5 % Prognosefehler, ein Agent, der nie einen Preis erfindet.', nodes: ['+21 % Leistung', '18,5 % MAPE', '63K Flüge', '2 Paper'] },
      ],
    },
    numberLocale: 'de-DE',
  },
};

export const caseCopy = {
  en: { studies: 'Case study', back: '← Back to selected work', all: 'All work', contact: 'Contact', problem: '01 The problem', built: '02 What I built', outcome: '03 What came out of it', demo: 'Try the live demo', code: 'View the code', paper: 'Read the IEEE paper', next: 'Next story', play: 'Press play', scroll: 'scroll to watch it unfold', scenes: 'scenes', metaTitle: 'Case study by Rohit Suryaa' },
  de: { studies: 'Fallstudie', back: '← Zurück zu den Projekten', all: 'Alle Projekte', contact: 'Kontakt', problem: '01 Das Problem', built: '02 Was ich gebaut habe', outcome: '03 Was dabei herauskam', demo: 'Live Demo ausprobieren', code: 'Code ansehen', paper: 'Veröffentlichung lesen', next: 'Nächste Story', play: 'Auf Play drücken', scroll: 'scrollen und zusehen', scenes: 'Szenen', metaTitle: 'Fallstudie von Rohit Suryaa' },
};
