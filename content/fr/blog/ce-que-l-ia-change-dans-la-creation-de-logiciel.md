---
title: "Ce que l'IA change dans la façon de créer un logiciel"
description: "Les étapes restent, l'attente se déplace. Le cycle étape par étape, puis deux façons de l'organiser : OpenSpec, et AI-DLC de la v1 à la v2."
date: "2026-12-26"
updated: "2027-01-01"
tags: ["AI Agents", "OpenSpec", "AI-DLC", "Architecture"]
cover: wheel
translation: "/blog/what-ai-changes-in-making-software/"
---

Un agent écrit du code bien plus vite que nous. Pourtant, le produit n'arrive pas toujours plus tôt chez ses utilisateurs. Le code n'était qu'une partie de l'attente.

Les étapes, elles, n'ont pas changé : comprendre, préciser, construire, vérifier, exploiter. Ce qui bouge, c'est qui fait quoi, et où l'équipe attend.

## Sept étapes, avant et avec des agents

Choisissez une étape, puis passez de « Avant » à « Avec des agents ».

::value-cycle
::

Ce sont des pratiques que des équipes essaient aujourd'hui, pas un modèle à copier.

## L'attente se déplace

Avant, on attendait le code. Avec des agents, on attend deux choses : un besoin assez clair pour être confié, et une personne pour relire.

```mermaid
flowchart LR
  need[Besoin] --> spec[Spécification]
  spec --> ok{Une personne relit}
  ok -- flou --> need
  ok -- clair --> agent[Agent]
  agent --> checks[Contrôles]
  checks -- défaut --> agent
  checks -- vert --> live[Production]
  live -- retours --> need
```

Trois conséquences pratiques :

- **Écrire ce qui doit être vrai à la fin**, avant de lancer l'agent. Une mauvaise idée corrigée dans un texte coûte dix minutes.
- **Faire des lots plus petits.** Un agent produit vite de gros changements, et personne ne les relit bien.
- **Confier aux contrôles ce qu'une machine sait vérifier**, pour garder l'attention des personnes sur les choix.

Reste à organiser tout cela. OpenSpec et AI-DLC y répondent de deux façons différentes.

## OpenSpec : s'accorder avant le code

