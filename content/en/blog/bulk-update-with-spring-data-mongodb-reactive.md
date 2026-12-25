---
title: "Bulk Update With Spring Data MongoDB Reactive"
description: "We will implement a solution to enrich and update efficiently a large amount of data using Spring Data MongoDB Reactive."
date: "2022-06-20"
updated: "2026-12-24"
tags: ["EIP", "Java", "Reactor", "MongoDB", "Spring Boot", "Spring Data", "Spring WebFlux", "Docker Compose", "TestContainers", "VisualVM"]
cover: "enrich"
translation: "/fr/blog/mise-a-jour-en-masse-avec-spring-data-mongodb-reactive/"
---

In order to update documents in a MongoDB collection, we often use update requests, if the volume of data is too large,
it could lead to performance issues and overconsumption of hardware resources.

We will implement a solution to enrich and update efficiently a large amount of data
using Spring Data MongoDB Reactive.

Before continuing the reading, if you are not familiar with Spring reactive stack and MongoDB,
I suggest you check the **resources** section.

## EIP content enricher

```mermaid
flowchart LR
  before([Message]) --> work[Content enricher] --> after([Enriched message])
  work -- needs --> source[(Resource)]
  source -- data --> work
  classDef hot stroke:#f97316,stroke-width:2px
  class source hot
```

Enterprise Integration Pattern _Content Enricher_ appends information to an existing message from an external source.
It uses information inside the incoming message to perform the enrichment operation.

We will implement a simplified version of the EIP :

1. Input message : represented by a MongoDB document.
1. Enricher : our application.
1. Resource : call to a RESTful API.
1. Output message : we will keep only the enriched document.

### Integration flow

```mermaid
sequenceDiagram
  participant db as MongoDB
  participant app as Application
  participant api as Product API
  db->>app: 1. read addresses
  app->>api: 2. ask for the product
  api-->>app: 3. product
  app->>db: 4. save the enriched addresses
```

The application will read the address documents, add the product and save the enriched documents to the MongoDB database.

## Project setup

### Requirements

