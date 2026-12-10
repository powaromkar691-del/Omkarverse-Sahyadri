<div align="center">

# OMKARVERSE: RAIGAD

### An interactive digital heritage experience of Raigad Fort, Maharashtra

<p>
  <a href="https://omkarverse-sahyadri.onrender.com/"><img src="https://img.shields.io/badge/LIVE_EXPERIENCE-Visit_OMKARVERSE-8B5E3C?style=for-the-badge&logo=googlechrome&logoColor=white" alt="Live experience" /></a>
  <a href="https://github.com/powaromkar691-del/Omkarverse-Sahyadri/actions"><img src="https://img.shields.io/badge/CI-GitHub_Actions-2088FF?style=for-the-badge&logo=githubactions&logoColor=white" alt="GitHub Actions" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-2F855A?style=for-the-badge" alt="MIT License" /></a>
</p>

<p>
  <strong>Explore the fort. Understand its history. Experience the landscape.</strong>
</p>

[Live Website](https://omkarverse-sahyadri.onrender.com/) ·
[Source Code](https://github.com/powaromkar691-del/Omkarverse-Sahyadri) ·
[Report an Issue](https://github.com/powaromkar691-del/Omkarverse-Sahyadri/issues)

</div>

---

## Overview

**OMKARVERSE: RAIGAD** is a browser-based, interactive 3D interpretation of **Raigad Fort**, the historic hill fort associated with Chhatrapati Shivaji Maharaj and the Maratha kingdom.

The project aims to make the fort's landscape, architecture, heritage and visitor landmarks explorable through a real-time 3D environment. Rather than presenting Raigad as a conventional gallery or static information page, the experience brings together a navigable world, landmark discovery, contextual heritage information and environmental animation.

The project is being developed as a digital heritage and tourism experience. It is not an official government or Archaeological Survey of India product.

## Live experience

<div align="center">

### [Open OMKARVERSE: RAIGAD ↗](https://omkarverse-sahyadri.onrender.com/)

Explore the currently deployed experience on the web.

</div>

> **Project status:** The current application is a working, evolving 3D prototype. The environment and landmark content are interpretive and should not be treated as a surveyed digital twin or an exact archaeological reconstruction.

## Experience highlights

### Interactive 3D environment
- Real-time 3D scene built with Three.js and React Three Fiber.
- Third-person exploration foundation with physics-backed movement.
- Raigad-focused environment composition, terrain and fort elements.
- Adaptive rendering profiles intended to balance visual quality and performance across devices.

### Fort landmarks and discovery
The experience includes a visitor-oriented set of thirteen Raigad landmark destinations:

1. Maha Darwaja
2. Raj Sabha and Simhasana precinct
3. Nagarkhana Darwaja
4. Bazar Peth
5. Gangasagar
6. Jagdishwar Temple
7. Chhatrapati Shivaji Maharaj Samadhi
8. Hirkani Buruj
9. Takmak Tok
10. Palkhi Darwaja
11. Meena Darwaja
12. Hatti Talav
13. Ashtapradhan Wada

Landmark guides are designed to explain architectural features, historical context and field observations. The experience also includes an **About Raigad** dossier with a historical timeline and contextual information.

### Living environment
The current scene includes a growing set of lightweight environmental effects:
- Animated water surfaces and ripple details.
- Flickering mashal flames and local emissive lighting.
- Wind movement in selected tree groves.
- Animated bird movement.
- Existing flag, cloud, weather and day/night scene systems.
- Horse and rider movement.

These systems are being expanded incrementally. Not every object or environmental element is animated yet.

### Performance-conscious rendering
- Instanced repeated environment elements where appropriate.
- Adaptive device graphics profiles and render resolution.
- Simplified terrain collision.
- Optional renderer diagnostics through `?diagnostics=1`.
- A roadmap for terrain streaming, level of detail, asset compression and frame-time profiling.

## Technology

| Area | Technology |
|---|---|
| Application framework | Next.js 15, React 19 |
| Language | TypeScript |
| 3D rendering | Three.js, React Three Fiber |
| 3D helpers | React Three Drei |
| Physics | Rapier via `@react-three/rapier` |
| Animation | GSAP, Framer Motion, scene-level animation |
| State management | Zustand |
| Styling | Tailwind CSS |
| Deployment | Render |
| Quality checks | TypeScript, asset validation, Next.js production build |

## Architecture at a glance

The application combines a Next.js web application with a client-side real-time 3D scene.

- **Application layer:** routes, page shell, loading and visitor interface.
- **Experience layer:** the React Three Fiber canvas, camera, input and scene orchestration.
- **World layer:** terrain, fort structures, vegetation, water, atmosphere and props.
- **Interaction layer:** movement, landmark discovery, map and contextual information panels.
- **Asset layer:** GLB models, textures, HDR environment maps and generated scene assets.
- **Quality layer:** asset validation, TypeScript checks, production compilation and optional runtime diagnostics.

The 3D scene is designed to remain independent of any per-frame database dependency. Static assets and local guide content are sufficient for the current experience. A CMS or database may be considered later if content editors need to manage multilingual heritage information, visitor notices or events without a code deployment.

## Local development

### Prerequisites
- Node.js **20.9 or newer**
- npm
- A browser with WebGL support

### Setup

```bash
git clone https://github.com/powaromkar691-del/Omkarverse-Sahyadri.git
cd Omkarverse-Sahyadri
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Available scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start the local Next.js development server |
| `npm run build` | Create the production build |
| `npm run start` | Serve the production build locally |
| `npm run typecheck` | Run the TypeScript compiler without emitting files |
| `npm run assets:check` | Validate the repository's asset manifest and required assets |
| `npm run lint` | Run the configured Next.js lint command |

For a production validation pass:

```bash
npm run assets:check
npm run typecheck
npm run build
```

## Performance engineering principles

Real-time 3D performance is treated as an engineering requirement, not a final visual polish task.

The development strategy includes:

1. **Frame-time profiling:** measure CPU and GPU frame time under repeatable camera, viewport and quality settings.
2. **Draw-call control:** instance repeated trees, masonry, lamps and props; batch compatible materials.
3. **Level of detail:** use distance-based geometry and material detail for terrain, architecture and vegetation.
4. **Progressive loading:** prioritise the initial visitor area and load additional precincts as needed.
5. **Texture and geometry optimisation:** evaluate KTX2/Basis texture compression and Meshopt/Draco geometry compression.
6. **Lighting budgets:** bake static lighting where practical and reserve dynamic shadows for nearby focal objects.
7. **Adaptive quality:** adjust render scale, shadows, foliage density and post-processing based on measured device performance.
8. **Resource lifecycle:** dispose unused GPU resources and avoid unnecessary allocations or React state updates in frame loops.

Performance targets will be established through repeatable device testing. No universal frame-rate guarantee is implied; results depend on the browser, GPU, CPU, display resolution and scene complexity.

## Heritage research and accuracy

The project distinguishes between:
- **Documented historical context** supported by cited sources.
- **Oral traditions and local narratives**, labelled as such.
- **Interpretive 3D reconstruction**, used where detailed surveyed geometry is not available.

The current terrain, landmark placement and architectural geometry are not a photogrammetric reconstruction and are not yet calibrated against a complete authoritative survey dataset. Further work requires reliable topographic/elevation data, site plans, archaeological records and appropriately licensed visual references.

### Research references
- [Raigad District Administration — Forts in Raigad District](https://raigad.gov.in/en/tourist-place/forts-in-raigad/)
- [Maharashtra Tourism — Forts leaflet](https://maharashtratourism.gov.in/wp-content/uploads/2024/08/MH-Leaflet-Forts-Slides.pdf)
- [Ministry of Culture / ASI — Conservation and excavation update](https://www.pib.gov.in/Pressreleaseshare.aspx?PRID=2086005&lang=2&reg=48)
- [Zilla Parishad Raigad — Fort photo gallery](https://zpraigad.gov.in/en/gallery/photos/)

These references provide research context; they do not certify the accuracy of the current 3D scene.

## Roadmap

The project is being developed in staged releases:

- [x] Establish the Next.js and real-time 3D application foundation.
- [x] Build the initial Raigad visitor environment and landmark discovery structure.
- [x] Add the About Raigad historical dossier and expanded guides for thirteen landmarks.
- [x] Add initial environmental animation systems for water, fire, selected vegetation and birds.
- [x] Deploy the application to a public Render URL.
- [ ] Complete a full desktop and mobile browser QA pass.
- [ ] Remove remaining legacy journey-themed scene elements and make every visitor route consistently Raigad-focused.
- [ ] Improve terrain fidelity, elevation transitions, basalt formations and atmospheric depth.
- [ ] Expand fort architecture and connect precincts with coherent paths and spatial relationships.
- [ ] Extend environmental animation with performance-aware wind, water, weather and lighting systems.
- [ ] Improve horse controls, camera behaviour, collision handling and touch interaction.
- [ ] Add guided heritage routes, multilingual content and optional narration.
- [ ] Complete accessibility, device-tier profiling and performance optimisation.

## Contributing

Issues, research references, technical suggestions and well-scoped pull requests are welcome.

Before proposing a major architectural change:
1. Describe the problem and its impact on the visitor experience.
2. Explain the proposed implementation and performance implications.
3. Cite historical or geographic sources when changing heritage content.
4. Include asset provenance and licence information for new models, textures or audio.
5. Validate the asset manifest, TypeScript and production build.

Please avoid presenting unverified geometry or oral tradition as established historical fact.

## Asset provenance and licensing

The repository is distributed under the MIT License. That licence applies to the repository's own code and files to which the project has rights; it does not automatically relicense third-party models, textures, fonts, photographs or audio.

Third-party assets must retain their own attribution and licence requirements. Check the relevant asset documentation before reuse or redistribution.

## Maintainer

**Omkar Powar**  
Engineering student · Software developer · Independent builder

- [GitHub](https://github.com/powaromkar691-del)
- [LinkedIn](https://www.linkedin.com/in/omkarpowar1/)

---

<div align="center">

**Built to explore, preserve context and make heritage more accessible through interactive technology.**

[Visit the live experience](https://omkarverse-sahyadri.onrender.com/)

</div>
