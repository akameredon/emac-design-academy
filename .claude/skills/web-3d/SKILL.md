---
name: web-3d
description: Build accessible, performant browser 3D experiences for this React 19 and Vite project with Three.js and React Three Fiber.
---

# Web 3D for eMac Academy

Use this skill when adding a 3D scene, interactive product mockup or spatial learning activity to the React app.

## Project stack

- Use Three.js with React Three Fiber 9 and Drei 10; this project uses React 19.
- Keep scene components in `src/gamified/` and use TypeScript types from the installed packages.
- Use the existing Tailwind/CSS tokens and visual direction. Do not add another application or router for a scene.

## Implementation requirements

- Keep important lesson content and controls in semantic DOM; a canvas cannot be the only way to understand or operate the experience.
- Provide a loading/error or static fallback when WebGL is unavailable and avoid making the main lesson depend on GPU support.
- Respect `prefers-reduced-motion`; avoid perpetual animation unless it is paused or reduced for users who request less motion.
- Keep pointer and keyboard interactions equivalent, label controls, preserve visible focus, and make the scene usable on narrow screens.
- Lazy-load substantial 3D scenes where practical. Limit draw calls, large textures and geometry; dispose of resources that the component owns.
- Do not execute code or load assets supplied by a model or learner. Treat imported 3D files as untrusted input.
- Test the normal Vite build and the Node test suite after changing app code.

## References

- https://threejs.org/manual/
- https://threejs.org/docs/
- https://r3f.docs.pmnd.rs/
- https://github.com/pmndrs/drei
