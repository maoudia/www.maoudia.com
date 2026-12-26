---
title: "Reactor Expand vs ExpandDeep: Directory Traversal Strategies"
description: "Understand the difference between breadth-first and depth-first traversal using Reactor's expand and expandDeep operators for reactive directory exploration."
date: "2024-04-10"
updated: "2026-12-24"
tags: ["Java", "Reactor", "Reactive Programming", "Project Reactor", "File System"]
cover: "tree"
---

When exploring directory structures in a reactive programming environment, the strategies of breadth-first and depth-first traversal play a crucial role. This guide explores how to use Reactor's `expand` and `expandDeep` operators to traverse and emit paths in a reactive stream.

## Overview

Project Reactor provides two powerful operators for recursive exploration: `expand` (breadth-first) and `expandDeep` (depth-first). These operators are particularly useful when working with hierarchical structures like file systems, where you need to traverse directories and process files reactively.

The `ReactorFileUtils` class demonstrates practical implementations of both strategies for exploring directory structures as reactive streams.

## Traversal Strategies

### Breadth-First Traversal

Breadth-first traversal explores a tree structure level by level, processing all nodes at the current depth before moving to the next level.

```mermaid
flowchart TB
  A((A)) -- 1 --> B((B))
  A -- 2 --> C((C))
  B -- 3 --> D((D))
  B -- 4 --> E((E))
  C -- 5 --> F((F))
  C -- 6 --> G((G))
  classDef hot stroke:#f97316,stroke-width:2px
  class A hot
```

#### Characteristics

- **Starting Point:** Begins with the root directory path
- **Exploration:** Checks if the path is a directory, lists immediate child paths, and emits them level by level
- **Processing Order:** Processes all immediate neighbors before moving deeper
- **Use Case:** Useful when you need to process directories closest to the root first

#### Example

In the tree above, the exploration order is:

1. A (root)
2. B, C (level 1)
3. D, E, F, G (level 2)

### Depth-First Traversal

Depth-first traversal explores a tree structure by going as deep as possible along each branch before backtracking.

```mermaid
flowchart TB
  A((A)) -- 1 --> B((B))
  B -- 2 --> D((D))
  B -- 3 --> E((E))
  A -- 4 --> C((C))
  C -- 5 --> F((F))
  C -- 6 --> G((G))
  classDef hot stroke:#f97316,stroke-width:2px
  class A hot
```

#### Characteristics

- **Starting Point:** Starts with the root directory path
- **Exploration:** Checks if the path is a directory, lists immediate child paths, and recursively explores each branch completely
- **Processing Order:** Goes as deep as possible before backtracking
- **Use Case:** Useful for fully exploring specific branches before moving on

#### Example

In the tree above, the exploration order is:

1. A (root)
2. B (first branch)
3. D, E (the children of B)
4. C, then F, G (second branch)

## Project Setup

### Requirements