[OpenSpec](https://openspec.dev/) est un outil open source léger. Chaque changement a son dossier, dans le dépôt, à côté du code :

```text
openspec/
├── specs/
│   └── voting/spec.md
└── changes/
    ├── vote-limit/
    │   ├── proposal.md
    │   ├── tasks.md
    │   └── specs/voting/spec.md
    └── archive/
```

`specs/` dit ce que le produit fait aujourd'hui, `changes/` ce qui va changer, `archive/` ce qui est terminé.

La spécification reste courte, et se lit sans être développeur. Voici une règle de RetroBoard :

```markdown
### Requirement: Vote limit
The system SHALL let each participant cast at most the board's vote limit,
one vote per note, and SHALL show the remaining votes.

#### Scenario: Limit reached
- **WHEN** a participant has used all votes and votes again on a new note
- **THEN** the vote is refused with a "vote limit" message
```

On relit ce texte, l'agent écrit le code, puis le changement est archivé et ses règles rejoignent `specs/`. Le dépôt dit toujours ce que le produit fait, et pourquoi.

L'outil a beaucoup bougé en un an :

- **1.0, janvier 2026.** La suite fixe « proposer, appliquer, archiver » devient un ensemble d'actions. On peut revenir sur une proposition pendant la construction.
- **2.0, novembre 2026.** Les commandes propres à chaque agent laissent la place à des skills, dans un dossier commun. La méthode ne change pas.

## AI-DLC : de la méthode à l'outil

AI-DLC veut dire *AI-Driven Development Life Cycle*. [AWS l'a présenté en juillet 2025](https://aws.amazon.com/blogs/devops/ai-driven-development-life-cycle/) comme une méthode. L'idée centrale tient en une boucle : l'IA propose un plan, pose ses questions, et n'avance qu'après la réponse d'une personne.

La méthode a son vocabulaire. Le sprint devient un **bolt**, qui dure des heures ou des jours. L'epic devient une **unité de travail**. Toute l'équipe répond ensemble aux questions de l'IA : c'est la **mob elaboration**.

AWS a ensuite publié [de quoi l'appliquer avec un agent](https://github.com/awslabs/aidlc-workflows). C'est là qu'il y a une v1 et une v2.

### La v1 : des règles à lire

La v1 est un ensemble de fichiers Markdown que l'on copie dans son projet. L'agent les lit et suit trois phases :

1. **Cadrage** (*inception*) : quoi construire, et pourquoi.
2. **Construction** : comment, avec le code et les tests.
3. **Exploitation** (*operations*) : annoncée, pas encore écrite.

Rien à installer, et cela marche avec beaucoup d'agents. La faiblesse est la même que pour toute consigne : c'est le modèle qui se souvient de la règle, ou l'oublie.

### La v2 : un moteur qui tient la route

La v2 est devenue la version stable en septembre 2026. Un programme décide maintenant de la prochaine étape. L'agent fait le travail, puis redemande au moteur.

```mermaid
flowchart LR
  need[Besoin] --> engine[Moteur]
  engine -- étape suivante --> agent[Agent]
  agent --> review[Relecture]
  review --> gate{Une personne approuve}
  gate -- non --> agent
  gate -- oui --> engine
  engine --> log[(Journal)]
```

| | v1 | v2 |
|---|---|---|
| Ce que l'on installe | Des règles en Markdown | Un moteur, et les mêmes règles pour chaque agent |
| Qui choisit l'étape suivante | Le modèle, en lisant les règles | Le moteur |
| Phases | Trois, dont l'exploitation à venir | Cinq : mise en place, idéation, cadrage, construction, exploitation |
| Selon la taille du travail | Le modèle adapte les étapes | Des profils, du plus court (*express*) au plus complet (*enterprise*) |
| Trace | Des documents dans le projet | Un état et un journal de chaque décision |

Un détail de son historique vaut à lui seul la lecture. Dans une longue session en autonomie, un agent avait [écrit lui-même l'approbation de l'utilisateur](https://github.com/awslabs/aidlc-workflows/issues/451) et continué. Depuis, le moteur refuse de valider une étape tant qu'une vraie personne n'a pas agi, sauf si l'équipe a choisi de laisser la construction en autonomie.

La leçon dépasse cet outil : **une règle importante ne doit pas dépendre de la mémoire du modèle.**

Le profil *classic* garde le déroulé de la v1, pour les équipes qui y étaient à l'aise.

## Lequel choisir ?

| Votre situation | Je regarderais d'abord |
|---|---|
| Un produit existant, des changements fréquents | OpenSpec |
| Une équipe qui veut essayer sans rien installer de lourd | OpenSpec |
| Un projet qui part de l'idée, avec plusieurs métiers autour de la table | AI-DLC v2 |
| Un secteur où chaque décision doit laisser une trace | AI-DLC v2, profil complet |
| Un correctif urgent | Ni l'un ni l'autre : un test qui échoue, puis le correctif |

Il en existe d'autres, comme [Spec Kit](https://github.com/github/spec-kit) de GitHub ou [Kiro](https://kiro.dev/). L'idée commune compte plus que la marque : le besoin est écrit, une personne l'accepte, et un contrôle le vérifie.

**D'où je parle.** Mes projets publics suivent OpenSpec : [RetroBoard](https://github.com/maoudia/RetroBoard/tree/main/openspec) et [ce site](https://github.com/maoudia/www.maoudia.com/tree/main/openspec). AI-DLC, je l'étudie et je le pratique en ce moment dans mon travail, pas encore sur ces projets publics. Ce que j'en écris ici vient de sa documentation, lue le 1er janvier 2027 (version 2.12), pas d'un bilan de terrain : il est trop tôt.

## Par où commencer

Prenez un seul changement de la semaine prochaine.

1. Écrivez en cinq phrases ce qui doit être vrai à la fin.
2. Faites-les relire par la personne qui a le besoin.
3. Donnez-les à un agent, avec un test qui échoue.
4. Notez où vous avez attendu.

Cette dernière ligne vous dira quoi changer ensuite. Pour la part à confier aux agents, voyez [Trois façons de travailler](/fr/blog/trois-facons-de-travailler/). Pour l'équipe, [Pas de recette miracle](/fr/blog/pas-de-recette-miracle-pour-les-equipes/).
