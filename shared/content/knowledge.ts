// What is public about Moncef AOUDIA, one short fact at a time, for the guide. Each fact is written somewhere on this site or on a public profile.
// `ask` holds the words people use for it, in both languages, without accents. Nothing private, no name of a client team or of an internal product.
import type { Lang } from '../kernel/site.ts'

export interface Fact {
  ask: string
  to: string | Record<Lang, string>
  en: string
  fr: string
}
/** Always given to the model. */
export const core: Record<Lang, string> = {
  en: 'Moncef AOUDIA is an AI-boosted tech lead based in Lille, France, with nine years of experience (since 2018). Independent since January 2024 with their own company, MAIDAF. On mission for ADEO since March 2024, as tech lead since January 2026. Works with AI agents and MCP since 2025. Tech leader, product builder and software designer: takes a problem to a product in production, with a team or alone. Makes two products: RetroBoard and LMKit Studio.',
  fr: "Moncef AOUDIA est tech lead boosté à l'IA, à Lille, avec neuf ans d'expérience (depuis 2018). Indépendant depuis janvier 2024 avec sa propre entreprise, MAIDAF. En mission pour ADEO depuis mars 2024, tech lead depuis janvier 2026. Travaille avec des agents IA et MCP depuis 2025. Mène des équipes, crée des produits et conçoit des logiciels : du problème au produit en production, avec une équipe ou seul. Crée deux produits : RetroBoard et LMKit Studio.",
}
export const knowledge: Fact[] = [
  {
    ask: 'who qui person personne profile profil present presente resume cv about propos summary biography',
    to: 'about/',
    en: 'Moncef AOUDIA is a tech lead in Lille, France, boosted by AI. They design systems, build them with teams, and put agents to work on them. Nine years of experience: telecom, payment, blockchain and retail.',
    fr: "Moncef AOUDIA est tech lead à Lille, boosté à l'IA. Son métier : concevoir des systèmes, les construire avec des équipes, et y mettre des agents au travail. Neuf ans d'expérience : télécoms, paiement, blockchain et distribution.",
  },
  {
    ask: 'contact email mail e-mail write ecrire joindre reach message adresse address linkedin talk parler rendez-vous call appeler',
    to: 'hello/',
    en: 'Write to mf.aoudia@gmail.com. The contact page helps you prepare a short message, and nothing leaves without you.',
    fr: 'Écrivez à mf.aoudia@gmail.com. La page de contact aide à préparer un court message, et rien ne part sans vous.',
  },
  {
    ask: 'freelance independant independent independante maidaf company entreprise societe sas self-employed contractor prestataire founder fondateur statut status',
    to: 'experience/#maidaf',
    en: 'Moncef has been independent since January 2024, with their own company, MAIDAF, in Lille. Long missions inside a team, or short visits: audit, workshop, architecture review.',
    fr: "Moncef est indépendant depuis janvier 2024, avec sa propre entreprise, MAIDAF, à Lille. Des missions longues au sein d'une équipe, ou des interventions courtes : audit, atelier, revue d'architecture.",
  },
  {
    ask: 'adeo current actuel actuelle mission job poste role now maintenant today aujourd leroy merlin retail distribution',
    to: 'experience/#tech-lead',
    en: 'At ADEO, Moncef is the tech lead of a development team. In the team since March 2024, first as a senior backend developer, tech lead since January 2026. What the client builds is confidential.',
    fr: "Chez ADEO, Moncef est tech lead d'une équipe de développement. Dans l'équipe depuis mars 2024, d'abord développeur backend senior, tech lead depuis janvier 2026. Ce que construit le client est confidentiel.",
  },
  {
    ask: 'modulith spring modular monolith monolithe modulaire microservices microservice micro-services architecture service',
    to: 'experience/',
    en: 'Yes, Moncef works with Spring Modulith, and with microservices. The usual advice: one application with clear modules first, and a separate service when a real need asks for it.',
    fr: "Oui, Moncef travaille avec Spring Modulith, et avec des microservices. Le conseil habituel : d'abord une seule application aux modules clairs, puis un service à part quand un vrai besoin le demande.",
  },
  {
    ask: 'jmeter octoperf load charge performance test tests stress',
    to: 'experience/',
    en: 'For load tests, Moncef uses JMeter and OctoPerf. At Massa Labs, it was a test environment on Kubernetes.',
    fr: "Pour les tests de charge, Moncef utilise JMeter et OctoPerf. Chez Massa Labs, c'était un environnement de tests sur Kubernetes.",
  },
  {
    ask: 'hackathon hackathons prototype exploration explore bugs idea idee',
    to: 'experience/',
    en: 'Moncef likes hackathons boosted by AI: going quickly from an idea to a prototype, exploring features and bugs with agents, and trying generative UI.',
    fr: "Moncef aime les hackathons boostés par l'IA : passer vite d'une idée à un prototype, explorer des fonctionnalités et des bugs avec des agents, et essayer la generative UI.",
  },
  {
    ask: 'generative ui generatif interface interfaces mesure measure compose composer page personalised personnalise custom design',
    to: 'made-to-measure/',
    en: 'This site composes pages made to measure: write a need, and Symbiose picks simulations, roles and proofs for it. A model can choose the blocks, yours included. It never writes the facts.',
    fr: "Ce site compose des pages sur mesure : écrivez un besoin, et Symbiose choisit des simulations, des missions et des preuves. Un modèle peut choisir les blocs, le vôtre compris. Il n'écrit jamais les faits.",
  },
  {
    ask: 'nordnet zenika orange telecom fiber fibre payment paiement eligibility eligibilite 2018 2019 2020 2021 2022',
    to: 'experience/#nordnet',
    en: 'From November 2018 to September 2022, Moncef worked for Nordnet (Orange group) through Zenika: telling customers which internet offer their address can receive, and letting them subscribe online.',
    fr: "De novembre 2018 à septembre 2022, Moncef a travaillé pour Nordnet (groupe Orange) avec Zenika : dire aux clients quelle offre internet leur adresse peut recevoir, et leur permettre de s'abonner en ligne.",
  },
  {
    ask: 'avant before previous previously precedent precedente anciennes career carriere parcours',
    to: 'experience/',
    en: 'Before ADEO, Moncef was a Rust developer at Massa Labs, from October 2022 to December 2023. Before that, a developer for Nordnet (Orange group) through Zenika, from November 2018 to September 2022.',
    fr: "Avant ADEO, Moncef était développeur Rust chez Massa Labs, d'octobre 2022 à décembre 2023. Encore avant, développeur pour Nordnet (groupe Orange) via Zenika, de novembre 2018 à septembre 2022.",
  },
  {
    ask: 'massa blockchain crypto web3 rust grpc node noeud network reseau 2023',
    to: 'experience/#massa',
    en: 'From October 2022 to December 2023, Moncef was a Rust developer at Massa Labs, a blockchain made to run on thousands of nodes. Main work: its public gRPC API, from the contract to the documentation.',
    fr: "D'octobre 2022 à décembre 2023, Moncef a été développeur Rust chez Massa Labs, une blockchain faite pour tourner sur des milliers de nœuds. Travail principal : son API gRPC publique, du contrat à la documentation.",
  },
  {
    ask: 'retroboard retrospective retro board product produit projects projets side',
    to: 'experience/#projects',
    en: 'RetroBoard is an encrypted board for team retrospectives, made by Moncef. Each feature starts from a written specification, agents build it, and automated checks can stop it. It runs at retroboard.maoudia.com.',
    fr: "RetroBoard est un tableau chiffré pour les rétrospectives d'équipe, créé par Moncef. Chaque fonction part d'une spécification écrite, des agents la construisent, et des contrôles automatiques peuvent l'arrêter. Il tourne sur retroboard.maoudia.com.",
  },
  {
    ask: 'lmkit litert local model modele desktop bureau offline studio gpui',
    to: 'experience/#projects',
    en: 'LMKit Studio is a desktop app and a command line in Rust, made by Moncef, to run language models on your own computer. Open source, under the MIT license.',
    fr: 'LMKit Studio est une application de bureau et une ligne de commande en Rust, créées par Moncef, pour faire tourner des modèles de langage sur votre ordinateur. Open source, sous licence MIT.',
  },
  {
    ask: 'open source contribution contributions github apollo maven quarkus graphql kotlin plugin maintain maintient',
    to: 'experience/#projects',
    en: 'Moncef maintains Apollo Client Maven Plugin, and has contributed to Quarkus, Apollo Kotlin, GraphQL Java, Massa and gRPC for Rust.',
    fr: 'Moncef maintient Apollo Client Maven Plugin, et a contribué à Quarkus, Apollo Kotlin, GraphQL Java, Massa et gRPC pour Rust.',
  },
  {
    ask: 'mcp model context protocol server serveur webmcp tools outils',
    to: 'agents/',
    en: 'Moncef designs MCP servers: few tools, one per task, and a person who approves what matters. Public examples: 12 WebMCP tools in RetroBoard, and this site, which is an MCP server too.',
    fr: "Moncef conçoit des serveurs MCP : peu d'outils, un par tâche, et une personne qui valide ce qui compte. Des exemples publics : 12 outils WebMCP dans RetroBoard, et ce site, qui est aussi un serveur MCP.",
  },
  {
    ask: 'ai ia agents agent agentic llm artificial intelligence artificielle sdd openspec specification factory usine copilot opencode method methode craft boosted fusion',
    to: 'software-factory/',
    en: 'Moncef works with agents in three ways: without AI, a person boosted by AI, or a software factory with people in charge. The need decides. The usual way is specification-driven development: people review the need before agents write code.',
    fr: "Moncef travaille avec des agents de trois façons : sans IA, une personne boostée par l'IA, ou une software factory où des personnes décident. C'est le besoin qui choisit. L'habitude : le développement guidé par les spécifications, où le besoin est relu avant le code.",
  },
  {
    ask: 'services service offer offre help aide aider migrate migrer migration upgrade audit workshop atelier mentoring advice conseil consulting modernisation modernization',
    to: 'work-with-me/',
    en: 'Moncef can help with audits (architecture, performance, security, readiness for agents), building (tech lead, MCP servers, modernisation, software factory) and growing the team (workshops, part-time tech lead, advice).',
    fr: "Moncef peut aider par des audits (architecture, performance, sécurité, maturité pour les agents), pour construire (tech lead, serveurs MCP, modernisation, software factory) et pour faire grandir l'équipe (ateliers, tech lead à temps partagé, conseil).",
  },
  {
    ask: 'java kotlin quarkus languages langages stack technologies technology technologie framework typescript python skills competences',
    to: 'mind/',
    en: 'Languages used in roles or products: Java, Kotlin, Rust, TypeScript and Python. Main frameworks: Spring Boot, Quarkus, Nuxt.',
    fr: 'Langages utilisés dans des missions ou des produits : Java, Kotlin, Rust, TypeScript et Python. Principaux frameworks : Spring Boot, Quarkus, Nuxt.',
  },
  {
    ask: 'kafka postgresql mongodb redis valkey elasticsearch database donnees data messages events evenements pub/sub',
    to: 'experience/',
    en: 'Moncef has worked with Kafka, Pub/Sub and ActiveMQ for messages, and with PostgreSQL, MongoDB, MySQL, Redis, Valkey and Elasticsearch for data.',
    fr: 'Moncef a travaillé avec Kafka, Pub/Sub et ActiveMQ pour les messages, et avec PostgreSQL, MongoDB, MySQL, Redis, Valkey et Elasticsearch pour les données.',
  },
  {
    ask: 'kubernetes cloud google gcp terraform devops docker ci cd pipeline datadog monitoring supervision infrastructure',
    to: 'experience/',
    en: "Moncef works with Google Cloud, Kubernetes, Docker and Terraform, and watches systems with Prometheus and Grafana. A cluster also runs at home. How a client's systems are built is confidential.",
    fr: "Moncef travaille avec Google Cloud, Kubernetes, Docker et Terraform, et surveille les systèmes avec Prometheus et Grafana. Un cluster tourne aussi à la maison. La façon dont les systèmes d'un client sont construits est confidentielle.",
  },
  {
    ask: 'aws azure react go golang php .net',
    to: 'experience/',
    en: 'This site shows no work with AWS, Azure, React, Go, PHP or .NET. The closest experience is Google Cloud, Vue.js, Rust and Java.',
    fr: "Ce site ne montre aucun travail avec AWS, Azure, React, Go, PHP ou .NET. L'expérience la plus proche : Google Cloud, Vue.js, Rust et Java.",
  },
  {
    ask: 'quantum quantique post-quantum post-quantique encryption chiffrement security securite cryptography cryptographie ml-kem',
    to: { en: 'blog/quantum-computers-and-agents/', fr: 'blog/ordinateurs-quantiques-et-agents/' },
    en: 'RetroBoard already exchanges its keys with a classic and a post-quantum algorithm together (X25519 and ML-KEM-1024). An article of this blog explains where a company can start, and how to protect a system that agents use.',
    fr: 'RetroBoard échange déjà ses clés avec un algorithme classique et un post-quantique ensemble (X25519 et ML-KEM-1024). La page Sécurité explique par où une entreprise peut commencer, et comment protéger un système que des agents utilisent.',
  },
  {
    ask: 'team equipe lead leadership management people personnes mentor accompagnement agile scrum soft',
    to: 'experience/',
    en: 'Moncef has mentored developers since a first role, and leads a team today: shared steps, written decisions, code reviews and the usual Scrum meetings.',
    fr: "Moncef accompagne des développeurs depuis sa première mission, et mène une équipe aujourd'hui : des étapes partagées, des décisions écrites, des relectures de code et les rendez-vous Scrum habituels.",
  },
  {
    ask: 'certification certifications certificate certificat diploma',
    to: 'experience/',
    en: 'The certifications are listed on the Journey page, each with a link to its official page.',
    fr: 'Les certifications sont listées sur la page Parcours, chacune avec un lien vers sa page officielle.',
  },
  {
    ask: 'education study studies etudes diplome degree master university universite ecole school formation lille',
    to: 'experience/',
    en: 'Moncef has a Master in computer science (E-Services) from the University of Lille, 2018.',
    fr: "Moncef a un master d'informatique (E-Services) de l'Université de Lille, obtenu en 2018.",
  },
  {
    ask: 'language languages langue langues english anglais french francais speak parle',
    to: 'experience/',
    en: 'French is their native language. English is upper intermediate, used in a role with an international community at Massa Labs.',
    fr: 'Le français est sa langue maternelle. Anglais intermédiaire supérieur, pratiqué avec une communauté internationale chez Massa Labs.',
  },
  {
    ask: 'homelab home maison server serveurs hobby hobbies loisirs passion simulation flight vol free',
    to: 'about/',
    en: 'Outside work: a homelab, open source, a lot of reading, and flight and racing simulation.',
    fr: "En dehors du travail : un homelab, l'open source, beaucoup de lecture, et la simulation de vol et de course.",
  },
  {
    ask: 'teach teaching course cours brigade training former enseigne',
    to: 'agents/',
    en: 'Moncef wrote La Brigade du Code, a free course in seven workshops about development environments, one of them on MCP and coding agents.',
    fr: 'Moncef a écrit La Brigade du Code, une formation gratuite en sept ateliers sur les environnements de développement, dont un sur MCP et les agents de développement.',
  },
  {
    ask: 'price tjm tarif tarifs rate rates cost cout salary salaire availability available disponible disponibilite dispo when quand',
    to: 'hello/',
    en: 'Rates and availability are not on this site. The simplest is to ask: mf.aoudia@gmail.com.',
    fr: 'Les tarifs et les disponibilités ne sont pas sur ce site. Le plus simple est de demander : mf.aoudia@gmail.com.',
  },
  {
    ask: 'symbiose symbiosis assistant bot robot guide name nom',
    to: 'brand/',
    en: 'I am Symbiose, the assistant of this site: half person in orange, half agent in blue. I answer from public facts, on your device.',
    fr: "Je suis Symbiose, l'assistant de ce site : moitié personne en orange, moitié agent en bleu. Je réponds avec des faits publics, sur votre appareil.",
  },
]
