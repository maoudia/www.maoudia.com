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

### Requirement: Page made to measure

Symbiose SHALL compose a page for the need of a visitor, with blocks of this site. A model SHALL pick blocks only: every word comes from the site.

#### Scenario: Without a model

- **GIVEN** no model
- **WHEN** the visitor writes a need
- **THEN** rules pick the blocks, and the page says so and names what the site does not have

Test: tests/assistant.spec.ts > a page composes itself for a need, and the visitor changes it

Test: scripts/composer.test.mjs > the rules pick the blocks that the words of a need call

#### Scenario: Change it by hand

- **GIVEN** a composed page
- **WHEN** the visitor moves, removes and adds a block
- **THEN** the page follows

Test: tests/assistant.spec.ts > a page composes itself for a need, and the visitor changes it

#### Scenario: A model invents

- **WHEN** a model sends an unknown block, text or HTML
- **THEN** it is left out, and the rules compose the page when too little is left

Test: tests/assistant.spec.ts > the model of the visitor picks the blocks, and never writes the words

Test: scripts/composer.test.mjs > only the blocks that the site can draw are kept

Test: scripts/composer.test.mjs > a small model that adds its own sentences: the blocks are kept, the sentences are not

Test: scripts/composer.test.mjs > a model that writes no page leaves it to the rules

#### Scenario: Share it

- **GIVEN** a page changed by hand
- **WHEN** someone opens its address, or the visitor changes the language
- **THEN** the same blocks are there, in the same order

Test: tests/assistant.spec.ts > a page made for someone keeps its blocks in its link and in the other language

Test: scripts/composer.test.mjs > a link names the blocks, and only those of the site are drawn

#### Scenario: Change the look

- **WHEN** the visitor is on the page
- **THEN** it has the controls of the home page, language included

Test: tests/assistant.spec.ts > a page made for someone keeps its blocks in its link and in the other language

#### Scenario: Asked in the talk

- **WHEN** the visitor asks Symbiose for a page
- **THEN** the page opens and composes itself

Test: tests/assistant.spec.ts > a page composes itself for a need, and the visitor changes it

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
