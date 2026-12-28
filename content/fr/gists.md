---
title: "Gists"
description: "De petits morceaux de code Java, Spring et outillage que je garde parce que je les réutilise."
translation: "/gists/"
---

Les anciens gists gardent les versions pour lesquelles ils ont été écrits. Quand un article traite le même sujet, prenez l'article : son code est testé et à jour.

## Spring Boot

::::card-group
:::card
---
title: "Validation personnalisée"
icon: i-lucide-code-xml
to: https://gist.github.com/aoudiamoncef/9eeece142d1ef0faa4d06216a41282a2
target: _blank
---
Un validateur de téléphone et d'IMEI, avec des groupes de contraintes, un ordre entre les groupes et des messages en anglais et en français.
:::
:::card
---
title: "Propriétés de configuration avec des records"
icon: i-lucide-code-xml
to: https://gist.github.com/aoudiamoncef/5e0562d3f4a25965eccbddb2b573f91d
target: _blank
---
Des réglages typés, validés et immuables, avec les métadonnées pour l'autocomplétion dans l'IDE.
:::
:::card
---
title: "Annotations de test"
icon: i-lucide-code-xml
to: https://gist.github.com/aoudiamoncef/8c6b474a4c2a93a60bf87b311a1f9de5
target: _blank
---
Une annotation `@UnitTest` et une `@IntegrationTest`, au lieu des mêmes lignes sur chaque classe de test.
:::
:::card
---
title: "WebClient derrière un gestionnaire d'API"
icon: i-lucide-code-xml
to: https://gist.github.com/aoudiamoncef/d52ac8e2d96c266f6f511f8c7db15d5b
target: _blank
---
Délais, en-tête de clé d'API, taille de tampon et logs des requêtes pour WebClient, lus dans la configuration.
:::
:::card
---
title: "Aspect de log"
icon: i-lucide-code-xml
to: https://gist.github.com/aoudiamoncef/5845420f1fa019580d31c0daa9d7493f
target: _blank
---
Journalise les arguments, le résultat et la durée de chaque méthode. Pour le débogage seulement : il peut écrire des données personnelles dans vos logs.
:::
:::card
---
title: "Réglages Hibernate"
icon: i-lucide-code-xml
to: https://gist.github.com/aoudiamoncef/821bb583645c6a8767100378242c40b6
target: _blank
---
Lots, statistiques, SQL lisible et cache des plans de requête dans un seul application.yml.
:::
:::card
---
title: "Démarrage avec Consul"
icon: i-lucide-code-xml
to: https://gist.github.com/aoudiamoncef/48a9d94575f8f4f71801fa07c6660a06
target: _blank
---
Un bootstrap.yml pour la découverte de services et les contrôles de santé avec Consul.
:::
:::card
---
title: "Lire un fichier des ressources"
icon: i-lucide-code-xml
to: https://gist.github.com/aoudiamoncef/275838c65e70b6dceb5d9a8918d54da0
target: _blank
---
Trois façons de charger un fichier du classpath en texte.
:::
::::

## JSON et mapping

::::card-group
:::card
---
title: "JSON Patch et Merge Patch"
icon: i-lucide-code-xml
to: https://gist.github.com/aoudiamoncef/e2c63a69a6520866db2e12e69bb96a1b
target: _blank
---
Applique des mises à jour partielles à des objets Java avec Jackson, selon les RFC 6902 et 7396, avec des tests.
:::
:::card
---
title: "Mappers JSON et XML dans Quarkus"
icon: i-lucide-code-xml
to: https://gist.github.com/aoudiamoncef/a05dfbe74cee2122ff41a768c9ed3656
target: _blank
---
Le mapper JSON reste celui par défaut, et le mapper XML s'injecte par son nom.
:::
:::card
---
title: "Choisir les modules Jackson"
icon: i-lucide-code-xml
to: https://gist.github.com/aoudiamoncef/820981bb850b7f432899ccf2ebfa503a
target: _blank
---
N'enregistre que les modules voulus sur l'ObjectMapper de Spring Boot.
:::
:::card
---
title: "Lire une Page Spring Data"
icon: i-lucide-code-xml
to: https://gist.github.com/aoudiamoncef/07175f2e3ef6d5ee4d70c08314402ba0
target: _blank
---
Un module Jackson pour désérialiser la Page renvoyée par un autre service.
:::
:::card
---
title: "Lecture tolérante des dates"
icon: i-lucide-code-xml
to: https://gist.github.com/aoudiamoncef/783ed43d043918df441b6c28ae23ef13
target: _blank
---
Transforme une date, une date et heure ou un timestamp en ZonedDateTime UTC.
:::
:::card
---
title: "BigDecimal à deux décimales"
icon: i-lucide-code-xml
to: https://gist.github.com/aoudiamoncef/c07edc90157ec2c7dfa83a2e3b4f89c8
target: _blank
---
Un convertisseur JPA qui arrondit chaque montant au demi supérieur, avec des tests.
:::
:::card
---
title: "Mapper MapStruct générique"
icon: i-lucide-code-xml
to: https://gist.github.com/aoudiamoncef/3edf54fcf3a81178bbd07cf442e7416a
target: _blank
---
Une petite interface pour convertir des objets et des listes dans les deux sens.
:::
::::

## Reactor et logs

