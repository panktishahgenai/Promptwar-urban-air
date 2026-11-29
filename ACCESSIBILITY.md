# Accessibility

## What is built in

- **Semantic HTML:** `header`, `main`, one `h1`, headings in order, a real `form`, `label`,
  `select` and checkbox controls.
- **Every input has a visible label** tied with `for`/`id` (checkboxes are wrapped in their label).
- **Keyboard:** all controls are native, so Tab reaches them. A skip link jumps to `#main`.
  Focus moves to the results after the form is submitted.
- **Screen readers:** results sit in an `aria-live="polite"` region; form errors use
  `role="alert"`.
- **Language:** a labelled English/हिन्दी selector rewrites every visible string and sets
  `<html lang>`, so screen readers switch pronunciation. Each option carries its own `lang`.
- **Errors are tied to their field:** an invalid field gets `aria-invalid` and a red border (not
  colour alone: 2px width), points at the message with `aria-describedby`, and receives focus.
- **Page title follows the language** (`<title>` is retranslated), and the Hindi word in the
  mixed-language selector label carries `lang="hi"`.
- **Touch targets:** every control is at least 44px tall; checkboxes are 24px inside 44px labels.
- **Forced-colours mode:** the button keeps a visible border.
- **Focus visible:** a 3px `:focus-visible` outline on all controls.
- **Contrast:** dark text (#1b2a2f) on light (#f6faf9); white on #0b6e5f for the button.
- **Mobile and zoom:** responsive viewport, rem units, full-width inputs, numeric keyboard for AQI.
- **Motion:** the only transition is inside `prefers-reduced-motion: no-preference`.
- **Plain language:** short sentences; "AQI" and "PM2.5" are the only jargon, and each step's
  impact line explains why it matters.
- **Poor connections:** the plan is computed in the browser, so a slow or failed network call
  never blocks it.

## What is checked automatically

`tests/a11y.test.ts` loads the real `index.html` into jsdom and runs **axe-core** on:

1. the empty form,
2. the page after a plan is shown,
3. the page switched to Hindi (also asserts `<html lang="hi">`),
4. a deliberately broken page, to prove the checker can fail (it reports `label` and `image-alt`).

The contrast rule is switched off in that test because jsdom cannot compute real colours, so
contrast was checked separately by running axe-core inside real Chrome (WCAG 2.0/2.1/2.2 A and AA
plus best-practice rules, contrast on): 0 violations on the empty form, the error state, the plan
and the Hindi page.

## Not done yet

- A manual pass with a real screen reader (NVDA or VoiceOver).
- More languages. Adding one is a single file in `src/copy/`.
- A high-contrast or dark theme.
