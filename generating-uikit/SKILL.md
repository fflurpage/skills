---
name: generating-uikit
description: Generate a styled Base UI component kit and isolated /uikit preview, or document a project's existing UI components and their real props.
---

# Generating a UI kit

Build an isolated `/uikit` page that displays the project's actual reusable UI components and their relevant, verified props. If creating a new kit, install actual components used by the application, not mockups, screenshots, or components that exist only in the preview. The UI kit page is a private working reference, not the application's navigation or a public marketing page.

Read [the preview contract](references/preview.md) for all modes. For a new kit, also read [the preset specification](references/presets.md). The bundled [reference implementation](assets/reference/) records the original page and current preset CSS; use it to inspect detailed visual choices and interactions, not as a drop-in replacement for the user's theme or components.

## Inspect and decide

Inspect project instructions, framework and router, installed dependencies, styling entry points, design tokens, existing styleguide and UI kit routes, reusable components and their actual implementations, and existing conventions. Treat documented project styles and actual shared tokens as the source of truth; do not assume available framework defaults are explicitly documented. Identify existing components individually; a starter page or generic HTML element alone is not evidence of an established reusable UI kit. Do not equate an unfamiliar codebase with an empty kit. Respect explicit instructions and previous answers; do not repeat already answered questions.

When interaction is available and the answer cannot be inferred, ask these questions in order, waiting for each answer before dependent work:

1. “Do you want to render your existing UI kit or generate a new one from scratch?” Existing: inspect and preview actual components; skip the preset questions. New: continue.
2. “Are you generating a UI kit for a website or a software/web app?” Website: offer Sharp or Rounded; software/web app: use Compact.
3. “Do you prefer softer or sharper corners on UI elements?” Website + softer = Rounded; website + sharper = Sharp. Software/web app + softer = Compact; software/web app + sharper = Compact dimensions and behavior with the Sharp corner radii from the preset reference. Do not apply Sharp sizes to Compact.

If the user has already supplied sufficient information, use it without asking again. In non-interactive use, or when no answers are available, first inspect the project: document existing components if any exist; if no reusable UI kit exists, generate Compact by default and report the assumption. If the project has some components but no established shared styling, show what exists first; offer to complete the kit and establish missing foundations. Preserve existing components rather than silently replacing them. Installing a skill is passive: it does not itself execute a project generator. Do not claim that manual installation alone creates anything.

## Existing kit

Show only components that actually exist, using the project's real imports and their actual behavior and styles. Inspect component types, implementation and usage to create accurate props tables; distinguish wrapper APIs from underlying primitives and group-level from item-level props. Do not fabricate options, implementations, or unused prop combinations. Render representative states only when the component supports them. Preserve existing project components, configuration, tokens, navigation, and design.

Once the existing preview works, report missing components and important missing style foundations (for example meaningful color shades or semantic roles). Offer to complete them or create the needed foundations; do not silently add or replace them during existing-kit documentation. If the user agrees, integrate the approved additions into the actual application kit and preview them.

## New kit

Create these nine real, reusable components: Button, Chip, Input, Select, Checkbox, Radio, Switch, Tooltip, and Dialog. Use the selected preset and the [preset specification](references/presets.md). Separate kit appearance from interaction behavior: expose component-level options such as button size and variant, but do not require consumers to pass a Sharp/Rounded/Compact prop on each component. The chosen preset is applied at the kit or theme level.

Use the project's documented typography, spacing, sizes, radii, colors, and effects. Choose the closest appropriate documented value to each reference value, prioritizing semantic purpose and functional role, then numerical or perceptual closeness. Preserve relative ordering of sizes and component usability; do not map destructive, focus, or status roles to unrelated colors simply because they are numerically close. For a reference's derived value such as 2px less than another radius, choose the closest suitable documented value that remains smaller, when one exists. Prefer existing project tokens/classes over raw literals, and reuse the project's styling conventions. Document actual chosen mappings, ties, missing values, and fallbacks in the handover. If no comparable documented value or role exists, use a reasonable local fallback, label it as such, and offer to establish missing foundations; do not claim a framework default is documented project design. Do not overwrite or install a whole styleguide theme without authorization.

Base UI (`@base-ui/react`) is a React library. Use real Base UI primitives for supported React projects; add compatible React/Base UI dependencies and providers only as needed. For an Astro project, use its existing React integration or add a compatible integration and hydrate interactive components. Preserve the existing framework and components. For non-React projects, do not silently replace the framework or assume React is present: explain the compatibility limitation and ask whether adding React islands or adapting the visual/behavioral specifications to the existing framework is preferred; in non-interactive runs preserve the framework and implement equivalent accessible native/framework components, clearly report that Base UI was not used. Use the project's icon library where available; the reference uses Heroicons but no particular icon package is mandatory.

Implement accessible names, keyboard interaction, disabled and invalid states, and a clearly visible keyboard focus indication. Respect focus management and accessible labeling of overlay components; do not remove a focus outline without providing a sufficiently visible replacement. Verify behavior and visual states against the selected preset. The reference page is a style/behavior starting point, not a universal production component package; adapt it to the target project and ensure the actual components have usable APIs. Do not fabricate production actions in examples.

## Preview, integration, and handover

Follow [the preview contract](references/preview.md). Respect the actual router, global styling system, root providers, and existing `/uikit` route. If the route already exists, inspect and extend it without overwriting unrelated work. Keep it out of application navigation, sitemaps and indexed route lists. Apply `noindex`; do not treat it as access control. Prefer development-only access where the project's deployment conventions support it; if that is not possible, say so. Do not deploy or publish unless explicitly requested.

If Neueface is installed, configure its canvas to include the actual `/uikit` route using its existing settings and documented workflow; preserve other cards and pages, and do not install Neueface solely for this skill. Verify the canvas separately when available and report if verification was not possible.

Run the project's relevant checks, build, and a rendered preview. Verify real component imports, project styling, isolated preview chrome, relevant states, props accuracy, keyboard and focus behavior, responsive layout, and selected preset mappings. Existing components should stay unchanged unless the user authorized changes. Do not claim tests, a canvas, or a production action worked without evidence.

In the handover, provide the `/uikit` path, whether components were documented or created, the preset and sharp/soft decision when applicable, the actual component and theme locations, significant preset-to-token differences and unresolved/missing foundations, any non-React adaptation or fallback, checks run, canvas status when applicable, and relevant limitations. Once an existing kit is previewed, offer missing components and styling foundations rather than implementing them unasked.