::::card-group
:::card
---
title: "expand et expandDeep"
icon: i-lucide-code-xml
to: https://gist.github.com/aoudiamoncef/87e33e2e21592d8cebc78ffa17c87438
target: _blank
---
Parcourt une arborescence en largeur ou en profondeur. Lire [l'article à jour](/blog/reactor-expand-vs-expanddeep/).
:::
:::card
---
title: "Disposable, Composite et Swap"
icon: i-lucide-code-xml
to: https://gist.github.com/aoudiamoncef/92846f1a08ece240a387b291bcc15889
target: _blank
---
Annule la recherche précédente quand une nouvelle commence. Lire [l'article à jour](/blog/reactor-disposable-management/).
:::
:::card
---
title: "Lire un fichier ligne par ligne"
icon: i-lucide-code-xml
to: https://gist.github.com/aoudiamoncef/9f61eb93140b6aa10859e95a30ebe6c3
target: _blank
---
Un Flux qui lit un fichier au rythme de son abonné.
:::
:::card
---
title: "Logback asynchrone"
icon: i-lucide-code-xml
to: https://gist.github.com/aoudiamoncef/8863b4efacad7497120fdd83ef216d43
target: _blank
---
Les sorties console et fichier derrière une file. Lire [l'article à jour](/blog/spring-boot-logback-async-logging/).
:::
:::card
---
title: "Logs JSON avec Logstash encoder"
icon: i-lucide-code-xml
to: https://gist.github.com/aoudiamoncef/964777cd383fc8445dfa32095759da33
target: _blank
---
Ajoute les modules Jackson et le format de date habituels à l'encodeur de logs JSON.
:::
:::card
---
title: "Fichiers de log JSON tournants"
icon: i-lucide-code-xml
to: https://gist.github.com/aoudiamoncef/05ea42f4ce78d354b5d3bca004e738b7
target: _blank
---
Des logs JSON découpés par taille et par durée, avec une limite d'espace disque.
:::
::::

## Erreurs, HTTP et Java

::::card-group
:::card
---
title: "Réponses d'erreur par environnement"
icon: i-lucide-code-xml
to: https://gist.github.com/aoudiamoncef/bba3f7c79f1056a22a3a82b3a171b5b3
target: _blank
---
Montre les détails en développement et les cache en production. Lire [l'article à jour](/blog/spring-boot-error-server-configuration/), car Spring Boot 4 a renommé les propriétés.
:::
:::card
---
title: "Exception applicative"
icon: i-lucide-code-xml
to: https://gist.github.com/aoudiamoncef/24c78f24c0ff2fb5507b6799e2196909
target: _blank
---
Une exception avec un code d'erreur, et des raccourcis pour orElseThrow.
:::
:::card
---
title: "Adresse IP du client"
icon: i-lucide-code-xml
to: https://gist.github.com/aoudiamoncef/d3232b5325ea4f29ee8bb5e4a829eb6e
target: _blank
---
Trouve l'adresse du client derrière des proxys. Un client peut falsifier ces en-têtes : ne pas s'en servir pour la sécurité.
:::
:::card
---
title: "Navigation sans null"
icon: i-lucide-code-xml
to: https://gist.github.com/aoudiamoncef/453f4b6eb59173b541ec95963f0134d0
target: _blank
---
Entoure une chaîne de getters et renvoie un Optional vide si l'un d'eux est null.
:::
:::card
---
title: "Enum avec recherche"
icon: i-lucide-code-xml
to: https://gist.github.com/aoudiamoncef/29a98245201165063dd49242a6936e20
target: _blank
---
Une enum avec des libellés, retrouvée par son libellé plutôt que par son nom.
:::
::::

## GraphQL

::::card-group
:::card
---
title: "Cache DataLoader dans Redis"
icon: i-lucide-code-xml
to: https://gist.github.com/aoudiamoncef/437aa1944685bb90900db37250a266d4
target: _blank
---
Partage le cache DataLoader de GraphQL Java entre plusieurs instances. Écrit pour Spring Boot 2.
:::
:::card
---
title: "Cache de requêtes avec Caffeine"
icon: i-lucide-code-xml
to: https://gist.github.com/aoudiamoncef/ad81ab4407c6c13e37004dd696775a4a
target: _blank
---
Garde en mémoire les requêtes analysées. Écrit pour Spring Boot 2.
:::
:::card
---
title: "Requête d'introspection"
icon: i-lucide-code-xml
to: https://gist.github.com/aoudiamoncef/a59527016e16a2d56309d62e01ff2348
target: _blank
---
La requête qui récupère le schéma d'une API GraphQL.
:::
::::

## Build et outils

::::card-group
:::card
---
title: "JaCoCo et SonarQube avec Maven"
icon: i-lucide-code-xml
to: https://gist.github.com/aoudiamoncef/50935d14709c1bc11cacf5c1ac333112
target: _blank
---
La couverture des tests unitaires et d'intégration. Écrit pour JaCoCo 0.8.3 et SonarQube 7.7.
:::
:::card
---
title: "Versions de REST Assured et Groovy"
icon: i-lucide-code-xml
to: https://gist.github.com/aoudiamoncef/3af5530124f92e0571ca10c61da008ee
target: _blank
---
Corrige le conflit de dépendances entre REST Assured 4 et d'anciennes versions de Spring Boot.
:::
:::card
---
title: "Badges de technologies"
icon: i-lucide-code-xml
to: https://gist.github.com/aoudiamoncef/01363c51862023dd11fdd8c0f9ecf321
target: _blank
---
Une longue liste de badges Shields.io, prêts pour une page AsciiDoc.
:::
:::card
---
title: "LiveData et RxJava"
icon: i-lucide-code-xml
to: https://gist.github.com/aoudiamoncef/ef7804abdba930a4c358e40cf47af7d6
target: _blank
---
Des extensions Kotlin pour convertir LiveData d'Android en Flowable, et inversement.
:::
::::
