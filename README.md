# OMKARVERSE: SAHYADRI — RAIGAD FORT

**Rooted in Heritage. Driven by Curiosity. Built for the Future.**

An immersive portfolio world whose defining historical setting is Raigad Fort, Maharashtra. The experience combines a research-led interpretation of Raigad's documented landmarks with clearly fictional portfolio installations. It is not a surveyed reconstruction or a historical simulation.

## Current milestone: playable entrance prototype

- Next.js App Router, React and TypeScript
- Three.js through React Three Fiber and Drei
- Cinematic Raigad Fort-inspired entrance prototype; its current gateway, bastions and terrain remain procedural greybox elements and are not yet verified architectural reconstructions
- Procedural horse prototype with idle movement and animated legs
- Third-person follow camera
- Keyboard riding controls: **W / A / S / D** or arrow keys to ride and steer, **Shift** to gallop, **J** to jump, **Space** to brake, **R** to reset, **E** to interact
- Desktop camera orbit by dragging the right side of the scene; mouse wheel zooms the follow camera
- Touch controls for mobile browsers, including a virtual joystick, hold-to-gallop, hold-to-stop and camera orbit/zoom
- Gamepad support: left stick to ride, right stick to orbit, A to interact, LB to jump, X to gallop, B to stop and Y to reset
- **M** opens the illustrative world map and discovery tracker; ride close to landmarks to record discoveries
- **?** opens the in-world control guide; **Escape** closes overlays
- Adaptive graphics quality, zone-responsive procedural ambience and adjustable sound volume
- Three project strongholds for ProxyAI, Smart Village Management System and Interview Coach; ride close to a landmark and press **E** or use the on-screen prompt to open its case study
- Dedicated Projects archive, individual case-study routes, About, Journey and Contact pages
- Responsive mobile navigation, keyboard skip link and WebGL fallback message
- Responsive landing page, keyboard-accessible project dialog and reduced-motion CSS handling

The horse and architecture are currently procedural prototypes. They are not final production assets. The interaction model takes inspiration from exploratory 3D portfolio experiences such as Bruno Simon’s portfolio, while retaining original OMKARVERSE world design, horse character, navigation and visual identity. The in-world map is an illustrative portfolio route, not a surveyed map of Raigad Fort. The terrain is a generated mesh, not a surveyed or historically accurate landscape. Horse movement now samples the procedural terrain height and smoothly adjusts the rider's vertical position. This is basic height-following, not a full physics simulation; robust collision handling, gamepad support and full animation rigs remain future work.

See `docs/research/raigad-reference-register.md` and `docs/sahyadri-fort-environment-production-spec.md` for the research baseline and production acceptance rules.

## Run locally

Requirements: Node.js 20.9+ and npm.

```bash
npm install
npm run dev
```

Open http://localhost:3000.

Type-check with:

```bash
npm run typecheck
```

## Roadmap

1. **Foundation and playable entrance** — current milestone; establish the world, movement, camera and first project interaction.
2. **Horse production asset** — replace the procedural model with a properly rigged, detailed horse and authored gait animations.
3. **Raigad Fort production** — research the Maha Darwaja approach, Raj Darbar and Nagarkhana Darwaja, Gangasagar Lake, Hirkani Buruj and other documented precincts; then build evidence-led architecture, terrain and trails.
4. **Project strongholds** — create verified case studies for ProxyAI, Smart Village Management System and Interview Coach.
5. **Engineering workshop and journey** — present skills, learning milestones and verified achievements.
6. **Cultural village and final horizon** — add researched Maharashtrian architectural and cultural details, About, resume and contact.
7. **Polish and release** — production horse model and gait clips, audio, accessibility, adaptive quality, performance profiling, SEO and WebGL fallback.

## Visual language

- Fort sandstone: `#B58A60`
- Saffron: `#E87522`
- Antique gold: `#C7A15B`
- Forest green: `#294737`
- Deep fort green: `#172D25`
- Parchment: `#E9DDC7`

English is the primary interface language, with Marathi names and cultural details added only after verification.

## Accuracy, licensing and portfolio integrity

Raigad-specific architecture and Marathi text must be researched and checked against official and scholarly references before publication. The current world coordinates and procedural structures are fictional prototypes. Do not invent historical claims or imply that fictional world geography is an exact historical map. Use original, properly licensed or public-domain assets and audio.

Project descriptions, current status, technologies, screenshots, metrics and achievements must be verified before being presented as facts.

## License

MIT. Third-party assets and dependencies remain subject to their own licenses.
