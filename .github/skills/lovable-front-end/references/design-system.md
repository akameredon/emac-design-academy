# Design system guidance

Create a small semantic token system instead of component-specific hard-coded values.

```css
:root {
  --color-bg: #ffffff;
  --color-surface: #f7f7f4;
  --color-text: #171717;
  --color-muted: #686868;
  --color-primary: #2563eb;
  --color-danger: #dc2626;
  --space-1: 0.25rem;
  --space-2: 0.5rem;
  --space-3: 0.75rem;
  --space-4: 1rem;
  --space-6: 1.5rem;
  --space-8: 2rem;
  --radius-sm: 0.5rem;
  --radius-md: 0.875rem;
  --radius-lg: 1.25rem;
  --shadow-sm: 0 1px 2px rgb(0 0 0 / 8%);
  --shadow-md: 0 12px 32px rgb(0 0 0 / 12%);
}
```

Rules:

- Use one primary action per view.
- Use muted text for hierarchy, never for essential meaning.
- Keep touch targets at least 44px.
- Preserve contrast and focus indicators.
- Use 8-point spacing as a default, with 4-point spacing for tight layouts.
- Add `@media (prefers-reduced-motion: reduce)`.
