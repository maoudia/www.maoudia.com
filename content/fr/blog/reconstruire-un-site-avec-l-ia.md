---
title: "J'ai reconstruit mon site avec l'IA, de l'idée à la production"
description: "Comment j'ai refait ce site avec des agents : des spécifications, des contrôles qui savent dire non, trois matières au choix, et une page qui se compose pour chaque visiteur."
date: "2027-01-01"
updated: "2027-01-01"
tags: ["AI Agents", "Generative UI", "MCP", "Nuxt"]
cover: compose
translation: "/blog/rebuilding-a-site-with-ai/"
---

2027 est une année charnière. L'IA ne va pas disparaître. La question n'est plus « faut-il l'utiliser ? », mais « comment en tirer le maximum sans perdre la main ? ».

J'ai répondu sur le projet que je connais le mieux : ce site. Je suis reparti d'une page blanche. Des agents, surtout Claude Code, ont écrit le code. J'ai gardé le besoin, les choix et le droit de dire non.

## Le chemin d'une idée

Chaque changement suit la même route, du bouton de couleur au serveur MCP.

```mermaid
flowchart LR
  idea[Idée] --> spec[Spécification]
  spec --> agent[Agent]
  agent --> tests[Tests et contrôles]
  tests -- défaut --> agent
  tests -- vert --> me[Moi, je regarde]
  me -- pas encore --> spec
  me -- oui --> cf[Cloudflare]
  cf --> live[En ligne]
```

