# Soxy flow builder

A drag-and-drop prototype for the Soxy running app. Arrange iOS-style components on iPhone screens, link the screens together, then tap through the result.

It is plain HTML, CSS and JavaScript. There is nothing to install: download the folder and open `index.html` in a browser.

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
| `blocks.js` | The components, grouped by feature |
| `screens.js` | The screens, tab bar, flows and home layouts |
| `app.js` | Dragging, linking, playing and storyboards |
| `style.css` | The builder and the phone's look |
