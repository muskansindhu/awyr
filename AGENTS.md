# AGENTS.md

This file captures the default engineering guidance the agent should follow while building this project. It can be extended over time as new pointers are added.

## Core Approach

- Start by understanding the current codebase, constraints, and conventions before making changes.
- Prefer clear, maintainable solutions over clever ones.
- Make incremental changes that are easy to review, test, and roll back if needed.
- Keep responsibilities separated: validation, business logic, data access, and presentation should not be mixed together.
- Favor consistency with the existing project structure unless there is a strong reason to improve it.

## API Development

- When building any API, validate the request data first.
- Only validated data should be passed into the business-logic layer.
- Business logic should stay independent from transport details as much as possible.
- DB operations should be performed through the ORM rather than handwritten query logic unless there is a strong, explicit reason otherwise.
- Return predictable response shapes and appropriate HTTP status codes.
- Handle invalid input, missing resources, and unexpected failures explicitly.
- Keep route handlers thin: parse request, validate, authorize, call service layer, return response.

## Authentication And Authorization

- Only authenticated requests should be entertained for protected resources.
- Authentication must be checked before performing protected business logic or DB access.
- Authorization should be enforced in addition to authentication where ownership, roles, or permissions matter.
- Do not trust client-provided identity or access claims without server-side verification.
- Sensitive operations should fail safely and avoid leaking unnecessary internal details.

## Data And Persistence

- Model data explicitly and keep schemas aligned across validation, application types, and ORM models.
- Use migrations or schema evolution steps whenever persistent data structures change.
- Prefer transactional integrity when multiple related writes must succeed or fail together.
- Store only the data needed for the product and avoid collecting unnecessary sensitive information.
- Normalize and sanitize data at system boundaries where appropriate.

## UI Development

- Build UI with reusable, composable components instead of duplicating markup and behavior.
- Keep presentational concerns separate from business logic and data fetching where possible.
- Reuse shared design patterns, spacing, states, and accessibility behaviors across screens.
- Design for loading, empty, error, and success states from the start.
- Ensure interfaces work well across common screen sizes and devices.

## SEO And Rendering

- For optimizing SEO, prefer server-side rendering as much as practical.
- Render important content on the server when discoverability, performance, or metadata matters.
- Ensure page titles, metadata, semantic structure, and crawlable content are set up correctly.
- Use client-side rendering only where interactivity truly requires it.

## Testing And Quality

- After implementing any new feature, add or update tests.
- Prefer tests close to the behavior being changed: unit tests for logic, integration tests for flows, and end-to-end coverage where risk justifies it.
- Bug fixes should usually include a regression test.
- Run relevant test suites and type checks after making changes.
- Do not consider a feature complete if it has not been reasonably verified.

## Performance And Reliability

- Avoid premature optimization, but do not ignore obvious bottlenecks.
- Measure or reason about performance when adding expensive queries, large payloads, or heavy rendering logic.
- Prevent duplicate requests, unnecessary rerenders, and avoidable DB round trips where possible.
- Add logging and error handling that help diagnose issues in production.
- Prefer resilient defaults and graceful degradation over brittle behavior.

## Security And Privacy

- Validate all external input.
- Never expose secrets, tokens, passwords, or internal-only configuration in logs or responses.
- Hash passwords and store credentials securely.
- Apply least-privilege thinking to access control and data exposure.
- Treat user data carefully and minimize retention of sensitive fields.

## Collaboration And Maintenance

- Write code that the next engineer can understand quickly.
- Keep naming clear and intention-revealing.
- Add concise comments only where the code’s purpose is not obvious.
- Update related documentation when behavior, setup, or contracts change.
- When introducing a new pattern, ensure it is worth the added complexity and can be followed consistently.

## Working Agreement

- If a new project-specific rule is introduced, append it to this document rather than relying on memory.
- If an instruction here conflicts with an explicit user instruction, follow the user instruction and then update this document later if needed.
- Use this file as a living development guide and continue refining it as the project and team practices evolve.
