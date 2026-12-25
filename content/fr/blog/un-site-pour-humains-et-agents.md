---
title: "Un site, deux lecteurs"
description: "Comment ce site répond aux humains en 3D et aux agents en texte brut, à partir des mêmes fichiers Markdown, avec l'offre gratuite de Cloudflare."
date: "2026-12-25"
updated: "2026-12-25"
tags: ["AI Agents", "MCP", "Cloudflare", "Nuxt"]
cover: readers
translation: "/blog/website-for-people-and-agents/"
---

Un recruteur qui ouvre ce site voit du verre, un jeu et des molettes pour changer la lumière. L'agent qui trie les candidats pour ce recruteur n'a besoin de rien de tout cela. Il veut des dates, des noms et des faits, avec le moins de tokens possible.

Je ne voulais pas deux sites. Celui-ci a une seule source, des fichiers Markdown, et plusieurs façons de les lire.

```mermaid
flowchart LR
  md[Fichiers Markdown] --> build[Build Nuxt]
  build --> html[Pages HTML]
  build --> raw[Pages Markdown]
  build --> json[index.json et resume.json]
  person((Humain)) --> html
  agent[Agent] --> raw
  agent --> mcp[Serveur MCP]
  mcp --> json
```

## La même adresse, deux réponses

Un agent reçoit souvent un lien de son utilisateur, et ce lien mène à une page faite pour les humains. HTTP a réglé ce problème depuis longtemps : la requête dit quel format elle préfère.

```bash
curl -H "Accept: text/markdown" https://www.maoudia.com/fr/work-with-me/
```

Une fonction regarde cet en-tête avant de répondre :

```mermaid
sequenceDiagram
  participant A as Agent
  participant F as Fonction
  participant S as Fichiers statiques
  A->>F: GET /fr/work-with-me/, Accept: text/markdown
  F->>S: GET /raw/fr/work-with-me.md
  S-->>F: Markdown
  F-->>A: text/markdown, Vary: Accept
  Note over F: Un navigateur ne demande jamais de Markdown, il reçoit donc la page.
```

Deux détails comptent :

- `Vary: Accept` dit à chaque cache que la même adresse a deux versions. Sans lui, une personne pourrait recevoir le texte fait pour un agent.
- La préférence a un poids. `text/html, text/markdown;q=0.5` veut dire « du HTML si vous en avez ». La fonction compare donc les poids au lieu de chercher un mot.

## Un outil qui répond à la vraie question

Lire des pages est lent quand la question est « cette personne correspond-elle à mon offre ? ». Le site a donc aussi un serveur MCP, et son premier outil prend l'offre :

```bash
claude mcp add --transport http moncef https://www.maoudia.com/mcp
```

`match_role` compare les technologies du texte avec mes rôles. Il renvoie la durée derrière chacune, et **celles pour lesquelles je n'ai aucune trace**. C'est voulu. Un agent qui ne trouve que des éloges doit douter de tout. Un agent qui lit « AWS : aucune trace sur ce site » peut se fier au reste.

L'outil n'utilise pas de modèle. Il lit des noms avec des expressions régulières et additionne des mois. La réponse est toujours la même, elle ne coûte rien, et je peux la tester.

## Pourquoi le serveur est si petit

Dans la version 2026 du protocole, chaque requête se suffit à elle-même : pas de session, pas d'échange d'ouverture. Cela convient à une fonction qui démarre, répond et disparaît. Tout le transport tient dans un fichier.

Le protocole demande une chose facile à manquer. Certains champs du corps sont répétés dans les en-têtes, pour qu'une passerelle puisse orienter un appel sans le lire. Le serveur doit comparer les deux et refuser une requête où ils diffèrent. Sinon, une passerelle pourrait autoriser `search_site` alors que le corps appelle autre chose.

## Un fichier par rôle

Le jeu de la [page Parcours](/fr/experience/), la liste en dessous, `resume.json` et le serveur MCP lisent tous le même dossier :

```yaml
title: "Développeur Rust"
company: "Massa Labs, Paris"
start: "2022-10"
end: "2023-12"
world: chain
stack: [Rust, gRPC, Tonic, Protobuf]
```

Quand j'ajoute un rôle, le jeu gagne une île, les compétences se posent sur la route, et les agents voient les nouvelles dates. Je ne peux pas en oublier un.

## Ce que j'ai laissé de côté

Il n'y a pas de discussion avec un modèle qui parle à ma place. Ce serait impressionnant une minute, et un jour il inventerait un projet que je n'ai jamais fait. Les visiteurs qui veulent discuter peuvent venir avec leur propre agent : il travaillera à partir de ce que j'ai publié.

Pour connecter le vôtre, tout est sur la [page Connecter](/fr/connect/).