- [`OpenJDK 25`](https://adoptium.net/)
- [`Maven 3.9.x`](https://maven.apache.org/)
- [`Project Reactor 3.9.x`](https://projectreactor.io/)

### Maven Configuration

```xml [pom.xml]
<?xml version="1.0" encoding="UTF-8"?>
<project xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xmlns="http://maven.apache.org/POM/4.0.0"
         xsi:schemaLocation="http://maven.apache.org/POM/4.0.0 https://maven.apache.org/xsd/maven-4.0.0.xsd">
    <modelVersion>4.0.0</modelVersion>
    <parent>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-parent</artifactId>
        <version>4.2.1</version>
        <relativePath/> <!-- lookup parent from repository -->
    </parent>
    <groupId>com.maoudia</groupId>
    <artifactId>reactor-expand-vs-expanddeep</artifactId>
    <version>0.0.1-SNAPSHOT</version>
    <name>Reactor expand vs expandDeep</name>
    <description>Reactor expand vs expandDeep</description>
    <properties>
        <java.version>25</java.version>
    </properties>
    <dependencies>
        <dependency>
            <groupId>io.projectreactor</groupId>
            <artifactId>reactor-core</artifactId>
        </dependency>
        <dependency>
            <groupId>io.projectreactor</groupId>
            <artifactId>reactor-test</artifactId>
            <scope>test</scope>
        </dependency>
        <dependency>
            <groupId>org.junit.jupiter</groupId>
            <artifactId>junit-jupiter</artifactId>
            <scope>test</scope>
        </dependency>
    </dependencies>
</project>
```

## Implementation

### ReactorFileUtils Class

This utility class provides reactive file operations using Project Reactor.

```java [ReactorFileUtils.java]
package com.maoudia.tutorial;

import reactor.core.publisher.Flux;

import java.nio.file.Files;
import java.nio.file.LinkOption;
import java.nio.file.Path;
import java.util.stream.Stream;

/**
 * Walks a directory tree with Project Reactor.
 */
public final class ReactorFileUtils {

    private ReactorFileUtils() {
    }

    /** Breadth-first: emits a whole level before the next one. */
    public static Flux<Path> expand(Path root) { <!--1-->
        return Flux.just(root).expand(ReactorFileUtils::listPaths);
    }

    /** Depth-first: emits a whole branch before the next one. */
    public static Flux<Path> expandDeep(Path root) { <!--2-->
        return Flux.just(root).expandDeep(ReactorFileUtils::listPaths);
    }

    /** Emits the children of a directory, sorted by name, or nothing when the path is not a directory. */
    public static Flux<Path> listPaths(Path path) { <!--3-->
        // A link to a parent directory would make the traversal endless.
        if (!Files.isDirectory(path, LinkOption.NOFOLLOW_LINKS)) {
            return Flux.empty();
        }
        return Flux.using(() -> Files.list(path), children -> Flux.fromStream(children.sorted()), Stream::close);
    }
}
```

1. Breadth-first traversal: explores directories level by level using `expand` operator.
2. Depth-first traversal: explores directories deeply along each branch using `expandDeep` operator.
3. Lists the children of a directory, sorted by name.

### Understanding the Implementation

- `expand` and `expandDeep` call `listPaths` for each path they emit. A path without children ends its branch.
- `Files.list` keeps the directory open, so `Flux.using` closes the stream on completion, error or cancellation.
- The children are sorted because the file system does not guarantee an order.
- Symbolic links are emitted but not followed. A link to a parent directory would make the traversal endless.

::warning
Reading a directory is a blocking call. In a WebFlux application, add `.subscribeOn(Schedulers.boundedElastic())` so it never runs on an event loop thread.
::

## Testing

### Test Structure

The tests create a small tree and use `StepVerifier` from `reactor-test` to check the order:

```text
root/
├── a/
│   ├── a1.txt
│   └── c/
│       └── c1.txt
└── b/
    └── b1.txt
```

```java [ReactorFileUtilsTest.java]
package com.maoudia.tutorial;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import reactor.core.publisher.Flux;
import reactor.test.StepVerifier;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;

class ReactorFileUtilsTest {

    @TempDir
    Path root;

    @BeforeEach
    void createTree() throws IOException { <!--1-->
        Files.createDirectories(root.resolve("a/c"));
        Files.createDirectory(root.resolve("b"));
        Files.createFile(root.resolve("a/a1.txt"));
        Files.createFile(root.resolve("a/c/c1.txt"));
        Files.createFile(root.resolve("b/b1.txt"));
    }

    @Test
    void expandEmitsLevelByLevel() { <!--2-->
        StepVerifier.create(names(ReactorFileUtils.expand(root)))
                .expectNext("", "a", "b", "a/a1.txt", "a/c", "b/b1.txt", "a/c/c1.txt")
                .verifyComplete();
    }

    @Test
    void expandDeepEmitsBranchByBranch() { <!--3-->
        StepVerifier.create(names(ReactorFileUtils.expandDeep(root)))
                .expectNext("", "a", "a/a1.txt", "a/c", "a/c/c1.txt", "b", "b/b1.txt")
                .verifyComplete();
    }

    @Test
    void linksAreNotFollowed() throws IOException { <!--4-->
        Files.createSymbolicLink(root.resolve("b/loop"), root);

        StepVerifier.create(names(ReactorFileUtils.expand(root.resolve("b"))))
                .expectNext("b", "b/b1.txt", "b/loop")
                .verifyComplete();
    }

    private Flux<String> names(Flux<Path> paths) {
        return paths.map(path -> root.relativize(path).toString().replace('\\', '/'));
    }
}
```

1. Creates the tree in a temporary directory.
2. Breadth-first: `a` and `b` come before their children.
3. Depth-first: everything under `a` comes before `b`.
4. A link to the root does not start an endless loop.

### Observing Traversal Differences

**Breadth-First (expand):**

```text
root → a → b → a/a1.txt → a/c → b/b1.txt → a/c/c1.txt
```

**Depth-First (expandDeep):**

```text
root → a → a/a1.txt → a/c → a/c/c1.txt → b → b/b1.txt
```

The key difference is `b`: it comes third in breadth-first, and after everything under `a` in depth-first.

## Use Cases and Recommendations

### When to Use Breadth-First (expand)

- **Finding files at specific depths:** When you need to process all files at a certain level before going deeper
- **Immediate neighbor processing:** When you need to process files closest to the root first

### When to Use Depth-First (expandDeep)

- **Complete branch exploration:** When you need to fully process one directory tree before moving to siblings
- **Resource cleanup:** When processing requires completing an entire branch before starting another
- **Path-dependent operations:** When operations depend on completing parent-child relationships
- **Search optimization:** When looking for specific files and want to explore paths completely

## Best Practices

The chain grows one need at a time. Go through the steps to see what each one adds:

::code-steps
```java [Start]
ReactorFileUtils.expand(path)
    .subscribe(System.out::println);
```

```java [Filter]
ReactorFileUtils.expand(path)
    .filter(p -> p.toString().endsWith(".txt"))
    .map(Path::getFileName)
    .subscribe(System.out::println);
```

```java [Backpressure]
ReactorFileUtils.expand(path)
    .filter(p -> p.toString().endsWith(".txt"))
    .map(Path::getFileName)
    .limitRate(100)
    .subscribe(System.out::println);
```

```java [Errors]
ReactorFileUtils.expand(path)
    .filter(p -> p.toString().endsWith(".txt"))
    .map(Path::getFileName)
    .limitRate(100)
    .onErrorResume(IOException.class, e -> { // from Files.list, for example on a directory we cannot read
        log.error("Failed to traverse directory", e);
        return Flux.empty();
    })
    .subscribe(System.out::println);
```

```java [End]
ReactorFileUtils.expand(path)
    .filter(p -> p.toString().endsWith(".txt"))
    .map(Path::getFileName)
    .limitRate(100)
    .onErrorResume(IOException.class, e -> { // from Files.list, for example on a directory we cannot read
        log.error("Failed to traverse directory", e);
        return Flux.empty();
    })
    .doOnCancel(() -> log.info("Traversal cancelled"))
    .doFinally(signalType -> log.info("Traversal completed: {}", signalType))
    .subscribe(System.out::println);
```
::

- **Filter**: keep the files you want and transform them on the way.
- **Backpressure**: both operators only list a directory when the subscriber asks for more elements. `limitRate` sets the size of the requests.
- **Errors**: a directory that cannot be read ends the traversal with a message, not with an exception in your caller.
- **End**: know when the traversal is cancelled or finished, to release what you opened.

## Performance Considerations

### Memory Usage

- **Breadth-first:** Uses more memory on wide trees: it keeps the directories of the current level
- **Depth-first:** Uses less memory on wide trees: it only keeps the current branch

### Processing Speed

- **Breadth-first:** Better for parallel processing of same-level items
- **Depth-first:** Better for sequential processing of complete branches

### Cancellation

Both strategies support cancellation through Reactor's subscription mechanism:

```java
Disposable subscription = ReactorFileUtils.expand(path)
    .subscribe(System.out::println);

subscription.dispose();
```

## Comparison Summary

| Aspect | Breadth-First (expand) | Depth-First (expandDeep) |
| --- | --- | --- |
| Traversal Order | Level by level | Branch by branch |
| Processing | Immediate neighbors first | Complete branch exploration |
| Memory Usage | Higher (stores level nodes) | Lower (stores the current branch) |
| Use Case | Level-based operations | Branch-based operations |
| Best For | Finding files at specific depths | Complete directory processing |

## Conclusion

Understanding the difference between breadth-first and depth-first traversal is crucial for efficient reactive directory exploration. Project Reactor's `expand` and `expandDeep` operators provide powerful tools for implementing these strategies.

Key takeaways:

- Use `expand` (breadth-first) when you need to process directories level by level
- Use `expandDeep` (depth-first) when you need to fully explore branches before moving on
- Both strategies integrate seamlessly with Reactor's reactive programming model
- Choose the appropriate strategy based on your specific use case and requirements

The complete source code, with its tests, is available on [GitHub](https://github.com/maoudia/code.maoudia.com/tree/main/reactor-expand-vs-expanddeep).

## Resources

- [Flux Expand vs ExpandDeep Tutorial](https://www.vinsguru.com/flux-expand-vs-expanddeep/)
- [Project Reactor Reference Guide](https://projectreactor.io/docs/core/release/reference/)
- [Reactor Core Javadoc](https://javadoc.io/doc/io.projectreactor/reactor-core/latest/index.html)
- [Reactor Test Documentation](https://projectreactor.io/docs/test/release/api/)
