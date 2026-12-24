---
title: "Gists"
description: "Short pieces of Java, Spring and tooling code I keep because I reuse them."
translation: "/fr/gists/"
---

Older gists keep the versions they were written for. When an article covers the same subject, use the article: its code is tested and up to date.

## Spring Boot

::::card-group
:::card
---
title: "Custom bean validation"
icon: i-lucide-code-xml
to: https://gist.github.com/aoudiamoncef/9eeece142d1ef0faa4d06216a41282a2
target: _blank
---
A phone and IMEI validator with constraint groups, a group order and messages in English and French.
:::
:::card
---
title: "Configuration properties with records"
icon: i-lucide-code-xml
to: https://gist.github.com/aoudiamoncef/5e0562d3f4a25965eccbddb2b573f91d
target: _blank
---
Typed, validated and immutable settings, with metadata so the IDE can complete them.
:::
:::card
---
title: "Test annotations"
icon: i-lucide-code-xml
to: https://gist.github.com/aoudiamoncef/8c6b474a4c2a93a60bf87b311a1f9de5
target: _blank
---
One `@UnitTest` and one `@IntegrationTest` annotation instead of the same lines on every test class.
:::
:::card
---
title: "WebClient behind an API manager"
icon: i-lucide-code-xml
to: https://gist.github.com/aoudiamoncef/d52ac8e2d96c266f6f511f8c7db15d5b
target: _blank
---
Timeouts, API key header, buffer size and request logging for WebClient, all read from the configuration.
:::
:::card
---
title: "Logging aspect"
icon: i-lucide-code-xml
to: https://gist.github.com/aoudiamoncef/5845420f1fa019580d31c0daa9d7493f
target: _blank
---
Logs the arguments, result and duration of every method. For debugging only: it can write personal data to your logs.
:::
:::card
---
title: "Hibernate settings"
icon: i-lucide-code-xml
to: https://gist.github.com/aoudiamoncef/821bb583645c6a8767100378242c40b6
target: _blank
---
Batching, statistics, readable SQL and query plan cache settings in one application.yml.
:::
:::card
---
title: "Consul bootstrap"
icon: i-lucide-code-xml
to: https://gist.github.com/aoudiamoncef/48a9d94575f8f4f71801fa07c6660a06
target: _blank
---
A bootstrap.yml for service discovery and health checks with Consul.
:::
:::card
---
title: "Read a file from resources"
icon: i-lucide-code-xml
to: https://gist.github.com/aoudiamoncef/275838c65e70b6dceb5d9a8918d54da0
target: _blank
---
Three ways to load a classpath file as text.
:::
::::

## JSON and mapping

::::card-group
:::card
---
title: "JSON Patch and Merge Patch"
icon: i-lucide-code-xml
to: https://gist.github.com/aoudiamoncef/e2c63a69a6520866db2e12e69bb96a1b
target: _blank
---
Apply partial updates to Java objects with Jackson, following RFC 6902 and RFC 7396, with tests.
:::
:::card
---
title: "JSON and XML mappers in Quarkus"
icon: i-lucide-code-xml
to: https://gist.github.com/aoudiamoncef/a05dfbe74cee2122ff41a768c9ed3656
target: _blank
---
JSON stays the default mapper, and the XML one is injected by name.
:::
:::card
---
title: "Choose the Jackson modules"
icon: i-lucide-code-xml
to: https://gist.github.com/aoudiamoncef/820981bb850b7f432899ccf2ebfa503a
target: _blank
---
Register only the modules you want on the Spring Boot ObjectMapper.
:::
:::card
---
title: "Read a Spring Data Page"
icon: i-lucide-code-xml
to: https://gist.github.com/aoudiamoncef/07175f2e3ef6d5ee4d70c08314402ba0
target: _blank
---
A Jackson module to deserialize the Page returned by another service.
:::
:::card
---
title: "Tolerant date parsing"
icon: i-lucide-code-xml
to: https://gist.github.com/aoudiamoncef/783ed43d043918df441b6c28ae23ef13
target: _blank
---
Turns a date, a date and time or a timestamp into a UTC ZonedDateTime.
:::
:::card
---
title: "BigDecimal with two decimals"
icon: i-lucide-code-xml
to: https://gist.github.com/aoudiamoncef/c07edc90157ec2c7dfa83a2e3b4f89c8
target: _blank
---
A JPA converter that rounds every amount half up, with tests.
:::
:::card
---
title: "Generic MapStruct mapper"
icon: i-lucide-code-xml
to: https://gist.github.com/aoudiamoncef/3edf54fcf3a81178bbd07cf442e7416a
target: _blank
---
A small interface to map objects and lists in both directions.
:::
::::

## Reactor and logging

