---
title: "Un pipeline qui sait dire non aux agents"
description: "Des agents écrivent la plus grande partie du code de RetroBoard. Voici les contrôles que passe chaque changement, et ce que chacun doit attraper."
date: "2026-12-25"
updated: "2026-12-25"
tags: ["AI Agents", "CI/CD", "GitHub Actions", "Cloudflare"]
cover: pipeline
translation: "/blog/pipeline-for-agent-code/"
---

Des agents écrivent tout le code de [RetroBoard](https://github.com/maoudia/RetroBoard) : aucun commit n'est humain, je n'écris que les spécifications. Je ne peux pas lire chaque ligne à la vitesse où ils écrivent. Le dépôt doit donc refuser seul les mauvais changements, et garder mon attention pour les décisions.

Tout ce qui suit se trouve dans les [workflows du dépôt](https://github.com/maoudia/RetroBoard/tree/main/.github/workflows).

```mermaid
flowchart LR
  pr[Pull request] --> spec[Spécification]
  pr --> checks[Lint, types, architecture, tests unitaires]
  pr --> mut[Tests de mutation]
  pr --> sec[Sécurité]
  spec & checks & mut & sec --> main[Fusion]
  main --> e2e[Tests navigateur]
  e2e --> deploy[Déploiement]
  deploy --> smoke{Test en ligne}
  smoke -- échoue --> back[Retour arrière]
  smoke -- passe --> live[En ligne]
```

## 1. Un changement doit dire pourquoi il existe

Un agent peut écrire une fonctionnalité que personne n'a demandée, et bien l'écrire. Le premier contrôle lit la pull request et cherche la spécification dont elle dépend. Une fonctionnalité, une correction ou un gain de performance sans spécification ne passe pas.

C'est le contrôle le moins cher, et celui qui économise le plus de relecture. Je lis une courte spécification avant que le code existe, quand changer d'avis ne coûte rien.

## 2. La structure est un test

« Le domaine ne dépend pas de l'interface » est une règle que les agents suivent jusqu'au jour où un raccourci les arrange. Ici, c'est un contrôle des imports. Un fichier du domaine qui importe l'interface fait échouer le build, et le message dit quel import casse quelle règle.

Le même contrôle cherche le code inutilisé. Les agents laissent souvent l'ancienne version à côté de la nouvelle.

## 3. Les tests sont testés aussi

Un agent pressé de faire passer les tests peut écrire des tests qui ne vérifient rien. La couverture ne le voit pas : la ligne a été exécutée, donc elle compte.

Les tests de mutation le voient. Un outil modifie le code exprès, par exemple `<` en `<=`, et relance les tests. S'ils passent encore, personne ne vérifiait cette ligne. Sur une pull request, seuls les fichiers modifiés sont mutés, et un seul survivant suffit pour échouer.

```mermaid
sequenceDiagram
  participant T as Outil de mutation
  participant C as Fichier modifié
  participant U as Tests unitaires
  T->>C: Remplace < par <=
  T->>U: Lance
  alt Un test échoue
    U-->>T: Le mutant est attrapé
  else Tous les tests passent
    U-->>T: Le mutant survit, la pull request échoue
  end
```

## 4. Seul ce qui est vert part en ligne

Le déploiement ne fait pas confiance à l'événement qui l'a lancé. Il demande à GitHub si les contrôles ont réussi pour ce commit précis, et si ce commit est toujours le dernier. Sinon, il s'arrête.

Après le déploiement, un test parle au vrai site. S'il échoue, la version précédente revient sans m'attendre, et l'exécution reste rouge pour que quelqu'un regarde.

## 5. Un contrôle qui ment ne bloque plus

Le moteur de Safari tourne sans carte graphique sur les machines Linux de la CI, et ses échecs changeaient d'une exécution à l'autre. Les mêmes tests passent sur un Mac. À la longue, ce genre de résultat apprend à tout le monde, agents compris, qu'un contrôle rouge peut être ignoré.

Ce contrôle informe donc toujours, mais il ne bloque plus. Les autres navigateurs bloquent. Un contrôle ne vaut quelque chose que si rouge veut toujours dire « stop ».

## Ce qui reste à une personne

Les contrôles répondent à « est-ce correct ? ». Ils ne savent pas répondre à « est-ce que cela doit exister ? ». Je garde les spécifications, les décisions d'architecture et ce que le produit promet à ses utilisateurs.

Ce site reprend les mêmes idées en plus petit : contrôles, tests navigateur, un aperçu par pull request, un test en ligne et un retour arrière. Ses [workflows sont publics](https://github.com/maoudia/www.maoudia.com/tree/main/.github/workflows) aussi.

Si votre équipe commence avec des agents, commencez par le contrôle qui aurait attrapé votre dernier incident. Je peux [vous aider à le choisir](/fr/work-with-me/).
