---
title: "Spring Boot Logback Async Logging"
description: "Learn how to configure asynchronous logging with Logback in Spring Boot for improved performance, reduced latency, and better scalability."
date: "2024-03-15"
updated: "2026-12-24"
tags: ["Java", "Spring Boot", "Logback", "Logging", "Performance", "Best Practices"]
cover: "queue"
---

This guide demonstrates configuring asynchronous logging with Logback in a Spring Boot application. The application threads put events in a queue, and one worker thread writes them, so a slow disk or console no longer slows down your requests.

By leveraging existing Spring logging configuration properties, we can customize the logging behavior according to your application's requirements seamlessly based on the properties declared in Spring Boot's default Logback configuration.

## Overview

Asynchronous logging is a powerful technique that offloads the logging operations to a separate thread, preventing the main application threads from blocking on I/O operations. This is particularly beneficial for high-throughput applications where logging can become a bottleneck.

The `AsyncAppender` in Logback wraps both console and file appenders to enable asynchronous logging. It uses a blocking queue to buffer log events and processes them asynchronously.

::warning
Contrary to the default Spring Boot configuration, file logging (ASYNC_FILE) is enabled in this setup even if `logging.file.name` or `logging.file.path` are not explicitly configured.
::

## Synchronous vs Asynchronous Logging

Understanding the fundamental difference between synchronous and asynchronous logging is crucial for making the right choice for your application.

```mermaid
flowchart LR
  subgraph sync [Synchronous: the thread waits]
    direction TB
    t1[Application thread] -- "1: log" --> l1[Logger]
    l1 -- "2: write" --> io1[(Disk or console)]
    io1 -- "3: done" --> l1
    l1 -- "4: return" --> t1
  end
  subgraph async [Asynchronous: the thread goes on]
    direction TB
    t2[Application thread] -- "1: log" --> q[Queue]
    q -. "2: return at once" .-> t2
    q -- "3: take" --> w[Worker thread]
    w -- "4: write" --> io2[(Disk or console)]
  end
  classDef hot stroke:#f97316,stroke-width:2px
  class io1,io2 hot
```

### Key Differences

| Aspect | Synchronous Logging | Asynchronous Logging |
| --- | --- | --- |
| **Thread Behavior** | Application thread blocks until log is written | Application thread returns immediately |
| **Performance Impact** | Direct impact on request processing time | Minimal impact on request processing |
| **Latency** | Higher latency due to I/O blocking | Lower latency, I/O handled separately |
| **Throughput** | Limited by I/O operations | Higher throughput, decoupled from I/O |
| **Complexity** | Simple, straightforward | More complex, requires queue management |
| **Use Case** | Low-volume logging, simple applications | High-volume logging, performance-critical apps |

## Benefits of Async Logging

### Improved Performance

Asynchronous logging reduces the time the application thread spends on logging operations by delegating them to a separate thread.

### Reduced Latency

Main application threads are not blocked waiting for log operations to complete, resulting in lower response times.

### Scalability

Better resource utilization allows the application to handle more concurrent requests.

### The Limits

The queue lives in memory. If the process is killed, the events still in the queue are lost. If the queue stays full, events are dropped or the application waits, depending on your settings. Use synchronous logging for an audit log.

## AsyncAppender Configuration Parameters

Logback's `AsyncAppender` provides several configuration parameters to fine-tune its behavior:

### queueSize

- **Default Value:** `256`
- **Description:** Maximum capacity of the blocking queue that buffers log events.
- **Usage:** Increase for high-volume logging scenarios, but be mindful of memory consumption.

### discardingThreshold

- **Default Value:** `20%` of queue size
- **Description:** By default, drops events of level TRACE, DEBUG, and INFO when less than 20% of the queue is free. WARN and ERROR events are never dropped this way. Set to `0` to keep all events.
- **Usage:** Prevents queue overflow by discarding low-priority events when the queue is nearly full.

### includeCallerData

- **Default Value:** `false`
- **Description:** Controls whether to extract caller data (class name, method name, line number).
- **Usage:** Set to `true` only if you need caller information, as extracting this data is expensive. If your pattern uses `%class`, `%method`, `%line` or `%file` while this is `false`, Logback prints `?` instead.

### maxFlushTime

- **Default Value:** `1000`
- **Description:** Maximum time in milliseconds the AsyncAppender waits for the queue to flush during application shutdown.
- **Usage:** Events still in the queue after this delay are lost, so increase it if your appender is slow.

### neverBlock

- **Default Value:** `false`
- **Description:** When `false`, the application thread waits if the queue is full. When `true`, the event is dropped, whatever its level.
- **Usage:** Set to `true` if you prefer dropping log events over blocking application threads.

