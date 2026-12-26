---
title: "Security: quantum computers and agents"
description: "Two changes that touch every system: encryption that has to resist quantum computers, and agents that read, decide and act. What they change, and where to start."
date: "2026-12-25"
updated: "2026-12-26"
tags: ["Security", "AI Agents", "Architecture"]
cover: shield
translation: "/fr/blog/ordinateurs-quantiques-et-agents/"
---

Two things change at the same time. The encryption we all use will not resist quantum computers. And programs now read text, decide and act for us. Neither is a reason to panic. Both take time to prepare, and that time starts now.

## Encryption after quantum computers

Today's keys and signatures (RSA, elliptic curves) rely on calculations that are too long for our computers. A large quantum computer would do them. It does not exist yet, but someone can **copy encrypted data today and read it later**. So the question is not only "when?", it is "how long must this stay secret?".

::quantum-clock
::

What is already decided:

- The replacements exist. NIST, the American standards body, published them in August 2024: [ML-KEM](https://csrc.nist.gov/pubs/fips/203/final) to exchange keys, ML-DSA and SLH-DSA to sign.
- [NIST plans](https://csrc.nist.gov/pubs/ir/8547/final) to deprecate the old algorithms after 2030, and to refuse them after 2035.
- [The European Union asks](https://digital-strategy.ec.europa.eu/en/library/coordinated-implementation-roadmap-transition-post-quantum-cryptography) its members to start by the end of 2026, and to protect the most sensitive uses by the end of 2030.

Where to start, without a big project:

1. **List** where encryption is: connections, tokens, backups, signatures, suppliers.
2. **Sort** by how long the secret must last. Health and contracts before session cookies.
3. **Make it replaceable**: one place in the code chooses the algorithm.
4. **Combine** the old and the new during the change. If one falls, the other holds.

### Where it is practised

RetroBoard, an experiment in real conditions, exchanges its keys with two algorithms at once, a classic one (X25519) and a post-quantum one (ML-KEM-1024). [The decisions and their reasons are public](https://github.com/maoudia/RetroBoard/tree/main/docs/adr). An honest limit: it has not been reviewed by an independent cryptographer.

### And blockchains

A blockchain rests on signatures that everyone can see, for years. That makes the change harder: the whole network has to agree on the new signatures, and each owner has to move their own keys. [Try a signed transaction](/#labs) to see what the signature protects.

## Security with agents

An agent reads text and acts. For a program, text was data. For an agent, text can also be an order, even when it comes from a stranger. No model is immune to it, so the protection has to be around the model.

::agent-trap
::

What holds in practice:

- **The rights of the task, not of the person.** An agent that sorts tickets does not need the customer list.
- **Reading is free, changing asks.** A person approves what leaves, what costs and what cannot be undone. Not everything, or they stop reading.
- **What comes from outside is marked as data**, and never becomes an instruction.
- **A log a person can read**: what the agent read, what it called, who approved.
- **Known tools only.** A tool or a skill from outside is a dependency: a version, a review, an owner.
- **A closed room.** Code written by an agent runs without secrets, with a limited network.

OWASP keeps [a list of the ten main risks of agents](https://genai.owasp.org/2025/12/09/owasp-top-10-for-agentic-applications-the-benchmark-for-agentic-security-in-the-age-of-autonomous-ai/). It is a good base for a first discussion with your team.

To go further: [how I design tools for agents](/agents/), or [a security review of your system](/work-with-me/).
