# Shotshift

[Open the espresso dial-in lab](https://flrngel.github.io/epresso-optimizer/)

Taste an espresso, tap what you notice, and get one adjustment for the next shot. You can start without a scale or equipment profile. Add your machine, grinder, bean and measurements when you want a more specific suggestion. The lab opens in English or Korean according to your browser language, with a language switch under Settings.

## At the bar

1. Tap **Sour**, **Bitter** or **Balanced**. Open **Another taste** for weak, strong or uneven shots. Your choice saves the shot and shows one adjustment.
2. Brew the next espresso and tap its taste on the same screen. Your next target carries forward and the timer clears. Returning to the lab restores the last suggestion for that setup.
3. Open **Add shot details** if you want to include measurements, beans or equipment. A known integrated grinder is selected with its machine. Custom models and beans work here too.
4. Open **History** to revisit recipes, or share a shot directly from its result.

The journal, beans, custom equipment and unfinished recipes live in this browser’s local storage. Clearing site data removes them. The site runs entirely on GitHub Pages. A shared recipe link carries the selected shot’s labels and measurements in its URL fragment. The downloadable image includes a QR code back to the lab.

## Equipment and reasoning

Each [machine profile](./data/machines.js) identifies the adjustable controls and links to its source. Each [grinder profile](./data/grinders.js) describes its native scale. Exact clicks are calculated only on a supported, bounded scale. See the [dial-in research and assumptions](./RESEARCH.md) and [grinder scale notes](./data/grinder-notes.md).

## Run locally

Serve this directory over HTTP with `python3 -m http.server 8000` and open [localhost:8000](http://localhost:8000). GitHub Pages serves the root of `main`. There is no build step.

The site uses self-hosted DM Sans and Instrument Serif. Their licenses are included in [assets](./assets/).
