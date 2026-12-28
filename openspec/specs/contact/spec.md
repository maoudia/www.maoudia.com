# contact Specification

## Purpose

From a service or a job description to a message that a person sends.

## Requirements

### Requirement: A person sends

A message prepared by an agent SHALL only open as a draft, in the email app of the person.

#### Scenario: Draft in the address

- **GIVEN** an address that holds a need and who it is for
- **WHEN** the person opens it
- **THEN** the form is filled, and the page says that nothing has been sent
- **AND** the link to the email app has the subject and the text

Test: tests/contact.spec.ts > an agent prepares a message, and nothing is sent

### Requirement: Services

Each service SHALL lead to a message that is already started.

#### Scenario: Write about a service

- **GIVEN** the page of the services, with each service closed
- **WHEN** the visitor opens the MCP servers and writes about them
- **THEN** the message has this subject

Test: tests/contact.spec.ts > the page of the services leads to a message that is already started

### Requirement: Job description

A job description SHALL get what matches and what does not.

#### Scenario: Compare

- **GIVEN** a job that asks for gRPC and Azure
- **WHEN** the visitor compares
- **THEN** gRPC links to its proof, and Azure is named without one

Test: tests/contact.spec.ts > a job description gets an honest answer

#### Scenario: Honest months

- **GIVEN** roles that overlap
- **WHEN** the experience in a technology is counted
- **THEN** the same month counts once, and what no role holds is missing

Test: scripts/agents.test.mjs > the matcher says what is there and what is missing
