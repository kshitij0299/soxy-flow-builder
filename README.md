# Soxy flow builder

A drag-and-drop prototype for the Soxy running app. Arrange iOS-style components on iPhone screens, link the screens together, then tap through the result.

It is plain HTML, CSS and JavaScript. There is nothing to install: download the folder and open `index.html` in a browser.

## V1 and V2

The switch beside the title changes the whole prototype: components, screens and flows.

- **V1** is the first version, exactly as it was.
- **V2** starts from V1 and adds twelve ideas. Its new components are under the "New in V2" filter in Build, and its new flows come first in Flows.

| New in V2 | Where to see it |
| --- | --- |
| Drag a run to another day, with a warning when hard days touch | Plan |
| Time off for being away or ill | Plan, "Life gets in the way?" |
| Before and after for any plan change, before it is saved | After any suggested change |
| The current step while running, and hold to finish | Running |
| An honest first two weeks, while Soxy learns your stride | "Your first two weeks" flow |
| What is behind the readiness score | Readiness |
| All 16 weeks in one chart | Plan |
| A proper page for every session | Tap any day |
| Soxy on detail screens, talking about that screen | Readiness, Form report, Fitness |
| Week in review | Today |
| What helps and what hurts your form | Body |
| Choices after a missed run or a long break | "A missed run" and "Back after a break" flows |

Each version keeps its own changes and its own undo.

## The three views

- **Build**: drag a component onto the phone, reorder it, or drag it off to remove it. Drag a screen onto the tab bar to add a tab, or onto a component to link it.
- **Play**: tap through the app, or follow a flow that highlights the next tap. Any path you take can be saved as a flow.
- **Flows**: every flow as a storyboard. A step with no link between its screens is marked "No link yet".

**Copy layout** copies your arrangement as text, which can be pasted back in to load it. Changes are saved only in your own browser.

## Good to know

This is a design prototype, not the app. All numbers, runs and Soxy replies are samples, and nothing here is medical advice.

## Files

| File | What it holds |
| --- | --- |
| `blocks.js` | V1's components, grouped by feature |
| `screens.js` | V1's screens, tab bar, flows and home layouts |
| `v2.js` | Everything V2 adds or changes |
| `app.js` | Dragging, linking, playing and storyboards |
| `style.css` | The builder and the phone's look |
