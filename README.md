# SocialSpace — React Social Media UI

A responsive React/Vite social UI with Home integration point, For You feed, local media upload, profile editing, likes, comments, bookmarks, follow controls, and settings.

## Run locally
1. Install Node.js 20 or newer.
2. Extract this ZIP and open a terminal in the project folder.
3. Run:
   ```bash
   npm install
   npm run dev
   ```
4. Open the local URL printed by Vite.

## Production build
```bash
npm run build
npm run preview
```
The production files are generated in `dist/`.

## Connect your existing Home page
The Home screen is intentionally not implemented as a second feed. Pass your existing React component into the app:

```jsx
import App from "./App";
import ExistingHome from "./ExistingHome";

root.render(<App HomeComponent={ExistingHome} />);
```

If your existing Home screen is not a React component, replace the `renderHome()` function in `src/App.jsx` with your integration/route component.

## Current storage and limitations
- Posts, profile edits, and follow list are stored in this browser's `localStorage`.
- Uploaded images/videos are stored as browser data URLs. Large media can exceed browser storage limits.
- This is a functional front-end starter, not a production multi-user social network.
- For real accounts, cross-device sync, secure uploads, public feed distribution, and real notifications, connect authentication, an API/backend, a database, and object storage (e.g. Firebase or Supabase). Never store private credentials in frontend code.
- The demo feed starts with sample public posts. Your own posts appear in your Profile after publishing.
