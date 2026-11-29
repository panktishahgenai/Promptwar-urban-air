# Accessibility

- **Semantic HTML:** `header`, `main`, one `h1`, headings in order, real `form`, `label`,
  `select` and checkbox controls.
- **Every input has a visible label** tied with `for`/`id`.
- **Keyboard:** all controls are native, so they are reachable by Tab. A skip link jumps
  to `#main`. Focus moves to the results after submit.
- **Screen readers:** results sit in an `aria-live="polite"` region; form errors use
  `role="alert"`.
- **Focus visible:** a 3px `:focus-visible` outline on all controls.
- **Contrast:** dark text (#1b2a2f) on light (#f6faf9); white on #0b6e5f for the button.
- **Mobile and zoom:** responsive viewport, rem units, inputs are full width, number
  input uses `inputmode="numeric"`.
- **Motion:** the only transition is wrapped in `prefers-reduced-motion: no-preference`.
- **Plain language:** short sentences, no jargon beyond "AQI" and "PM2.5", each explained
  by its impact line.
- **Works on a poor connection:** the plan is computed locally in the browser, so a slow or
  failed network call never blocks the user.

Not yet done: translations (Hindi and other regional languages would help many families),
and a formal screen-reader pass with NVDA/VoiceOver.
