# Documentation

Everything that governs how markdown-lens is built. Written to be read by someone — human or AI — arriving with no context.

## Start here

| If you want to…                       | Read                                                                                             |
| ------------------------------------- | ------------------------------------------------------------------------------------------------ |
| Understand what this is and why       | [`vision.md`](vision.md)                                                                         |
| Know what is being built next         | [`../ROADMAP.md`](../ROADMAP.md)                                                                 |
| Understand the codebase structure     | [`architecture/overview.md`](architecture/overview.md)                                           |
| Know why something was built this way | [`architecture/decisions/`](architecture/decisions/README.md)                                    |
| Contribute code                       | [`../CLAUDE.md`](../CLAUDE.md) then [`standards/code-standards.md`](standards/code-standards.md) |
| Work on this with an AI assistant     | [`governance/ai-workflow.md`](governance/ai-workflow.md)                                         |

## Map

```
docs/
├── vision.md                     What the product is, and is not
├── architecture/
│   ├── overview.md               Layers, directories, pipeline, ports
│   ├── ports-and-adapters.md     The platform boundary in detail
│   └── decisions/                ADRs — every binding technical choice
├── phases/                       One document per roadmap phase
├── specs/                        Feature specifications
├── standards/
│   ├── code-standards.md         Naming, TypeScript, functions, errors
│   ├── scss-and-components.md    Tokens, mobile-first, componentisation
│   ├── testing.md                Test strategy and the fixture corpus
│   ├── definition-of-done.md     The merge checklist
│   ├── security.md               Threat model and sanitisation policy
│   └── glossary.md               The project's vocabulary
└── governance/
    ├── ai-workflow.md            How AI assistance is used and verified
    └── risks.md                  Risk register
```

## How these documents relate

```
  vision.md          defines what success means
       |
   ROADMAP.md        divides it into phases with exit criteria
       |
  phases/*.md        detail one phase each
       |
  specs/*.md         detail one feature each
       |
  decisions/*.md     record the choices made along the way
       |
  standards/*.md     constrain how any of it may be implemented
       |
    CLAUDE.md        binds every contributor to all of the above
```

## Rules

1. **Documentation changes in the same pull request as the code it describes.** Documentation updated later is documentation that is wrong in between.
2. **Accepted ADRs are immutable.** Supersede them; do not edit their reasoning.
3. **Unverified claims are marked**, in prose as in code ([CLAUDE.md §7](../CLAUDE.md#7-the-uncertainty-protocol)).
4. **English throughout**, matching the code.
