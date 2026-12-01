/**
 * Board styles.
 *
 * Visual language borrowed from the Harness chrome rather than invented: 12–13px
 * type, 6–8px radii, flat surfaces, one accent per state. The board is a
 * *popover*, so it carries a raised surface and a shadow; the rows inside it are
 * flush lists, not cards.
 *
 * State colour is the only colour in the file and it always comes from a theme
 * token (`--dsw-alias-*`), so light/dark switching is automatic. Tints are
 * derived with `color-mix` instead of hardcoded rgba, which keeps the
 * token-only rule testable.
 *
 * Token NAMES are not evidence of what they paint. Read out of the shipped
 * theme: `brand-primary` is `#0f1115` (near-black, not an accent) and
 * `state-idle-primary` is `#d4d4d4` (invisible on a white sidebar), so keying
 * the three boards off them produced a black dot, a second black dot and a dot
 * that was not there. The accents used are the ones that actually resolve to
 * three distinguishable states in both themes: `state-warn-label` (amber),
 * `state-business-primary` (the product blue) and `label-tertiary` (grey).
 * Verify a token's resolved value before depending on its meaning.
 *
 * The CSS is a string rendered inside the component on purpose: the `<style>`
 * element unmounts with it, so no global stylesheet can outlive the plugin (the
 * Harness exposes no `ctx.styles` service to a static bundle).
 * @module dsh-plugin-status-board/client/styles
 */
/** CSS injected by the board component. */
export declare const PANEL_CSS: string;
