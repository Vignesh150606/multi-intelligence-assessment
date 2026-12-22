# Design

The tokens and shared classes are in `src/theme.css`.

- **Colour:** petrol `#0f4c5c` marks actions and selection. Ink `#10262e` on canvas `#f3f6f7` and white panels. Each intelligence owns one colour: spatial teal `#0b6e7a`, linguistic amber `#a86200`, musical rose `#c03a55`. Use them only where that intelligence is named. Green, amber and red are for status.
- **Type:** Anek Tamil Variable for both scripts, on a fixed rem scale. Body lines stay under 80 characters.
- **Layout:** sidebar on wide screens, bottom tabs up to 960px, a bare header during timed tests. Lists are rows and scores are tables. Panels are never nested.
- **Steps:** `StudyPath` shows Read, Test A, Study, Test B and Compare on every lesson screen.
- **Logo:** MIA, drawn as a sound wave (musical), a text cursor (linguistic) and a pyramid (spatial). `Logo.jsx` and `public/favicon.svg`.
- **Home page:** about the three intelligences, with one small sample task for each. Samples must not repeat real test questions. The spatial shape is CSS 3D that students drag or turn; it never moves by itself.
- **Avoid:** decorative gradients, emoji, arrows typed as text, coloured card grids, captions under images, all-caps labels.
- **Access:** 44px targets, visible focus, 4.5:1 text contrast, `lang="ta"` on Tamil text.
