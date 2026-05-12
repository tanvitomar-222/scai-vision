# SCAI Vision Engine — Local Dev Setup

## One-time setup

```bash
cd scai-vision
npm install
```

## Run the dev server

```bash
npm run dev
```

Then open **http://localhost:5173** in your browser.

## Screen routing

| URL | Screen |
|-----|--------|
| `/` | Landing Page |
| `/select-product` | Product Selection |
| `/configure` | Configure (next) |

## Project structure

```
scai-vision/
├── src/
│   ├── main.jsx                   # Entry point + BrowserRouter
│   ├── App.jsx                    # Route definitions
│   ├── tokens.js                  # Design tokens + shared keyframes
│   ├── components/
│   │   └── NavBar.jsx             # Shared nav (used on every screen)
│   └── screens/
│       ├── LandingPage.jsx        # Screen 1
│       └── ProductSelection.jsx   # Screen 2
├── index.html
└── package.json
```

## Adding a new screen

1. Create `src/screens/YourScreen.jsx`
2. Add a route in `src/App.jsx`:
   ```jsx
   <Route path="/your-path" element={<YourScreen />} />
   ```
3. Import design tokens: `import { C, KEYFRAMES } from "../tokens";`
4. Use `useNavigate()` from `react-router-dom` for navigation
