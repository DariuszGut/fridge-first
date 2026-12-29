# fridge-first

An open-source mobile app that helps you track what is in your fridge, estimate freshness based on when items were stored, and cook with ingredients before they go bad.

Built to solve a simple, everyday problem: finding expired food (like forgotten mozzarella) at the back of the fridge and having to throw it away.

## Why This Project Exists

Most pantry and expiry-tracking apps are either locked behind subscriptions, cluttered with ads, or require too much manual typing to stick with long term. **FridgeFirst** aims to be a lightweight, free, and privacy-friendly alternative built around a simple loop: **scan once, eat in time, waste less.**

## Planned MVP Features

- **Quick Add & Barcode Scan** – Add groceries in seconds via barcode scanning (using Open Food Facts) or fast manual entry.
- **Automatic Freshness Estimates** – Calculates suggested "eat by" dates based on the date you stored an item and a customizable local shelf-life database (with manual override for printed expiry dates).
- **Eat-First Dashboard** – A clean, color-coded list sorted by urgency (fresh, expiring soon, use today).
- **Smart Recipe Suggestions** – Suggests simple meals using the ingredients that are closest to expiring.
- **Local-First & Private** – No forced accounts or cloud lock-in; your fridge inventory stays on your device.

## Tech Stack (Planned)

- **Mobile Framework:** React Native (Expo)
- **Storage:** Local SQLite / AsyncStorage (offline-first)
- **Product Lookup:** Open Food Facts API
- **Data:** Community-editable JSON dataset for ingredient shelf-life estimates

## Project Status

**Early Development (MVP in progress).**  
The core architecture and initial UI are currently being designed and built. Expect rapid changes before the first `v0.1.0` release.

## Roadmap

- [ ] Initialize Expo + TypeScript project structure
- [ ] Create community `data/shelf_life.json` starter dataset
- [ ] Build "Add item" screen (manual entry + barcode scanner)
- [ ] Implement "Eat first" sorted fridge list with expiration alerts
- [ ] Add basic recipe matching / suggestion view
- [ ] Publish first testable build (`v0.1.0`)

## Contributing

Contributions are very welcome, even at this early stage! Once the repository structure is finalized, great ways to help will include:

- Expanding and improving ingredient shelf-life data (for different storage conditions: fridge, freezer, opened vs. unopened)
- Translations and localization (starting with English and Polish)
- Testing on iOS and Android devices
- Improving barcode lookup and recipe suggestions

Feel free to open an issue to suggest ideas or report problems.

## License

MIT License — see `LICENSE` for details.
