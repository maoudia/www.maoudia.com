# brand-studio Specification

## Purpose

The brand page: a studio for banners and icons, and signs to download in real sizes.

## Requirements

### Requirement: Headline

The words a person writes SHALL stay when the scene changes.

#### Scenario: New scene

- **GIVEN** a headline written by the visitor
- **WHEN** they choose another scene, then ask for its words
- **THEN** the headline stays, then gives way to the words of the scene

Test: tests/brand-studio.spec.ts > the studio: a person writes the headline, and a new scene keeps it

### Requirement: Downloads of the studio

The studio SHALL give vectors with real text, and a ZIP with every size of an app.

#### Scenario: Banner in SVG

- **WHEN** the visitor downloads a banner in SVG
- **THEN** its words are text, with their typeface inside

Test: tests/brand-studio.spec.ts > the studio draws MAIDAF, as a vector too, and the ZIP holds every size

#### Scenario: Icons of a platform

- **WHEN** the visitor asks for the icons of the iPhone, then of all the platforms
- **THEN** the first ZIP has only iOS, the second has iOS, Android, the web and Windows

Test: tests/brand-studio.spec.ts > the studio draws MAIDAF, as a vector too, and the ZIP holds every size

#### Scenario: Sizes that the tools read

- **WHEN** the icons are listed for a platform
- **THEN** their names and sizes are the ones its tools ask for

Test: scripts/studio.test.mjs > the icons of an app have the names and the sizes that each tool reads

#### Scenario: A ZIP for real tools

- **GIVEN** files with accents in their names
- **WHEN** they are put in a ZIP
- **THEN** another tool opens it and finds them whole

Test: scripts/rules.test.mjs > a ZIP that a real tool opens, with names in any language

### Requirement: Material

The controls of the studio SHALL wear the material that is chosen in it, without changing the site.

#### Scenario: Three materials

- **GIVEN** a site in matte
- **WHEN** the visitor chooses glass, soft and matte in the studio
- **THEN** the buttons and the dials look different each time, and the site stays matte

Test: tests/brand-studio.spec.ts > in the studio, the buttons and the dials wear the material that is chosen

### Requirement: Signs

A sign SHALL be downloaded with the background, the width and the file that are chosen.

#### Scenario: The two rings

- **GIVEN** the ink background and a width of 256
- **WHEN** the visitor downloads the sign in SVG, then in PNG
- **THEN** both have this background or width, and their names say it

Test: tests/brand-studio.spec.ts > a sign of the brand is downloaded with the chosen background, width and file

#### Scenario: No background

- **GIVEN** a sign without a background
- **WHEN** the visitor opens the list of files
- **THEN** JPG is not offered

Test: tests/brand-studio.spec.ts > a sign of the brand is downloaded with the chosen background, width and file

#### Scenario: Larger than the page

- **WHEN** the visitor asks for Symbiose at a width of 2048
- **THEN** the picture is really 2048 pixels wide

Test: tests/brand-studio.spec.ts > Symbiose is downloaded larger than its picture on the page