## Project Setup

### Requirements

- [`OpenJDK 25`](https://adoptium.net/)
- [`Maven 3.9.x`](https://maven.apache.org/)
- [`Spring Boot 4.2.x`](https://docs.spring.io/spring-boot/)

## Configuration

### Application Properties

Configure basic logging properties in `application.yml`:

```yaml [application.yml]
spring:
  application:
    name: spring-boot-logback-async-logging
logging:
  file:
    name: target/app.log
```

This configuration:

- Sets the log file to `target/app.log`
- Keeps the default Spring Boot pattern, which does not need caller data

### Logback Configuration

Create `logback-spring.xml` in `src/main/resources`:

```xml [logback-spring.xml]
<?xml version="1.0" encoding="UTF-8"?>
<configuration>
    <include resource="org/springframework/boot/logging/logback/defaults.xml"/> <!--1-->
    <property name="LOG_FILE" value="${LOG_FILE:-${LOG_PATH:-${LOG_TEMP:-${java.io.tmpdir:-/tmp}}}/spring.log}"/> <!--2-->
    <include resource="org/springframework/boot/logging/logback/console-appender.xml"/> <!--3-->
    <include resource="org/springframework/boot/logging/logback/file-appender.xml"/> <!--4-->

    <appender name="ASYNC_CONSOLE" class="ch.qos.logback.classic.AsyncAppender"> <!--5-->
        <appender-ref ref="CONSOLE"/>
        <queueSize>256</queueSize>
        <discardingThreshold>51</discardingThreshold>
        <includeCallerData>false</includeCallerData>
        <maxFlushTime>1000</maxFlushTime>
        <neverBlock>false</neverBlock>
    </appender>

    <appender name="ASYNC_FILE" class="ch.qos.logback.classic.AsyncAppender"> <!--6-->
        <appender-ref ref="FILE"/>
        <discardingThreshold>0</discardingThreshold>
    </appender>

    <root level="INFO"> <!--7-->
        <appender-ref ref="ASYNC_CONSOLE"/>
        <appender-ref ref="ASYNC_FILE"/>
    </root>
</configuration>
```

1. Include Spring Boot's default Logback configurations, providing access to predefined properties and converters.
2. Define the log file location with fallback values: `LOG_FILE` → `LOG_PATH` → `LOG_TEMP` → `java.io.tmpdir` → `/tmp/spring.log`.
3. Include Spring Boot's default console appender configuration.
4. Include Spring Boot's default file appender configuration.
5. Configure the async console appender wrapping the standard `CONSOLE` appender with every parameter set to its default value (`discardingThreshold` is `queueSize / 5`).
6. Configure the async file appender wrapping the standard `FILE` appender. A `discardingThreshold` of `0` keeps every event in the file.
7. Set the root logger level to INFO and attach both async appenders.

::note
You can add two attributes to the `configuration` element:

- **debug:** Prints Logback's internal status information to help troubleshoot configuration issues.
- **scan:** Automatically reloads the configuration file when it changes (useful during development).
::

### Testing the Queue

We block the wrapped appender to fill a queue of ten events, then we check what is kept.

```java [AsyncLoggingTest.java (excerpt)]
logger.info("taken by the worker");
slow.busy.await();
for (int i = 0; i < 20; i++) {
    logger.info("info {}", i);
}
logger.warn("still accepted");
slow.release.countDown();
async.stop();

// 10 slots, and INFO is refused once fewer than 10 / 5 = 2 are free.
assertThat(slow.events).filteredOn(event -> event.getLevel() == Level.INFO).hasSize(10);
assertThat(slow.events).extracting(ILoggingEvent::getFormattedMessage).endsWith("still accepted");
```

The worker holds one event and the queue keeps nine more, so 10 of the 21 INFO events are written. The WARN event takes the last slot.

## Understanding Spring Boot Logging Defaults

Spring Boot provides a well-structured default Logback configuration that you can leverage and extend. The key files include:

### defaults.xml

Contains conversion rules, patterns, and property definitions used by Spring Boot. Available at:

[defaults.xml on GitHub](https://github.com/spring-projects/spring-boot/blob/main/core/spring-boot/src/main/resources/org/springframework/boot/logging/logback/defaults.xml)

### base.xml

Provides the base configuration including console and file appenders. Available at:

[base.xml on GitHub](https://github.com/spring-projects/spring-boot/blob/main/core/spring-boot/src/main/resources/org/springframework/boot/logging/logback/base.xml)

### DefaultLogbackConfiguration.java

The Java source that programmatically configures Logback when no custom configuration is provided. Available at:

[DefaultLogbackConfiguration.java on GitHub](https://github.com/spring-projects/spring-boot/blob/main/core/spring-boot/src/main/java/org/springframework/boot/logging/logback/DefaultLogbackConfiguration.java)

## Use Cases and Recommendations

### Development Environment

For development, you might want to disable async logging or use only console logging for immediate feedback:

```xml
<root level="DEBUG">
    <appender-ref ref="CONSOLE" />
</root>
```

### Production Environment

In production, enable both async console and file logging with appropriate queue sizes:

```xml
<appender name="ASYNC_CONSOLE" class="ch.qos.logback.classic.AsyncAppender">
    <appender-ref ref="CONSOLE" />
    <queueSize>512</queueSize>
    <neverBlock>true</neverBlock>
</appender>

<appender name="ASYNC_FILE" class="ch.qos.logback.classic.AsyncAppender">
    <appender-ref ref="FILE"/>
    <queueSize>512</queueSize>
    <includeCallerData>false</includeCallerData>
</appender>

<root level="INFO">
    <appender-ref ref="ASYNC_CONSOLE" />
    <appender-ref ref="ASYNC_FILE" />
</root>
```

### High-Throughput Applications

For applications with very high logging volume:

- Increase `queueSize` to 1024 or higher
- Set `neverBlock` to `true` to prevent application threads from blocking
- Consider setting `discardingThreshold` (a number of events, not a percentage) to a higher value to drop low-priority logs earlier
- Keep `includeCallerData` as `false` for maximum performance

## Best Practices

### Monitor Queue Size

Monitor the async appender queue to ensure it's not frequently reaching capacity. If it does, consider:

- Increasing the queue size
- Reducing log volume by adjusting log levels
- Optimizing the underlying appender performance

### Graceful Shutdown

Ensure your application allows time for the async appender to flush remaining log events during shutdown. Configure `maxFlushTime` appropriately:

```xml
<appender name="ASYNC_FILE" class="ch.qos.logback.classic.AsyncAppender">
    <appender-ref ref="FILE"/>
    <maxFlushTime>5000</maxFlushTime>
</appender>
```

### Avoid includeCallerData in Production

Extracting caller data is expensive. Only enable it if absolutely necessary:

```xml
<includeCallerData>false</includeCallerData>
```

### Use Appropriate Log Levels

Set proper log levels for different packages to avoid overwhelming the async queue:

```xml
<logger name="com.myapp.verbose.package" level="WARN"/>
<logger name="org.springframework" level="INFO"/>
<logger name="org.hibernate" level="WARN"/>
```

## Troubleshooting

### Logs Not Appearing

If logs are not appearing, check:

- The `queueSize` might be too small and events are being discarded
- Set `debug="true"` in the configuration to see Logback's internal status
- Verify the log file path is writable

### Performance Issues

If async logging doesn't improve performance:

- Ensure `includeCallerData` is `false`
- Increase `queueSize` if the queue is frequently full
- Consider setting `neverBlock` to `true` to prevent thread blocking
- Check if the underlying appender (file I/O) is the bottleneck

### Lost Log Events

If you're losing log events:

- Increase `queueSize`
- Set `discardingThreshold` to `0` to keep all events
- Configure `maxFlushTime` to ensure events are flushed during shutdown
- Set `neverBlock` to `false` to block rather than drop events

## Conclusion

Asynchronous logging with Logback in Spring Boot helps applications that log a lot to a slow destination. By properly configuring the `AsyncAppender`, you can:

- Reduce application latency by offloading logging to separate threads
- Improve throughput by preventing main threads from blocking on I/O
- Choose what happens when the queue is full
- Customize behavior based on environment-specific requirements

The configuration demonstrated here leverages Spring Boot's default Logback setup while adding async capabilities, making it easy to integrate into existing applications.

The complete source code, with its tests, is available on [GitHub](https://github.com/maoudia/code.maoudia.com/tree/main/spring-boot-logback-async-logging).

## Resources

- [Logback Manual: AsyncAppender](https://logback.qos.ch/manual/appenders.html#AsyncAppender)
- [Spring Boot Reference: Logging](https://docs.spring.io/spring-boot/reference/features/logging.html)
- [Spring Boot Reference: Custom Log Configuration](https://docs.spring.io/spring-boot/reference/features/logging.html#features.logging.custom-log-configuration)
- [Spring Boot How-to: File-Only Output](https://docs.spring.io/spring-boot/how-to/logging.html#howto.logging.logback.file-only-output)
