---
title: "Software factory"
description: "Du besoin à la production : la part des agents, la part des humains, et le processus, l'agilité et la sécurité qui tiennent l'ensemble."
translation: "/software-factory/"
---

En 2027, écrire du code est la partie la moins chère. Une software factory, c'est tout ce qui l'entoure et transforme un besoin en quelque chose que des clients utilisent : la spécification, les contrôles, la sécurité, la livraison, et les personnes qui décident. Une entreprise a besoin de toute cette chaîne, et rarement de la même pour chaque tâche.

## Trois façons de travailler, côte à côte

::method-levels
::

## Les mêmes étapes, un nouveau rythme

Le cycle de développement logiciel (SDLC) n'a pas changé d'étapes. Ce qui change, c'est qui fait chacune, et combien de temps on attend entre deux.

- **SDLC** : besoin, conception, construction, tests, livraison, exploitation. Chaque équipe a déjà le sien, écrit ou non.
- **SDD, développement guidé par les spécifications** : la spécification vient d'abord, des personnes la relisent, et les agents construisent à partir d'elle. Une mauvaise idée coûte dix minutes au lieu de dix jours.
- **AI-DLC, cycle de développement piloté par l'IA** : une méthode publiée par AWS en 2025. L'IA propose les plans et le travail en trois phases (cadrage, construction, exploitation), et des personnes approuvent à chaque passage. [Ce qui change de la v1 à la v2](/fr/blog/ce-que-l-ia-change-dans-la-creation-de-logiciel/#ai-dlc-de-la-méthode-à-loutil).
- **Software factory** : les étapes forment une seule chaîne, avec des contrôles qui bloquent et une livraison sans intervention quand tout est vert.

```mermaid
flowchart LR
  need([Besoin]) --> spec[Spécification]
  spec --> ok{Une personne relit}
  ok -- clair --> build[Les agents construisent]
  ok -- flou --> need
  build --> checks[Tests, sécurité, architecture]
  checks -- défaut --> build
  checks -- vert --> release[Livraison]
  release --> live[Production]
  live -- ce que disent les utilisateurs --> need
```

## En production, pas en présentation

### RetroBoard : jusqu'où peut-on aller ?

Une expérience sur un [vrai produit](https://retroboard.maoudia.com), aussi automatique que possible :

- chaque changement part d'une spécification écrite : on discute du comportement, pas du code
- des agents écrivent le code à partir d'elle, et une idée du matin est souvent en ligne le jour même
- un agent écrit, un autre relit, et le pipeline a le dernier mot
- un changement vert est fusionné, livré et versionné tout seul, et un déploiement raté revient en arrière de lui-même
- une personne tient le besoin, l'architecture et les règles, et chaque grande décision est écrite avec ses raisons

[Le pipeline, contrôle par contrôle](/fr/blog/un-pipeline-pour-le-code-des-agents/).

::spec-line
::

### Chez un client : pas à pas

Une entreprise aux systèmes critiques ne commence pas par là. En tant que tech lead : le développement guidé par les spécifications sur un premier sujet, des skills partagés pour que l'agent de chacun suive les mêmes étapes, et des personnes qui relisent la spécification avant tout code. [En savoir plus sur ce rôle](/fr/experience/#tech-lead).

### LMKit Studio : un autre chemin

Une application de bureau en Rust, écrite entièrement par des agents elle aussi. Pas de spécification : une personne donne des instructions en mode exploration, et l'ensemble est tenu par des tests qui doivent attraper chaque erreur volontaire dans le cœur. [Les deux méthodes comparées](/fr/blog/des-agents-avec-et-sans-openspec/).

## Le travail autour du code

Il apparaît rarement dans un intitulé de poste, et il décide si un produit vit.

### Agilité

Scrum au quotidien : planification, affinage, daily, rétrospective. Les agents accélèrent la construction, alors le rythme se déplace : des changements plus petits, un besoin revu plus souvent, et une limite au travail en cours, car ce sont maintenant les personnes que l'on attend. RetroBoard existe parce que les rétrospectives comptent.

### Processus

- une définition de « prêt » : un agent ne prend une tâche que si elle nomme son but, ses limites et ses tests
- des décisions écrites avec leurs raisons, pour ne pas avoir deux fois le même débat
- une livraison sans histoire : petite, fréquente, réversible

### Sécurité

- le minimum de droits pour les personnes, les services et les agents
- des secrets hors du code, des dépendances surveillées, des dépôts durcis
- un texte venu de l'extérieur est une donnée, jamais une consigne : un agent qui lit un commentaire ne doit pas lui obéir
- une personne approuve ce qui est difficile à défaire

### Exploitation

Des tableaux de bord qui montrent ce que vivent les utilisateurs, des alertes sur lesquelles on peut agir, et des incidents qui laissent une leçon dans le code.

## Les mots de 2027, et ce qu'il y a derrière

| Mot | En clair | Où c'est fait |
|---|---|---|
| Software builder, app builder | Une personne mène un produit de l'idée à ses utilisateurs, avec des agents | RetroBoard, LMKit Studio |
| Product engineer | L'ingénieur part de l'utilisateur, pas du ticket | [RetroBoard](https://retroboard.maoudia.com) |
| Agentic engineering | Concevoir le travail des agents : outils, limites, contrôles | [Serveurs MCP et règles](/fr/agents/) |
| Context engineering | Donner à un agent ce qu'il doit savoir, et rien de plus | Skills et consignes partagés, dans l'équipe d'un client et dans des projets publics |
| Harness engineering | Les outils, les droits et les tests autour du modèle | [Un pipeline qui sait dire non](/fr/blog/un-pipeline-pour-le-code-des-agents/) |
| Human in the loop | Une personne approuve ce qui compte | [Règles pour les outils MCP](/fr/blog/concevoir-des-outils-mcp/) |
| SDD | La spécification avant le code | RetroBoard, et l'équipe d'un client |
| AI-DLC | L'IA planifie et construit, des personnes approuvent à chaque passage | Les mêmes principes, appliqués avec OpenSpec |
| DevSecOps, platform engineering | Livraison, sécurité et exploitation comme un seul métier | Terraform, Kubernetes, CI/CD, dans l'équipe d'un client et dans des projets publics |

## Par où commencer

Prenez une tâche qui revient souvent, qu'un test peut vérifier, et qui coûte peu si elle tourne mal. Faites-la une fois de plus vous-même et notez chaque étape. Cette page est votre première spécification. [On peut le faire ensemble](/fr/work-with-me/).
