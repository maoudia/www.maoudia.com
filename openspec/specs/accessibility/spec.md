# accessibility Specification

## Purpose

Every page can be used with a keyboard, a screen reader or a small phone, in every material, day and night.

## Requirements

### Requirement: Conformance

The pages SHALL have no violation that axe can find and SHALL not be wider than the screen, in glass, soft and matte, day and night.

#### Scenario: Each material, day and night

- **GIVEN** a visitor who asks for less motion
- **WHEN** they open the main pages in a material, at 10:00 or at 23:00
- **THEN** axe finds nothing and no page is too wide

Test: tests/accessibility.spec.ts > accessible and no overflow: ${material} at ${hour}:00

### Requirement: Icons explained

Each icon SHALL have a name or words beside it, and each control of the frame SHALL explain itself.

#### Scenario: Mouse and keyboard

- **GIVEN** a computer
- **WHEN** the visitor points at a control of the header, or reaches it with the keyboard
- **THEN** one short sentence says what it does, and Escape hides it

Test: tests/accessibility.spec.ts > each picture of the site explains itself: under the mouse, with the keyboard, and under a long press

#### Scenario: Long press

- **GIVEN** a phone
- **WHEN** the visitor presses a button for long
- **THEN** its sentence is shown and the button is not pressed

Test: tests/accessibility.spec.ts > each picture of the site explains itself: under the mouse, with the keyboard, and under a long press

#### Scenario: Both languages

- **WHEN** the menus and the footer are shown in English or in French
- **THEN** each control has its explanation in this language

Test: tests/accessibility.spec.ts > each control of the menus and of the footer has its explanation

#### Scenario: No icon alone

- **WHEN** a page shows an icon or a picture
- **THEN** it has a name, or words beside it

Test: tests/accessibility.spec.ts > no icon is alone: each one has a name, or words beside it

### Requirement: Small phone

A screen of 320 pixels SHALL cut no text and no control.

#### Scenario: 320 pixels

- **GIVEN** a phone of 320 by 640 pixels
- **WHEN** the visitor opens the main pages
- **THEN** no title, text, button or link goes past the edge

Test: tests/accessibility.spec.ts > a very small phone cuts nothing
