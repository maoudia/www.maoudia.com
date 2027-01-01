# navigation Specification

## Purpose

Every page can be reached and read: from the menu, from an old habit, without JavaScript, without a network.

## Requirements

### Requirement: Pages of the sitemap

Every page of the sitemap SHALL open in its language, with one main title and nothing wider than the screen.

#### Scenario: Any page

- **WHEN** a visitor opens an address of the sitemap
- **THEN** the page answers with one `h1`, in the language of its address
- **AND** it is not wider than the screen, and none of its pictures is broken

Test: tests/pages.spec.ts > ${path} opens

### Requirement: Reading without JavaScript

The content of a page SHALL be in its HTML.

#### Scenario: No JavaScript

- **GIVEN** a browser with JavaScript off
- **WHEN** the visitor opens the home page, the experience or an article
- **THEN** the title and the text are there

Test: tests/pages.spec.ts > ${path} can be read

### Requirement: Language of the home page

The English home page SHALL give way to the French one for a browser that prefers French, unless the visitor chose a language. Every other address SHALL open in its own language. The choice stays in the browser.

#### Scenario: French browser

- **GIVEN** a browser that prefers French
- **WHEN** it opens the home page
- **THEN** the French home page is there

Test: tests/navigation.spec.ts > the home page opens in French, until the visitor chooses English

#### Scenario: Chosen language

- **GIVEN** a visitor who chose English with the language switch
- **WHEN** they come back to the home page
- **THEN** it stays in English

Test: tests/navigation.spec.ts > the home page opens in French, until the visitor chooses English

#### Scenario: Same page in the other language

- **GIVEN** a visitor on a page they loaded directly
- **WHEN** they choose the other language
- **THEN** the same page opens in that language

Test: tests/navigation.spec.ts > a page loaded directly leads to the same page in the other language

### Requirement: Parts of the home page

Each part of the home page SHALL have its own address, reachable from a list and from its title.

#### Scenario: Share a part

- **GIVEN** a visitor on the home page
- **WHEN** they pick a part in the list, or press its title
- **THEN** the part is shown, and its address is in the bar

Test: tests/navigation.spec.ts > each part of the home page has its own address

### Requirement: Short home page

The home page SHALL hold eight parts at most after its first screen. Methods and opinions are articles.

#### Scenario: Count the parts

- **WHEN** a visitor reads the list of the parts
- **THEN** it has eight entries at most

Test: tests/navigation.spec.ts > each part of the home page has its own address

### Requirement: Menu and first choices

The menu SHALL lead to the rooms, and the home page SHALL answer a situation and give each agent its command.

#### Scenario: From the home page

- **GIVEN** a visitor on the home page
- **WHEN** they open the menu for them and choose the tech radar
- **THEN** the radar opens

Test: tests/navigation.spec.ts > the menu opens the rooms, a situation gets an answer, and each agent gets its command

#### Scenario: A situation

- **GIVEN** a visitor on the home page
- **WHEN** they choose "An old system slows us down"
- **THEN** the service that answers it is shown

Test: tests/navigation.spec.ts > the menu opens the rooms, a situation gets an answer, and each agent gets its command

#### Scenario: A command for each agent

- **GIVEN** a visitor on the home page
- **WHEN** they choose Codex among the agents
- **THEN** the command that connects it to the site is shown

Test: tests/navigation.spec.ts > the menu opens the rooms, a situation gets an answer, and each agent gets its command

### Requirement: Back to the top

A long page SHALL offer a button to its top, which stays where the visitor puts it.

#### Scenario: Drag the button

- **GIVEN** a visitor far down a page, with the button on the right
- **WHEN** they drag it to the left
- **THEN** it stands on the left edge, and the page does not move
- **AND** it is still there on the next visit

Test: tests/navigation.spec.ts > the button to the top stands on the right, and stays where a person drags it

#### Scenario: Press the button

- **GIVEN** a visitor far down a page
- **WHEN** they press the button
- **THEN** the page goes back to its top

Test: tests/navigation.spec.ts > the button to the top stands on the right, and stays where a person drags it

### Requirement: Without a network

A page already read SHALL open without a network.

#### Scenario: Page already read

- **GIVEN** a page that was read, and no network
- **WHEN** the visitor opens it again
- **THEN** it is there

Test: tests/navigation.spec.ts > a page already read opens without a network, and an unknown one says so

#### Scenario: Unknown page

- **GIVEN** no network
- **WHEN** the visitor opens a page they never read
- **THEN** a page says that the network is missing

Test: tests/navigation.spec.ts > a page already read opens without a network, and an unknown one says so

### Requirement: Missing page

An address that does not exist SHALL say so in the language of the address, and offer ways out.

#### Scenario: Wrong address

- **GIVEN** a visitor on a French address that does not exist
- **WHEN** they touch Symbiose, then choose "Parcours"
- **THEN** Symbiose says that the page is not here
- **AND** the career opens in French

Test: tests/navigation.spec.ts > a missing page has a light to search with, and ways out
