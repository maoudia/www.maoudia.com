# ways-of-working Specification

## Purpose

Three ways to work live side by side: craft, boosted and fusion. The need decides which one fits.

## Requirements

### Requirement: Choice from the need

Four answers about a need SHALL give one way of working and its reason.

#### Scenario: Answers change the result

- **GIVEN** a visitor on the page of the software factory
- **WHEN** they change what a mistake costs, then whether somebody can check the result
- **THEN** the way of working goes to fusion, then to craft

Test: tests/ways-of-working.spec.ts > four answers choose a way of working

#### Scenario: Every combination

- **WHEN** each of the sixteen combinations of answers is given
- **THEN** it has one way of working and one reason

Test: scripts/rules.test.mjs > sixteen needs, one way of working each, and a reason

#### Scenario: A person starts

- **WHEN** a way of working is chosen
- **THEN** the need always starts with a person
- **AND** what nobody can check stays with a person

Test: scripts/agents.test.mjs > the way of working follows from four answers

### Requirement: Cycle

Each step of the cycle SHALL say what is done with agents and what was done before them.

#### Scenario: One step, two times

- **GIVEN** a visitor on the article about what AI changes
- **WHEN** they choose the step "Check", then "Before"
- **THEN** the text of the agents gives way to the text of the practice before them

Test: tests/ways-of-working.spec.ts > the cycle: each step says what the person, the agents and the company get

### Requirement: Teams

Teams people already know SHALL show, for each way of working, who is there and what may change.

#### Scenario: From craft to boosted

- **GIVEN** a visitor on the article about teams
- **WHEN** they go from craft to boosted
- **THEN** the same people are there, each with an agent, and the text says what changes

Test: tests/ways-of-working.spec.ts > teams people know: the people stay, the agents find their place

### Requirement: Fusion show

Choosing fusion on the portrait SHALL open its show, which always ends and can always be left.

#### Scenario: Leave with Escape

- **WHEN** the visitor chooses fusion, then presses Escape
- **THEN** the show opens, then closes

Test: tests/ways-of-working.spec.ts > the Fusion show opens, and leaves with Escape

#### Scenario: From the portrait

- **WHEN** the visitor presses "See the fusion" and leaves the show
- **THEN** fusion stays chosen

Test: tests/ways-of-working.spec.ts > the portrait has a button to the fusion from the start, and each language is in the settings

#### Scenario: 3D cannot start

- **GIVEN** a file of the 3D scene that does not load
- **WHEN** the visitor chooses fusion
- **THEN** the show still ends on the portrait and its title

Test: tests/ways-of-working.spec.ts > the Fusion show ends on the portrait, even when its 3D cannot start

### Requirement: 3D of the portrait on a phone

On a touch screen the 3D of the portrait SHALL wait for a first gesture; the photo shows at once.

#### Scenario: First touch

- **GIVEN** a visitor on a phone
- **WHEN** the home page is open and they have not touched it
- **THEN** the 3D is not loaded, and a first touch loads it

Test: tests/ways-of-working.spec.ts > on a phone the 3D of the portrait waits for a first touch

### Requirement: Language in the settings

The settings of the look SHALL also offer the other language.

#### Scenario: To French

- **GIVEN** a visitor on the English home page
- **WHEN** they choose French in the settings
- **THEN** the French home page opens

Test: tests/ways-of-working.spec.ts > the portrait has a button to the fusion from the start, and each language is in the settings
