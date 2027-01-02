# Tahoe Space
**Mission Investigation Lab** · Diego Jasso · Chihuahua, Mexico

Independent research prototype for exploratory anomaly investigation in civilian spacecraft telemetry. Tahoe Space (formerly ECHO) is not a flight-certified product, an official UACH project, or a NASA/JPL endorsement.

## Project governance / Comunidad

**[Official website](https://jasso25.github.io/Tahoe-Space/) · [Community and credits](https://jasso25.github.io/Tahoe-Space/community.html)**

Tahoe Space is a free, noncommercial educational initiative led by Diego Jasso, independent of Jassos Estudios. The original platform is source-visible under a limited permission notice, not an OSI-approved open-source license. Review [LICENSE](LICENSE) for study, private testing and contribution permissions; third-party rights remain unchanged. Submit documented improvements using [CONTRIBUTING.md](CONTRIBUTING.md). See [CONTRIBUTORS.md](CONTRIBUTORS.md) for credits. The maintained source contribution target is `research/community`; the publication branch `gh-pages` is for the official website. No separate core has been released under MIT.

## Start
- Node.js 18+; no third-party runtime dependencies.
- Run `node server.mjs` and open the printed local URL.
- Run `node engine.test.mjs` for deterministic unit tests.
- Static site: all analysis executes in the browser. Imported CSVs remain local. No tracking, API keys, accounts or network uploads.

## Included case: real NASA SMAP telemetry
The NASA JPL Telemanom benchmark published by Hundman et al. (2018) contains anonymized, normalized telemetry. Tahoe bundles a contiguous 800-sample P-1 test window [1800, 2599], chosen around the first published anomaly [2149, 2349], plus 300 training values from indices [0, 299]. Values are not volts or watts. Channel-specific physical details and the absolute sampling timeline are unavailable. This is not a generalization benchmark or a root-cause label. Only values and indices were retained; no command information.

- Original: https://github.com/khundman/telemanom
- Paper: https://arxiv.org/abs/1802.04431
- Data mirror: https://huggingface.co/datasets/appleparan/telemanom
- Labels: https://github.com/khundman/telemanom/blob/master/labeled_anomalies.csv
- Source data license notice: TELEMANOM-LICENSE.txt. No endorsement.
- Re-fetch on Windows with Node and curl.exe: `node fetch-smap.mjs`. The bundled snapshot records retrieval time, source, windows, labels and raw numerical values; the script checks sample completeness. Upstream mirror may change. A specific SHA-256 is reported at retrieval.

## Scientific method
1. Robust reference detector: median m and median absolute deviation MAD, robust scale = 1.4826 MAD. Flag samples with |(x-m)/scale| >= threshold. Zero dispersion or fewer than eight reference observations is insufficient evidence. Contiguous flags form intervals. Missing values are never interpolated and split intervals. Reference labels evaluate sample-level precision/recall, excluding masked or unevaluable samples; no point adjustment.
2. Passive thermal laboratory: lumped, isothermal educational body in vacuum. Energy balance C dT/dt = P − εσA(T^4 − T_background^4), with SI quantities and fixed inputs. RK4 steps of 5 seconds and event boundary alignment; analytic radiative equilibrium provides a check. Competing simulated traces are compared by RMSE over observed points. Exact equations do not imply exact real-world predictions. No orbit, propulsion, attitude, flight control, commands, or operational recommendations.
3. Local CSV schema: sample,value (exactly two columns, strictly increasing finite sample coordinates, numeric values or blank/NA/null). No original physical units inferred. Limits: 5 MB and 100,000 rows. The first quarter is a local exploratory reference, not independent ground truth.
4. Missing data masking is deterministic, illustrative and optional. Report JSON records data, method results and warnings.

## Validation and limitations
Default 4 robust-sigma detector on the bundled window: precision 10.8%, recall 2.0% (per sample, no missingness). This poor result is intentionally reported; contextual anomalies require stronger models and separate holdout validation. Do not interpret 12 detector intervals as confirmed spacecraft failures.

The bundled tests cover estimator behavior, flags, gaps, invalid input, exact equilibrium and RK4 step-halving convergence for the chosen scenario, and model residuals. The prototype does not identify real root causes, calibrate uncertainty probabilities, or predict vehicle response. Operational use would require domain-specific validation, calibrated sensors, independent holdouts, qualified engineering review and applicable verification standards. No safety-critical use.

## Roadmap
Add independent civilian telemetry sources with explicit data licenses, mission-independent validation with pre-registered metrics and held-out cases, calibrated measurement uncertainty, transparent causal hypothesis models and reproducible audit reports. The interface uses original low-poly space illustrations; no Astroneer assets.

## v0.2 — Interactive mission visualization
The original browser-only viewport includes an illustrative SMAP spacecraft schematic with a circular mesh reflector and solar-array sections, informed by [NASA/JPL's public observatory overview](https://smap.jpl.nasa.gov/observatory/specifications/) and [NASA's mission brochure](https://science.gsfc.nasa.gov/content/uploadFiles/highlight_files/SMAP_Mission_Brochure_508.pdf). Drawing coordinates, lighting, viewpoint, and status ring are artistic (not an engineering CAD model, reconstructed orbit or attitude). The ring highlights the selected sample's evidence state, **never a physical fault location**. The accessible replay, slider, chart cursor and list of flagged intervals all select the same sample. The archive has anonymized sample indices; playback speed has no physical time interpretation.

The synthetic thermal-lab viewport maps computed temperature to an illustrative color; it is not a thermal camera image. Missing observed samples are explicitly marked, and published reference intervals remain distinguished from detector alerts. Import mode displays an abstract signal rather than inventing a spacecraft geometry. Native system fonts provide SF Pro on compatible Apple environments and a platform-appropriate sans serif elsewhere; no Apple font is redistributed. Visual-state classification and nearest-sample navigation have unit tests.

Optional portable demo: `node build-offline.mjs Tahoe-Space-offline.html` creates a self-contained HTML with the public SMAP snapshot embedded. Open it in a modern browser; no server or account needed. The GitHub source remains modular.


## v0.3 — Guided and research experiences
The default Spanish guided workflow introduces satellite anatomy (six interactive components), explores annotated SMAP sample data before/during/after the published interval, and teaches passive thermal modeling with a user-adjustable heat input. The generic satellite is a separate original illustration inspired by reference images (gold insulation, blue solar cells, structural panels and a dish); it is not a replica of SMAP or an engineering blueprint. SMAP retains its distinct schematic reflector and solar array. Educational component descriptions do not attribute anonymized telemetry anomalies to any component. 
Research mode exposes the same evidence, adjustable robust threshold, missingness test, diagnostic metrics, local CSV import and JSON reports. Returning to guided mode resets threshold and missingness to their documented defaults to avoid hidden parameter changes. No numerical algorithms or bundled telemetry changed in this release. The guided view uses plain-language explanations and explicit limitations; neither mode is a validated operational tool.


## v0.4 — Bilingual mission exploration and research notebook

- Settings dropdown switches the application between Spanish and English; the preference is saved locally when browser storage is available.
- Six documentary civilian mission dossiers (SMAP, Hubble, Kepler/K2, Webb, Sentinel-1B, Intelsat 33e) provide source-linked, paraphrased timelines, affected systems, confirmed outcomes, uncertainties and study questions in both languages. The archive is not flight telemetry: hardware silhouettes are illustrative; historical events have no reconstructed coordinates or attitude. Intelsat uses a generic communications satellite illustration, not measured vehicle geometry. SMAP's anonymized P-1 data cannot be linked to the documented radar shutdown.
- The separate scalar measurement exercise generates 300 fictional readings using a fixed seed; it offers reading offset, gradual drift, missing data, or no defined error, with adjustable magnitude and bounded uniform measurement noise. It compares a simple robust detector against known synthetic labels; dropout and nominal scenarios have no physical fault labels. No sensor engineering or control behavior is modeled.
- The passive thermal model allows heat capacity and emissivity adjustments in research mode and compares final-temperature integration at 5 s and 2.5 s steps. This checks numerical convergence only, not real-world model accuracy. Research mode exports JSON reports, plus the currently selected signal as sample,value CSV with blanks for missing measurements.
- A local notebook records a user's text and a compact context snapshot only after pressing Save. No network upload, account, backend, tracking or sharing. Browser storage may be unavailable or cleared; export the JSON notebook to retain it. All uploaded CSVs remain local. The notebook is not an engineering record of verified findings.
- The new mission material is sourced directly in the UI and in missions.mjs from NASA/JPL, NASA Science, ESA and Intelsat's public corporate report. No external API, protected recordings or external visual assets are required.

Run `node engine.test.mjs` for deterministic cases, language, mission-data integrity and numerical checks. Build the standalone HTML using `node build-offline.mjs Tahoe-Space-v0.4.html`. The six mission silhouettes and all UI graphics are original code-native visualizations. Neither experience is operational or certified.


## v0.5 — Searchable civilian incident archive

The archive now provides 68 documentary cases from NASA/JPL (including historical science missions), SpaceX, Blue Origin, ESA/Arianespace and commercial operators. It is a curated, extensible collection with sources reviewed as of December 31, 2026, **not an exhaustive incident census, operational database, company safety ranking or failure model**. Cases distinguish failed objectives, partial outcomes, successful missions with anomalies, and recovered capabilities. Tests and ground events are explicitly described as such. The original six illustrative spacecraft models remain available; new cases use a symbolic documentary card instead of invented geometry.

Search supports Spanish/English, case-insensitive and accent-insensitive names, alternate names such as Space X, BlueOrigin and mission aliases, combined with organization and outcome filters. Large results are paginated nine per page. Organization membership can overlap (for example NASA and SpaceX missions), so filter counts should not be summed. Source links and dates accompany every case. No private telemetry, causal simulation, procedures or reconstruction of launch vehicles are included.

The separate Chihuahua directory lists nine verified industrial entities. Four archival cases have source-linked corporate program relationships with Safran, Honeywell or GKN Aerospace. **No fault or incident is attributed to a Chihuahua facility.** Safran's local Blue Origin program relationship is listed at the directory level, not assigned to any particular Blue Origin anomaly. A directory match does not imply a failed mission. Source and outcome descriptions are deliberately high-level and distinguish reported results from unconfirmed causes. This version keeps prior educational simulations, local CSV analysis, notebook and bilingual settings intact.

Data modules: `missions.mjs` (original six), `incident-cases.mjs` (additional public records), `chihuahua-companies.mjs` (directory), `archive.mjs` (search/filter/pagination). Extend these modules with dated primary source links and explicit limitations. Run `node engine.test.mjs` and `node build-offline.mjs Tahoe-Space-v0.5.html`.


## v0.6 — Satellite classroom and DIN typography

The satellite overview now begins with a plain-language description and replaces its redundant next-mission button with **Saber más / Learn more**. The expandable Spanish/English satellite classroom has three sections: orbital principles; functional architecture (platform, payload, power, data, communications, thermal protection and orientation); and seven original 2D conceptual illustrations of CubeSat, SMAP, Starlink, a generic GEO communications platform, Galileo, Hubble and James Webb. These examples mix known observatories/constellations with explicitly generic classes. Drawings use arbitrary coordinates, are not to scale, and do not specify wiring, vehicle construction, flight trajectories or operating procedures. The educational source links appear alongside the material (NASA, JPL, ESA, Starlink).

Typography now uses the publicly licensed **D-DIN regular and bold** family, in the industrial DIN visual style used by SpaceX, rather than SF Pro. The unmodified font files originate from Datto's D-DIN open-font distribution as archived at https://github.com/amcchord/datto-d-din (OFL 1.1, copyright 2017 Datto Inc.). The copyright/license and FONTLOG accompany the font files in `fonts/`. The server serves only the bundled local font files; the portable HTML embeds the same files as base64 plus the complete license and FONTLOG. No SpaceX brand asset or proprietary font was copied from the SpaceX website.

Run `node engine.test.mjs` and `node build-offline.mjs Tahoe-Space-v0.6.html`. The 68-case mission archive, Chihuahua directory, educational labs and local notebook are preserved.


## v0.7 — Mission-control dashboard and documentary research desk

A new home dashboard groups learning, documentary research and educational experiments; persistent navigation keeps each section available without repeatedly returning to the hero. The archive adds alphabetical/chronological sorting and a browser-local saved-case filter. The research desk compares two distinct public documentary records side by side, keeps their source links and uncertainties, and exports a JSON comparison. Saved cases and notes stay in browser storage and are not sent to a server; if storage is unavailable, saved cases remain available for the current session. No company or mission safety scoring is performed.

In research mode the SMAP and synthetic signal exercises add sample-level matching alerts, unlabelled alerts, missed labels and neither-alert-nor-label counts, plus a fixed threshold comparison on the same observations. These results describe the exploratory detector on the included labelled samples only; they neither establish causes nor recommend operating thresholds, and are included in JSON output. The real data, historical archive, six visual mission models, seven educational 2D diagrams, original passive thermal model, CSV import, notebook and D-DIN font license are preserved. The experience stays dependency-free and bilingual.

Use `node engine.test.mjs` to run the model and research-desk tests. Use `node build-offline.mjs Tahoe-Space-v0.7.html` to create the same application as a self-contained HTML file.

## v0.8 — Cinematic identity and simplified navigation

An original, thin geometric vector wordmark replaces the generic headline, using two widely spaced rows with no trailing lines. The rest of the interface retains the bundled D-DIN family at regular weight and uses a quieter black/blue editorial palette, full-width vector space artwork and outlined actions. One persistent navigation exposes Home, Satellites, Missions, Labs, Research Desk and Notebook. Labs has an accessible disclosure with all four research/education views, including CSV import (which enables the research experience automatically); the compact navigation remains usable on phones. All v0.7 data, models, safety limits, local collections and notes are preserved.

Build the offline edition with `node build-offline.mjs Tahoe-Space-v0.8.html`.

## v0.9 — Search and ambient motion

The search icon sits before Home on desktop and stays available beside the mobile menu. Its accessible dialog searches navigation destinations, the 68 documentary mission dossiers, and the separate Chihuahua company directory locally in Spanish and English. The original planet drifts slowly and its decorative surface rotates with CSS; users can pause or resume the motion, and reduced-motion preferences disable it automatically. The motion is decorative, not a simulated spacecraft trajectory. The scientific model and records remain unchanged.

Build the standalone version with `node build-offline.mjs Tahoe-Space-v0.9.html`.

## v0.10 — Focused real-mission archive

The archive opens as a catalog instead of automatically loading an unrelated case. A short introduction explains the documentary scope, while two internal views separate mission dossiers from the independently sourced Chihuahua company directory. Search and organization filters stay prominent; result, sorting and saved-case filters are available under More filters. Selecting a case opens a dedicated detail view with a return action, source-linked evidence, chronology, illustration, local collection controls and downloadable dossier. No scientific content is removed. Cross-section sequential lesson buttons have been removed; the satellite academy's local Learn more control and within-catalog pagination remain.

Build with `node build-offline.mjs Tahoe-Space-v0.10.html`.

## v0.11 — Audiovisual archives and expanded historical analysis

The catalog now displays 15 dossiers per page (five columns by three rows on large displays, fewer columns on smaller displays). Every dossier has a chronological event sequence and three analytic branches: objectives and scope, documentary evidence and results, and limits and learning. Additional primary-source milestones have been added for specific cases. Official audiovisual references specify whether the material is a webcast, actual context, an overview, or a later visualization. Selected NASA SVS visual/archival files can be streamed on demand through native controls; the rest link to the verified publisher's video page rather than copying its media. Unverified videos are never fabricated. The page and analysis remain usable offline; external media needs internet access. The illustrative viewer remains optional. Neither footage nor the branching layout proves a physical cause.

Build with `node build-offline.mjs Tahoe-Space-v0.11.html`.

## v0.12 — Organization shortcuts and embedded YouTube

The archive groups all dossiers, SpaceX, NASA, and the Chihuahua company directory in four independent navigation tabs. Search and advanced filters work within the selected organization. Official YouTube links render an on-demand privacy-enhanced iframe rather than simply opening a new page. Personal video URLs are validated and shown separately, never added to the official record. Other media remains on its official provider where a valid YouTube upload could not be verified. YouTube may restrict embedded playback or reject local file URLs; serve Tahoe over HTTP using the existing Node server and keep the original source link available. No YouTube video files are downloaded or rebroadcast by Tahoe.

Build with `node build-offline.mjs Tahoe-Space-v0.12.html`.

Company directory cards display the source-verified corporate marks for identification, with links to the respective official websites (not an assertion of endorsement or local incident attribution). The downloadable visual assets retain their original proportions and artwork. The separate company presence and incident records remain unchanged.

For a portable browser preview with YouTube's required HTTP referrer, keep the generated HTML, `preview-local.cjs`, and `ABRIR_TAHOE.cmd` in one directory. Double-click the Windows launcher (Node.js must be installed). It serves only that HTML on a random loopback port and opens the default browser. Close the server window when finished.


## v0.13 — International civilian mission archive and organization identity

Added 23 documentary dossiers from European, Russian, historical Soviet, Japanese, Indian, Chinese and South Korean civil space programs, including shared Phobos-Grunt / Yinghuo-1 counted as one event with two region tags. 91 dossiers in total, each with bilingual objective, outcome, chronology, public source links and a study takeaway. Historic Soviet and contemporary Russian operators are distinguished; mission operator and corroborating archival source are not conflated. Spacecraft are not reconstructed from documentary descriptions. A partial or unexpectedly ended mission is not automatically described as a complete failure.

The new international company directory adds 15 documented organizations (five Europe, two Russia, eight Asia) alongside the existing nine Chihuahua entries, with public-source site links and geographic filtering. Directory presence cannot establish an incident connection. Search prioritizes public mission and company identities; outcomes and sources are kept independent of geography or nationality.

The mission-card document pictogram is replaced by an organization identity slot. The original SpaceX and ispace marks from official sites are used as small noncommercial editorial identifiers; the international directory adds official ispace, Hispasat and Pixxel media-kit marks with provenance in global-logos.mjs. No marks are redrawn or represented as Tahoe's brand. Plain-text identities replace logos when a source or suitable use has not been confirmed; NASA, ESA, Blue Origin, ISRO, CNSA, KARI, Arianespace, and SES have separate trademark/usage restrictions or authorization requirements. All marks remain the property of their owners, do not imply affiliation or endorsement, and are excluded from the project's limited permission notice. No separate authorization by those entities is claimed. The community page and contribution rules are unchanged.

Brand references: https://www.spacex.com/trademark ; https://www.nasa.gov/nasa-brand-center/brand-guidelines/ ; https://www.esa.int/articles/about-us/esa-partnerships-and-brand-licensing/frequently-asked-questions ; https://www.blueorigin.com/terms-of-use ; https://global.jaxa.jp/policy.html . Official mark sources and assets are listed in global-logos.mjs.

Run `node engine.test.mjs` and `node build-offline.mjs Tahoe-Space-v0.13.html`. The public web remains free and independent, with no operational use or safety certification.


## v0.14 — Editorial mission catalog

The mission archive uses an airy, low-chroma editorial index rather than boxed cards. The default three-column desktop index has horizontal entries, hairline dividers, restrained monospaced date/index metadata, official organization identity marks and neutral text outcome labels. A compact view preserves five columns by three rows on wide displays, and both views retain the existing 15 dossiers per page, filters, search, regional company directory, bilingual controls, local saved cases and accessible detail navigation. The selected view is stored locally. Phone and tablet layouts adapt to one or two columns; focus, reduced motion, and full mission names remain available.

The archive and dossier interface use the **Inter** variable Latin font (300–600 weights) from Google Fonts, distributed unmodified from https://fonts.gstatic.com/s/inter/v21/UcC73FwrK3iLTeHuS_nVMrMxCp50SjIa1ZL7.woff2 with the upstream SIL Open Font License 1.1 in `fonts/Inter-OFL-1.1.txt` (https://github.com/google/fonts/tree/main/ofl/inter). D-DIN remains in the other sections. The portable build bundles both fonts and licenses without external requests. No mission data, research computations, ownership policy or account/storage features changed.

Run `node engine.test.mjs` and `node build-offline.mjs Tahoe-Space-v0.14.html`.


## v0.15 — Applied sciences classroom

The separate **Ciencias / Science** destination brings 28 original bilingual lessons: mathematics (8), physics (7), chemistry (6), and calculus (7), with basic and advanced levels, subject search, explicit variable definitions, a worked example, a separate three-choice interactive question with checked feedback, high-level civilian-science context, and source links. Examples are fictional and non-operational; the lessons do not train flight control or diagnose actual equipment. Sources are OpenStax's educational chapters, BIPM's SI reference, NIST's uncertainty guidance, and NASA's mission record. The units lesson links to the Mars Climate Orbiter documentary case, and that case links back to the related lesson without modifying the documentary content.

Four browser-only mini-labs evaluate bounded, deterministic generic examples: centimeters to meters, energy from constant power and elapsed time, ideal concentration, and the value, derivative and integral of the abstract function f(x)=x². The graph distinguishes the tangent and shaded area; the chemistry particle diagram is conceptual. These examples are not vehicle-specific simulations or instructions to operate equipment. Every successful practice answer marks only that lesson ID as completed in browser local storage under `tahoe-science-progress-v1`; there is no authentication, server-side storage, tracking, or upload of CSVs or notes. An unavailable local store limits progress to the current session. The existing archive, notebook, telemetry, visual academy, exports and community remain available.

Navigation and global search include the new science destination and topic names. Run `node engine.test.mjs`; tests validate lesson integrity, bilingual subject and level queries, classroom equations, input domains, source URLs and documentary links. Build the portable edition with `node build-offline.mjs Tahoe-Space-v0.15.html`.

## v0.16 — Guided science lessons

The science classroom now starts in the basic level with a single topic, and exposes the topic index only when the learner selects it. Every one of the existing 28 lessons has an original plain-language introduction, a three-step worked example, and a specific bilingual hint. The default guided path shows just one of four steps at a time: Understand, Example, Practice, and Connect. The learner can navigate directly or move in sequence, and may inspect the technical explanation, full worked example, optional mini-lab and references when ready. A complete lesson view remains available for review. There are no countdowns, grades, forced correct answers, or penalties for trying again.

An incorrect practice response offers a topic-specific hint and optional solution; reviewing a solution alone does not mark a topic as practiced. A correct answer adds the lesson ID to the existing local progress store. The current topic and step are validated and saved locally in `tahoe-science-resume-v1` so the learner can resume without an account. Subject and level controls do not mix all 28 lessons by default; selecting a new subject opens its basic route. All materials, original academic references, documentary links, four mathematical labs, mission archive, CSV handling, and earlier privacy/ownership boundaries stay unchanged. The content remains free, non-operational, and bilingual.

Run `node engine.test.mjs` to verify the 28 teaching notes, progress and resume validation along with all previous tests. Build the portable copy using `node build-offline.mjs Tahoe-Space-v0.16.html`.

## v0.17 — Chihuahua Aerospace Valley

The home header now identifies Aerospace Valley Chihuahua, Mexico. A dedicated bilingual directory is available from the home dashboard, main navigation, global search and the local directory in Real Missions. It includes 20 requested company or brand profiles, searchable by company, civil program and specialty, with primary sources and status filters. The regional ecosystem is described with Chihuahua Aerospace Cluster and Mexican government sources. Historical brands, supplier relationships and unverified local presence are differentiated from documented local operations; the 20 entries are not a count of active facilities. The content does not attribute space mission failures to local suppliers. Corporate marks previously sourced are shown for documentary identification where appropriate; neutral nameplates are used when rights, currency or brand identity are unclear. No external asset request is made until the visitor opens an external source.

Run `node engine.test.mjs` and `node build-offline.mjs Tahoe-Space-v0.17.html`.

## v0.18 — Brand and settings

The approved Tahoe Space emblem is embedded as a compact local WebP in the header on every screen. The settings button is icon-only, with translated accessible name and title; language selection behavior is unchanged.

## v0.19 — Simplified navigation

The header logo is constrained to 32 CSS pixels even when an old stylesheet is cached; the main stylesheet and application entry point use a versioned URL. Settings is a borderless gear. The notebook remains accessible from the home dashboard and global search, while the four existing experiments are grouped in the science subnavigation, which is also accessible within each laboratory. No data, lessons or laboratory methods were changed.

## v0.20 — Header alignment and guest profile

The navigation is aligned closer to the viewport edges. The satellite classroom tab is named Explore (Explorar), and the regional directory tab is Valley. A borderless profile icon opens a local guest panel with notebook and science shortcuts. No account creation, authentication, cloud storage, or personal data collection was added.

## v0.21 — Explore: visual aerospace library

Explore now presents 20 bilingual documentary profiles in four categories: six satellites and observatories, five historic and commercial civilian launch systems, six space robots/probes and three systems/components. The catalog is searchable and filterable; each profile shows a genuine photograph, original credit and image policy, conceptual function, civilian purpose, documented cadence (or no fixed cadence), scoped development milestones, and primary sources. Relevant documentary dossiers can be opened from a profile. The old conceptual 3D satellite viewer is no longer visible in Explore; laboratory and archive behavior is unchanged. WebP copies are resized, not creatively modified, and the full source and usage terms remain accessible. The locally bundled photos are not licensed under the Tahoe code license: refer to NASA, JPL and ESA media terms linked in each profile. All use is educational and independent; no endorsement or operational guidance is implied. The portable build embeds photos.

## v0.22 — expanded Explore library

500 distinct documentary profiles in six categories: 162 astronomy/Earth-science satellites (including 139 filtered WMO OSCAR/Space registry records and 17 additional observatories), 26 civilian launch system profiles, 38 spacesuits and prototypes, 94 robotic probes/rovers, 143 systems and instruments (including 140 named science instruments from WMO), and 37 film technology profiles. Bulk records are sourced to the individual WMO registry page and are introductory summaries of instrument type or mission purpose, not complete engineering dossiers. Development intervals and operating cadence are marked unknown when not established; mission milestones and usage spans are not represented as manufacturing dates. WMO OSCAR/Space is acknowledged under https://space.oscar.wmo.int/pages/disclaimer; catalog snapshots selected January 2027, no orbital or operational parameters retained. Film references include title, depicted characteristics and conceptual feasibility. All 37 film entries have a visual: 33 AI-generated conceptual illustrations explicitly marked not movie stills and four genuine historical NASA/JPL images clearly marked as actual equipment, not film frames. Real technology photographs use credited NASA/ESA/JPL sources; other records are clean documentary entries and link to primary sources rather than showing unverified imagery. The catalog uses category filters, search and page navigation without visible inventory totals; section, archive, notebook and home counters are removed visually, while scientific measurements, dates and learning steps stay intact. Offline build includes all locally bundled illustrations and photographs.

## v0.23 — photographic archive

All 500 Explore profiles have a credited visual. The 434 previously unillustrated records now use a published archival photograph, photographed model, or observation image. When no photograph is verified for the precise equipment, a documented related platform or representative instrument is clearly identified as a contextual reference, not the subject itself. Verified archival renderings remain secondary images rather than being passed off as photographs. Each visual links to its original source and license; resized/re-encoded assets retain the original license, not the Tahoe code license. The prior cinema illustrations are unchanged. Assets are local WebP and lazy-loaded in the gallery.


## v0.24 — voluntary project support

An optional, bilingual footer invites contributions to maintain the free educational project and improve its research resources. The public payment link supplied by the maintainer points to Mercado Pago's open-amount hosted checkout in MXN. Tahoe does not collect payment details, load payment scripts, manage subscriptions, track donors or restrict content; no payment is required to use the platform. Only the public checkout URL is in version control.


## v0.25 — Chihuahua regional identity

Valley displays the maintainer-provided “entrada de chihuahua.jpg” photograph beside the introduction (stacked under the text on phones). The supplied JPEG is preserved byte-for-byte; original photographer/source information was not supplied. It is not represented as an official or Tahoe-owned image, and is outside the code license. The directory, search and filters are unchanged.


## v0.26 — academic orientation

Applied Sciences begins with an encouraging bilingual message and an informational selection of ten Mexican institutions. Official program sources are linked in every card; the local-first directory distinguishes degree programs from related pathways (UTCH has mechatronics/industrial maintenance, not a published aerospace or aeronautical engineering degree). The existing four science subjects, progress, labs and lessons remain intact and can be reached with a direct link. No endorsement, ranking, admission guarantee or collection of applicant information.

Institutional reference marks (unaltered aspect and colors, resized for display; rights remain with their institutions, outside the Tahoe license):
- UTCH: https://www.utch.edu.mx/wp-content/uploads/2021/05/utch_menu.png
- UPCH: https://www.upchihuahua.edu.mx/wp-content/uploads/2023/01/cropped-logoupch-2-1.png
- UACJ: https://www.uacj.mx/images/UACJ-LOGO.png (official site wordmark, not the reserved ceremonial shield).
- UNAQ: https://www.unaq.edu.mx/wp-content/uploads/2022/04/Logo_UNAQ.png
- UANL: https://www.uanl.mx/wp-content/uploads/2020/08/Escudo-UANL-color.png
- UABC: https://cgfp.uabc.mx/wp-content/uploads/2025/03/cropped-cropped-Escudo-ACTUALIZADO-218x300.png ; academic logo downloads: https://fca.uabc.mx/imagen_institucional.php

Neutral typeset initials, not logos: UACH (institutional ethics code requires authorization for unofficial use), UNAM (https://abogadogeneral.unam.mx/legislacion/abogen/documento.html?doc_id=25), IPN (https://www.ipn.mx/assets/files/imageninstitucional/docs/gaceta-extraordinaria/2024/07/g-extra-1806.pdf), UPAEP (https://upaep.mx/nosotros, recommends identification by textual initials in third-party references). All linked resources are official institutional pages; the external admissions processes remain the institutions' responsibility.


## v0.27 — consistent editorial visual language

Academic orientation uses a regional-priority list and a single selectable university record (local Chihuahua programs first, then the rest of Mexico), with the unchanged programs and official source links. The selection works with mouse, touch, and keyboard, keeps state across language changes, and has a return-to-list action on narrow screens. No accounts or tracking are required.

A common Inter-based, black/slate/blue editorial style now also applies to the home discovery cards, Valley controls, research desk, laboratory panels and personal notebook. Existing Explore and mission archive presentation, title emblem/planet animation, navigation, data, simulations and support link are retained. This is a visual update, not a change to scientific methods or database content.

## v0.28 — academic profiles, reference fees and location

Ciencias reuses the original entrance-to-Chihuahua image from Valley. All ten universities now have expanded bilingual program descriptions, contextual highlights, campus location, official reference fee items and links to the official sources. Fees distinguish an admission application or exam, enrollment per four-month term/semester, per-unit tuition, additional insurance and general central receipts, with the corresponding year or admission period. Where the aerospace-specific enrollment amount was not confirmed, the profile explicitly directs the reader to the official office or invoice rather than substituting another program's figure. Amounts do not include personal living expenses. They are references, not quotes or admission guarantees.

Google Maps campus links use the documented Maps URLs format (https://developers.google.com/maps/documentation/urls/get-started), with official campus names and the verified UPCH place ID where available. Google Maps ratings and reviews are not cached, scraped, redistributed or represented by fabricated scores. See Google's Places policies (https://developers.google.com/maps/documentation/places/web-service/policies) and billing guide (https://developers.google.com/maps/documentation/places/web-service/usage-and-billing). The live rating remains on Google Maps, with no API key, billing or background requests added to Tahoe; links are explicitly about campus opinions rather than academic quality.

## v0.29 — Earth and the star field

Homepage Earth texture: [NASA Scientific Visualization Studio, Blue Marble 2015](https://science.nasa.gov/svs/blue-marble-2015/), Suomi NPP VIIRS mosaic (14 October 2015); visualization by Jesse Allen, animation by Amy Moran. Resampled from the original flat-map TIFF. Tahoe renders the map on a rotating sphere with illustrative lighting and an accelerated rotation (not live Earth, actual light/time, orbital or attitude data). Static fallback from the same imagery. Motion honors the pause button and reduced-motion preferences and stops outside the visible homepage. Decorative star positions are fictional.
The selected southern-hemisphere viewing angle keeps the unobserved north-polar strip outside the displayed hemisphere; no missing satellite pixels are fabricated.

## v0.30 — Navigation and motion

Hover and keyboard focus reveal a short blue underline on navigation, search, profile and settings controls while retaining the selected section. New views and menus use short entry fades; transitions never delay interactive navigation, and reduced-motion preferences disable animation.

## v0.31 — Study plan

Replaces the embedded guided science classroom with an independent bilingual, grouped curriculum map (46 subjects in eight branches). Inspired by UACH 2024, MIT AeroAstro Course 16 and general institute requirements, with UNAM 2023 and TU Delft references. Subject names and order are Tahoe's educational interpretation, not an official degree or equivalency. The first group includes biology as a general science (MIT reference, not an obligatory UACH subject). Users can download the whole roadmap, a branch or one subject in JSON and Markdown, with learning goals, suggested prerequisites, topics, safe conceptual activities, and source links. Existing foundational science lessons are preserved as optional supplemental worked examples in downloadable guides; mission and search links lead to their corresponding subject. User progress data is not deleted. Labs, the academic directory, and all other sections remain separate and intact.

## v0.32 — Valley map

The Valley header displays the user-provided Chihuahua aerospace industry illustration (1536 × 1024, full framing and optimized WebP); it can be enlarged in an accessible image dialog. The map is illustrative, and individual locations are not independently verified. The photograph of the entrance monument continues unchanged in Applied Sciences.

## v0.33 — Home framing and navigation

The Earth is sized to fit the hero height, with a clear Spanish/English caption giving the actual acquisition date (October 14, 2015), Suomi NPP VIIRS and NASA Blue Marble source. The homepage no longer exposes a pause button; the renderer still respects device reduced-motion and visibility settings. Navigation is ordered Home, Valley, Studies (Estudios), Discover (Conoce), Real Missions, Research Desk; internal modes and existing content are preserved.

## v0.34 — Career opportunities / Ofertas laborales

Valley includes a bilingual, searchable, paginated job and internship list with selected-detail panels and direct application links. Initial snapshot reviewed January 2, 2027: 32 publicly accessible individual notices (19 roles and 13 internships) in Chihuahua capital, including Safran, GKN Aerospace and Honeywell Aerospace listings on Pro Meritum. Not exhaustive or live. The direct employer and external recruiter sources are distinguished, no unlisted hours, GPA, salaries or rating scores are invented, and older snapshots display a freshness warning. Twelve public career and regional outreach portals offer additional search options without claiming specific local jobs. Tahoe does not receive applications, CVs, payments or personal candidate data. The dataset is in valley-jobs-data.mjs; maintain it by rechecking individual source pages and removing closed listings. All templates are bilingual; no API or paid service is needed.

### Search discovery (v0.35)

The main navigation uses crawlable links and the interactive app preserves the current section in the URL. Direct entry points: `valley.html`, `estudios.html`, `conoce.html`, `misiones-reales.html`, `investigacion.html`, and `ofertas-laborales.html`. Each has a unique title, description, canonical URL and a static initial summary; JavaScript then opens the matching interactive workspace. The job page also includes a readable source-linked list when JavaScript is unavailable. Separate job listings are not marked up as Google JobPosting because Tahoe is a curated directory rather than the posting employer.

After editing `index.html`, job data or company data, run `node build-search-pages.mjs` and publish the generated HTML and `sitemap.xml`. The project-level `robots.txt` does not control the GitHub Pages host root; submit the sitemap directly through Google Search Console using the URL-prefix property `https://jasso25.github.io/Tahoe-Space/`. Ownership verification and indexing are separate; no search ranking is guaranteed. If a custom domain is adopted, update the canonical base, sitemap, social URLs and Search Console property.

