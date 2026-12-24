---
title: "Spring Boot Error Server Configuration"
description: "Learn how to configure Spring Boot error handling for different environments with practical examples and best practices."
date: "2024-02-27"
updated: "2026-12-24"
tags: ["Java", "Spring Boot", "Error Handling", "Configuration", "Best Practices"]
cover: "error"
---

Spring Boot provides flexible error handling configuration options that allow you to control what information is exposed in error responses. This is crucial for maintaining security in production while providing detailed debugging information in development environments.

This tutorial showcases varying error response behaviors across different deployment profiles using a REST controller that intentionally throws errors for demonstration purposes.

::warning
**Updated for Spring Boot 4.** The `server.error.*` properties are gone since Spring Boot 4.0. They are now named `spring.web.error.*`. If you use Spring Boot 3, keep the same settings under `server.error`.
::

## Error Configuration Options

Spring Boot offers seven properties, under `spring.web.error`, that control error response behavior:

### Include Binding Errors

Controls visibility of validation errors in form submissions.

- **Default Value:** `NEVER`
- **Possible Values:** `ALWAYS`, `NEVER`, `ON_PARAM`
- **Description:** Specifies whether binding errors, such as validation errors in form submissions, should be included in error responses.

### Include Exception

Toggles detailed exception information in responses.

- **Default Value:** `false`
- **Possible Values:** `true`, `false`
- **Description:** Specifies whether detailed exception information should be included in error responses.

### Include Message

Manages error message visibility.

- **Default Value:** `NEVER`
- **Possible Values:** `ALWAYS`, `NEVER`, `ON_PARAM`
- **Description:** Specifies whether error messages should be included in error responses.

### Include Stack Trace

Determines stack trace inclusion in error responses.

- **Default Value:** `NEVER`
- **Possible Values:** `ALWAYS`, `NEVER`, `ON_PARAM`
- **Description:** Specifies whether stack traces should be included in error responses.

### Include Path

Controls whether the path of the request is included.

- **Default Value:** `ALWAYS`
- **Possible Values:** `ALWAYS`, `NEVER`, `ON_PARAM`
- **Description:** Specifies whether the `path` attribute should be included in error responses.

### Error Controller Path

Default location for error handling.

- **Default Value:** `/error`
- **Possible Values:** Any valid URL path
- **Description:** Defines the path of the error controller, which handles error requests.

### Whitelabel Error Page

Enables or disables the default error page displayed in browsers.

- **Default Value:** `true`
- **Possible Values:** `true`, `false`
- **Description:** Specifies whether to enable the default Whitelabel Error Page displayed in browsers in case of a server error.

::note
Understanding the configuration values:

- **ALWAYS:** Always include or enable the corresponding attribute or feature.
- **NEVER:** Never include or enable the corresponding attribute or feature.
- **ON_PARAM:** Include or enable the corresponding attribute or feature when the matching query parameter is present: `?message=true`, `?errors=true`, `?trace=true` or `?path=true`.
::

## Environment-Specific Profiles

### Development Environment

Configuration for development profiles (local, test, dev):

- **Include Binding Errors:** `ALWAYS`
- **Include Exception:** `true`
- **Include Message:** `ALWAYS`
- **Include Stack Trace:** `ALWAYS`

All error details are included to facilitate debugging and development.

### QA and Staging Environment

Configuration for QA and staging profiles:

- **Include Binding Errors:** `ON_PARAM`
- **Include Exception:** `true`
- **Include Message:** `ON_PARAM`
- **Include Stack Trace:** `ON_PARAM`

Details are shown conditionally via query parameters (for example `?message=true&trace=true`).

### Production Environment

Configuration for production profile:

- **Include Path:** `NEVER`
- **Whitelabel Error Page Enabled:** `false`

The other properties keep their defaults, which already hide the message, the exception and the stack trace. Disabling the whitelabel page only removes the default HTML page: it does not change the JSON response.

## Project Setup

### Requirements

