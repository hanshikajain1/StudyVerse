# StudyVerse
AI study platform: upload PDF/PPTX/DOCX/TXT, get flashcards, spaced repetition (SM-2), planner, examiner, professor and a Gemini tool-calling Study Agent. Optional accounts with cloud sync. Static site, no server of your own.

## Run locally
    python3 -m http.server 8000   # open http://localhost:8000 (don't double-click index.html)

## Enable accounts (Supabase, free)
1. Create a project at supabase.com.
2. SQL Editor: paste and run `supabase/schema.sql` (creates one table, locked per user with Row Level Security).
3. Project Settings -> API: copy the Project URL and the `anon` key into `js/config.js`.
4. Authentication -> URL Configuration: set Site URL (and Redirect URLs) to your GitHub Pages address and http://localhost:8000.
5. Authentication -> Providers -> Email: keep "Confirm email" on for production, or turn it off while testing.
Without config the app still works, with data kept in the browser only.

## Deploy
Push to GitHub, then Settings -> Pages -> Deploy from branch -> main / root.

## AI
Each user pastes their own free Gemini key (aistudio.google.com/app/apikey). It lives only in that browser and is never synced.

## Layout
`js/parsers.js` text extraction · `js/gemini.js` Gemini + agent loop · `js/cloud.js` auth + sync · `js/app.js` views, SM-2, planner, examiner, agent tools.

## Hosted AI and account deletion (optional, Supabase Edge Functions)
    npm i -g supabase && supabase login && supabase link --project-ref <ref>
    supabase secrets set GEMINI_API_KEY=<your key> DAILY_LIMIT=100
    supabase functions deploy gemini-proxy
    supabase functions deploy delete-account
Then set `HOSTED_AI:true` in `js/config.js`. Signed-in users get AI with no key of their own (your key stays server-side, capped per user per day); anyone can still add their own key for unlimited use. `delete-account` powers the "Delete my account" button. Run `schema.sql` again to create the usage table.

## Tests
    npm test      # unit tests for spaced repetition, planner, demo cards, grading and sync merge (also run by GitHub Actions)

## Sync
Devices merge instead of overwrite: cards and materials are unioned by id, the newer card edit wins, deletions are remembered, logs are deduplicated.

## OCR
Scanned PDFs (first 25 pages) and PNG/JPG images are read with Tesseract.js in the browser. Change `OCR_LANG` in `js/parsers.js` for other languages.

## Known limits
Old .ppt/.doc unsupported; OCR is slower and less exact than real text; exam date and theme use last-write-wins (the rest merges); a tiny race window remains if two devices sync in the same second; Edge Functions and Supabase auth need your own project to run.
