# agent-interface Specification

## Purpose

An agent reads the site and uses it: Markdown, an MCP server over HTTP and the tools of the page (WebMCP).

## Requirements

### Requirement: Markdown on request

The Worker SHALL give the Markdown of a page to whoever prefers it, and the page to everyone else.

#### Scenario: An agent asks

- **WHEN** a request prefers `text/markdown`
- **THEN** the answer is Markdown, and says that it depends on `Accept`

Test: tests/agent-interface.spec.ts > agents get Markdown, tools and old addresses

Test: scripts/agents.test.mjs > a page answers in Markdown when it is asked to

Test: scripts/rules.test.mjs > the Worker: which answer for which request

#### Scenario: A browser asks

- **WHEN** a request prefers HTML, or anything
- **THEN** the answer is the page

Test: scripts/rules.test.mjs > what a browser and an agent accept

### Requirement: Old addresses

An address of the former site SHALL redirect for good.

#### Scenario: Former author page

- **WHEN** a request asks for the page of an author
- **THEN** the answer is a 301

Test: tests/agent-interface.spec.ts > agents get Markdown, tools and old addresses

### Requirement: Previews

A preview SHALL stay out of the search engines.

#### Scenario: Address of a preview

- **WHEN** a page is asked on `workers.dev`
- **THEN** its header says `noindex`, and the one of the site does not

Test: scripts/rules.test.mjs > the Worker: which answer for which request

### Requirement: MCP server

The MCP server SHALL speak the 2026 protocol and the earlier ones, without a session, and refuse what is wrong with a helpful error.

#### Scenario: Discover and use

- **WHEN** a 2026 client lists the tools, searches and reads a page
- **THEN** it gets six tools and the page in Markdown

Test: scripts/agents.test.mjs > 2026 protocol: discover, list, search, read

#### Scenario: Earlier client

- **WHEN** a client starts with `initialize`
- **THEN** the server answers in its version

Test: scripts/agents.test.mjs > earlier protocols: initialize, and errors that help

#### Scenario: Unknown page

- **WHEN** a tool is asked for a page that does not exist
- **THEN** the error names the tool to call first

Test: scripts/agents.test.mjs > earlier protocols: initialize, and errors that help

#### Scenario: Bad request

- **WHEN** a request is too large, is not JSON or has headers that disagree with its body
- **THEN** it is refused with the right status and code

Test: scripts/agents.test.mjs > 2026 protocol: what has to be refused

### Requirement: Discovery

The server card and the catalog SHALL agree with the server.

#### Scenario: Read the card

- **WHEN** an agent reads the card and the catalog
- **THEN** they give the name, the version and the address of the server

Test: scripts/agents.test.mjs > discovery: prompts, server card and catalog agree with the server

### Requirement: Never sent

A tool SHALL prepare a message and never send it.

#### Scenario: Prepare a message

- **WHEN** an agent calls `prepare_intro` with a need
- **THEN** it gets a link to a draft, whose text stays behind the `#` of the address

Test: scripts/agents.test.mjs > new tools: how much AI, and a draft that nobody sends

### Requirement: Tools of the page

The page SHALL lend eleven tools to the agent of the browser, which act in front of the person.

#### Scenario: Explore the map

- **GIVEN** a browser with WebMCP
- **WHEN** the agent explores the map for Kafka and AWS
- **THEN** the map opens with the answer

Test: tests/agent-interface.spec.ts > agents get Markdown, tools and old addresses

#### Scenario: Compose a page

- **GIVEN** a browser with WebMCP
- **WHEN** the agent picks blocks for a need, and one that does not exist
- **THEN** the page shows the blocks that exist, and says who picked them

Test: tests/agent-interface.spec.ts > agents get Markdown, tools and old addresses

#### Scenario: Change the look

- **GIVEN** a browser with WebMCP
- **WHEN** the agent asks for matte at 22:00
- **THEN** the site is matte and dark

Test: tests/agent-interface.spec.ts > agents get Markdown, tools and old addresses

### Requirement: Checker of tools

The checker SHALL find what makes the tools of a server hard to use.

#### Scenario: Wrong hint

- **WHEN** a tool that deletes says that it only reads
- **THEN** the checker says so

Test: scripts/agents.test.mjs > the checker finds what is wrong

Test: scripts/rules.test.mjs > the checker of tools: each limit, and the order of what it says
