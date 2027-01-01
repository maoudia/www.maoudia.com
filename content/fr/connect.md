---
title: "Connectez votre agent"
description: "Ce site est fait pour les personnes et pour les agents. Ajoutez son serveur MCP, emportez un skill, ou laissez un agent de navigateur utiliser la page."
translation: "/connect/"
---

## Ajouter le serveur MCP

Votre agent peut comparer une offre à mon parcours, chercher dans ce site et lire toutes les pages. Le serveur ne fait que lire, ne demande pas de compte et ne garde rien.

::connect-agent
::

| Outil | Ce qu'il fait |
|---|---|
| `match_role` | Compare une offre à mes rôles, et dit ce qui manque |
| `get_profile` | Renvoie mes rôles avec les dates et les technologies |
| `search_site` | Trouve des pages et les lignes qui correspondent |
| `read_page` | Renvoie une page en Markdown |
| `compose_page` | Compose une page pour un poste ou un besoin, et rend son lien |
| `assess_need` | Quatre questions sur une tâche, puis la part d'IA qu'il lui faut |
| `prepare_intro` | Prépare un premier message. Vous le relisez et l'envoyez vous-même |

Deux demandes toutes prêtes l'accompagnent : `check_fit` pour une offre, et `choose_way_of_working` pour une tâche.

Il parle la version 2026 du protocole, où chaque requête se suffit à elle-même, et les versions précédentes, qui commencent par un échange d'ouverture.

## Recruter avec un agent

Votre agent fait la première lecture, et vous gardez les décisions. Il part de l'offre, montre aussi ce qui manque, et vous remet une page faite pour ce poste.

```mermaid
sequenceDiagram
  participant V as Visiteur
  participant A as Agent
  participant M as Serveur MCP
  V->>A: L'offre
  A->>M: match_role
  M-->>A: Ce qui correspond, ce qui manque
  A->>M: get_profile
  M-->>A: Missions et dates
  A->>M: compose_page
  M-->>A: Le lien d'une page pour ce poste
  A-->>V: Son avis et le lien
  V->>A: Prépare un message
  A->>M: prepare_intro
  M-->>V: Un brouillon, à envoyer vous-même
```

Une fois le serveur ajouté, collez ceci avec votre offre :

```text
Voici une offre. Compare-la au parcours de Moncef AOUDIA avec match_role, puis get_profile.
Dis-moi ce qui correspond, ce qui manque, et quoi demander en entretien.
Compose ensuite une page pour ce poste avec compose_page, et donne-moi le lien.
```

- **Les manques sont toujours dits.** Une technologie absente de ce site est nommée.
- **Rien n'est deviné.** Tarifs, disponibilités et télétravail ne sont pas sur ce site : l'agent le dit, et prépare la question.
- **Rien ne part sans vous.** L'agent prépare le message, vous l'envoyez.

Sans agent, [collez l'offre vous-même](/fr/#match) ou [composez la page](/fr/made-to-measure/).

## Emporter le skill

`design-mcp-tools` donne à votre agent mes règles pour les outils MCP. Il les charge quand il en crée ou en relit un. La plupart des agents lisent les skills dans un dossier commun :

```bash
mkdir -p ~/.agents/skills/design-mcp-tools
curl -o ~/.agents/skills/design-mcp-tools/SKILL.md \
  https://www.maoudia.com/.well-known/agent-skills/design-mcp-tools/SKILL.md
```

Claude Code lit plutôt `~/.claude/skills` : mettez ce dossier dans les deux lignes.

Demandez ensuite : « Relis les outils de ce serveur MCP. »

Vous pouvez d'abord [lire le skill](https://www.maoudia.com/.well-known/agent-skills/design-mcp-tools/SKILL.md), en anglais. Les agents qui savent découvrir les skills le trouvent dans l'[index](https://www.maoudia.com/.well-known/agent-skills/index.json).

## Agents du navigateur

Dans un navigateur avec WebMCP, un agent reçoit ces outils sur chaque page :

| Outil | Ce qu'il fait |
|---|---|
| `search_site` | Trouve des pages et les lignes qui correspondent |
| `read_page` | Renvoie une page en Markdown |
| `open_page` | Montre une page à la personne |
| `match_role` | Compare une offre à mes rôles |
| `explore_mind` | Éclaire les compétences qui répondent à un besoin |
| `compose_page` | Compose une page pour un besoin. L'agent peut choisir les blocs |
| `assess_need` | Dit quelle part d'IA convient à une tâche, et le montre sur la page |
| `prepare_intro` | Ouvre un brouillon de message devant vous. Il n'envoie rien |
| `set_look` | Change la matière, la lumière et le mouvement du site |
| `review_mcp_tools` | Vérifie les définitions d'outils MCP |
| `get_contact` | Donne le lien pour m'écrire |

Un message s'affiche chaque fois qu'un agent en utilise un. Choisissez Agent en haut d'une page pour les essayer vous-même.

## Sans rien installer

- [llms.txt](https://www.maoudia.com/llms.txt) liste chaque page avec une courte description.
- Chaque page répond en Markdown quand la requête dit `Accept: text/markdown`. Le même texte a [sa propre adresse](https://www.maoudia.com/raw/fr/connect.md).
- [ai-catalog.json](https://www.maoudia.com/.well-known/ai-catalog.json) et la [carte du serveur](https://www.maoudia.com/mcp/server-card) permettent à un agent de trouver le serveur MCP tout seul.
- [resume.json](https://www.maoudia.com/resume.json) contient mon parcours au format JSON Resume, en anglais.
- [index.json](https://www.maoudia.com/index.json) contient le texte de tout le site.

## La même chose pour votre produit

Un serveur MCP, un skill et des pages lisibles par des agents s'ajoutent à un produit qui existe déjà. [Voyez comment je peux aider](/fr/work-with-me/).
