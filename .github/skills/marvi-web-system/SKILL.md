---
name: marvi-web-system
description: "Use when creating or modifying modules, panels, navigation, inventory, sales, administration, or shared data in the Marvi static web system. Prioritize Bootstrap 5.3.3, preserve Marvi's identity and localStorage data, and migrate visuals progressively without abrupt changes."
argument-hint: "Describe the module or behavior to add or correct."
---

# Marvi Web System

## Purpose

Maintain the Libreria Bazar Marvi web system consistently while adding modules or correcting existing behavior.

## When to Use

- Add a new system panel or module.
- Modify Ventas, Administración, Inventario, or the shared catalog.
- Fix synchronization, stock, product, or navigation behavior.
- Refine responsive layout without changing the established visual identity.

## Required Conventions

- Keep the project as static HTML, CSS, and JavaScript unless the user explicitly requests an architecture change.
- Keep HTML, CSS, and JavaScript separated by module.
- Use Bootstrap 5.3.3 as the primary and priority tool for interface structure and visual components.
- Load Bootstrap CSS and JavaScript exactly once across the project; do not add Bootstrap 4, Bootstrap 5.0-5.2, Bootstrap 5.3.x variants, or duplicate Bootstrap 5.3.3 libraries.
- Use Bootstrap CDN 5.3.3 assets consistently and include the matching CSS integrity and bundle integrity values verified against the official 5.3.3 release.
- Prefer Bootstrap's HTML structure and utility classes before adding custom CSS.
- Use Bootstrap's Grid system with `.container`, `.container-fluid`, `.row`, and responsive `.col-*` classes for layout and module distribution.
- Use Bootstrap components for forms, buttons, navigation, searches, tabs, tables, cards, alerts, toasts, modals, pagination, badges, dropdowns, and responsive behavior.
- Use Bootstrap utility classes for spacing, sizing, alignment, flex behavior, ordering, typography, backgrounds, borders, and visibility.
- Do not create custom HTML components or CSS classes that duplicate a Bootstrap component already available.
- Do not replace Bootstrap components with custom implementations unless Bootstrap does not cover the required behavior or the exception is explicitly justified.
- Eliminate progressively custom CSS rules that duplicate Bootstrap Grid, flexbox, spacing, sizing, forms, buttons, navigation, tables, cards, tabs, search, or notification behavior.
- Avoid rigid widths, heights, absolute positioning, fixed two-column distributions, and desktop-only layouts that conflict with responsive behavior.
- When custom CSS is necessary, limit it to:
  - Librería Bazar Marvi's existing visual identity and preserved brand colors.
  - Existing accessibility features and additional accessible states.
  - A specific behavior or visual exception that Bootstrap cannot provide reasonably.
- Do not redefine or restyle Bootstrap broadly. Scope any brand override to the Marvi shared/header classes or to a documented module exception.
- Preserve exactly the existing Marvi colors, logo, brand identity, typography choices, module labels, module names, and established visual characteristics.
- Do not change the existing color values, brand assets, logo placement, or identity merely to make Bootstrap defaults more prominent.
- Keep static HTML, JavaScript, `localStorage`, module boundaries, DOM behavior, and existing business logic intact unless the user explicitly requests a separate functional change.
- Preserve the existing shared `marvi-products` catalog and all existing inventory, sales, administration, and synchronization behavior.
- Use `<img>` elements only with relevant `alt` text. Product images must be small and must include an accessible alternative when no product image exists.
- Use icon, text, badge, or placeholder alternatives rather than inventing a product image when an image is unavailable.
- Preserve all existing keyboard, focus, label, `aria-*`, live-region, reduced-motion, contrast, and text-size accessibility features.
- Do not remove labels or accessible descriptions to make markup visually simpler.
- Reuse the header structure and classes from `ventas.html` and `ventas.css`:
  - Orange background.
  - MARVI brand and module subtitle on the left.
  - Navigation links for Ventas, Administración, Inventario, and Gerencia.
  - Active link for the current module.
  - Logo aligned on the right.
  - Responsive collapsed navigation on small screens.
- Preserve the header's existing colors, size, typography, spacing, link order, and logo placement while migrating its structure to shared Bootstrap navbar classes.
- Do not introduce abrupt changes to module layouts, header appearance, or established interaction patterns.
- Preserve responsive behavior at desktop, tablet, and mobile widths.
- Use `localStorage` key `marvi-products` as the shared catalog source.
- Identify products by their barcode `code`, not by array position or display name.
- Preserve fields that are not being edited, especially `stock` and `minStock`.
- Persist changes after edits, inventory updates, and completed sales.
- Refresh or synchronize modules when shared catalog data changes.
- Keep user-visible success and error states explicit and temporary where appropriate.

## Mandatory Dependency Review

Before modifying any HTML, CSS, or JavaScript file, inspect and record the dependencies that the change can affect:

