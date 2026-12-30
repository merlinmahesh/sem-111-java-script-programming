CINIEXPLORE — STARTER WEB APP
================================

FILES
- index.html  : app structure
- style.css   : responsive cinematic design
- script.js   : catalogue + TMDB API integration
- movies.js  : extra built-in titles

RUN IN VS CODE
1. Extract CiniExplore-Complete.zip.
2. Open the cini-explore folder in VS Code.
3. Install the Live Server extension.
4. Right-click index.html and choose "Open with Live Server".

MOVIES AND TMDB API
- A built-in collection of movies and series works without an API key (edit movies.js to add more).
- To load the full, live TMDB catalogue (popular/trending/top-rated movies, regional-language collections, TV shows, animation, search, full cast/crew details, recommendations and official trailer metadata), click the gear icon or "Connect live movie database".
- Create a TMDB account and request an API key at https://www.themoviedb.org/settings/api
- Paste your TMDB v3 API key in the app and choose "Save & connect".
- The key is stored in this browser's localStorage for this local demo.

FEATURES
- Trending and top-rated movie rows
- Seven language discovery tiles: Tamil, English, Malayalam, Telugu, Kannada, Korean and Hindi
- Web series and animation rows (live TMDB data after API connection)
- Search, genre/language/year filters
- Movie details, cast, director, recommendations (live API)
- In-page YouTube trailer embed when TMDB has a matching trailer and the video owner permits embedding
- Watchlist saved in localStorage
- Responsive layout for desktop and mobile

IMPORTANT
This is a browser-only three-file demo. It does not include a Node/Express or MongoDB backend. Do not publish a private API credential in client-side source code. For public deployment, proxy TMDB requests through a backend and store credentials in server environment variables. TMDB/YouTube availability and playback restrictions apply.

TMDB attribution: This product uses the TMDB API but is not endorsed or certified by TMDB.
