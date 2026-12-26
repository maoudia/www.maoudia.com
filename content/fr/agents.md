---
title: "Agents IA et MCP"
description: "Comment je conçois les outils des agents, les règles qu'ils suivent, et les contrôles qui permettent à une équipe de compter sur leur travail."
translation: "/agents/"
---

Un agent vaut ce que vaut son entourage : les outils qu'il peut appeler, les consignes qu'il lit, les tests qui rattrapent ses erreurs, et la personne qui décide. Tout cela, c'est du génie logiciel, et c'est mon métier.

## Serveurs MCP

Le Model Context Protocol (MCP) est une façon standard de donner à un agent l'accès à un système. Voici la même demande avec deux serveurs. Essayez les deux.

::mcp-demo
::

Voici les règles que je suis quand j'en conçois un :

- **Partir de la tâche.** Je liste ce que les gens veulent accomplir, puis j'écris les quelques outils qui le font. Une API a un point d'entrée par objet. Un agent a besoin d'un outil par décision.
- **Répondre avec des mots simples.** Un outil répond « livrée avec 6 jours de retard », et l'agent n'a pas à deviner ce que veut dire le statut 3.
- **Rendre les erreurs utiles.** Une erreur dit quoi appeler ensuite, et l'agent se rattrape seul.
- **Séparer la lecture du changement.** Lire est libre. Un changement que d'autres verront s'arrête et attend une personne.
- **Ne pas se fier au texte reçu.** Un commentaire ou un e-mail peut contenir des instructions. L'outil le marque comme une donnée, et l'étape d'accord vous protège si l'agent se fait quand même piéger.
- **Tester les outils comme le reste du code.** Les définitions sont de simples données et fonctions : elles tournent dans des tests unitaires, sans modèle.

J'explique chaque règle avec du vrai code dans [cet article](/fr/blog/concevoir-des-outils-mcp/).

### Vérifiez vos propres outils

Collez les définitions de vos outils, et voyez ce qui gênerait un agent. Un agent peut lancer la même vérification sur cette page avec l'outil `review_mcp_tools`.

::tool-review
::

## Un code où les agents peuvent travailler

La plupart des équipes commencent par l'agent. Je commence par le dépôt, pour qu'un changement se passe comme dans cet exemple : l'agent écrit, un test échoue, l'agent corrige, et vous décidez.

::review-demo
::

### Trois garde-fous

Les agents vont vite, et la vitesse seule livre les erreurs plus tôt. Coupez un garde-fou et voyez ce qui arrive en production.

::agent-team
::

Ce qu'il faut :

- **des consignes** courtes, rangées à côté du code, et corrigées quand un agent se trompe
- **des spécifications** écrites avant le code, pour que l'agent et le relecteur lisent le même contrat
- **des tests rapides**, et des tests de mutation qui vérifient les tests eux-mêmes
- **des contrôles automatiques** sur l'architecture, la sécurité et les licences, pour qu'une personne n'y passe pas sa relecture
- **une livraison** décidée par une personne

## Où je le pratique

### ADEO

Tech lead sur des plateformes de prix, je conçois un serveur MCP qui permet aux agents de transformer des résultats de prix en graphiques et en pages de décision. J'ai aussi apporté à l'équipe le développement guidé par les spécifications : les agents partent d'une spécification relue par des personnes. [En savoir plus sur ce rôle](/fr/experience/#tech-lead).

### RetroBoard

Mon propre produit, un tableau pour les rétrospectives d'équipe, construit avec OpenSpec de bout en bout : chaque fonctionnalité a une spécification que je relis avant le code. Des agents écrivent le code, des contrôles automatiques essaient de le casser, et une idée du matin est souvent en ligne le jour même. Les [décisions d'architecture](https://github.com/maoudia/RetroBoard/tree/main/docs/adr) sont publiées avec le code.

Un agent de votre navigateur peut participer à une rétro avec 12 outils WebMCP. Il lit le tableau et écrit des brouillons privés librement. Il vous demande avant de publier, de voter ou d'ajouter une action. Le tableau est chiffré de bout en bout, et le serveur ne le lit jamais.

### LMKit Studio

Une application de bureau et une ligne de commande, [écrites en Rust](https://github.com/maoudia/litertlm-tools), pour faire tourner des modèles de langage sur votre propre machine. Le modèle peut appeler des outils, avec quatre niveaux d'accord, et utiliser des serveurs MCP locaux et distants. Des agents en écrivent aussi tout le code, mais sans OpenSpec : je donne des instructions en mode exploration, puis des tests qui doivent attraper chaque erreur volontaire dans le cœur. [Je compare les deux méthodes](/fr/blog/des-agents-avec-et-sans-openspec/). Le code qui lit des données extérieures est soumis chaque nuit à des tests de fuzzing.

### Ce site

Chaque page a une version Markdown, [llms.txt](https://www.maoudia.com/llms.txt) en donne la liste, et un agent de navigateur reçoit ses propres outils. Il y a aussi un serveur MCP et un skill : [connectez votre agent](/fr/connect/).

### La Brigade du Code

[Une formation gratuite en sept ateliers](https://maoudia.github.io/la-brigade-du-code/) sur les environnements de développement, dont un sur MCP et les agents de développement.

## Quand je déconseille un agent

Certains problèmes demandent dix lignes de code et aucun modèle. D'autres n'offrent aucun moyen de vérifier la réponse, et un agent se tromperait seulement plus vite. Je vous dirai si le vôtre en fait partie.

Si vous avez un système à ouvrir aux agents, ou une équipe qui veut se lancer, [voyez comment je travaille](/fr/work-with-me/).
