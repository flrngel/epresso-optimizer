# Shotshift

[Open the espresso dial-in lab](https://flrngel.github.io/epresso-optimizer/)

Record a measured espresso, choose its taste, and get one adjustment for the next shot. The live scale shows the brew ratio as you type. English and Korean follow your browser language, with a switch under Settings.

## At the bar

1. Enter the espresso weight in the cup. Add the dry coffee weight to see the brew ratio, and the shot time and grinder reading if measured.
2. Choose a taste to save the shot and calculate the next target. For example, a sour 18 g dose and 36 g yield can suggest a 40 g yield.
3. Brew again. Enter the actual output or confirm that you hit the target. The dose and grind carry forward as editable settings. Each shot starts with a fresh timer field.
4. Open **Beans & equipment** for known or custom gear. Open **History** to revisit saved shots, or share from the result.

The journal, beans, custom equipment and unfinished recipes live in this browser’s local storage. Clearing site data removes them. The site runs entirely on GitHub Pages. A shared recipe link carries the selected shot’s labels and measurements in its URL fragment. The downloadable image includes a QR code back to the lab.

## Equipment and reasoning

Each [machine profile](./data/machines.js) identifies the adjustable controls and links to its source. Each [grinder profile](./data/grinders.js) describes its native scale. Exact clicks are calculated only on a supported, bounded scale. See the [dial-in research and assumptions](./RESEARCH.md) and [grinder scale notes](./data/grinder-notes.md).

## Run locally

Serve this directory over HTTP with `python3 -m http.server 8000` and open [localhost:8000](http://localhost:8000). GitHub Pages serves the root of `main`. There is no build step.

The site uses self-hosted DM Sans and Instrument Serif. Their licenses are included in [assets](./assets/).
