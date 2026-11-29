# Shotshift

[Open the espresso dial-in lab](https://flrngel.github.io/epresso-optimizer/)

Record a measured espresso, choose its taste, and get one adjustment for the next shot. The live scale shows the brew ratio as you type. English and Korean follow your browser language, with a switch under Settings.

## At the bar

1. Enter the espresso weight in the cup. Add the dry coffee weight to see the brew ratio, and the shot time and grinder reading if measured.
2. Choose a taste to save the shot and calculate the next target. For example, a sour 18 g dose and 36 g yield can suggest a 40 g yield.
3. Brew again. Enter the actual output or confirm that you hit the target. The dose and grind carry forward as editable settings. Each shot starts with a fresh timer field.
4. Open **Setup** for beans and known or custom gear. Open **Journal** to revisit a saved shot, use its recipe or share its card.

The journal, beans, custom equipment and unfinished recipes live in this browser’s local storage. Clearing site data removes them. The site runs entirely on GitHub Pages. A shared recipe link carries the selected shot’s labels and measurements in its URL fragment. The downloadable image includes a QR code back to the lab.

## Equipment and reasoning

Each [machine profile](./data/machines.js) identifies the adjustable controls and links to its source. Each [grinder profile](./data/grinders.js) describes its native scale. Exact clicks are calculated only on a supported, bounded scale. See the [dial-in research and assumptions](./RESEARCH.md) and [grinder scale notes](./data/grinder-notes.md).

## Run locally

Open `index.html` directly in your browser. The calculator and image export work offline. Open the published site to use the journal stored at the GitHub Pages address.

After editing the JavaScript, equipment data or sharing artwork, run `sh scripts/build.sh` and commit the updated browser bundle. GitHub Pages serves the files at the root of `main`.

The interface uses self-hosted DM Sans. Font licenses are included in [assets](./assets/).
