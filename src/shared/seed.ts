import type { Project, Site, Text } from './content.js'

const t = (fr: string, en: string): Text => ({ fr, en })
const same = (s: string): Text => ({ fr: s, en: s })
const GH = 'https://github.com/gabriel-dahan'
const none = t('', '')

const project = (p: Partial<Project> & Pick<Project, 'id' | 'name' | 'kind' | 'tagline' | 'summary' | 'tech'>): Project => ({
  featured: false, visible: true, color: '#2f6680', ink: '#ffffff', period: '', role: none,
  url: '', code: '', desktop: '', mobile: '', gallery: [], blocks: [], ...p,
})

/** Première version du contenu, copiée en base au premier démarrage. Ensuite, tout se modifie dans /admin. */
export const SEED: Site = {
  projects: [
    project({
      id: 'lumy', name: same('Lumy'), kind: 'hackathon', featured: true, color: '#2f6680', ink: '#ffffff', period: '2026',
      tagline: t("L'agent IA qu'une école installe chez elle", 'The AI agent a school installs in-house'),
      summary: t(
        "Tous les services d'une école dans une seule conversation, avec des sources citées et l'accord de l'étudiant avant chaque action.",
        "All of a school's services in one conversation, with cited sources and the student's approval before every action."),
      role: t('Équipe de cinq. Interface, agent, installation, site.', 'Team of five. Interface, agent, installation, website.'),
      tech: ['Python', 'FastAPI', 'Vue', 'Go', 'Docker', 'LLM'], url: 'https://lumy.help/',
      desktop: '/work/lumy-desktop.webp', mobile: '/work/lumy-mobile.webp',
      gallery: [
        { src: '/work/lumy-g1.webp', alt: t("Lumy répond à une question sur un ordre de mission et cite ses sources", 'Lumy answers a question about a travel form and cites its sources') },
        { src: '/work/lumy-g2.webp', alt: t('Les expressions du visage de Lumy selon ce que fait l’agent', "Lumy's facial expressions, one for each thing the agent is doing") },
      ],
      blocks: [
        { title: t('Le point de départ', 'The starting point'), text: t(
          "Dans une école, les réponses sont éparpillées : cours sur Moodle, procédures sur l'intranet, impressions, calculs. Lumy donne aux étudiants un seul endroit où demander.",
          'In a school, answers are scattered: courses on Moodle, procedures on the intranet, printing, computing. Lumy gives students a single place to ask.') },
        { title: t('Comment ça marche', 'How it works'), text: t(
          "Un routeur confie chaque demande à un sous-agent spécialisé. Les droits de l'étudiant sont vérifiés avant que le modèle voie le moindre document, et aucune action ne part sans confirmation.",
          "A router hands each request to a specialised sub-agent. The student's access rights are checked before the model sees any document, and no action runs without confirmation.") },
        { title: t('Ma part', 'My part'), text: t(
          "Nous étions cinq et chacun a touché à tout : l'interface, l'agent et ses outils, l'installation, le site et la présentation. Construit pendant Night Shift, le hackathon de 24 heures de l'ENSAI, où Lumy a pris la 2e place.",
          'There were five of us and everyone worked on everything: the interface, the agent and its tools, installation, the website and the pitch. Built during Night Shift, the 24-hour ENSAI hackathon, where Lumy took 2nd place.') },
      ],
    }),
    project({
      id: 'studasso', name: same('Studasso'), kind: 'personal', featured: true, color: '#6fa1ff', ink: '#11151f', period: '2026',
      tagline: t('Le logiciel des associations étudiantes', 'Software for student associations'),
      summary: t(
        "Un logiciel en marque blanche pour gérer la vie associative d'un campus : rôles, événements, budgets et formulaires.",
        "White-label software to run a campus's student life: roles, events, budgets and forms."),
      role: t('Conception, design et développement, seul.', 'Product, design and development, on my own.'),
      tech: ['Vue', 'TypeScript', 'Remult', 'Express', 'PostgreSQL'], url: 'https://studasso.fr/home',
      desktop: '/work/studasso-desktop.webp', mobile: '/work/studasso-mobile.webp',
      gallery: [
        { src: '/work/studasso-g1.webp', alt: t("Tableau de bord d'une école fictive : événements à valider, budgets et subventions", 'Dashboard of a fictional school: events to approve, budgets and grants') },
        { src: '/work/studasso-g2.webp', alt: t("Le calendrier d'une année associative, de la passation au bilan", 'A year in student life, from handover to final report') },
      ],
      blocks: [
        { title: t('Le point de départ', 'The starting point'), text: t(
          "Chaque école a ses règles pour valider un événement, verser une subvention ou passer la main à un nouveau bureau. Studasso s'adapte à ces règles au lieu d'imposer les siennes.",
          'Every school has its own rules for approving an event, paying a grant or handing over to a new board. Studasso adapts to those rules instead of imposing its own.') },
        { title: t("Ce qu'on y fait", 'What it does'), text: t(
          "Circuits d'approbation configurables, budgets et subventions, pages publiques des associations, formulaires avec quotas, liste d'attente et billets à scanner.",
          'Configurable approval flows, budgets and grants, public association pages, and forms with quotas, waiting lists and scannable tickets.') },
        { title: t('Sous le capot', 'Under the hood'), text: t(
          "Une seule application sert plusieurs écoles, chacune avec ses couleurs, son domaine et sa propre connexion : CAS, OIDC ou SAML.",
          'One application serves several schools, each with its own colours, domain and sign-in: CAS, OIDC or SAML.') },
      ],
    }),
    project({
      id: 'comx', name: same('COMX'), kind: 'personal', featured: true, color: '#ff5a4e', ink: '#130504', period: '2025 – 2026',
      tagline: t('Lire et publier de la BD en ligne', 'Read and publish comics online'),
      summary: t(
        'Une plateforme pour lire et publier mangas, webtoons et BD, avec un lecteur immersif et un studio pour les auteurs.',
        'A platform to read and publish manga, webtoons and comics, with an immersive reader and a studio for creators.'),
      role: t('Conception, design et développement, seul.', 'Product, design and development, on my own.'),
      tech: ['Vue', 'TypeScript', 'Express', 'PostgreSQL', 'Cloudflare R2'], url: 'https://comx.click/',
      desktop: '/work/comx-desktop.webp', mobile: '/work/comx-mobile.webp',
      blocks: [
        { title: t('Pour les lecteurs', 'For readers'), text: t(
          'Défilement vertical ou page par page, plein écran, reprise de lecture, listes et notes. Le lecteur suit le sens de chaque format, du manga à la BD.',
          'Vertical scroll or page by page, full screen, resume where you left off, lists and ratings. The reader follows each format, from manga to Western comics.') },
        { title: t('Pour les auteurs', 'For creators'), text: t(
          "Un studio pour gérer ses séries et ses chapitres, avec dépôt des pages par glisser-déposer et chapitres gratuits ou payants.",
          'A studio to manage series and chapters, with drag-and-drop page upload and free or paid chapters.') },
        { title: t('Le jeu', 'The game layer'), text: t(
          "Lire rapporte de l'expérience, des niveaux et des cartes à collectionner. La plateforme est en bêta, et on peut déjà la visiter.",
          'Reading earns experience, levels and collectible cards. The platform is in beta and open to visitors.') },
      ],
    }),
    project({
      id: 'jefe', name: same('Jefe'), kind: 'hackathon', featured: true, color: '#ffc94a', ink: '#431135', period: '2026',
      tagline: t('La cuisine devient un jeu', 'Cooking turned into a game'),
      summary: t(
        "Une app iOS qui transforme le dîner en défi : une quête, une photo de ton plat, de l'expérience et une série à garder.",
        'An iOS app that turns dinner into a challenge: a quest, a photo of your dish, experience points and a streak to keep.'),
      role: t("App partagée à parts égales en équipe, site en grande partie seul.", 'App shared equally across the team, website mostly on my own.'),
      tech: ['Swift', 'SwiftUI', 'Supabase', 'Vue'], url: 'https://jefe.casa',
      desktop: '/work/jefe-desktop.webp', mobile: '/work/jefe-mobile.webp',
      gallery: [
        { src: '/work/jefe-g1.webp', alt: t('La bibliothèque de recettes, rangée en livres illustrés', 'The recipe library, arranged as illustrated books') },
        { src: '/work/jefe-g2.webp', alt: t('Une étape de recette guidée par la mascotte, un suricate', 'A recipe step guided by the mascot, a meerkat') },
        { src: '/work/jefe-g3.webp', alt: t("Les trois quêtes de la semaine", 'The three quests of the week') },
      ],
      blocks: [
        { title: t("L'idée", 'The idea'), text: t(
          "Les apps de langue savent donner envie de revenir chaque jour. Jefe applique la même recette à la cuisine : un défi, une photo pour le valider, une série à ne pas casser.",
          'Language apps know how to bring people back every day. Jefe applies the same recipe to cooking: a challenge, a photo to complete it, a streak not to break.') },
        { title: t("Dans l'iPhone", 'Inside the iPhone'), text: t(
          "Écrite en SwiftUI, avec des widgets, Siri et une lecture du contenu du frigo qui se fait sur l'appareil.",
          "Written in SwiftUI, with widgets, Siri and fridge reading that happens on the device.") },
        { title: t('Ma part', 'My part'), text: t(
          "Le travail sur l'app était partagé à parts égales dans l'équipe : écrans, serveur, design. J'ai fait le site jefe.casa en grande partie seul. Le projet est né au Build Challenge 2, où il a fini 4e sur 15.",
          'Work on the app was shared equally across the team: screens, server, design. I built the jefe.casa website mostly on my own. The project started at Build Challenge 2, where it finished 4th of 15.') },
      ],
    }),
    project({
      id: 'vadermap', name: same('VaderMap'), kind: 'personal', color: '#6c3df0', ink: '#ffffff',
      tagline: t("La carte des mosaïques d'Invader", "A map of Invader's mosaics"),
      summary: t("Une carte collaborative et open source des œuvres d'Invader.", "A collaborative, open-source map of Invader's artworks."),
      tech: ['Python', 'Flask'], url: 'https://vadermap.gabrieldahan.me', code: GH + '/vadermap',
    }),
    project({
      id: 'bloomscape', name: same('BloomScape'), kind: 'personal', color: '#ff8fb8', ink: '#2b0a1a',
      tagline: t("Un jeu multijoueur où l'on échange des fleurs", 'A multiplayer game about trading flowers'),
      summary: t("Un jeu web persistant à l'économie fermée : on y échange des fleurs, et la sève sert de monnaie. En développement.",
        'A persistent web game with a closed economy: players trade flowers and use sap as currency. In development.'),
      tech: ['Vue', 'TypeScript', 'three.js'], code: GH + '/bloomscape',
    }),
    project({
      id: 'contextify', name: same('Contextify'), kind: 'personal', color: '#c8f0dc', ink: '#0c2a1e',
      tagline: t('Un projet entier dans un fichier Markdown', 'A whole project in one Markdown file'),
      summary: t("Rassemble l'arborescence et le contenu d'un projet dans un seul fichier, prêt à donner à un LLM.",
        "Packs a project's tree and content into a single file, ready to share with an LLM."),
      tech: ['Python', 'LLM'], code: GH + '/prompt-contextify',
    }),
    project({
      id: 'freesnore', name: same('FreeSnore'), kind: 'personal', color: '#1b2358', ink: '#ffffff',
      tagline: t('Un suivi des ronflements sans cloud', 'A snore tracker with no cloud'),
      summary: t("Tourne entièrement chez soi, par exemple sur un Raspberry Pi, et n'enregistre qu'au-dessus d'un seuil sonore.",
        'Runs entirely on your own hardware, such as a Raspberry Pi, and records only above a volume threshold.'),
      tech: ['Python', 'NumPy', 'Flask', 'SQLite'],
    }),
    project({
      id: 'european-ai-championship', name: same('European AI Championship'), kind: 'hackathon', color: '#0f7a5a', ink: '#ffffff', period: '2026',
      tagline: t("Trois épreuves d'IA de confiance", 'Three trustworthy-AI challenges'),
      summary: t("Étape parisienne du hackathon Meta × CISPA, en équipe : 8e sur 40. Meilleurs scores publics : 0,787 mIoU en localisation de filigranes, 0,85 en test d'égalité de LLM, 0,470 en désapprentissage.",
        'Paris stage of the Meta × CISPA hackathon, in a team: 8th of 40. Best public scores: 0.787 mIoU on watermark localization, 0.85 on LLM equality testing, 0.470 on machine unlearning.'),
      tech: ['Python', 'PyTorch', 'Computer vision', 'LLM'],
    }),
    project({
      id: 'degree-days', name: t('Degrés-jours', 'Degree Days'), kind: 'school', color: '#ff7a2f', ink: '#241005',
      tagline: t('Le besoin de chauffage, partout en France', 'Heating demand, anywhere in France'),
      summary: t("Des relevés Météo-France jusqu'à une API : un point GPS, un département, une région ou une zone libre. Projet d'équipe à l'ENSAI.",
        'From Météo-France records to an API: a GPS point, a department, a region or a custom zone. Team project at ENSAI.'),
      tech: ['Python', 'FastAPI', 'PostgreSQL', 'Open data'], code: GH + '/ensai-it-project-2a-team12',
    }),
    project({
      id: 'sportix', name: same('SPORTIX'), kind: 'school', color: '#a98bff', ink: '#170b38',
      tagline: t('Analyse de données sportives', 'Sports data analysis'),
      summary: t("Une application de traitement de données sportives, avec un petit ORM écrit pour l'occasion.", 'A sports data app, with a small ORM written for the occasion (report in French).'),
      tech: ['Python', 'pandas', 'Quarto'], url: '/files/academic_projects/data_processing_project.pdf',
    }),
    project({
      id: 'skills-and-jobs', name: t('Compétences et emploi', 'Skills and jobs'), kind: 'school', color: '#d42a22', ink: '#ffffff',
      tagline: t("L'obsolescence des compétences", 'Skills obsolescence'),
      summary: t("Projet d'économie de première année à l'ENSAI.", 'First-year economics project at ENSAI (in French).'),
      tech: ['LaTeX', 'Quarto'], url: '/files/academic_projects/economics_project.pdf',
    }),
    project({
      id: 'technology-and-school', name: t('Technologies et école', 'Technology and school'), kind: 'school', color: '#bfe0ff', ink: '#0b2136',
      tagline: t('Technologies et performances éducatives', 'Technologies and educational performance'),
      summary: t("Projet de statistique de première année à l'ENSAI.", 'First-year statistics project at ENSAI (in French).'),
      tech: ['R', 'Quarto', 'LaTeX'], url: '/files/academic_projects/stats_project_first_year.pdf', code: GH + '/projet-statistique-1A-ENSAI',
    }),
    project({
      id: 'generated-terrain', name: t('Terrains générés', 'Generated terrain'), kind: 'school', color: '#3b5c46', ink: '#ffffff',
      tagline: t('Des reliefs par cartes de hauteur', 'Landscapes from heightmaps'),
      summary: t('TIPE de prépa : plusieurs algorithmes, dont le bruit de Perlin, pour générer des terrains.', 'Two-year prep-school research project: several algorithms, including Perlin noise, to generate terrain (in French).'),
      tech: ['Python', 'OCaml'], url: '/files/academic_projects/tipe_presentation.pdf',
    }),
  ],
  journey: [
    { id: 'ensai', kind: 'education', visible: true, title: t("Diplôme d'ingénieur", 'Engineering degree'), place: same('ENSAI, Rennes'), start: '2025-09', end: '2028-12',
      detail: t("Statistique et science des données. Diplôme accrédité par la Commission des titres d'ingénieur, prévu en 2028.", 'Statistics and data science, MSc equivalent. Accredited by the Commission des Titres d’Ingénieur, expected in 2028.'), award: none },
    { id: 'licence', kind: 'education', visible: true, title: t('Licence de mathématiques', 'BSc in Mathematics'), place: t('Université de Rennes', 'University of Rennes'), start: '2025-09', end: '2026-06',
      detail: t('Mathématiques et interactions.', 'Mathematics and interactions.'), award: none },
    { id: 'prepa', kind: 'education', visible: true, title: t('Classes préparatoires', 'Preparatory classes'), place: same('Lycée Charlemagne, Paris'), start: '2023-09', end: '2025-06',
      detail: t('Mathématiques et informatique.', 'Mathematics and computer science.'), award: none },
    { id: 'liveramp', kind: 'work', visible: true, title: t('Stage, produits analytiques', 'Internship, analytics products'), place: same('LiveRamp, Paris'), start: '2026-05', end: '2026-08',
      detail: t('Conception de fonctionnalités analytiques et analyse de données sur Google Cloud (BigQuery).', 'Designed analytics features and analysed data on Google Cloud (BigQuery).'), award: none },
    { id: 'build-challenge', kind: 'hackathon', visible: true, title: same('Build Challenge 2'), place: same('Apple × MWM × Unaite × Cmd+F'), start: '2026-10', end: '',
      detail: t('Naissance de Jefe, l’app de cuisine.', 'Where Jefe, the cooking app, started.'), award: t('4e sur 15', '4th of 15') },
    { id: 'night-shift', kind: 'hackathon', visible: true, title: same('Night Shift'), place: same('ENSAI × EjC, Rennes'), start: '2026-11', end: '',
      detail: t("Lumy, l'agent IA des écoles, construit à cinq en 24 heures.", 'Lumy, the AI agent for schools, built by five people in 24 hours.'), award: t('2e place', '2nd place') },
    { id: 'euro-ai', kind: 'hackathon', visible: true, title: same('European AI Championship'), place: same('Meta × CISPA, Paris'), start: '2026-11', end: '',
      detail: t('IA de confiance en équipe, avec PyTorch sur des GPU A100.', 'Trustworthy AI in a team, with PyTorch on A100 GPUs.'), award: t('8e sur 40', '8th of 40') },
  ],
  skills: [
    { id: 'code', name: t('Développement', 'Programming'), items: ['Python', 'TypeScript', 'JavaScript', 'Vue', 'Node.js', 'Express', 'Flask', 'SQLAlchemy', 'HTML', 'CSS', 'OCaml', 'Git'] },
    { id: 'data', name: t('Données et cloud', 'Data and cloud'), items: ['SQL', 'R', 'NumPy', 'pandas', 'scikit-learn', 'Matplotlib', 'PostgreSQL', 'SQLite', 'Google Cloud', 'BigQuery', 'Metabase', 'Cloudflare'] },
    { id: 'writing', name: t('Édition scientifique', 'Scientific writing'), items: ['LaTeX', 'Quarto', 'Markdown', 'Jupyter'] },
  ],
  languages: [
    { id: 'fr', name: t('Français', 'French'), level: t('langue maternelle', 'native') },
    { id: 'en', name: t('Anglais', 'English'), level: same('C1') },
    { id: 'es', name: t('Espagnol', 'Spanish'), level: t('intermédiaire', 'intermediate') },
    { id: 'ja', name: t('Japonais', 'Japanese'), level: t('débutant', 'beginner') },
  ],
  settings: { bookingUrl: '', priceFrom: 490, seeking: t('Je cherche un stage en 2027.', 'I am looking for an internship in 2027.') },
}