1. Identify every HTML element whose classes, IDs, structure, `data-bs-*` attributes, or hidden/visible state are referenced by JavaScript or CSS.
2. Identify every JavaScript selector, event listener, dynamic node, Bootstrap API, and `localStorage` operation related to the target file.
3. Identify every CSS selector, Bootstrap class, utility class, CSS variable, media query, and accessibility rule related to the target markup.
4. Confirm whether Bootstrap CSS or JavaScript is loaded once, in the required 5.3.3 version, and with valid matching integrity values.
5. Confirm that removing or replacing a custom class will not break dynamic rendering or business logic.
6. Confirm whether the change affects other modules that use `marvi-products`, stock, minimum stock, categories, navigation, or the shared header.
7. Confirm that the existing labels, language, focus behavior, ARIA attributes, keyboard behavior, and live regions remain intact.
8. Confirm that replacing CSS with Bootstrap classes does not change the Marvi colors, logo, branding, or intended visual hierarchy.
9. Make the smallest coherent change across HTML, CSS, and JavaScript when a dependency requires all three to remain synchronized.
10. Revalidate the exact behavior and responsive rendering after every visual migration, even when JavaScript logic is not intentionally changed.

Do not edit a file if the dependencies are not understood. Preserve shared data and inventory behavior by default; add or change no fallback behavior until it has been reviewed across all modules.

## Bootstrap 5.3.3 Migration Rules

- Bootstrap must be loaded before module-specific CSS so that Marvi overrides can be explicit and limited.
- Add module CSS after Bootstrap CSS and `accessibility.css`, unless the existing stylesheet order is intentionally changed during a documented migration.
- Bootstrap JavaScript must be loaded once and after the HTML that will use Bootstrap components.
- Prefer native Bootstrap components and data attributes such as `data-bs-toggle`, `data-bs-target`, `data-bs-dismiss`, and `data-bs-theme` instead of custom JavaScript behavior.
- Custom JavaScript may be used for catalog, sales, inventory, and synchronization logic. It must not duplicate Bootstrap component behavior.
- Prefer Bootstrap Grid breakpoints over custom `@media` rules. Custom breakpoints are allowed only for a documented Marvi identity or accessibility exception.
- Replace fixed `grid-template-columns`, manual flex distributions, and rigid sizes with `.row`, `.col-*`, `.d-flex`, `.gap-*`, spacing utilities, or responsive sizing utilities.
- Replace duplicated notice/modal markup with Bootstrap `.toast`, `.alert`, or `.modal` components when the behavior and wording fit.
- Use `.card` and `.card-body` for product, editor, settings, and result containers when preserving the intended hierarchy.
- Use `.table`, `.table-responsive`, `.table-striped`, `.table-hover`, `.align-middle`, `.badge`, and table state classes rather than recreating table presentation manually.
- Use `.form-label`, `.form-control`, `.form-select`, `.input-group`, `.btn`, `.mb-*`, `.mt-*`, validation classes, and feedback elements for forms and searches.
- Use `.navbar`, `.navbar-nav`, `.nav-item`, `.nav-link`, and `.collapse` for module navigation.
- Use `.nav-tabs`, `.nav-pills`, or `.pagination` for category and tab-like navigation instead of custom button groups.
- Use semantic Bootstrap button variants for ordinary actions and semantic states. Preserve Marvi orange or existing brand colors only through documented overrides.
- Preserve disabled, warning, danger, success, and empty states accessibly. Do not rely only on color.
- Keep existing classes needed by JavaScript when migrating markup. Add Bootstrap classes; do not remove selectors or DOM hooks until all references have been migrated and verified.
- Avoid `innerHTML` rebuilds that depend on custom DOM structures when a semantic Bootstrap structure can represent the result. If dynamic `innerHTML` is retained, escape user/catalog values and preserve accessibility attributes.

## Public Site and Staff Access

- `index.html` (+ `sitio.css`, `sitio.js`) is the public business website. It reads `marvi-products` read-only and must never write to it.
- `acceso.html` (+ `styles.css`, `script.js`) is the staff login, linked only through the discreet lock icon in the public footer.
- Roles, permissions and demo users are defined only in `roles.js` (Administrador: all modules; Gerente: all except Administración; Encargado de almacén: Inventario; Vendedor: Ventas). The first module in each role list is its home page.
- Every internal module loads `roles.js` and then `auth-guard.js` in `<head>` and has `noindex` meta. New internal modules must do the same and include the "Sitio web" and `data-marvi-logout` nav items.
- The session lives in `sessionStorage` key `marvi-session`. Demo credentials are client-side only; do not present them as real security.

## Module-Specific Rules

### Ventas

- Use Bootstrap Grid for the search/catalog area and the ticket area.
- Use `.form-control`, `.input-group`, `.list-group` or accessible search result markup, and semantic `.btn` controls for product search.
- Use `.card` or a documented ticket exception for product details and the ticket container.
- Use a Bootstrap table or a semantic grid-compatible structure for ticket columns and item quantities.
- Use `.modal` or `.toast` for sale confirmation and temporary notifications instead of a custom fixed-position notice.
- Use Bootstrap `.btn` controls for adding products, changing quantities, disabling unavailable actions, and confirming sales.
- Preserve live subtotal, IGV 18%, total, stock limit, cart quantity, code-based lookup, and sale confirmation behavior.
- Do not let visual migration change stock decrement timing or remove the final stock validation.
- Preserve `[ stock unid. ]`, unavailable states, and disabled controls for out-of-stock products accessibly.

