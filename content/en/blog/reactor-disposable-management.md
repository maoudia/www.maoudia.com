---
title: "Reactor Disposable Management: Composite and Swap"
description: "Learn how to manage resources and subscriptions in reactive applications using Reactor's Disposable, Disposable.Composite, and Disposable.Swap."
date: "2024-05-20"
updated: "2026-12-24"
tags: ["Java", "Spring Boot", "Reactor", "Reactive Programming", "Resource Management"]
cover: "swap"
---

Reactor Disposable provides a mechanism for managing resources, subscriptions, or actions in a reactive application. This guide explores three main types: `Disposable`, `Disposable.Composite`, and `Disposable.Swap`, with practical examples using Spring Boot.

## Overview

In reactive programming, proper resource management is crucial to prevent memory leaks and ensure clean shutdown of applications. Project Reactor provides the `Disposable` interface and its variants to manage the lifecycle of reactive streams and associated resources.

This tutorial demonstrates practical usage of these disposables in a Spring Boot application with a user search service that manages asynchronous operations.

## Types of Disposables

### Disposable

Represents a single resource that can be disposed of when it's no longer needed, typically used for cleanup purposes.

```mermaid
flowchart LR
  create[Create the subscription] --> active([Active]) -- "dispose()" --> released([Released])
  classDef hot stroke:#f97316,stroke-width:2px
  class released hot
```

#### Real-World Usage

- **Messaging Application:** Manage subscriptions to message queues. When a user subscribes to a topic, create a disposable subscription. When they unsubscribe, call `dispose()` to release resources.

- **File Processing System:** Manage file streams. When a file is opened for processing, create a disposable stream. When processing completes or an error occurs, dispose the stream to release system resources.

#### Example

```java
Disposable subscription = flux
    .subscribe(
        value -> System.out.println(value),
        error -> System.err.println(error),
        () -> System.out.println("Complete")
    );

subscription.dispose();
```

### Disposable.Composite

Represents a collection of disposables that can be managed as a single unit, allowing for the disposal of multiple resources at once.

```mermaid
flowchart LR
  all[Disposable.Composite] --> one([Subscription 1])
  all --> two([Subscription 2])
  all --> three([Subscription 3])
  one -- "dispose()" --> done([All released])
  two --> done
  three --> done
  classDef hot stroke:#f97316,stroke-width:2px
  class done hot
```

#### Real-World Usage

- **Financial Trading Application:** Manage multiple subscriptions to market data feeds, trade execution services, and risk management systems. Dispose of all subscriptions together when the trading system shuts down.

- **IoT System:** Manage multiple sensor readings or device connections. Dispose of all connections together when the IoT device is turned off or removed from the network.

#### Example

```java
Disposable.Composite composite = Disposables.composite();

composite.add(subscription1);
composite.add(subscription2);
composite.add(subscription3);

composite.dispose();
```

### Disposable.Swap

Allows for the dynamic replacement of one disposable with another, enabling seamless transitions between different resources or actions.

```mermaid
flowchart LR
  one([Subscription 1]) -- "update()" --> two([Subscription 2]) -- "update()" --> three([Subscription 3])
  one -. disposed .-> gone1([Released])
  two -. disposed .-> gone2([Released])
  classDef hot stroke:#f97316,stroke-width:2px
  class gone1,gone2 hot
```

#### Real-World Usage

- **Chat Application:** Manage connections to chat servers. When a user switches chat rooms, replace the current connection with a new one using `Disposable.Swap`, enabling seamless room transitions.

- **Gaming Server:** Manage player sessions. When a player logs in or joins a game, create a disposable session. Replace sessions smoothly as players move between games.

#### Disposable.Swap vs switchMap

| Aspect | switchMap | Disposable.Swap |
| --- | --- | --- |
| Control | Automatic switching | Manual control |
| Cancellation | Handled automatically | Requires explicit handling |
| Use Case | Stream transformation | Resource management |
| Complexity | Simpler for stream operations | More control for resources |

- **`switchMap`:** Automatically switches between Publishers, discarding previous ones, without user intervention for cancellation handling.
- **`Disposable.Swap`:** Allows manual cancellation handling for seamless replacement of disposables, providing more control over resource lifecycle.

