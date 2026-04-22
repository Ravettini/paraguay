# Design System Document: Territorial Management (Paraguay)

## 1. Overview & Creative North Star: "The Sovereign Archive"

This design system moves away from the "generic dashboard" aesthetic to embrace **The Sovereign Archive**. The goal is to provide a visual experience that feels as stable as a stone monument and as organized as a legal manuscript. We are designing for territorial management—an act of national importance. 

The "North Star" is a high-end, editorial approach to administrative software. We avoid the "tech-startup" look (bubbles, vibrant gradients, playful animations) in favor of **Institutional Elegance**. We use intentional asymmetry, generous white space, and sophisticated tonal layering to create a sense of calm authority. Every element must feel intentional, secure, and profoundly reliable.

---

## 2. Colors: Tonal Sovereignty

Our palette is rooted in the colors of the Paraguayan flag but distilled into a professional, "Sober-Luxury" spectrum.

### The "No-Line" Rule
**Borders are a design failure in this system.** Do not use 1px solid lines to separate sections or cards. Hierarchy must be established through background shifts using the `surface-container` tokens. Use the contrast between `surface` (#f8f9fb) and `surface-container-low` (#f2f4f6) to define major work areas.

### Surface Hierarchy & Nesting
Treat the UI as a series of physical layers of fine paper.
*   **Base:** `surface` (#f8f9fb) for the main application background.
*   **Sectioning:** `surface-container-low` (#f2f4f6) for sidebar containers or secondary zones.
*   **Focus:** `surface-container-lowest` (#ffffff) for primary data cards and tables. This creates a "lifted" feel without using drop shadows.

### Signature Textures
For primary actions or high-level territorial headers, use a subtle **Sovereign Gradient**: A transition from `primary` (#001855) to `primary_container` (#002a84) at a 135-degree angle. This adds a "silk-press" depth that flat color cannot achieve.

---

## 3. Typography: The Editorial Authority

We use **Inter** for its mathematical precision and exceptional legibility in dense data environments.

*   **Display & Headlines:** Use `display-md` (2.75rem) for main dashboard titles. Set these with tight tracking (-0.02em) to mimic high-end editorial layouts.
*   **Body Narrative:** Use `body-md` (0.875rem) for general data. Ensure line height is generous (1.5) to prevent eye fatigue during long administrative sessions.
*   **The Label System:** `label-md` and `label-sm` are your most powerful tools for "Territorial Management." Use them in uppercase with slight letter spacing (+0.05em) for table headers and metadata to provide a "cataloged" feel.

---

## 4. Elevation & Depth: Tonal Layering

Traditional shadows are too "digital." We use **Ambient Depth**.

*   **The Layering Principle:** Place a `surface-container-lowest` (#ffffff) card on top of a `surface-container` (#eceef0) background. The 1.5% shift in brightness is enough for the human eye to perceive depth without visual clutter.
*   **Ambient Shadows:** For floating modals or dropdowns, use a "Cloud Shadow": `box-shadow: 0 20px 40px rgba(25, 28, 30, 0.06);`. It must feel like an object hovering in natural light.
*   **The "Ghost Border":** If a border is required for accessibility in forms, use `outline-variant` (#c3c6d1) at **20% opacity**. It should be felt, not seen.
*   **Glassmorphism:** For the side navigation (SideNav), use `surface` with a 90% opacity and a `backdrop-filter: blur(12px)`. This keeps the territorial map (geographic blocks) visible behind the navigation, maintaining spatial context.

---

## 5. Components: Administrative Precision

### Cards & KPI Metrics
*   **Constraint:** No borders. Use `surface-container-highest` for a subtle header bar within a card.
*   **KPIs:** Large `headline-lg` numbers in `primary`. Pair with a `secondary` (Deep Red) accent for negative trends, but keep the icon small and sophisticated.

### Robust Tables (The Core)
*   **Rule:** Forbid divider lines. Use alternating row colors (Zebra striping) using `surface` and `surface-container-low`.
*   **Header:** `label-md` in `on_surface_variant`, uppercase. 
*   **Cell Padding:** High density (vertical 12px, horizontal 24px) for a professional look.

### Geographic Blocks
*   When displaying maps or territorial data, wrap the container in `lg` (0.5rem) roundedness. 
*   Use a "Ghost Border" to define the map's edge against the `surface`.

### Buttons
*   **Primary:** `primary` background with `on_primary` text. No rounded corners (`none` or `sm`). Sharp corners convey institutional discipline.
*   **Secondary (Action):** `surface-container-high` background with `on_surface`. This allows the button to blend into the layout until needed.

### Input Fields
*   Use the "Underline" style rather than a box if possible, or a very light `surface-container-highest` fill. Labels should always be visible (never placeholder-only) to maintain institutional clarity.

---

## 6. Do's and Don'ts

### Do
*   **Do** use `secondary` (#b8120b) sparingly. It is a "State Color"—reserved for critical errors, urgent territorial alerts, or "Decreto" status.
*   **Do** use extreme vertical white space. If you think there is enough space between sections, double it. Space is a sign of prestige.
*   **Do** prioritize "Desktop-first" precision. Focus on hover states and keyboard navigation shortcuts.

### Don't
*   **Don't** use 100% black. Use `on_surface` (#191c1e) for all text to keep the "Sober" tone.
*   **Don't** use standard shadows. If a component looks like it's "floating" with a heavy shadow, it's too "Startup."
*   **Don't** use rounded corners above `md` (0.375rem) for primary UI elements. Sharp edges feel more legal and formal.

---

## 7. Language & Tone

The interface must communicate in **Formal Castilian**.
*   Instead of "Eliminar," use "Archivar" or "Remover de Registro."
*   Instead of "Configuración," use "Gestión Administrativa."
*   Instead of "Éxito," use "Operación Completada Exitosamente."

This linguistic precision, combined with the "Sovereign Archive" visual style, ensures the application feels like an official extension of the Paraguayan state.