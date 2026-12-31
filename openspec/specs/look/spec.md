# look Specification

## Purpose

The visitor chooses how the site looks: a material, its variant and the time of the day.

## Requirements

### Requirement: Dials

The material and the time SHALL change the whole site, in every page and on the next visit.

#### Scenario: Soft, at night

- **GIVEN** the first visit, in glass and by day
- **WHEN** the visitor chooses soft and turns the time to the night
- **THEN** the page is soft and dark, also after it opens again
- **AND** the other pages are too, in both languages

Test: tests/look.spec.ts > the dials change the whole site, and it remembers

### Requirement: One dial per material

Each material SHALL have a dial that goes through its own variants, and SHALL keep the variant chosen for it.

#### Scenario: Back to a material

- **GIVEN** the matte dial turned to ink
- **WHEN** the visitor takes glass, then matte again
- **THEN** matte comes back in ink

Test: tests/look.spec.ts > each material has its variants, and only Symbiose changes everything

### Requirement: Variants

A variant or a surprise SHALL stay in the material that was chosen. Only Symbiose SHALL change the material, with a way back.

#### Scenario: Surprise in the dials

- **GIVEN** the matte material and its ink variant
- **WHEN** the visitor asks the dials for a surprise three times
- **THEN** the material is still matte

Test: tests/look.spec.ts > each material has its variants, and only Symbiose changes everything

#### Scenario: Surprise from Symbiose

- **GIVEN** the matte material
- **WHEN** the visitor asks Symbiose for a surprise, then takes it back
- **THEN** the material changes, then is matte again

Test: tests/look.spec.ts > each material has its variants, and only Symbiose changes everything