::::card-group
:::card
---
title: "expand and expandDeep"
icon: i-lucide-code-xml
to: https://gist.github.com/aoudiamoncef/87e33e2e21592d8cebc78ffa17c87438
target: _blank
---
Walk a directory tree breadth-first or depth-first. Read [the updated article](/blog/reactor-expand-vs-expanddeep/).
:::
:::card
---
title: "Disposable, Composite and Swap"
icon: i-lucide-code-xml
to: https://gist.github.com/aoudiamoncef/92846f1a08ece240a387b291bcc15889
target: _blank
---
Cancel the previous search when a new one starts. Read [the updated article](/blog/reactor-disposable-management/).
:::
:::card
---
title: "Read a file line by line"
icon: i-lucide-code-xml
to: https://gist.github.com/aoudiamoncef/9f61eb93140b6aa10859e95a30ebe6c3
target: _blank
---
A Flux that reads a file at the speed of its subscriber.
:::
:::card
---
title: "Asynchronous Logback"
icon: i-lucide-code-xml
to: https://gist.github.com/aoudiamoncef/8863b4efacad7497120fdd83ef216d43
target: _blank
---
Console and file appenders behind a queue. Read [the updated article](/blog/spring-boot-logback-async-logging/).
:::
:::card
---
title: "JSON logs with Logstash encoder"
icon: i-lucide-code-xml
to: https://gist.github.com/aoudiamoncef/964777cd383fc8445dfa32095759da33
target: _blank
---
Adds the usual Jackson modules and date format to the JSON log encoder.
:::
:::card
---
title: "Rolling JSON log files"
icon: i-lucide-code-xml
to: https://gist.github.com/aoudiamoncef/05ea42f4ce78d354b5d3bca004e738b7
target: _blank
---
JSON logs rotated by size and time, with a cap on disk use.
:::
::::

## Errors, HTTP and plain Java

::::card-group
:::card
---
title: "Error responses by environment"
icon: i-lucide-code-xml
to: https://gist.github.com/aoudiamoncef/bba3f7c79f1056a22a3a82b3a171b5b3
target: _blank
---
Show details in development and hide them in production. Read [the updated article](/blog/spring-boot-error-server-configuration/), because Spring Boot 4 renamed the properties.
:::
:::card
---
title: "Application exception"
icon: i-lucide-code-xml
to: https://gist.github.com/aoudiamoncef/24c78f24c0ff2fb5507b6799e2196909
target: _blank
---
One exception with an error code, and suppliers for orElseThrow.
:::
:::card
---
title: "Client IP address"
icon: i-lucide-code-xml
to: https://gist.github.com/aoudiamoncef/d3232b5325ea4f29ee8bb5e4a829eb6e
target: _blank
---
Finds the client address behind proxies. Clients can forge these headers, so never use it for security.
:::
:::card
---
title: "Null-safe navigation"
icon: i-lucide-code-xml
to: https://gist.github.com/aoudiamoncef/453f4b6eb59173b541ec95963f0134d0
target: _blank
---
Wraps a chain of getters and returns an empty Optional if one is null.
:::
:::card
---
title: "Enum with a lookup"
icon: i-lucide-code-xml
to: https://gist.github.com/aoudiamoncef/29a98245201165063dd49242a6936e20
target: _blank
---
An enum with labels, found by label instead of name.
:::
::::

## GraphQL

::::card-group
:::card
---
title: "DataLoader cache in Redis"
icon: i-lucide-code-xml
to: https://gist.github.com/aoudiamoncef/437aa1944685bb90900db37250a266d4
target: _blank
---
Shares the GraphQL Java DataLoader cache between instances. Written for Spring Boot 2.
:::
:::card
---
title: "Query cache with Caffeine"
icon: i-lucide-code-xml
to: https://gist.github.com/aoudiamoncef/ad81ab4407c6c13e37004dd696775a4a
target: _blank
---
Keeps parsed queries in memory. Written for Spring Boot 2.
:::
:::card
---
title: "Introspection query"
icon: i-lucide-code-xml
to: https://gist.github.com/aoudiamoncef/a59527016e16a2d56309d62e01ff2348
target: _blank
---
The query that downloads the schema of a GraphQL API.
:::
::::

## Build and tools

::::card-group
:::card
---
title: "JaCoCo and SonarQube with Maven"
icon: i-lucide-code-xml
to: https://gist.github.com/aoudiamoncef/50935d14709c1bc11cacf5c1ac333112
target: _blank
---
Test coverage for unit and integration tests. Written for JaCoCo 0.8.3 and SonarQube 7.7.
:::
:::card
---
title: "REST Assured and Groovy versions"
icon: i-lucide-code-xml
to: https://gist.github.com/aoudiamoncef/3af5530124f92e0571ca10c61da008ee
target: _blank
---
Fixes the dependency conflict between REST Assured 4 and older Spring Boot versions.
:::
:::card
---
title: "Technology badges"
icon: i-lucide-code-xml
to: https://gist.github.com/aoudiamoncef/01363c51862023dd11fdd8c0f9ecf321
target: _blank
---
A long list of Shields.io badges, ready for an AsciiDoc page.
:::
:::card
---
title: "LiveData and RxJava"
icon: i-lucide-code-xml
to: https://gist.github.com/aoudiamoncef/ef7804abdba930a4c358e40cf47af7d6
target: _blank
---
Kotlin extensions to convert Android LiveData to and from Flowable.
:::
::::
