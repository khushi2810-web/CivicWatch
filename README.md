# CivicWatch — Voice-First Civic Accountability Platform

## Project Structure
```text
civicwatch/
├── index.html          # Main HTML entry point with all 7 views
├── css/
│   └── styles.css      # Glassmorphism header, pulse animations & custom styles
└── js/
    ├── config.js       # Tailwind theme & custom color tokens
    ├── data.js         # State management, seed data & localStorage persistence
    ├── voice.js        # Web Speech API (Speech-to-Text & Text-to-Speech)
    ├── ai-engine.js    # Hindi / English / Hinglish NLP intent parser
    ├── ui.js           # View rendering, Chart.js dashboards & authority actions
    └── app.js          # Application bootstrapper & event listeners
```

## How to Run
1. Extract this ZIP folder.
2. Open the `civicwatch` folder in **VS Code** and run with **Live Server** (or open `index.html` directly in Google Chrome / Microsoft Edge for full Voice API support).
