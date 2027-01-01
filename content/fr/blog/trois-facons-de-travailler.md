---
title: "Trois façons de travailler. Votre besoin décide"
description: "Sans IA, avec un agent à côté, ou en software factory : quatre questions pour choisir, tâche par tâche, et quand passer de l'une à l'autre."
date: "2026-12-25"
updated: "2027-01-01"
tags: ["AI Agents", "Software Factory", "OpenSpec", "AI-DLC"]
cover: levels
translation: "/blog/three-ways-to-work/"
---

« Faut-il mettre de l'IA partout ? » La question est trop grande. Posée pour une seule tâche, elle devient facile.

Une même entreprise peut travailler de trois façons en même temps : sans IA, avec un agent à côté de la personne, ou avec une chaîne d'agents. L'essentiel est de reconnaître celle qui convient.

## Quatre questions

Pensez à une tâche de votre équipe, et répondez. La ligne montre qui fait quoi à chaque étape.

::method-levels
::

Ces quatre questions ne sont pas choisies au hasard :

- **Le résultat est-il clair ?** Sinon, l'agent devine.
- **Peut-on le vérifier ?** Sinon, personne ne saura qu'il s'est trompé. C'est la question qui élimine le plus de mauvaises idées.
- **La tâche revient-elle souvent ?** Une chaîne automatique se construit et s'entretient. Pour une seule fois, elle coûte plus qu'elle ne rapporte.
- **Une erreur coûte-t-elle cher ?** Alors une personne lit chaque changement.

## Savoir-faire : sans IA

C'est un choix, pas un retard. Décider d'une architecture sous forte contrainte, trancher un conflit entre deux besoins, comprendre pourquoi des utilisateurs abandonnent : la réponse ne se vérifie pas avec un test, et se tromper coûte cher.

Une personne peut toujours se servir d'un agent pour chercher. Elle ne lui confie pas la décision.

## Boosté : une personne avec l'IA

L'agent prépare, la personne mène. Il propose une spécification, écrit un premier code, cherche les défauts. Elle choisit, et relit tout.

C'est par là que je commencerais dans la plupart des équipes. Trois habitudes aident :

- des changements assez petits pour être vraiment relus
- des règles écrites dans le dépôt, que l'agent lit à chaque tâche
- un test qui échoue avant, et qui passe après

## Fusion : la software factory

Des agents prennent une spécification relue et l'amènent jusqu'en production. Des personnes fixent le besoin, les règles et les limites.

Je l'ai poussée le plus loin sur [RetroBoard](https://retroboard.maoudia.com), un projet à moi, où une erreur coûte peu et se répare vite. Cela tient grâce à ce qui entoure les agents : [un pipeline qui sait dire non](/fr/blog/un-pipeline-pour-le-code-des-agents/), et un retour arrière automatique. Je ne conseillerais pas de commencer par là sur un système critique.

## Passer de l'une à l'autre

Une tâche n'est pas rangée pour toujours. Elle avance quand la preuve est là, et elle recule sans honte.

```mermaid
stateDiagram-v2
  craft: Savoir-faire
  boosted: Boosté
  fusion: Fusion
  [*] --> craft
  craft --> boosted: on sait vérifier le résultat
  boosted --> fusion: les relectures ne trouvent plus rien
  fusion --> boosted: une erreur est passée
  boosted --> craft: le besoin redevient flou
```

Une règle simple : **on n'automatise que ce que l'on sait déjà bien faire**, et seulement après avoir écrit comment.

## Et OpenSpec, et AI-DLC ?

Ce sont des méthodes pour organiser le travail avec des agents. Elles servent surtout aux deux dernières façons.

| | Savoir-faire | Boosté | Fusion |
|---|---|---|---|
| Plan court | Suffit souvent | Pour un petit changement | Trop léger seul |
| OpenSpec | Utile pour garder une trace | On relit la spécification, puis le code | La spécification est le point d'entrée de la chaîne |
| AI-DLC v1 | Peu adapté | Des règles que l'agent suit, une personne approuve chaque phase | Peu adapté : rien ne force l'ordre des étapes |
| AI-DLC v2 | Peu adapté | Une approbation après chaque étape | La construction peut tourner seule, dans un cadre fixé avant |

C'est ma lecture, pas une norme. Le détail des deux méthodes est dans [Ce que l'IA change dans la façon de créer un logiciel](/fr/blog/ce-que-l-ia-change-dans-la-creation-de-logiciel/).

## Par où commencer

Faites la liste de dix tâches de votre équipe, et passez-les dans les quatre questions. Vous obtiendrez sans doute les trois réponses. Commencez par une tâche claire, fréquente et sans danger : c'est elle qui vous apprendra le plus pour le moins de risque.

La page [Software factory](/fr/software-factory/) montre la chaîne complète. Et si vous hésitez sur une tâche, [décrivez-la-moi](/fr/hello/).
