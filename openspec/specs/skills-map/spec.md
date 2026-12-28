# skills-map Specification

## Purpose

The mind: a brain where each skill and each strength is linked to the roles that prove it.

## Requirements

### Requirement: Proof

The map SHALL link only what a role proves.

#### Scenario: Built from the roles

- **WHEN** the map is built from the roles
- **THEN** each skill and each strength is linked to the roles that hold it

Test: scripts/agents.test.mjs > the mind links only what a role proves

#### Scenario: Same drawing

- **WHEN** the map is built twice from the same roles
- **THEN** both are the same

Test: scripts/rules.test.mjs > the mind: who is linked to whom, and always the same drawing

### Requirement: Need

A need written in plain words SHALL light what answers it and say what is missing.

#### Scenario: Kafka and AWS

- **GIVEN** a visitor on the map
- **WHEN** they ask for Kafka events and AWS
- **THEN** the answer speaks of both

Test: tests/skills-map.spec.ts > the mind lights the neurons of a need

#### Scenario: Missing skill

- **GIVEN** roles without AWS
- **WHEN** the need asks for it
- **THEN** it is listed as missing

Test: scripts/agents.test.mjs > the mind links only what a role proves

### Requirement: View

The map SHALL have a lobe to choose, a zoom and a full screen that Escape leaves.

#### Scenario: Handle the map

- **GIVEN** a visitor on the map
- **WHEN** they choose the people, zoom in, take the whole window and press Escape
- **THEN** the strengths are listed, the zoom is at 150%, the map fills the window and then comes back

Test: tests/skills-map.spec.ts > the mind zooms, takes the whole window and comes back
