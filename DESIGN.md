# Any Event System Design System

This document describes the current visual foundation and sets conventions for extending the interface. Keep it aligned with `resources/css/app.css` and the shared components. The product requirements document defines event behavior, roles and authorization; this document defines how those workflows should look and behave in the UI.

## Scope and implementation status

| Area | Current source |
| --- | --- |
| Theme tokens and base styles | `resources/css/app.css` |
| Inertia pages | `resources/js/pages` |
| App, auth and settings layouts | `resources/js/layouts` |
| Shared UI primitives | `resources/js/components/ui` |
| App-specific components | `resources/js/components` |
| Appearance preference | `resources/js/hooks/use-appearance.tsx` |
| Event workflows and permissions | [Product requirements](docs/Event_Platform_PRD.md) |

The implemented UI includes the app shell, a dashboard placeholder, authentication pages and account settings. Event setup, participant operations, check-in, competitions, logistics and communications are defined in the product requirements but are not implemented as screens yet. Treat guidance for those workflows below as future-facing.

The welcome page remains the Laravel starter page and uses hard-coded colors. It is a known exception; migrate it when the page is redesigned. New and updated application screens use the semantic theme and shared components.

## Design direction

Build a clear, calm operational interface. Use neutral surfaces and borders to organize information, lime for primary actions, and purple only for chart series. Keep layouts compact enough for daily work while preserving readable text and clear task hierarchy.

- **Operational:** make the next useful action and current record state easy to find.
- **Structured:** use alignment, spacing and borders before adding decoration.
- **Restrained:** reserve strong color for actions, focus and meaningful destructive states.
- **Consistent:** reuse project components and interaction patterns.
- **Responsive:** keep essential data and actions available on small screens.

Avoid decorative gradients, glass effects, heavy shadows, arbitrary brand colors and motion that does not clarify a state change.

## Theme and color

`resources/css/app.css` is the source of truth for exact token values. It uses Tailwind's CSS theme, semantic custom properties, light and dark token sets, a class-based dark variant, and the shared base layer. Keep those declarations in place when changing the theme. Do not copy token values into components or add another palette to this document.

| Purpose | Tokens / utilities | Guidance |
| --- | --- | --- |
| Page canvas and text | `background`, `foreground` | Use for the application surface and primary text. |
| Cards and overlays | `card`, `card-foreground`, `popover`, `popover-foreground` | Use for grouped content, menus and dialogs. |
| Primary action | `primary`, `primary-foreground` | Use for the main action in a context. Lime does not mean success. |
| Quiet surfaces | `secondary`, `muted`, `accent` and foregrounds | Use for secondary actions, supporting content, hover and selection. |
| Destructive state | `destructive`, `destructive-foreground` | Reserve for errors and destructive actions. Verify the foreground pair before use. |
| Boundaries and focus | `border`, `input`, `ring` | Use semantic border and keyboard-focus utilities. |
| Navigation | `sidebar-*` | Use the sidebar primitive's token-based active and hover styles. |
| Charts | `chart-1` through `chart-5` | Use in sequence for related data series, with labels or other non-color cues. |

Prefer utilities such as `bg-background`, `text-foreground`, `border-border` and `ring-ring`. The universal base rule sets border color; it does not create a border. Add `border` when a visible boundary is needed.

### Color cautions

- The palette has no dedicated success, warning or information tokens. Use clear labels and icons; do not create page-specific status colors or treat primary lime as a success indicator.
- Avoid small `text-primary` on a light surface. Use readable foreground text and an underline for ordinary inline links. The shared `Button` link variant uses `text-primary`; check its use at small text sizes.
- `destructive-foreground` is defined in both themes but currently repeats the destructive value. It is not a proven text-on-destructive pair. The shared destructive `Button` and `Badge` use white text; verify those combinations in light and dark themes before relying on them for important actions.
- The sidebar primary and foreground values are distinct from the general primary pair. Do not place small text on a sidebar-primary fill without checking contrast.
- Chart tokens are purple and retain the same values in both themes. Check them against the rendered chart surface. Do not use chart colors for record statuses.

## Appearance and dark mode

The app supports Light, Dark and System preferences. `resources/views/app.blade.php` applies the root `.dark` class before first paint. `resources/js/hooks/use-appearance.tsx` persists the selected mode, responds to system preference changes when System is selected, and updates the browser color scheme. The shared Sonner toaster follows the selected appearance.

Use semantic tokens for theme variation. Use `dark:` utilities only for a non-token difference that cannot be expressed through the existing variables. Review menus, dialogs, sheets, native controls, focus rings and toasts in both themes.

## Typography

