---
title: "Deux projets, deux façons de travailler avec des agents"
description: "RetroBoard écrit une spécification complète pour chaque changement. LMKit Studio écrit un plan court et laisse les tests juger. Des agents codent les deux."
date: "2026-12-25"
updated: "2026-12-25"
tags: ["AI Agents", "OpenSpec", "Rust", "Architecture"]
cover: paths
translation: "/blog/agents-with-and-without-openspec/"
---

Des agents écrivent la plus grande partie du code dans deux de mes projets publics. Je les guide de deux façons différentes, exprès, pour voir ce que chacune apporte.

- [RetroBoard](https://github.com/maoudia/RetroBoard) est un tableau chiffré pour les rétrospectives d'équipe, en TypeScript. Chaque fonctionnalité passe par [OpenSpec](https://github.com/Fission-AI/OpenSpec).
- [LMKit Studio](https://github.com/maoudia/litertlm-tools), dans le dépôt `litertlm-tools`, fait tourner des modèles de langage sur votre propre machine, en Rust. Il n'utilise pas OpenSpec.

```mermaid
flowchart TB
  subgraph one [RetroBoard]
    direction LR
    a1[Proposition] --> a2[Spécification] --> a3[Tâches] --> a4[Code] --> a5[Archive]
  end
  subgraph two [LMKit Studio]
    direction LR
    b1[Plan court] --> b2[Code] --> b3[Couverture] --> b4[Tests de mutation]
    b4 -- une erreur est passée --> b2
  end
  one ~~~ two
```

## RetroBoard : le contrat, c'est la spécification

Un changement commence par un dossier : une proposition, les exigences avec leurs scénarios, une conception et une liste de tâches. Je le relis avant que le code existe. Ensuite, un agent prend un groupe de tâches et ouvre une pull request.

C'est le pipeline qui vérifie la règle. Une pull request qui ajoute une fonctionnalité ou corrige un bug doit nommer son changement, sinon elle n'est pas fusionnée.

Fin décembre 2026, après deux mois, le dépôt contient 175 changements terminés et, à côté, 55 décisions d'architecture. Un agent qui arrive sans mémoire peut lire pourquoi le tableau ne stocke rien sur un serveur, et quelles options j'ai refusées.

Cela a un prix, que j'ai écrit dans [la décision elle-même](https://github.com/maoudia/RetroBoard/blob/main/docs/adr/0009-openspec-spec-driven-workflow.md) : il faut garder les spécifications en accord avec le code, et les archiver. Les agents commencent aussi des changements plus vite qu'on ne les termine. Une vérification compte donc ceux qui sont inachevés, et échoue au-dessus d'un plafond qui ne peut que baisser.

## LMKit Studio : le contrat, c'est la preuve

Ici, un travail commence par un seul fichier Markdown. Il dit le but, ce qui ne doit pas changer et les cas à relire en premier. Les fonctionnalités plus importantes ont d'abord une courte conception, avec une section que j'aime bien : « Ne doit jamais arriver ».

> Une commande s'exécute sans que l'utilisateur ait appuyé sur Entrée ou donné son accord.

Rien dans le pipeline ne réclame ce fichier. Ce que le pipeline réclame, ce sont des preuves :

- chaque ligne du cœur et de la ligne de commande est couverte par des tests
- un outil casse le code exprès, et les tests du cœur doivent le voir à chaque fois
- le code qui lit des données extérieures reçoit des entrées aléatoires chaque nuit

Le score de la deuxième vérification est enregistré dans le dépôt, et un résultat plus bas échoue. Au début de la première campagne, 57 erreurs volontaires passaient inaperçues dans le cœur. Aujourd'hui, il n'y en a plus.

C'est ce qui a rendu possible un gros changement. L'application de bureau était une vue web construite avec Tauri et Svelte. Le plan pour la remplacer par une interface native date du 22 décembre, et le changement est arrivé le 23. Le plan gardait intacte la couche sous l'interface, avec ses tests : les agents avaient un sol ferme.

## Ce que chacune fait bien

| | OpenSpec complet | Plan court et preuves strictes |
|---|---|---|
| Je relis | La spécification, avant le code | Le plan, puis les preuves |
| La mémoire du projet | Les spécifications et les décisions | Les tests et quelques plans |
| Elle attrape | La mauvaise fonctionnalité | Le mauvais comportement |
| Elle coûte | Des documents à tenir à jour | Des tests à écrire et de longues exécutions |
| Elle convient à | Beaucoup de fonctionnalités, beaucoup d'agents, des règles à tenir | Un produit, une personne, un cœur technique clair |

Aucune ne remplace l'autre. Un test de mutation ne dira jamais qu'une fonctionnalité ne devrait pas exister. Une spécification ne dira jamais qu'un test ne vérifie rien.

Ce n'est pas une comparaison scientifique : les produits, les langages et l'âge des deux projets sont différents.

## Par où je commencerais

Si plusieurs personnes ou plusieurs agents travaillent sur le même produit, commencez par les spécifications. La question « qu'est-ce qu'on avait décidé ? » reviendra tous les jours.

Si vous avez un composant bien délimité, commencez par les tests. Donnez à l'agent une page de contraintes et une vérification qu'il ne peut pas contourner.

Dans les deux cas, la règle doit vivre dans le pipeline. Une consigne dans un fichier est un conseil. Une vérification qui échoue est une règle. Je décris celles de RetroBoard dans [Un pipeline qui sait dire non aux agents](/fr/blog/un-pipeline-pour-le-code-des-agents/).