### Administración

- Use Bootstrap Grid for the catalog and editor columns.
- Use `.card`, `.card-header`, and `.card-body` for product information and product editing.
- Use `.form-label`, `.form-control`, `.row`, `.col-*`, validation classes, and feedback elements for product fields.
- Use `.input-group` and `.btn` components for catalog search and clear/new actions.
- Use Bootstrap buttons for cancel, save, edit, and create operations.
- Use `.modal` only if a confirmation or editor dialog is necessary; use `.toast` or `.alert` for temporary save feedback.
- Preserve create and edit modes, disabled fields before editing, merging with existing product objects, and retention of existing `stock` and `minStock`.
- Preserve code-based product selection and do not overwrite unrelated product fields.
- Preserve browser/native validation or improve it with Bootstrap feedback without removing validation.

### Inventario

- Use Bootstrap Grid for the stock list and settings panel.
- Use `.input-group`, `.form-control`, `.list-group`, or accessible suggestion components for stock search.
- Use `.table`, `.table-responsive`, `.table-hover`, `.table-striped`, and `.align-middle` for the stock list.
- Use `.badge`, `.alert`, or semantic text/icon combinations for OK, low-stock, and no-stock states.
- Use `.card` or `.card-body` for settings and existing product details.
- Use `.form-control`, `.form-label`, `.row`, `.col-*`, validation feedback, and semantic buttons for stock and minimum-stock edits.
- Use `.modal` or `.alert` for critical-stock notification instead of custom fixed-position dialogs.
- Preserve exact stock and `minStock` updates, code-based selection, and synchronization with `marvi-products`.
- Preserve low-stock calculation, no-stock status, disabled editing until selection, update feedback, and stock alerts.
- Small warning/danger icons may remain only when they provide a useful accessible indication alongside text.

### Gerencia

- Use Bootstrap Grid for the main management layout.
- Use `.nav-pills`, `.nav-tabs`, or `.pagination` for category filters and category paging.
- Use `.table`, `.table-responsive`, `.table-hover`, `.table-striped`, and `.align-middle` for critical supply listings.
- Use `.badge` and semantic text for AGOTADO, RIESGO, and OK states.
- Use `.card` only if it improves the grouping of filters or table content without changing the established information hierarchy.
- Preserve category pagination, active category state, `aria-pressed`, filtering, and supplier fallback behavior.
- Preserve status rules: stock 0 is AGOTADO, stock below `minStock` is RIESGO, and otherwise it is OK.
- Preserve code-based and shared catalog synchronization.
- Avoid fixed table heights and horizontal overflow except as a responsive fallback while migrating toward Bootstrap responsive tables.

## Workflow

1. Inspect the related HTML, CSS, and JavaScript before editing.
2. Complete the mandatory dependency review for Bootstrap, DOM, CSS, JavaScript, `localStorage`, and shared modules.
3. Locate existing shared patterns and reuse Bootstrap components and utilities instead of duplicating behavior.
4. Implement the smallest complete change in the affected module(s).
5. Update every panel affected by shared catalog or stock behavior.
6. Preserve existing labels, language, accessibility attributes, identity, and responsive layout.
7. Validate the exact behavior in a browser:
   - Navigation and active state.
   - Shared product and stock values.
   - Editing without losing unrelated fields.
   - Sales updating inventory.
   - Empty and low-stock states.
   - Responsive header and collapsed menu.
   - Bootstrap components and utility classes in the affected viewport sizes.
   - Accessibility focus, labels, live regions, and reduced motion.
8. Report the files changed, Bootstrap components adopted, custom CSS retained, and validation performed.

## Data Rules

- When loading products, normalize numeric `stock`, `minStock`, `cost`, and `price` values.
- When editing a product, merge editable fields into the existing object rather than replacing it with a partial object.
- When completing a sale, validate current stock again, subtract quantities by product code, and save the complete catalog.
- Do not use module-specific fallback stock values that can overwrite or contradict the shared catalog.
- New products may start with stock `0`, but existing products must retain their current stock.

## Visual Change Policy

- Bootstrap 5.3.3 is the default implementation option for every interface structure and component.
- Prefer progressive Bootstrap migrations that preserve the established palette and spacing.
- Remove or simplify custom CSS only after confirming that Bootstrap provides the behavior and no JavaScript selector is affected.
- Custom CSS may remain for Marvi identity, accessibility, and documented exceptions that Bootstrap cannot reasonably provide.
- Do not redesign a module's header while implementing unrelated functionality.
- If a new control is needed, use Bootstrap markup and classes first.
- If Bootstrap customization is necessary, preserve the existing Marvi colors and identity and document why the override is justified.
- Keep disabled, warning, danger, success, and empty states visually clear and accessible.
