# assistant Specification

## Purpose

Symbiose answers from what is public, with or without a model, and stays out of the way.

## Requirements

### Requirement: Out of the way

Symbiose SHALL sleep when it is asked to, until the visitor calls it.

#### Scenario: Sleep and call

- **GIVEN** a visitor who talked to Symbiose
- **WHEN** they send it to sleep and come back later
- **THEN** it is away until they call it

Test: tests/assistant.spec.ts > the guide finds a page, can be hidden and comes back

### Requirement: Answers from public facts

Symbiose SHALL always answer from the pages and the public facts, even without a model.

#### Scenario: Find a page

- **GIVEN** no model
- **WHEN** the visitor asks about Logback
- **THEN** a link to its page is given

Test: tests/assistant.spec.ts > the guide finds a page, can be hidden and comes back

#### Scenario: Common questions

- **WHEN** a person asks one of the usual questions, in French or in English
- **THEN** the first fact answers it

Test: scripts/guide.test.mjs > the first fact answers the questions people ask

#### Scenario: No phone number

- **WHEN** the facts are read
- **THEN** none of them has a phone number

Test: scripts/guide.test.mjs > no fact gives a phone number

#### Scenario: The model breaks

- **GIVEN** a model that fails
- **WHEN** the visitor asks a question
- **THEN** the public facts answer

Test: tests/assistant.spec.ts > the guide answers with the model of the browser, from the pages of the site

### Requirement: Model of the browser

The model of the browser SHALL start only when the visitor turns it on, and what it writes SHALL be text.

#### Scenario: First question

- **GIVEN** a model that is not downloaded yet
- **WHEN** the visitor turns it on and asks a question
- **THEN** the answer is shown as text, never as HTML, with the pages it comes from

Test: tests/assistant.spec.ts > the guide answers with the model of the browser, from the pages of the site

### Requirement: Model of the visitor

A visitor SHALL be able to use their own model, and its key SHALL never leave in clear.

#### Scenario: Address without encryption

- **WHEN** the address of the model is not encrypted and is not on this machine
- **THEN** it is refused

Test: scripts/studio.test.mjs > a key never leaves in clear, except to this machine

Test: scripts/model.test.mjs > an address keeps its path, loses its last slashes, and is plain only on this machine

#### Scenario: The server refuses

- **WHEN** the server of the model answers with an error
- **THEN** the reason is told in one sentence

Test: scripts/model.test.mjs > a server that refuses says why, in one sentence

#### Scenario: Silence

- **WHEN** the server says nothing for a minute
- **THEN** the question ends with an error

Test: scripts/model.test.mjs > a minute without a word is a failure, a slow answer is not, and a person can stop
