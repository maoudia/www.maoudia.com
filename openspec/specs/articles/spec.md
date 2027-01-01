# articles Specification

## Purpose

An article explains a real problem, with code, drawings and small simulations a reader can handle.

## Requirements

### Requirement: Code in versions

Code that changes SHALL show one version at a time.

#### Scenario: Next version

- **GIVEN** an article with two versions of the same code
- **WHEN** the reader chooses the second one
- **THEN** it is shown and the first one leaves

Test: tests/articles.spec.ts > code moves from one version to the next

### Requirement: Diagrams

A Mermaid block SHALL be drawn as a diagram, with zoom, full screen and its source.

#### Scenario: Handle a diagram

- **GIVEN** an article with a diagram
- **WHEN** the reader zooms, takes the whole window, leaves with Escape and asks for the source
- **THEN** each one works

Test: tests/articles.spec.ts > Mermaid blocks become diagrams

#### Scenario: Pictures of the blocks

- **WHEN** a block of a diagram names a product or an idea
- **THEN** it shows its logo or its icon

Test: scripts/diagram-pictures.test.mjs > each block of the diagrams of the site has its picture

### Requirement: Contents on a phone

On a small screen, the contents of an article SHALL stay at its start and never cover the text.

#### Scenario: Read on a phone

- **GIVEN** an article with contents, on a phone
- **WHEN** the reader goes down the text
- **THEN** the contents leave the screen with the start of the article

Test: tests/articles.spec.ts > the contents of an article do not follow a reader on a phone

### Requirement: Folders

A tree of files drawn in text SHALL become folders and files, and other text SHALL stay as it is.

#### Scenario: Drawn tree

- **WHEN** a block of an article holds a tree
- **THEN** its folders and files are read, and a command with its output is not taken for a tree

Test: scripts/file-tree.test.mjs > a drawn tree becomes folders and files

Test: scripts/rules.test.mjs > a tree: folders, notes, and what is not a tree

### Requirement: Colours of a text

Painting a configuration or a command SHALL never change its text.

#### Scenario: Any text

- **WHEN** any text is painted
- **THEN** its characters come back whole

Test: scripts/rules.test.mjs > colours: any text comes back whole, and marks stay in their place

### Requirement: Simulations of risk

The article on quantum computers and agents SHALL let the reader change the risk.

#### Scenario: Shorter secret

- **GIVEN** data that must stay secret for too long
- **WHEN** the reader brings the duration to its minimum
- **THEN** the data is in time

Test: tests/articles.spec.ts > security: a longer secret is at risk, and one right less stops the trap

#### Scenario: A person approves

- **GIVEN** an agent whose list can leave
- **WHEN** the reader asks a person to approve each message that leaves
- **THEN** the list stays home

Test: tests/articles.spec.ts > security: a longer secret is at risk, and one right less stops the trap

### Requirement: Pictures in the feed

Each article of an RSS feed SHALL carry a picture: its own banner, or the banner of the site.

#### Scenario: A feed reader

- **WHEN** a reader opens the feed
- **THEN** each article has a picture it can show, with its size

Test: tests/articles.spec.ts > the feed gives each article its banner, and the banner of the site without one
