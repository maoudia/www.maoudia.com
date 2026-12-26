---
title: "Sécurité : ordinateurs quantiques et agents"
description: "Deux changements qui touchent tous les systèmes : un chiffrement qui doit résister aux ordinateurs quantiques, et des agents qui lisent, décident et agissent. Ce que ça change, et par où commencer."
date: "2026-12-25"
updated: "2026-12-26"
tags: ["Security", "AI Agents", "Architecture"]
cover: shield
translation: "/blog/quantum-computers-and-agents/"
---

Deux choses changent en même temps. Le chiffrement que tout le monde utilise ne résistera pas aux ordinateurs quantiques. Et des programmes lisent maintenant du texte, décident et agissent pour nous. Pas de quoi paniquer. Mais les deux demandent du temps, et ce temps commence maintenant.

## Le chiffrement après les ordinateurs quantiques

Les clés et les signatures d'aujourd'hui (RSA, courbes elliptiques) reposent sur des calculs trop longs pour nos ordinateurs. Un grand ordinateur quantique saurait les faire. Il n'existe pas encore, mais on peut **copier des données chiffrées aujourd'hui et les lire plus tard**. La question n'est donc pas seulement « quand ? », mais « combien de temps cela doit-il rester secret ? ».

::quantum-clock
::

Ce qui est déjà décidé :

- Les remplaçants existent. Le NIST, l'organisme de normalisation américain, les a publiés en août 2024 : [ML-KEM](https://csrc.nist.gov/pubs/fips/203/final) pour échanger des clés, ML-DSA et SLH-DSA pour signer.
- [Le NIST prévoit](https://csrc.nist.gov/pubs/ir/8547/final) de déconseiller les anciens algorithmes après 2030, et de les refuser après 2035.
- [L'Union européenne demande](https://digital-strategy.ec.europa.eu/en/library/coordinated-implementation-roadmap-transition-post-quantum-cryptography) à ses membres de commencer avant la fin de 2026, et de protéger les usages les plus sensibles avant la fin de 2030.

Par où commencer, sans grand projet :

1. **Lister** où se trouve le chiffrement : connexions, jetons, sauvegardes, signatures, fournisseurs.
2. **Trier** selon la durée du secret. La santé et les contrats avant les cookies de session.
3. **Le rendre remplaçable** : un seul endroit du code choisit l'algorithme.
4. **Combiner** l'ancien et le nouveau pendant le changement. Si l'un tombe, l'autre tient.

### Où c'est pratiqué

RetroBoard, une expérience en conditions réelles, échange ses clés avec deux algorithmes à la fois, un classique (X25519) et un post-quantique (ML-KEM-1024). [Les décisions et leurs raisons sont publiques](https://github.com/maoudia/RetroBoard/tree/main/docs/adr). Une limite honnête : aucun cryptographe indépendant ne l'a encore relu.

### Et les blockchains

Une blockchain repose sur des signatures que tout le monde peut voir, pendant des années. Le changement y est plus difficile : tout le réseau doit s'accorder sur les nouvelles signatures, et chaque propriétaire doit déplacer ses propres clés. [Essayez une transaction signée](/fr/#labs) pour voir ce que la signature protège.

## La sécurité avec des agents

Un agent lit du texte et agit. Pour un programme, un texte était une donnée. Pour un agent, c'est peut-être aussi un ordre, même quand il vient d'un inconnu. Aucun modèle n'y échappe : la protection doit donc être autour du modèle.

::agent-trap
::

Ce qui tient en pratique :

- **Les droits de la tâche, pas ceux de la personne.** Un agent qui trie des tickets n'a pas besoin de la liste des clients.
- **Lire est libre, changer se demande.** Une personne valide ce qui sort, ce qui coûte et ce qu'on ne peut pas défaire. Pas tout, sinon elle ne lit plus.
- **Ce qui vient de l'extérieur est marqué comme une donnée**, et ne devient jamais une consigne.
- **Un journal lisible** : ce que l'agent a lu, ce qu'il a appelé, qui a validé.
- **Des outils connus.** Un outil ou un skill venu d'ailleurs est une dépendance : une version, une relecture, un responsable.
- **Une pièce fermée.** Le code écrit par un agent tourne sans secret, avec un réseau limité.

L'OWASP tient [une liste des dix principaux risques des agents](https://genai.owasp.org/2025/12/09/owasp-top-10-for-agentic-applications-the-benchmark-for-agentic-security-in-the-age-of-autonomous-ai/). C'est une bonne base pour une première discussion avec votre équipe.

Pour aller plus loin : [comment je conçois les outils des agents](/fr/agents/), ou [une revue de sécurité de votre système](/fr/work-with-me/).
