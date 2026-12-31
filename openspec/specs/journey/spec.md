# journey Specification

## Purpose

The career is played: a road, four systems and a factory. The rules work without WebGL.

## Requirements

### Requirement: Road

The road SHALL be playable to its end, where the visitor can write.

#### Scenario: To the end

- **GIVEN** a visitor who asks for less motion, on the road
- **WHEN** they jump to a stop, go on and open the gate
- **THEN** the role of the stop is told, and agents join them
- **AND** the road ends on a link to the contact page

Test: tests/journey.spec.ts > the journey can be played to the end

### Requirement: Systems

Each system SHALL show the effect of a choice that a client knows.

#### Scenario: Price

- **WHEN** the visitor lowers a price as far as it goes
- **THEN** a loss is shown

Test: tests/journey.spec.ts > the systems: a price shows its profit, a payment is taken once, a false transaction is refused, an order changes owner

#### Scenario: Payment

- **GIVEN** a payment system
- **WHEN** the visitor clicks twice
- **THEN** the customer pays once

Test: tests/journey.spec.ts > the systems: a price shows its profit, a payment is taken once, a false transaction is refused, an order changes owner

#### Scenario: Transaction

- **GIVEN** a signed transaction
- **WHEN** the visitor changes its amount
- **THEN** it is refused, and an honest one is accepted

Test: tests/journey.spec.ts > the systems: a price shows its profit, a payment is taken once, a false transaction is refused, an order changes owner

#### Scenario: Order

- **GIVEN** an order at the till
- **WHEN** one item leaves the shelf
- **THEN** the stock is one less

Test: tests/journey.spec.ts > the systems: a price shows its profit, a payment is taken once, a false transaction is refused, an order changes owner

### Requirement: Factory

The factory SHALL turn a need and a rule into a small app that follows them.

#### Scenario: Split a bill

- **GIVEN** the need "Split a bill" and the rule "Round up"
- **WHEN** the visitor ships the app and changes the total
- **THEN** the app gives the new share, rounded up

Test: tests/journey.spec.ts > the factory: a need becomes an app that follows the specification

#### Scenario: Nothing is lost

- **WHEN** any bill is split between any number of people
- **THEN** the shares add up to the bill and its tip

Test: scripts/rules.test.mjs > a bill: for any amount, any number of people, nothing is lost

Test: scripts/mini.test.mjs > a bill is always paid in full, whatever the rule

#### Scenario: Draw a name

- **GIVEN** a rule that never picks the same person twice
- **WHEN** a name is drawn
- **THEN** it is not the last one, unless there is only one person

Test: scripts/mini.test.mjs > the draw never repeats a name when asked, and works with one person

### Requirement: The career on paper

Printed, the career SHALL read as a CV: the name and ways to write first, black on white, without the furniture of the screen.

#### Scenario: Print

- **WHEN** a visitor prints the career
- **THEN** it starts with the name and the ways to write
- **AND** the menu, the tags and the table of contents are not on the paper

Test: tests/journey.spec.ts > the printed career is a CV: who to write to, and no screen furniture
