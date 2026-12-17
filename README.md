# Pebble Bay

A touch-friendly 3D aquarium adventure for the web. Swim, find sea life, decorate your tank, and meet animal companions across five islands and three dive sites.

## Play locally

Run `python3 -m http.server 8080` in this folder and open [localhost](http://localhost:8080/). The game uses WebGL and Web Audio. No package installation or build step is required.

- Tap a fish or drag the joystick to swim. Return to the dock to bring your catch home.
- Choose **Map** for island goals and requests. Tap the time of day to switch between day and night.
- Choose **Dive → Shark Run** to slip past patrols. Swim to both pearls in order, then the chest. Green kelp circles are safe. Each crossing unlocks the next one.
- Use the speaker to adjust the music, water and effects.

Progress lives in this browser's local storage for this site. A different browser, address or standalone file has its own save. The service worker caches game files after the first visit over HTTPS or localhost. Change the cache version in `sw.js` when updating the game.

## Source

`game.js` handles the game, menus and controls. `adventure.js` contains island progression. `art.js`, `sea.js` and `lagoon.js` draw the characters and environments. `sound.js` synthesizes the music and sound effects.

Run `node build.cjs` to generate the self-contained HTML game in `exports/`. The included Three.js code and font are covered by their respective licenses in this folder.