## Project Setup

### Requirements

- [`OpenJDK 25`](https://adoptium.net/)
- [`Maven 3.9.x`](https://maven.apache.org/)
- [`Spring Boot 4.2.x`](https://docs.spring.io/spring-boot/)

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
    <artifactId>reactor-disposable-management</artifactId>
    <version>0.0.1-SNAPSHOT</version>
    <name>Reactor Disposable Management</name>
    <description>Reactor Disposable Management</description>
    <properties>
        <java.version>25</java.version>
    </properties>
    <dependencies>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter</artifactId>
        </dependency>
        <dependency>
            <groupId>io.projectreactor</groupId>
            <artifactId>reactor-core</artifactId>
        </dependency>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-test</artifactId>
            <scope>test</scope>
        </dependency>
    </dependencies>
    <build>
        <plugins>
            <plugin>
                <groupId>org.springframework.boot</groupId>
                <artifactId>spring-boot-maven-plugin</artifactId>
            </plugin>
        </plugins>
    </build>
</project>
```

## Domain Model

### User Record

```java [User.java]
package com.maoudia.tutorial;

public record User(
        String username,
        String firstName,
        String lastName,
        int age) {}
```

### UserRepository Interface

```java [UserRepository.java]
package com.maoudia.tutorial;

import reactor.core.publisher.Flux;

public interface UserRepository {

    Flux<User> searchByUsername(String username);
}
```

## Implementation

### Fake Repository Implementation

This implementation simulates a real repository with random latency to demonstrate async behavior:

```java [FakeUserRepository.java]
package com.maoudia.tutorial;

import org.springframework.stereotype.Component;
import reactor.core.publisher.Flux;
import reactor.core.scheduler.Schedulers;

import java.time.Duration;
import java.util.Arrays;
import java.util.List;
import java.util.Random;

@Component
public class FakeUserRepository implements UserRepository {
    private static final Random random = new Random();

    @Override
    public Flux<User> searchByUsername(String username) { <!--1-->
        List<User> users = Arrays.asList(
                new User("user1", "John", "Doe", 30),
                new User("user2", "Jane", "Smith", 25),
                new User("user3", "Alice", "Johnson", 35),
                new User("user4", "Michael", "Brown", 40),
                new User("user5", "Emma", "Wilson", 28)
        );

        return Flux.fromIterable(users)
                .filter(user -> user.username().startsWith(username)) <!--2-->
                .delayElements(Duration.ofMillis(random.nextInt(1000) + 1), Schedulers.boundedElastic()); <!--3-->
    }
}
```

1. Searches for users by username, returning a reactive stream.
2. Filters users whose usernames start with the provided search term.
3. Introduces random latency (up to 1 second) to simulate real-world async operations.

### UserService with Disposable.Swap

This service demonstrates the usage of `Disposable.Swap` for managing user search operations:

```java [UserService.java]
package com.maoudia.tutorial;

import jakarta.annotation.PreDestroy;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import reactor.core.Disposable;
import reactor.core.Disposables;
import reactor.core.scheduler.Schedulers;

import java.util.UUID;

@Service
public class UserService {
    private static final Logger LOGGER = LoggerFactory.getLogger(UserService.class);

    private final UserRepository userRepository;
    private final Disposable.Swap disposableSwap; <!--1-->

    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
        this.disposableSwap = Disposables.swap(); <!--2-->
    }

    public Disposable searchUsers(String query) { <!--3-->
        Disposable nextDisposable = this.userRepository.searchByUsername(query)
                .doOnCancel(() -> LOGGER.warn("User search for '{}' cancelled", query)) <!--4-->
                .doOnSubscribe(s -> LOGGER.info("User search for '{}' subscribed: {}", query, UUID.randomUUID())) <!--5-->
                .subscribeOn(Schedulers.boundedElastic()) <!--6-->
                .subscribe(
                        user -> LOGGER.info("User search '{}' found: {}", query, user.username()),
                        error -> LOGGER.error("Error during User search for '{}'", query, error),
                        () -> LOGGER.info("User search for '{}' completed", query)
                );

        disposableSwap.update(nextDisposable); <!--7-->

        return disposableSwap;
    }

    @PreDestroy <!--8-->
    public void cleanUp() {
        if (!this.disposableSwap.isDisposed()) {
            this.disposableSwap.dispose();
            LOGGER.info("Disposed of disposableSwap");
        }
    }
}
```

1. Declares a `Disposable.Swap` instance to manage search operations.
2. Initializes the swap container in the constructor.
3. Performs asynchronous user search and returns the disposable.
4. Logs when a search operation is cancelled.
5. Logs when a search operation is subscribed with a unique ID.
6. Subscribes on the bounded elastic scheduler, which is made for blocking calls.
7. Atomically replaces the previous disposable with the new one, disposing the old one.
8. Ensures proper cleanup when the service bean is destroyed.

### How Disposable.Swap Works

When `searchUsers()` is called multiple times:

1. First call creates a disposable for "user1" search
2. Second call creates a disposable for "user3" search and **automatically disposes** the "user1" search
3. Third call creates a disposable for "user" search and **automatically disposes** the "user3" search

Only the most recent search remains active. Previous searches are cancelled automatically.

## Testing

The tests replace the repository with searches that never complete, so only a disposal can end them:

```java
private final UserService userService = new UserService(query -> Flux.never());

private static Disposable current(Disposable swap) {
    return ((Disposable.Swap) swap).get();
}
```

### Multiple Searches Test

This test demonstrates how `Disposable.Swap` automatically disposes previous searches:

```java [UserServiceTest.java (excerpt)]
@Test
@DisplayName("Only the last search stays active")
void multipleSearchUsersByUsername() {
    Disposable first = current(userService.searchUsers("user5")); <!--1-->
    Disposable second = current(userService.searchUsers("user3")); <!--2-->
    Disposable third = current(userService.searchUsers("user"));

    assertThat(first.isDisposed()).isTrue();
    assertThat(second.isDisposed()).isTrue();
    assertThat(third.isDisposed()).isFalse(); <!--3-->
}
```

1. Extracts the search held by the swap container.
2. Starting the second search disposes the first one.
3. Only the last search is still active.

### Cleanup Test

```java [UserServiceTest.java (excerpt)]
@Test
@DisplayName("A search started after clean up is disposed immediately")
void searchAfterCleanUp() {
    Disposable swap = userService.searchUsers("user1");
    Disposable search = current(swap);

    userService.cleanUp();

    assertThat(swap.isDisposed()).isTrue();
    assertThat(search.isDisposed()).isTrue();
    assertThat(current(userService.searchUsers("user2")).isDisposed()).isTrue();
}
```

## Use Cases and Best Practices

### When to Use Each Type

#### Use Disposable When

- Managing a single subscription or resource
- Simple cleanup scenarios
- One-time operations

```java
Disposable subscription = flux.subscribe();
subscription.dispose();
```

#### Use Disposable.Composite When

- Managing multiple independent subscriptions
- Grouping related resources
- Bulk cleanup operations

```java
Disposable.Composite composite = Disposables.composite(
    subscription1,
    subscription2,
    subscription3
);
composite.dispose();
```

#### Use Disposable.Swap When

- Replacing active subscriptions dynamically
- Search-as-you-type scenarios
- Real-time data switching
- Session management

```java
Disposable.Swap swap = Disposables.swap();
swap.update(newSubscription);
```

### Best Practices

#### Always Clean Up Resources

Use `@PreDestroy` or implement `DisposableBean` to ensure cleanup:

```java
@PreDestroy
public void cleanUp() {
    disposable.dispose();
}
```

#### Dispose Without Checking

Calling `dispose()` twice is safe: the second call does nothing. Use `isDisposed()` only if you need to know the state, for example to log it.

#### Use Appropriate Schedulers

Choose schedulers based on operation type:

```java
.subscribeOn(Schedulers.boundedElastic())
.publishOn(Schedulers.parallel())
```

#### Add Logging

Include logging for debugging and monitoring:

```java
.doOnSubscribe(s -> log.info("Subscribed"))
.doOnCancel(() -> log.warn("Cancelled"))
.doOnComplete(() -> log.info("Completed"))
```

#### Handle Errors Gracefully

Always provide error handlers:

```java
.subscribe(
    value -> process(value),
    error -> log.error("Error", error),
    () -> log.info("Complete")
)
```

## Common Patterns

### Search-as-You-Type

Perfect use case for `Disposable.Swap`:

```java
public class SearchService {
    private final Disposable.Swap searchSwap = Disposables.swap();

    public void search(String query) {
        Disposable search = repository.search(query)
            .subscribe(result -> display(result));

        searchSwap.update(search);
    }
}
```

### Multi-Resource Management

Use `Disposable.Composite` for managing multiple resources:

```java
public class DataService {
    private final Disposable.Composite subscriptions = Disposables.composite();

    public void start() {
        subscriptions.add(dataFeed1.subscribe());
        subscriptions.add(dataFeed2.subscribe());
        subscriptions.add(dataFeed3.subscribe());
    }

    @PreDestroy
    public void stop() {
        subscriptions.dispose();
    }
}
```

### Session Management

Replace sessions dynamically with `Disposable.Swap`:

```java
public class SessionManager {
    private final Disposable.Swap sessionSwap = Disposables.swap();

    public void switchSession(String sessionId) {
        Disposable session = sessionService.connect(sessionId)
            .subscribe();

        sessionSwap.update(session);
    }
}
```

## Troubleshooting

### Memory Leaks

If you notice memory leaks:

- Ensure all disposables are disposed in `@PreDestroy` methods
- Check for forgotten subscriptions
- Use memory profilers to identify leaked subscriptions

### Race Conditions

When using `Disposable.Swap`:

- The `update()` method is thread-safe and atomic
- `update()` sets the new disposable, then disposes the previous one. Use `replace()` to keep the previous one alive
- The new subscription starts before `update()` is called, so both searches can overlap for a moment
- No manual synchronization needed

### Disposed Too Early

If operations are cancelled unexpectedly:

- Check if parent component is being destroyed
- Verify disposal isn't called prematurely
- Add logging to track disposal lifecycle

## Performance Considerations

### Thread Pools

- Use `Schedulers.boundedElastic()` for blocking operations (I/O, database)
- Use `Schedulers.parallel()` for CPU-intensive operations
- Avoid creating custom schedulers unnecessarily

### Memory Overhead

- `Disposable.Swap` has minimal memory overhead (single reference)
- `Disposable.Composite` overhead scales with number of disposables
- Dispose promptly to free resources

### Cancellation Speed

- `dispose()` sends the cancel signal immediately, but blocking code that is already running may finish first
- `Disposable.Composite` disposes all children in sequence
- Consider timeout strategies for long-running operations

## Conclusion

Proper management of reactive resources is crucial for building robust Spring Boot applications with Project Reactor. Understanding when and how to use `Disposable`, `Disposable.Composite`, and `Disposable.Swap` enables you to:

- Prevent memory leaks through proper resource cleanup
- Dynamically switch between active operations seamlessly
- Manage multiple subscriptions efficiently
- Build responsive applications with search-as-you-type and real-time features

Key takeaways:

- Use `Disposable` for single subscriptions
- Use `Disposable.Composite` for managing multiple related resources
- Use `Disposable.Swap` for dynamic replacement of active operations
- Always clean up resources with `@PreDestroy`
- Add proper logging and error handling

The complete source code, with its tests, is available on [GitHub](https://github.com/maoudia/code.maoudia.com/tree/main/reactor-disposable-management).

## Resources

- [Project Reactor Disposable API](https://projectreactor.io/docs/core/release/api/reactor/core/Disposable.html)
- [Reactor Reference: Cancelling a Subscribe](https://projectreactor.io/docs/core/release/reference/#_cancelling_a_subscribe_with_its_disposable)
- [Spring Shutdown Callbacks](https://www.baeldung.com/spring-shutdown-callbacks)
- [Project Reactor Reference Guide](https://projectreactor.io/docs/core/release/reference/)
