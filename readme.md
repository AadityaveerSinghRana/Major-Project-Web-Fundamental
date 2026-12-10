# Artscape — Photo Showcase

Artscape is a responsive, browser-based art gallery. Browse artworks by genre, search and sort the collection, open artwork details, and like or unlike pieces.

## Features

- Browse all artworks or choose a genre.
- Search by artwork title, artist, or medium.
- Sort by newest year or artist name.
- View artwork details and descriptions.
- Like or unlike artworks; the gallery updates like counts and the total.
- Play or pause ambient music.
- Responsive gallery layout for desktop and mobile screens.

## Run locally

The app loads its collection from `file.json` with `fetch`, so open it through a local web server rather than directly as a `file://` URL.

1. Open a terminal in the project folder.
2. Start a local server:

   ```sh
   python3 -m http.server 8000
   ```

3. Visit [http://localhost:8000](http://localhost:8000) in your browser.

Stop the server with `Ctrl+C`.

## Project files

- `index.html` — page structure and controls.
- `style.css` — layout, responsive styles, and animations.
- `script.js` — loads the artwork data and implements gallery interactions.
- `file.json` — artwork records, including title, artist, year, genre, description, image URL, and initial likes.

Artwork images are loaded from Picsum Photos and the ambient audio is streamed from SoundHelix, so those media features require an internet connection. Likes are held in memory and reset when the page is reloaded.