1. **Je décris ce qui doit changer pour le visiteur**, en quelques phrases.
2. **La spécification le fixe** avec [OpenSpec](https://openspec.dev/) : un comportement, puis le test qui le prouve. Une spécification sans test ne passe pas. [Celles de ce site sont publiques](https://github.com/maoudia/www.maoudia.com/tree/main/openspec/specs), avec [chaque changement](https://github.com/maoudia/www.maoudia.com/tree/main/openspec/changes/archive).
3. **L'agent écrit** le code et les tests. Des skills, rangés dans le dépôt, lui rappellent mes décisions : la voix du site, les couleurs, ce qui reste confidentiel.
4. **Les contrôles tranchent** : types, architecture, sécurité, accessibilité, navigateurs.
5. **Je regarde le résultat**, sur un téléphone et sur un grand écran. C'est là que je dis le plus souvent non.

Un changement accepté part en ligne tout seul. J'ai décrit ce genre de pipeline [dans un autre article](/fr/blog/un-pipeline-pour-le-code-des-agents/).

## Trois matières, et le reste sur mesure

Je ne voulais pas choisir un style à la place du visiteur. J'ai donc fait trois choix nets, et laissé les réglages à celui qui regarde.

- **Verre** : une goutte de couleur derrière une plaque dépolie. Léger et lumineux.
- **Relief** : une seule surface, modelée par la lumière. Doux, presque tactile.
- **Mat** : de l'encre sur du papier, avec une ombre franche. Direct, très lisible.

Tournez les molettes : toute la page vous suit, et le site s'en souvient.

::look-try
::

L'heure déplace le soleil, la teinte change le ciel, et le mouvement descend jusqu'à zéro. Trois matières, de jour et de nuit, cela fait six versions de chaque page à garder lisibles. Une machine vérifie les contrastes des principales à chaque changement. À la main, j'aurais abandonné.

## Une page qui se compose pour vous

Changer les couleurs, c'est encore la même page pour tout le monde. L'étape suivante s'appelle l'**UI générative** : l'interface se construit à partir de ce que la personne demande.

Écrivez « nous vendons des offres internet et nos clients abandonnent la souscription ». Symbiose, l'assistant du site, compose une page avec une simulation d'éligibilité à manipuler, la mission où j'ai travaillé sur ce sujet, et les preuves qui vont avec.

[**Essayer avec votre besoin**](/fr/made-to-measure/)

Un modèle de langage peut inventer, et une page sur mon parcours ne peut pas se le permettre. J'ai donc séparé les rôles :

```mermaid
flowchart LR
  need[Besoin] --> model[Modèle au choix]
  need --> rules[Règles sans IA]
  model --> blocks[Blocs choisis]
  rules --> blocks
  blocks --> check[Contrôles]
  check -- bloc inconnu --> gone[Écarté]
  check -- bloc connu --> page[Page sur mesure]
```

**Le modèle choisit les blocs et leur ordre. Il n'écrit aucun fait.** Il répond avec des lignes de ce genre :

```json
{"kind":"lab","id":"address"}
{"kind":"role","id":"nordnet"}
{"kind":"strengths","lobe":"value"}
{"kind":"contact"}
```

Le site lit chaque ligne dès qu'elle est complète, écarte ce qu'il ne connaît pas et dessine le bloc avec ses propres textes. Une hallucination devient une ligne ignorée.

## Votre modèle, ou aucun

Il n'y a pas de modèle sur mon serveur. Vous pouvez brancher le vôtre : LM Studio, Ollama, oMLX, ou un fournisseur en ligne. Votre navigateur lui parle directement.

```mermaid
sequenceDiagram
  participant V as Visiteur
  participant S as Symbiose
  participant M as Modèle local
  V->>S: Mon besoin
  S->>M: Le besoin et la liste des blocs
  M-->>S: Un bloc par ligne
  S-->>V: La page se remplit
  Note over V,M: Sans modèle, des règles choisissent les blocs.
```

Je l'ai essayé sur mon ordinateur, avec oMLX et deux modèles légers, LFM3 VL et LFM3 Omni, de 2 milliards de paramètres. Ils m'ont appris deux choses :

- **Un petit modèle recopie.** LFM3 VL reprenait l'exemple de ma consigne, quel que soit le besoin. J'ai remplacé l'exemple par un brouillon, fait par les règles pour ce besoin précis.
- **Un petit modèle brode.** À côté des bons blocs, LFM3 Omni a ajouté des phrases flatteuses, de fausses dates, et mon nom mal écrit. Le site garde le nom du bloc et jette la phrase.

C'est la meilleure preuve que la séparation des rôles est utile. Une fois le modèle chargé, la page se compose en moins de trois secondes, sans rien envoyer sur internet.

## Le même site pour les agents

Un visiteur peut aussi envoyer son agent. Le site lui ouvre trois portes, sur les mêmes contenus.

```mermaid
flowchart LR
  person[Visiteur] --> page[Pages]
  browser[Agent du navigateur] --> webmcp[WebMCP]
  remote[Agent à distance] --> mcp[Serveur MCP]
  webmcp --> page
  page --> md[Fichiers Markdown]
  mcp --> md
```

- **WebMCP** prête les outils de la page à l'agent du navigateur. Il peut changer la matière, éclairer la [carte des compétences](/fr/mind/) ou composer une page sur mesure, devant vous.
- **Le serveur MCP** répond à distance : il cherche, lit, et compare une offre d'emploi à mon parcours. Un agent de recrutement y trouve aussi ce qui manque, puis remet à son recruteur [une page faite pour le poste](/fr/connect/#recruter-avec-un-agent).
- **Le Markdown** de chaque page suffit aux autres.

Aucun de ces outils n'envoie un message à ma place ni à la vôtre. Un agent prépare, une personne envoie. Les détails sont dans [Un site, deux lecteurs](/fr/blog/un-site-pour-humains-et-agents/).

## Ce qui a raté

- **Le premier personnage en 3D était laid.** J'ai jeté plusieurs versions avant d'arriver à Symbiose, une simple boule à deux couleurs.
- **Une animation était trop violente.** Je l'ai retirée. Un agent ajoute volontiers, c'est à moi d'enlever.
- **Une mesure de vitesse instable a bloqué une version.** Le même site obtenait une bonne note, puis une mauvaise, selon la machine qui mesurait. J'ai allégé la page d'accueil et gardé le seuil.
- **Le score parfait partout n'est pas venu.** Lighthouse donne 100 à l'accueil sur ordinateur. Sur mobile, la note reste juste en dessous et varie.

## Ce que j'en garde

L'IA a changé ma vitesse, pas ma responsabilité. Le temps gagné sur le code est passé dans les choix : quoi montrer, quoi retirer, quoi interdire.

Si vous voulez en tirer le maximum en 2027, commencez par écrire ce qui doit être vrai à la fin, et par construire ce qui saura dire non. Le reste va vite.

Le [code du site](https://github.com/maoudia/www.maoudia.com) est lisible. Et si vous avez un projet en tête, [parlons-en](/fr/hello/).