- [`OpenJDK 25`](https://adoptium.net/)
- [`Maven 3.9.x`](https://maven.apache.org/)
- [`Docker Compose`](https://docs.docker.com/compose/)
- [`MongoDB Database Tools`](https://www.mongodb.com/try/download/database-tools)

### Generation

We generate the project skeleton from [`Spring Initializr`](https://start.spring.io/#!type=maven-project&language=java&platformVersion=4.2.1&packaging=jar&jvmVersion=25&groupId=com.maoudia&artifactId=bulk-update-with-spring-data-mongodb&name=Bulk%20Update%20with%20Spring%20Data%20MongoDB%20Reactive&description=Bulk%20Update%20with%20Spring%20data%20MongoDB%20reactive&packageName=com.maoudia.tutorial&dependencies=data-mongodb-reactive,webflux,validation,testcontainers).

### Structure

```text
.
│  .gitignore
│  docker-compose.yml
│  pom.xml
│  README.adoc
├───data
│  ├───mongodb
│  │     address.ndjson
│  └───product
│        db.json
└───src
   ├───main
   │  ├───java
   │  │  └───com
   │  │     └───maoudia
   │  │        └───tutorial
   │  │             Application.java
   │  │             AppProperties.java
   │  │             CollectionService.java
   │  │             NetworkConfig.java
   │  └───resources
   │        application.yml
   └───test
      └───java
        └───com
           └───maoudia
              └───tutorial
                   CollectionServiceTest.java
```

### Containers

Download [`data`](https://github.com/maoudia/code.maoudia.com/tree/main/bulk-update-with-spring-data-mongodb-reactive/data) directory to the root of the project.

We use `docker compose` to create the needed containers for this tutorial.

```yaml [docker-compose.yml]
services:
  mongodb: // (1)
    container_name: maoudia-mongodb
    image: mongo:8.0
    environment:
      - MONGO_INITDB_DATABASE=test
      - MONGO_INITDB_ROOT_USERNAME=admin
      - MONGO_INITDB_ROOT_PASSWORD=password
    networks:
      - mongodb-network
    ports:
      - 15015:27017
    volumes:
      - ./data/mongodb:/data/mongodb

  mongo-express: // (2)
    container_name: maoudia-mongo-express
    image: mongo-express:1.0.0
    depends_on:
      - mongodb
    networks:
      - mongodb-network
    environment:
      - ME_CONFIG_MONGODB_SERVER=maoudia-mongodb
      - ME_CONFIG_MONGODB_ADMINUSERNAME=admin
      - ME_CONFIG_MONGODB_ADMINPASSWORD=password
      - ME_CONFIG_BASICAUTH_USERNAME=admin
      - ME_CONFIG_BASICAUTH_PASSWORD=password
    ports:
      - 1515:8081
    volumes:
      - ./data/mongodb:/data/mongodb

  product-api: // (3)
    container_name: maoudia-product-api
    image: clue/json-server:latest
    ports:
      - 1519:80
    volumes:
      - ./data/product/db.json:/data/db.json

networks:
  mongodb-network:
    driver: bridge
```

1. MongoDB initialized with the `test` database.
2. MongoExpress is a MongoDB administration interface.
3. Product API which is configured from `db.json` file.

We start up the services :

```bash
docker compose up -d
```

### Data initialization

We use a JSON document from the French address database.

```json [Address]
{
  "id": "59350",
  "type": "municipality",
  "name": "Lille",
  "postcode": [
    "59000",
    "59800",
    "59260",
    "59777",
    "59160"
  ],
  "citycode": "59350",
  "x": 703219.96,
  "y": 7059335.72,
  "lon": 3.045433,
  "lat": 50.630992,
  "population": 234475,
  "city": "Lille",
  "context": "59, Nord, Hauts-de-France",
  "importance": 0.56333
}
```

Import address collection :

```bash
mongoimport --uri "mongodb://admin:password@localhost:15015" --authenticationDatabase=admin --db test --collection address ./data/mongodb/address.ndjson
```

Or:

We use **MongoExpress** which is available at [`http://localhost:1515`](http://localhost:1515).

Product represents a satellite internet offer.

```json [Product]
{
  "id": 1,
  "available": true,
  "company": "SPACEX",
  "provider": "STARLINK",
  "type": "SATELLITE"
}
```

Product API is available at [`http://localhost:1519`](http://localhost:1519).

## Application

### Configuration

We change file extension from `application.properties` to `application.yml`.

```yaml [application.yml]
app:
  bulk-size: 100
  collection-name: address
  enriching-key: product
  enriching-uri: http://localhost:1519/products/1
spring:
  main:
    web-application-type: none
  mongodb:
    database: test
    uri: mongodb://admin:password@localhost:15015
---
spring.config.activate.on-profile: dev
logging:
  level:
    org.mongodb.driver: debug
---
spring.config.activate.on-profile: test
app:
  bulk-size: 2
```

We declare a class which contains application configuration properties.

```java [AppProperties.java]
@ConfigurationProperties(prefix = "app")
@Validated
public record AppProperties(
        @DefaultValue("128")
        @Positive
        int bulkSize,

        @NotBlank
        String collectionName,

        @NotBlank
        String enrichingKey,

        @NotNull
        URI enrichingUri
) {
}
```

We create a `@Bean` of Spring non-blocking HTTP client.

```java [NetworkConfig.java]
@Configuration
public class NetworkConfig {

    @Bean
    public WebClient productApiClient() {
        return WebClient.create();
    }

}
```

### Implementation

We create a `@Service` which contains application business logic.

```java [CollectionService.java]
@Service
public class CollectionService {
    private final AppProperties properties;
    private final ReactiveMongoTemplate template;
    private final WebClient client;

    public CollectionService(AppProperties properties,
                             ReactiveMongoTemplate template,
                             WebClient client) {
        this.properties = properties;
        this.template = template;
        this.client = client;
    }

    public Flux<BulkWriteResult> enrichAll(String collectionName, String enrichingKey, URI enrichingUri) {
        return template.findAll(Document.class, collectionName) // (1)
                .flatMap(document -> enrich(document, enrichingKey, enrichingUri)) // (2)
                .map(CollectionService::toReplaceOneModel) // (3)
                .window(properties.bulkSize()) // (4)
                .flatMap(replaceOneModelFlux -> bulkWrite(replaceOneModelFlux, collectionName)); // (5)
    }
}
```

1. Creates a stream of documents from the collection.
2. Enriches document asynchronously with the external one.
3. Creates a `ReplaceOneModel` from document.
4. Group documents into streams of fixed size. The last stream can be smaller.
5. Calls bulk write function.

::warning
The first version of this article added `onBackpressureBuffer(500)` after `findAll`. That was a mistake: this operator asks for all the documents at once, then fails with an `OverflowException` as soon as the API is slower than MongoDB. `flatMap` asks for 256 documents, then for a new one each time it finishes one, so backpressure works without a buffer.
::

::note
Configuration property `app.bulk-size` can be adjusted according to the project needs and available hardware resources.
The larger the value of the maximum size, the higher the memory consumption and the size of the requests.
::

We create document enrichment functions.

```java [CollectionService.java]
private Publisher<Document> enrich(Document document, String enrichingKey, URI enrichingUri) { // (1)
    return getEnrichingDocument(enrichingUri)
            .map(enrichingDocument -> {
                document.put(enrichingKey, enrichingDocument);
                document.put("updatedAt", new Date());
                return document;
            });
}

private Mono<Document> getEnrichingDocument(URI enrichingUri) { // (2)
    return client.get()
            .uri(enrichingUri)
            .retrieve()
            .bodyToMono(Document.class);
}
```

1. Adds the retrieved document from HTTP call to root of document to be enriched with the key passed in parameter.
2. Retrieves a document from an URI.

::note
MongoDB converts and stores dates in UTC by default.
::

```java [CollectionService.java]
private static final ReplaceOptions REPLACE_OPTIONS = new ReplaceOptions(); // (1)
private static ReplaceOneModel<Document> toReplaceOneModel (Document document) {
    return new ReplaceOneModel<>(
            Filters.eq("_id", document.get("_id")), // (2)
            document, // (3)
            REPLACE_OPTIONS
    );
}
```

1. Instantiates default replacement configuration.
2. Filter that allows matching by document identifier.
3. Content to be replaced, represents the complete enriched document.

```java [CollectionService.java]
private static final BulkWriteOptions BULK_WRITE_OPTIONS = new BulkWriteOptions().ordered(false); // (1)
private Flux<BulkWriteResult> bulkWrite(Flux<ReplaceOneModel<Document>> updateOneModelFlux, String collectionName) {
    return updateOneModelFlux.collectList() // (2)
            .flatMapMany(updateOneModels -> template.getCollection(collectionName) // (3)
                    .flatMapMany(collection -> collection.bulkWrite(updateOneModels, BULK_WRITE_OPTIONS))); // (4)
}
```

1. Instantiates writing options with disabling operations order.
2. Collects the stream into a list.
3. Retrieves the collection passed as a parameter.
4. Bulk writes documents into MongoDB collection.

::note
Transactions are supported on Replicaset since MongoDB 4.2.
If transactions are enabled, we can use `@Transactional` or `TransactionalOperator` to make a method transactional.
::

We implement the following interfaces:

- `CommandLineRunner` : runs enrichment command at application startup.
- `ExitCodeGenerator` : manages application system exit code.

```java [Application.java]
@SpringBootApplication(exclude = DataMongoReactiveRepositoriesAutoConfiguration.class) // (1)
@EnableConfigurationProperties(AppProperties.class) // (2)
public class Application implements CommandLineRunner, ExitCodeGenerator {
    private static final Logger LOGGER = LoggerFactory.getLogger(Application.class);
    private final AppProperties properties;
    private final CollectionService service;
    private int exitCode = 255;

    public static void main(String[] args) {
        System.exit(SpringApplication.exit(SpringApplication.run(Application.class, args)));
    }

    public Application(AppProperties properties, CollectionService service) {
        this.properties = properties;
        this.service = service;
    }

    @Override
    public void run(final String... args) {
        service.enrichAll(properties.collectionName(), properties.enrichingKey(), properties.enrichingUri())
                .doOnSubscribe(unused -> LOGGER.info("------------------< Starting Collection Enriching Command >-------------------")) // (3)
                .doOnNext(bulkWriteResult -> LOGGER.info("Bulk write result with {} modified document(s)", bulkWriteResult.getModifiedCount()))
                .doOnError(throwable -> {
                    exitCode = 1;
                    LOGGER.error("Collection enriching failed due to : {}", throwable.getMessage(), throwable);
                })
                .doOnComplete(() -> exitCode = 0)
                .doOnTerminate(() -> LOGGER.info("------------------< Collection Enriching Command Finished >------------------"))
                .blockLast(); // (4)
    }

    @Override
    public int getExitCode() {
        return exitCode;
    }

}
```

1. Disables auto-configuration of repositories, as we use `ReactiveMongoTemplate` only.
2. Enables the `AppProperties` configuration class.
3. Subscribing to stream triggers the processing.
4. Without a running web server, we have to subscribe indefinitely to the `Publisher` in order to trigger
and wait until the end of the execution.

### Demo

We launch the application :

```bash
mvn spring-boot:run
```

Output :

```bash
...
2023-11-10T02:02:58.673+01:00  INFO 84802 --- [           main] com.maoudia.tutorial.Application         : Started Application in 0.831 seconds (process running for 0.992)
2023-11-10T02:02:58.725+01:00  INFO 84802 --- [           main] com.maoudia.tutorial.Application         : ------------------< Starting Collection Enriching Command >-------------------
2023-11-10T02:02:59.186+01:00  INFO 84802 --- [ntLoopGroup-2-4] com.maoudia.tutorial.Application         : Bulk write result with 100 modified document(s)
2023-11-10T02:02:59.244+01:00  INFO 84802 --- [ntLoopGroup-2-5] com.maoudia.tutorial.Application         : Bulk write result with 100 modified document(s)
2023-11-10T02:02:59.290+01:00  INFO 84802 --- [ntLoopGroup-2-5] com.maoudia.tutorial.Application         : Bulk write result with 100 modified document(s)
2023-11-10T02:02:59.357+01:00  INFO 84802 --- [ntLoopGroup-2-3] com.maoudia.tutorial.Application         : Bulk write result with 100 modified document(s)
2023-11-10T02:02:59.438+01:00  INFO 84802 --- [ntLoopGroup-2-3] com.maoudia.tutorial.Application         : Bulk write result with 100 modified document(s)
2023-11-10T02:02:59.503+01:00  INFO 84802 --- [ntLoopGroup-2-5] com.maoudia.tutorial.Application         : Bulk write result with 100 modified document(s)
2023-11-10T02:02:59.578+01:00  INFO 84802 --- [ntLoopGroup-2-5] com.maoudia.tutorial.Application         : Bulk write result with 100 modified document(s)
2023-11-10T02:02:59.632+01:00  INFO 84802 --- [ntLoopGroup-2-5] com.maoudia.tutorial.Application         : Bulk write result with 100 modified document(s)
2023-11-10T02:02:59.727+01:00  INFO 84802 --- [ntLoopGroup-2-3] com.maoudia.tutorial.Application         : Bulk write result with 100 modified document(s)
2023-11-10T02:02:59.776+01:00  INFO 84802 --- [ntLoopGroup-2-5] com.maoudia.tutorial.Application         : Bulk write result with 100 modified document(s)
2023-11-10T02:02:59.776+01:00  INFO 84802 --- [ntLoopGroup-2-5] com.maoudia.tutorial.Application         : ------------------< Collection Enriching Command Finished >------------------
[INFO] ------------------------------------------------------------------------
[INFO] BUILD SUCCESS
[INFO] ------------------------------------------------------------------------
[INFO] Total time:  7.282 s
[INFO] Finished at: 2023-11-10T02:03:03+01:00
[INFO] ------------------------------------------------------------------------
```

### VisualVM report

**VisualVM** is a lightweight profiling tool. It is used to have an overview of the threads which are launched by the application.

![visuelvm report](/images/blog/bulk-update-with-spring-data-mongodb-reactive/visual-vm-report.webp)

There are two groups of threads that execute operations in parallel, each group forms an _event loop_.

- MongoDB requests are executed by `nioEventLoopGroup`.
- HTTP requests are executed by `reactor-http-nio`.

## Integration tests

We use **JUnit 6** and the **Testcontainers MongoDB** module for the integration tests.
They tell us how the application really behaves, since it mostly reads and writes data.

To keep this tutorial short, we will only write one test.

```java [CollectionServiceTest.java]
@SpringBootTest
@ActiveProfiles("test")
@Testcontainers // (1)
class CollectionServiceTest {

    @Container
    public static GenericContainer<?> jsonServerContainer = new GenericContainer<>("clue/json-server:latest")
            .withExposedPorts(80)
            .withCopyFileToContainer(MountableFile.forHostPath("data/product/db.json"), "/data/db.json")
            .waitingFor(Wait.forHttp("/").forStatusCode(200).forPort(80));

    @Container
    private static final MongoDBContainer mongoDBContainer = new MongoDBContainer("mongo:8.0"); // (2)

    @DynamicPropertySource
    private static void setProperties(DynamicPropertyRegistry registry) {
        registry.add("spring.mongodb.uri", mongoDBContainer::getReplicaSetUrl); // (3)
        registry.add("app.enriching-uri", () -> "http://" + jsonServerContainer.getHost() + ":" + jsonServerContainer.getMappedPort(80) + "/products/1");
    }

    @Autowired
    private AppProperties properties;
    @Autowired
    private CollectionService command;
    @Autowired
    private ReactiveMongoTemplate template;

    @Test
    void multipleBulkWriteResultsAreReturned() {
        Document givenDocument1 = new Document();
        givenDocument1.put("_id", "628ea3edb5110304e5e814f6");
        givenDocument1.put("type", "municipality");
        Document givenDocument2 = new Document();
        givenDocument2.put("_id", "628ea3edb5110304e5e814f7");
        givenDocument2.put("type", "street");
        Document givenDocument3 = new Document();
        givenDocument3.put("_id", "628ea3edb5110304e5e814f8");
        givenDocument3.put("type", "housenumber");
        template.insert(Arrays.asList(givenDocument1, givenDocument2, givenDocument3), properties.collectionName()).blockLast();

        command.enrichAll(properties.collectionName(), properties.enrichingKey() , properties.enrichingUri())
                .map(BulkWriteResult::getModifiedCount)
                .collectSortedList()
                .as(StepVerifier::create) // (4)
                .expectNext(List.of(1, 2))
                .verifyComplete();

        template.findAll(Document.class, properties.collectionName())
                .as(StepVerifier::create)
                .thenConsumeWhile(document -> document.containsKey(properties.enrichingKey()) && document.containsKey("updatedAt"))
                .verifyComplete();
    }
}
```

1. Adds the Testcontainers JUnit extension.
2. Starts a MongoDB container.
3. Sets up application with container's URI.
4. Uses `StepVerifier` from **Reactor Test** to assert output stream.

We launch the integration tests :

```bash
mvn test
```

Test results :

```bash
...
[INFO] Tests run: 1, Failures: 0, Errors: 0, Skipped: 0, Time elapsed: 6.098 s - in com.maoudia.tutorial.CollectionServiceTest
[INFO] 
[INFO] Results:
[INFO] 
[INFO] Tests run: 1, Failures: 0, Errors: 0, Skipped: 0
[INFO] 
[INFO] ------------------------------------------------------------------------
[INFO] BUILD SUCCESS
[INFO] ------------------------------------------------------------------------
[INFO] Total time:  11.539 s
[INFO] Finished at: 2023-11-10T02:06:45+01:00
[INFO] ------------------------------------------------------------------------
```

## Conclusion

In this tutorial, we managed to implement a complete solution to enrich and update efficiently a MongoDB collection.
Moreover, we have seen how to write integration tests with JUnit 6 and Testcontainers.

The complete source code is available on [Github](https://github.com/maoudia/code.maoudia.com/tree/main/bulk-update-with-spring-data-mongodb-reactive).

In the next chapter of **MongoDB Reactive CLI** series, we will add new features and use [Picocli](https://picocli.info/) to facilitate interactions
with the application.

## Resources

- [EIP Data enricher](https://www.enterpriseintegrationpatterns.com/DataEnricher.html)
- [MongoDB Database Tools](https://www.mongodb.com/try/download/database-tools)
- [French Adresses Data](https://adresse.data.gouv.fr/data/ban/adresses/latest/addok/)
- [MongoDB Java Driver Bulk operations](https://www.mongodb.com/docs/languages/java/reactive-streams-driver/current/)
- [Reactor 3 Reference Guide](https://projectreactor.io/docs/core/release/reference/)
- [Spring Data MongoDB Reference](https://docs.spring.io/spring-data/mongodb/reference/)
- [Web on Reactive Stack](https://docs.spring.io/spring-framework/reference/web-reactive.html)
- [VisualVM](https://visualvm.github.io/)
- [Testcontainers MongoDB](https://java.testcontainers.org/modules/databases/mongodb/)
