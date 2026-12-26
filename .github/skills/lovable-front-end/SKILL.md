---
name: lovable-front-end
description: Build polished, responsive Lovable.dev-compatible front ends. Use for Lovable prompts, React/Vite UI work, design-system setup, page implementation, responsive QA, and frontend polish.
---

# Lovable Front-End

Use this skill whenever creating or changing a frontend, especially for Lovable, Vite, React, or a static
single-page app.

## Workflow

1. Establish the product purpose, primary action, target audience, and required screens.
2. Inspect the existing stack and components before introducing dependencies.
3. Build a clear visual hierarchy: navigation, hero, primary content, one primary action, and useful empty/loading/error states.
4. Use the project's existing design tokens. If none exist, create CSS variables for color, spacing, typography,
   radius, and shadows.
5. Make layouts responsive from 320px upward. Avoid fixed-width layouts, clipped text, and horizontal page overflow.
6. Preserve accessibility: semantic HTML, keyboard order, visible focus, labels, contrast, and reduced-motion support.
7. Use real copy and meaningful data; never leave placeholder sections in the final UI.
8. Validate with the smallest relevant build/test command and inspect screenshots or rendered routes when available.

## Lovable prompts

Create Lovable prompts with this structure:

```text
Build <feature/page> for <audience>.
Primary goal: <one measurable user action>.
Style: <design direction>, <palette>, <typography>, <motion>.
Required screens/states:
- ...
Interactions:
- ...
Technical constraints:
- Keep existing project structure and components.
- Use <framework/library>.
- Add loading, empty, error, and success states.
- Make desktop and mobile layouts responsive.
Do not:
- Generate mock backend actions or pretend integrations work.
- Add extra pages or dependencies without need.
Acceptance criteria:
- ...
```

## Delivery rules

- Prefer small, reusable components over monolithic page files.
- Use icon libraries already installed; do not add an icon package by default.
- Do not invent analytics, payments, authentication, or external API behavior.
- Use a supplied image or project asset before remote placeholder imagery.
- Keep route and navigation behavior consistent with the existing application.
- Surface unresolved business, legal, or data requirements instead of hiding them.

## References

- [Lovable prompt template](references/lovable-prompt.md)
- [Design system guidance](references/design-system.md)
- [Frontend acceptance checklist](references/build-checklist.md)
