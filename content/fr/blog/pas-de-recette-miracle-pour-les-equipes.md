---
title: "Pas de recette miracle pour les équipes"
description: "Scrum, squad, plateforme ou petite cellule : ce qui peut changer quand des agents arrivent, ce qui reste, et comment essayer sans tout réorganiser."
date: "2026-12-26"
updated: "2027-01-01"
tags: ["AI Agents", "Agile", "AI-DLC", "OpenSpec"]
cover: teams
translation: "/blog/no-silver-bullet-for-teams/"
---

« Comment organiser une équipe qui travaille avec des agents ? » J'aimerais avoir une seule réponse. Je n'en ai pas, et je me méfie de celles qui tiennent sur une affiche.

La même façon de travailler ne convient ni à toutes les entreprises, ni à tous les projets. Partons plutôt d'équipes que vous connaissez déjà.

## Quatre équipes, trois façons de travailler

Choisissez une façon de travailler, et regardez ce qui peut bouger dans chaque équipe.

::team-shapes
::

Ce sont des pistes à discuter, pas des règles. Une chose ne change pas d'un dessin à l'autre : les personnes sont toujours là.

## Ce qui reste à l'équipe

- **Choisir.** Un agent propose dix solutions. Décider laquelle vaut la peine reste une discussion.
- **Répondre de ce qui tourne.** Quand le service tombe la nuit, personne n'appelle un agent pour savoir qui est responsable.
- **Transmettre.** Si les agents prennent toutes les tâches simples, il faut prévoir autrement comment une personne débutante apprend. Relire à deux le travail d'un agent est un bon exercice.
- **Dire ce qui ne va pas.** La rétrospective compte davantage quand le rythme s'accélère.

## Où l'équipe se met à attendre

Quand la construction va plus vite, le bouchon se déplace. Il est souvent à l'un de ces quatre endroits :

```mermaid
flowchart LR
  need[Besoin] --> build[Construction]
  build --> review[Relecture]
  review --> live[Livraison]
  live --> users[Utilisateurs]
```

| On attend | Ce que l'on voit | Un premier essai |
|---|---|---|
| Un besoin clair | L'agent fait vite la mauvaise chose | Cinq phrases relues avant de commencer |
| Une relecture | Les pull requests s'empilent | Des changements plus petits, et une limite au travail en cours |
| Une livraison | Tout est prêt, rien ne sort | Un retour arrière simple, puis des livraisons plus fréquentes |
| Des retours | On livre sans savoir si c'est utile | Une question posée aux utilisateurs à chaque livraison |

Ajouter des agents avant le bouchon ne fait que l'agrandir.

## Ce qu'OpenSpec et AI-DLC demandent à une équipe

Les outils ne sont pas neutres : chacun suppose une façon de se parler.

- **OpenSpec** demande surtout une relecture. Le changement est écrit, quelqu'un l'accepte, à l'heure qui lui convient. Cela va bien à une équipe répartie, ou à un produit qui évolue par petites touches.
- **AI-DLC** demande du temps ensemble. Le métier et la technique répondent aux questions de l'IA dans la même pièce, puis travaillent par cycles de quelques heures ou quelques jours. Cela va bien à un démarrage, si les bonnes personnes peuvent vraiment se libérer.

Une équipe Scrum peut garder ses sprints et adopter l'un ou l'autre pour un seul sujet. Rien n'oblige à changer le vocabulaire. J'explique les deux méthodes, et ce qui change entre la v1 et la v2 d'AI-DLC, dans [Ce que l'IA change dans la façon de créer un logiciel](/fr/blog/ce-que-l-ia-change-dans-la-creation-de-logiciel/).

## Essayer sans tout réorganiser

1. **Prendre un sujet**, pas une équipe entière. Un vrai, avec un utilisateur au bout.
2. **Écrire ce qui inquiète** chacun avant de commencer. C'est la meilleure liste de contrôles.
3. **Garder les mêmes rites** pendant l'essai. Sinon, impossible de savoir ce qui a aidé.
4. **Regarder ensemble** après quelques semaines : où a-t-on attendu, qu'est-ce qui a cassé, qui a appris quoi ?
5. **Garder, adapter ou arrêter.** Arrêter est un bon résultat si l'équipe sait dire pourquoi.

Je ne crois pas à une équipe idéale de 2027. Je crois à une équipe qui sait dire pourquoi elle travaille comme elle travaille. Si vous voulez en parler pour la vôtre, [écrivez-moi](/fr/hello/).
