# rooms Specification

## Purpose

The rooms to explore: the radar, the stars of GitHub, the library and the desk.

## Requirements

### Requirement: Radar

The radar SHALL show the note of the technology that is picked.

#### Scenario: Pick an icon

- **GIVEN** a visitor on the radar
- **WHEN** they choose the tools, then Terraform
- **THEN** its note is shown

Test: tests/rooms.spec.ts > the radar shows the note of the icon that is picked

#### Scenario: Close the card on a phone

- **GIVEN** a phone, with a card open
- **WHEN** the visitor presses its button, touches outside or presses Escape
- **THEN** the card leaves

Test: tests/rooms.spec.ts > the card of the radar leaves with its button, a touch outside or Escape

### Requirement: Stars

The projects followed on GitHub SHALL be found by words, theme, subject, year and size.

#### Scenario: Explore

- **GIVEN** the sixteen themes
- **WHEN** the visitor searches, opens a subject, chooses a year, adds filters and clears them
- **THEN** the projects follow each choice and lead to GitHub
- **AND** everything comes back

Test: tests/rooms.spec.ts > the stars: search, theme, subject, year, order, and back to everything

#### Scenario: Both languages

- **WHEN** a search is written with or without accents and capitals
- **THEN** it finds the same projects

Test: scripts/stars.test.mjs > the search looks everywhere, in both languages

#### Scenario: Combined filters

- **WHEN** filters are used alone, then together
- **THEN** each project found passes all of them, in the order that was asked

Test: scripts/rules.test.mjs > the stars: each filter alone, then together, and the order

### Requirement: Data from GitHub

The list SHALL hold only public projects, with values that were checked.

#### Scenario: Unexpected value

- **WHEN** GitHub gives a name, a count, a language or a date with a wrong shape
- **THEN** the reading stops with an error

Test: scripts/stars.test.mjs > an answer from GitHub is checked value by value

#### Scenario: What stays out

- **WHEN** a project is private or has no place here
- **THEN** it is not in the list

Test: scripts/stars.test.mjs > a project finds its theme, and what has no place here stays out

### Requirement: Library

A book SHALL be picked by its subject, with the arrows, or from the list.

#### Scenario: Turn the covers

- **GIVEN** a visitor in the library
- **WHEN** they choose Kotlin and press the arrows
- **THEN** the cover in front changes and stops at the end

Test: tests/rooms.spec.ts > the library: a book can be picked, and the list has every book

### Requirement: Desk

Each object and each software of the desk SHALL say what it is.

#### Scenario: Pick an object

- **GIVEN** a visitor at the desk
- **WHEN** they choose the e-reader, then the password manager
- **THEN** each one is explained

Test: tests/rooms.spec.ts > the desk: each object says what it is, and the software too

### Requirement: Whole window

A scene SHALL take the whole window, answer to its keys and leave with Escape.

#### Scenario: Desk in full screen

- **GIVEN** the desk in the whole window
- **WHEN** the visitor presses the up arrow, then Escape
- **THEN** the desk stands, then goes back into the page

Test: tests/rooms.spec.ts > a scene takes the whole window and shows its keys

### Requirement: Recommendations

The site SHALL show what people wrote about Moncef AOUDIA word for word, with their name, how they worked together and the language of the quote.

#### Scenario: Reading them

- **WHEN** a visitor opens the recommendations
- **THEN** each quote has its author, and says its language

Test: tests/rooms.spec.ts > the recommendations: each quote with its author and its language

### Requirement: A filter to share

The choices of the followed projects SHALL be in the address, and an address SHALL open on its choices.

#### Scenario: Shared address

- **GIVEN** an address with a theme, a size and an order
- **WHEN** a visitor opens it, then changes a choice
- **THEN** the page shows those choices, and the address follows

Test: tests/rooms.spec.ts > the stars: a filter has its own address
