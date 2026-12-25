---
title: "Connectez votre agent"
description: "Ce site est fait pour les personnes et pour les agents. Ajoutez son serveur MCP, emportez un skill, ou laissez un agent de navigateur utiliser la page."
translation: "/connect/"
---

## Ajouter le serveur MCP

Votre agent peut chercher dans ce site et lire toutes les pages. Le serveur est [un seul fichier](https://www.maoudia.com/mcp.mjs) d'une centaine de lignes, sans dépendance. Il ne fait que lire ce site. Ouvrez-le avant de le lancer, comme pour tout serveur.

Il faut Node 18 ou plus récent. Avec Claude Code :

```bash
curl -O https://www.maoudia.com/mcp.mjs
claude mcp add moncef -- node "$PWD/mcp.mjs"
```

Avec un autre client MCP, ajoutez ceci à ses réglages, avec le chemin complet du fichier :

```json
{
  "mcpServers": {
    "moncef": { "command": "node", "args": ["/chemin/complet/vers/mcp.mjs"] }
  }
}
```

Demandez ensuite : « Que conseille Moncef pour les erreurs des outils MCP ? »

Il parle la version 2026 du protocole, où chaque requête se suffit à elle-même, et les versions précédentes, qui commencent par un échange d'ouverture.

## Emporter le skill

`design-mcp-tools` donne à votre agent mes règles pour les outils MCP. Il les charge quand il en crée ou en relit un. Avec Claude Code :

```bash
mkdir -p ~/.claude/skills/design-mcp-tools
curl -o ~/.claude/skills/design-mcp-tools/SKILL.md \
  https://www.maoudia.com/.well-known/agent-skills/design-mcp-tools/SKILL.md
```

Demandez ensuite : « Relis les outils de ce serveur MCP. »

Vous pouvez d'abord [lire le skill](https://www.maoudia.com/.well-known/agent-skills/design-mcp-tools/SKILL.md), en anglais. Les agents qui savent découvrir les skills le trouvent dans l'[index](https://www.maoudia.com/.well-known/agent-skills/index.json).

## Agents du navigateur

Dans un navigateur avec WebMCP, un agent reçoit cinq outils sur chaque page :

| Outil | Ce qu'il fait |
|---|---|
| `search_site` | Trouve des pages et les lignes qui correspondent |
| `read_page` | Renvoie une page en Markdown |
| `open_page` | Montre une page à la personne |
| `review_mcp_tools` | Vérifie les définitions d'outils MCP |
| `get_contact` | Donne le lien pour m'écrire |

Un message s'affiche chaque fois qu'un agent en utilise un. Choisissez Agent en haut d'une page pour les essayer vous-même.

## Sans rien installer

- [llms.txt](https://www.maoudia.com/llms.txt) liste chaque page avec une courte description.
- Chaque page existe en Markdown, par exemple [celle-ci](https://www.maoudia.com/raw/fr/connect.md).
- [index.json](https://www.maoudia.com/index.json) contient le texte de tout le site.

## La même chose pour votre produit

Un serveur MCP, un skill et des pages lisibles par des agents s'ajoutent à un produit qui existe déjà. [Voyez comment je peux aider](/fr/work-with-me/).
