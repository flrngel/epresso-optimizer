# Shotshift

[Open the espresso dial-in lab](https://flrngel.github.io/epresso-optimizer/)

Taste an espresso, tap what you notice, and get one adjustment for the next shot. You can start without a scale or equipment profile. Add your machine, grinder, bean and measurements when you want a more specific suggestion. The lab opens in English or Korean according to your browser language, with a switch in the header.

## At the bar

1. Choose your beans and equipment once. A machine with a known integrated grinder selects its matching dial. Pick the basket you actually use. You can also add a missing model and its native scale.
2. Add any measured dose, cup weight, shot time or grind marking. A blank value stays unknown.
3. Tap a taste to save the shot and see one change. **Prepare next shot** carries the recipe forward and clears the timer. Opposing tastes can narrow a yield target. A balanced shot becomes a recipe you can repeat.
4. Open **Journal** to filter by bean, revisit an adjustment or share a shot as a vertical image or recipe link.

The journal, beans, custom equipment and unfinished recipes live in this browser’s local storage. Clearing site data removes them. The site runs entirely on GitHub Pages. A shared recipe link carries the selected shot’s labels and measurements in its URL fragment. The downloadable image includes a QR code back to the lab.

## Equipment and reasoning

Each [machine profile](./data/machines.js) identifies the adjustable controls and links to its source. Each [grinder profile](./data/grinders.js) describes its native scale. Exact clicks are calculated only on a supported, bounded scale. See the [dial-in research and assumptions](./RESEARCH.md) and [grinder scale notes](./data/grinder-notes.md).

## Run locally

Serve this directory over HTTP with `python3 -m http.server 8000` and open [localhost:8000](http://localhost:8000). GitHub Pages serves the root of `main`. There is no build step.

The site uses self-hosted DM Sans and Instrument Serif. Their licenses are included in [assets](./assets/).