| Use | Current family or pattern |
| --- | --- |
| Interface, controls and body | Geist via `font-sans`; `resources/views/app.blade.php` applies it to the body. |
| Display emphasis | Bricolage Grotesque via `font-display`; loaded and available, but not used by current pages. Apply selectively to short, prominent headings. |
| Fixed-width values | No project-specific mono family is configured. Use the available `font-mono` utility only when alignment or identifier readability needs it. |

The Google Fonts import includes system fallbacks. Keep those fallbacks so text remains usable if external font loading fails. There is no project-specific monospace font; update `app.css` and this document if a new font family is introduced.

Follow the existing utility-based hierarchy: `Heading` uses a 20px semibold page heading or a 16px medium compact heading; supporting descriptions use muted 14px text. Use `CardTitle` and explicit utility sizing for section titles. Use sentence case for page titles, controls, table headings and statuses. Use tabular numerals when values need column alignment. Do not shrink body text to fit dense content.

## Geometry, spacing and depth

- The base radius is `0.625rem`; `rounded-sm`, `rounded-md` and `rounded-lg` map to 6px, 8px and 10px.
- Reuse existing component geometry. The shared `Card` and some layout surfaces use `rounded-xl`, which is not explicitly mapped in `app.css`; do not claim it is one of the custom radius tokens or globally override it.
- Follow Tailwind's 4px spacing rhythm. Use tighter gaps for controls, larger gaps between sections, and whitespace before adding another surface.
- Shared buttons and inputs are 36px high by default. Buttons also provide 32px and 40px sizes; icon buttons default to 36px. Provide targets of at least 44px for touch-critical controls in mobile operational workflows.
- Prefer borders and surface contrast for grouping. Existing cards and dialogs use restrained shadows; avoid adding elevation to every section.

## Application shell and page layout

The active authenticated layout is `AppSidebarLayout`, which composes `AppShell`, `AppSidebar` and `AppSidebarHeader`. It provides the collapsible desktop sidebar, mobile navigation drawer and breadcrumb area. Keep page content inside this shell rather than creating a second application-wide navigation pattern.

Authentication pages use `AuthLayout`; the current wrapper selects the simple layout, while simple, card and split layout components are available. Account settings use `SettingsLayout` with Profile, Security and Appearance navigation.

For a new operational page, use this reading order:

1. A heading with a concise task description and any page-level action.
2. Search, filters or controls close to the data they affect.
3. The main form, list, table or workflow.
4. Pagination, supporting actions or an empty state beside the relevant content.

Use the existing `Heading`, breadcrumb and layout patterns. Keep forms and reading content at a comfortable width. Let data-heavy views use available space.

## Shared component patterns

### Buttons and actions

Use the shared `Button` variants: `default`, `outline`, `secondary`, `ghost`, `destructive` and `link`. Use one visually primary action per context. Make action labels describe the outcome, such as “Import participants” or “Confirm result,” when a generic label would be unclear.

Keep button width stable while loading, disable repeat submissions, and expose busy state where appropriate. Distinguish disabled controls from loading controls. Use icon-only buttons only when the action is familiar and the button has an accessible name.

### Forms

Use the existing `Label`, `Input`, `Select`, `Checkbox` and `InputError` components where they fit. Keep visible labels above controls, helper text near the field, and validation messages beside the cause. Associate errors with their controls and expose invalid state. Preserve entered values after recoverable errors.

Use the existing focus treatment and input boundary. A low-contrast border alone may not identify a control; check the control in both themes and reinforce it with a visible focus state and appropriate surface contrast.

### Cards and metrics

Use `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardContent` and `CardFooter` to group one coherent unit of information or work. Do not wrap every section in a card. Prefer separators and spacing inside an established surface.

Metrics should identify what the value measures and include a useful comparison or time context when available. Do not color every metric lime.

### Tables and record lists

There is no shared table primitive in `resources/js/components/ui` yet. Use semantic table markup for tabular data and the current tokens and utility patterns; introduce a shared table component only when repeated behavior justifies it.

Put identifying information first, keep headers concise, use tabular numerals for aligned values, and pair status text with any icon. Use real links or buttons for row actions; do not make a row interactive without a keyboard-accessible equivalent. Keep selection, detail navigation and row actions distinct.

On narrow screens, use horizontal scrolling or a deliberate compact record view. Preserve the identifying field, status and essential actions; do not squeeze text until it becomes unreadable.

### Badges and statuses

The current `Badge` variants are `default`, `secondary`, `destructive` and `outline`. The default variant uses the lime primary color, so do not use it as an unexamined generic status badge. Prefer neutral `secondary` or `outline` treatments for ordinary states and reserve destructive styling for error meaning. Always include a readable state label; color and icon alone are insufficient.

