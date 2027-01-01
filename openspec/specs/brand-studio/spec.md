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

### Requirement: Editor

A person SHALL arrange the drawing by hand or with the keyboard, add a photo, a text, a sign or a shape, and go back. A photo SHALL stay in the browser.

#### Scenario: By hand

- **GIVEN** a photo added on a banner
- **WHEN** the person drags it, pulls a corner and turns the round handle
- **THEN** its place, its size and its rotation follow, each step can be undone, and nothing is sent

Test: tests/brand-editor.spec.ts > the editor: a photo is added, moved, resized and turned by hand, then undone

#### Scenario: By keyboard

- **WHEN** the person uses the arrows, the signs and the brackets on a layer
- **THEN** it moves, resizes and turns, and a layer of the studio that is removed can be shown again

Test: tests/brand-editor.spec.ts > the editor works with the keyboard alone

#### Scenario: Two fingers or one

- **WHEN** a finger touches several layers
- **THEN** it takes the one that is chosen, or the one in front

Test: scripts/studio-editor.test.mjs > a finger takes what is in front, or what is already chosen

#### Scenario: A file that is not a picture

- **WHEN** the person adds a file that cannot be read
- **THEN** a message says it, and the next photo works

Test: tests/brand-editor.spec.ts > a file that is not a picture is refused with a clear message

#### Scenario: The scene in 3D

- **GIVEN** a scene that was turned
- **WHEN** the person takes the SVG
- **THEN** the words are still letters

Test: tests/brand-editor.spec.ts > the scene in 3D turns too, and its banner stays an SVG with real words

#### Scenario: Every sign

- **GIVEN** a sign of the page on a theme
- **WHEN** the person presses Edit
- **THEN** the editor opens this sign on the same background and in the same size, and its SVG is still a vector

Test: tests/brand-editor.spec.ts > every sign of the page wears a theme and opens in the editor

#### Scenario: The background of an icon, and a portrait to cut

- **GIVEN** the icon of the page
- **WHEN** the person chooses a background, opens the editor and pulls an edge of the portrait
- **THEN** the background fills the icon, and only that edge moves

Test: tests/brand-editor.spec.ts > the background fills the icon, and the portrait is cut in the editor

#### Scenario: An edge that is cut

- **GIVEN** a picture that was moved, turned, resized or mirrored
- **WHEN** one of its edges is cut
- **THEN** what is left does not move on the page

Test: scripts/studio-editor.test.mjs > an edge is cut, and what is left does not move

### Requirement: Themes

The studio SHALL offer light and dark themes that let orange and blue stand out, easy to read, each with the background it was made for. Some take the colours of the companies and products of the journey, under a generic name.

#### Scenario: A theme on a drawing

- **WHEN** the person chooses a theme, a background, a text and a photo that fills the picture
- **THEN** the file has them all in the right order, and choosing a colour leaves the theme

Test: tests/brand-editor.spec.ts > a theme and its background dress the drawing, and the SVG keeps what was added

#### Scenario: A colour of the person

- **WHEN** the person chooses any colour as a theme
- **THEN** the words and the button are still easy to read

Test: scripts/studio-editor.test.mjs > any colour makes a theme that is easy to read

#### Scenario: Contrast

- **WHEN** the words and the button are on any colour of their theme
- **THEN** their contrast is at least 4.5

Test: scripts/studio-editor.test.mjs > the words and the button of every theme are easy to read on all its colours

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