- [`OpenJDK 25`](https://adoptium.net/)
- [`Maven 3.9.x`](https://maven.apache.org/)
- [`Spring Boot 4.2.x`](https://docs.spring.io/spring-boot/)

### Maven Configuration

The project uses Spring Boot 4.2 with Java 25.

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
    <artifactId>spring-boot-error-server-configuration</artifactId>
    <version>0.0.1-SNAPSHOT</version>
    <name>Spring Boot Error Server Configuration</name>
    <description>Spring Boot Error Server Configuration</description>
    <properties>
        <java.version>25</java.version>
    </properties>
    <dependencies>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-webmvc</artifactId>
        </dependency>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-webmvc-test</artifactId>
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

## Application Configuration

### Error Configuration

The application configuration demonstrates profile-based error handling settings.

```yaml [application.yml]
spring:
  application:
    name: spring-boot-error-server-configuration
  web:
    error:
      include-binding-errors: never
      include-exception: false
      include-message: never
      include-path: always
      include-stacktrace: never
      path: /error
      whitelabel:
        enabled: true
---
spring:
  config:
    activate:
      on-profile: local, test, dev
  web:
    error:
      include-binding-errors: always
      include-exception: true
      include-message: always
      include-stacktrace: always
---
spring:
  config:
    activate:
      on-profile: qa, staging
  web:
    error:
      include-binding-errors: on-param
      include-exception: true
      include-message: on-param
      include-stacktrace: on-param
---
spring:
  config:
    activate:
      on-profile: prod
  web:
    error:
      include-path: never
      whitelabel:
        enabled: false
```

## Implementation

### Error Resource Controller

We create a REST controller with an endpoint that intentionally throws errors to showcase error handling behavior.

```java [ErrorResource.java]
package com.maoudia.tutorial;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class ErrorResource {

    /**
     * Endpoint to intentionally throw an error.
     *
     * @return ResponseEntity containing an error message
     */
    @GetMapping("/throw")
    public ResponseEntity<String> throwError() {
        // Simulate an error by throwing a RuntimeException
        throw new RuntimeException("This endpoint always throws an error.");
    }

}
```

## Testing Error Responses

### Default Configuration

Start the application without any profile, then call the endpoint:

```bash
mvn spring-boot:run

curl http://localhost:8080/throw
```

Response:

```json
{
  "timestamp": "2024-02-27T10:10:03.310+00:00",
  "status": 500,
  "error": "Internal Server Error",
  "path": "/throw"
}
```

Notice that no sensitive information is exposed in the default configuration.

### Staging Profile with Query Parameters

Start the application with the staging profile, then ask for the message and the stack trace:

```bash
mvn spring-boot:run -Dspring-boot.run.profiles=staging

curl "http://localhost:8080/throw?message=true&trace=true"
```

Response:

```json
{
  "timestamp": "2024-02-27T10:16:25.951+00:00",
  "status": 500,
  "error": "Internal Server Error",
  "exception": "java.lang.RuntimeException",
  "trace": "java.lang.RuntimeException: This endpoint always throws an error.\n\tat com.maoudia.tutorial.ErrorResource.throwError(ErrorResource.java:18)\n...",
  "message": "This endpoint always throws an error.",
  "path": "/throw"
}
```

Without the parameters, the same request only returns the exception class.

### Development Profile

When running with development profiles (local, test, dev), all error details are automatically included without requiring query parameters.

### Production Profile

In production, the response only contains the timestamp, the status and the error. The query parameters have no effect.

### Automated Tests

These rules protect production, so we test them. Each nested class starts the application with one profile.

```java [ErrorResourceTest.java (excerpt)]
@Nested
@ActiveProfiles("prod")
class Production extends Server {
    @Test
    void hidesThePathToo() {
        get("/throw?message=true&trace=true")
                .jsonPath("$.status").isEqualTo(500)
                .jsonPath("$.path").doesNotExist()
                .jsonPath("$.message").doesNotExist()
                .jsonPath("$.exception").doesNotExist()
                .jsonPath("$.trace").doesNotExist();
    }
}
```

::warning
Enable each profile (e.g., local, test, dev, qa, staging, prod) in your Spring Boot application to see the respective error handling behavior. You can activate a profile using:

- Command line: `--spring.profiles.active=staging`
- Environment variable: `SPRING_PROFILES_ACTIVE=staging`
::

## Best Practices

### Security Considerations

- **Never expose stack traces in production** - They can reveal internal application structure and potential security vulnerabilities.
- **Use conditional disclosure** - In staging/QA environments, use `ON_PARAM` to allow developers to see details only when needed.
- **Disable whitelabel page in production** - A custom error page is more useful to your visitors and does not reveal that you use Spring Boot.

### Development Efficiency

- **Enable all details in development** - Use `ALWAYS` settings to facilitate debugging.
- **Consistent environment naming** - Use clear profile names (dev, qa, staging, prod) across all projects.
- **Document query parameters** - Make sure developers know about the `?trace=true` option in non-production environments.

### Monitoring and Logging

While limiting error details in responses is important for security, ensure comprehensive error logging is enabled in all environments for monitoring and troubleshooting purposes.

## Conclusion

Proper error handling configuration is essential for maintaining security while providing useful debugging information. By leveraging Spring Boot's profile-based configuration, you can:

- Expose detailed error information in development environments
- Provide conditional access to error details in staging/QA
- Maintain security by limiting error exposure in production
- Improve developer experience without compromising security

The complete source code, with its tests, is available on [GitHub](https://github.com/maoudia/code.maoudia.com/tree/main/spring-boot-error-server-configuration).

## Resources

- [Spring Boot Reference: Error Handling](https://docs.spring.io/spring-boot/reference/web/servlet.html#web.servlet.spring-mvc.error-handling)
- [Spring Boot Reference: Application Properties](https://docs.spring.io/spring-boot/appendix/application-properties/index.html)
- [Spring Boot 4.0 Migration Guide](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.0-Migration-Guide)
- [Complete Guide to Exception Handling in Spring Boot](https://reflectoring.io/spring-boot-exception-handling/)