### Dialogs, sheets and feedback

Use `Dialog` for a short blocking decision or compact form. Use `Sheet` when a user needs to retain list context while inspecting or editing a record. Keep titles, close controls and action consequences clear. Use the existing Radix-based primitives so keyboard and focus behavior remain consistent.

Use the shared Sonner `Toaster` for brief outcomes that need no decision. Use an inline `Alert` for persistent errors or conflicts. Use `Skeleton` or `Spinner` only when content or an action is actually pending. Provide useful empty and filtered-empty states, and preserve context on recoverable failures.

## Future event workflow guidance

Refer to the [product requirements](docs/Event_Platform_PRD.md) for module behavior, role boundaries, publishing rules and private data requirements. Apply these visual rules as the screens are implemented:

- Show event and resource context before staff actions. An import review should make proposed inserts, updates, skips and errors clear before commit.
- Keep manual participant lookup available with scanning. Show explicit outcomes such as accepted, already checked in, ineligible and not verified; never present an unconfirmed scan as successful.
- Match competition views to the format. Use brackets for head-to-head progression and tables or leaderboards for multi-entrant and ranked results. Provide a readable list or table alternative when a bracket needs panning.
- Keep room, contact, lobby and other private details out of public views and unauthorized staff contexts.
- Event branding is specified by the product requirements but is not implemented in the current UI. Until scoped branding exists, use the installation theme. When it is implemented, scope theme overrides to the active event and its rendered overlays.

## Responsive behavior

Start with the existing sidebar's mobile drawer and desktop collapse behavior. Stack page headings, actions and filter controls when width is limited. Avoid hiding primary actions or essential status on mobile. Make sheets and dialogs usable at viewport width, with bounded or scrollable content where necessary.

Review new screens at 360px, 768px, 1024px and 1440px widths, plus browser text zoom. Keep focused controls visible when toolbars or sheets scroll. Use at least 44px targets for touch-critical actions, even when the visible icon is smaller.

## Accessibility

- Aim for 4.5:1 contrast for normal text and 3:1 for large text and essential UI indicators. Token values do not prove that a rendered pair passes.
- Preserve visible keyboard focus in both themes. Add an offset or contrasting outline when the ring alone is not clear against adjacent surfaces.
- Use semantic elements, visible form labels, clear accessible names for icon-only actions and keyboard-operable controls.
- Never communicate status, errors, selection or verification through color alone.
- Respect disabled and busy states, prevent accidental duplicate submissions, and announce important asynchronous outcomes appropriately.
- Respect reduced-motion preferences. Use motion to clarify state changes, not as decoration.
- Keep DOM and focus order aligned with the visual reading order as layouts reflow.
- UI visibility does not grant permission. Server authorization and event-scoped access remain required by the product requirements.

## Content and iconography

Use concise, concrete language. Name the record, state or outcome; avoid generic messages such as “No data available” when a useful explanation is possible. Prefer sentence case and labels that make actions clear without surrounding context.

Use the installed Lucide icons at the existing `size-4` scale for ordinary controls and navigation. Icons support text labels; they do not replace them unless the action is widely understood and has an accessible name. Use a consistent icon for the same meaning across pages.

## Implementation rules

### Do

- Keep exact theme values in `resources/css/app.css`; use semantic utilities in React.
- Reuse components under `resources/js/components/ui` and app patterns under `resources/js/components`.
- Follow the current page and layout structure under `resources/js/pages` and `resources/js/layouts`. Add feature-specific folders when the implemented scope benefits from them.
- Use Inertia navigation and generated Wayfinder route helpers for internal pages.
- Add a shared component only when an existing primitive cannot express a repeated pattern.
- Keep event-specific behavior and permissions consistent with the product requirements.

### Avoid

- Adding arbitrary hex, RGB or OKLCH colors to React components when a semantic token fits.
- Adding an unreviewed status palette, global radius override or one-off version of a shared control.
- Using nested cards to create hierarchy that spacing or separators already provide.
- Using color alone for state or relying on hidden navigation to enforce access.
- Adding a dependency for a pattern already covered by the installed primitives.

## Review checklist

- [ ] The page uses the current shell, shared components and semantic tokens.
- [ ] No copied palette, font or geometry conflicts with `app.css`.
- [ ] Heading, action, form, data and empty-state hierarchy is clear.
- [ ] Light and dark states are reviewed, including destructive, focus and disabled treatments.
- [ ] Status meaning remains clear without color, and text remains readable at zoom.
- [ ] Keyboard use, accessible names, labels and focus order work.
- [ ] Essential actions and record identity remain available at mobile widths.
- [ ] Event screens follow the product requirements for permissions and private data.
