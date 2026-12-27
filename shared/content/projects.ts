// What Moncef AOUDIA builds, and where they contribute: the list of the journey page, for people and for agents. A text may hold Markdown links.
import type { Lang } from '../kernel/site.ts'

export interface Project {
  kind: 'own' | 'helped'
  name: Record<Lang, string>
  logo: string
  to: string
  stack: string[]
  text: Record<Lang, string>
}
export const projects: Project[] = [
  {
    kind: 'own',
    name: { en: 'RetroBoard', fr: 'RetroBoard' },
    logo: 'retroboard',
    to: 'https://retroboard.maoudia.com',
    stack: ['TypeScript', 'Nuxt', 'Cloudflare Workers'],
    text: {
      en: 'An end-to-end encrypted board for team retrospectives. Each feature starts from an OpenSpec specification, agents build it, and it is often live the same day. An agent in your browser can take part in a retro, and asks before it publishes. The code is readable on [GitHub](https://github.com/maoudia/RetroBoard), under a noncommercial license.',
      fr: "Un tableau chiffré de bout en bout pour les rétrospectives d'équipe. Chaque fonctionnalité part d'une spécification OpenSpec, des agents la construisent, et elle est souvent en ligne le jour même. Un agent de votre navigateur peut participer à une rétro, et demande avant de publier. Le code est lisible sur [GitHub](https://github.com/maoudia/RetroBoard), sous une licence non commerciale.",
    },
  },
  {
    kind: 'own',
    name: { en: 'Apollo Client Maven Plugin', fr: 'Apollo Client Maven Plugin' },
    logo: 'apollo',
    to: 'https://github.com/aoudiamoncef/apollo-client-maven-plugin',
    stack: ['Kotlin', 'Java', 'Maven', 'GraphQL'],
    text: {
      en: 'Generates typed GraphQL clients from a schema and queries, for Java and Kotlin projects built with Maven. It wraps the Apollo Kotlin compiler.',
      fr: "Génère des clients GraphQL typés à partir d'un schéma et de requêtes, pour les projets Java et Kotlin construits avec Maven. Il s'appuie sur le compilateur d'Apollo Kotlin.",
    },
  },
  {
    kind: 'own',
    name: { en: 'LMKit Studio', fr: 'LMKit Studio' },
    logo: 'lmkit',
    to: 'https://github.com/maoudia/litertlm-tools',
    stack: ['Rust', 'MCP'],
    text: {
      en: 'A desktop app and a command line, written in Rust, to run language models on your own machine. It has tools with four levels of approval, and an MCP client. Agents write it without OpenSpec: a short plan, then very strict tests. [I compare the two methods](/blog/agents-with-and-without-openspec/).',
      fr: "Une application de bureau et une ligne de commande, écrites en Rust, pour faire tourner des modèles de langage sur sa propre machine. Elle a des outils avec quatre niveaux d'accord et un client MCP. Des agents en écrivent tout le code, sans OpenSpec : je donne des instructions en mode exploration, et des tests très stricts jugent le résultat. [Je compare les deux méthodes](/fr/blog/des-agents-avec-et-sans-openspec/).",
    },
  },
  {
    kind: 'own',
    name: { en: 'ubuntu-sshd', fr: 'ubuntu-sshd' },
    logo: 'ubuntu',
    to: 'https://github.com/aoudiamoncef/ubuntu-sshd',
    stack: ['Docker'],
    text: {
      en: 'A Docker image of Ubuntu with an SSH server, for tests and throwaway machines.',
      fr: "Une image Docker d'Ubuntu avec un serveur SSH, pour les tests et les machines jetables.",
    },
  },
  {
    kind: 'own',
    name: { en: 'La Brigade du Code', fr: 'La Brigade du Code' },
    logo: 'mise',
    to: 'https://maoudia.github.io/la-brigade-du-code/',
    stack: ['mise'],
    text: {
      en: 'A free course in seven labs to set up a development environment with mise, including one lab on AI tools.',
      fr: "Une formation gratuite en sept ateliers pour installer son environnement de développement avec mise, dont un atelier sur les outils d'IA.",
    },
  },
  {
    kind: 'helped',
    name: { en: 'Quarkus', fr: 'Quarkus' },
    logo: 'quarkus',
    to: 'https://github.com/quarkusio/quarkus/pulls?q=is%3Apr+author%3Aaoudiamoncef+is%3Amerged',
    stack: ['Java'],
    text: { en: 'Asynchronous and syslog log handlers, in 2019.', fr: 'Les logs asynchrones et syslog, en 2019.' },
  },
  {
    kind: 'helped',
    name: { en: 'Apollo Kotlin', fr: 'Apollo Kotlin' },
    logo: 'kotlin',
    to: 'https://github.com/apollographql/apollo-kotlin/pulls?q=is%3Apr+author%3Aaoudiamoncef+is%3Amerged',
    stack: ['Kotlin', 'GraphQL'],
    text: {
      en: 'Support for Reactor and Mutiny, in 2021.',
      fr: 'La prise en charge de Reactor et de Mutiny, en 2021.',
    },
  },
  {
    kind: 'helped',
    name: { en: 'Massa', fr: 'Massa' },
    logo: 'massa',
    to: 'https://github.com/massalabs/massa/pulls?q=is%3Apr+author%3Aaoudiamoncef+is%3Amerged',
    stack: ['Rust', 'gRPC', 'Protobuf'],
    text: {
      en: 'A blockchain written in Rust. I designed its public gRPC API and looked after the one that existing programs rely on, up to April 2024.',
      fr: "Une blockchain écrite en Rust. J'ai conçu son API publique gRPC et entretenu celle dont dépendent les programmes existants, jusqu'en avril 2024.",
    },
  },
  {
    kind: 'helped',
    name: { en: 'gRPC for Rust', fr: 'gRPC pour Rust' },
    logo: 'grpc',
    to: 'https://github.com/grpc/grpc-rust/pull/1274',
    stack: ['Rust', 'Protobuf'],
    text: {
      en: 'A limit on the size of request messages in Tonic, in 2023.',
      fr: 'Une limite sur la taille des messages reçus dans Tonic, en 2023.',
    },
  },
  {
    kind: 'helped',
    name: { en: 'GraphQL Java', fr: 'GraphQL Java' },
    logo: 'graphql',
    to: 'https://github.com/graphql-java/graphql-java/pulls?q=is%3Apr+author%3Aaoudiamoncef+is%3Amerged',
    stack: ['Java'],
    text: {
      en: 'The order of the fields in a response, in 2019.',
      fr: "L'ordre des champs dans une réponse, en 2019.",
    },
  },
]
export const projectsText = {
  en: { own: 'What I build and maintain', helped: 'Where I contribute' },
  fr: { own: 'Ce que je construis et maintiens', helped: 'Où je contribue' },
}
export const projectsMarkdown = (lang: Lang) =>
  (['own', 'helped'] as const)
    .map(
      (kind) =>
        `### ${projectsText[lang][kind]}\n\n${projects
          .filter((one) => one.kind === kind)
          .map((one) => `- [${one.name[lang]}](${one.to}): ${one.text[lang]}`)
          .join('\n')}`,
    )
    .join('\n\n')
