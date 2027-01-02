# fridge-first

An open-source mobile app that helps you track what is in your fridge, estimate freshness based on when items were stored, and cook with ingredients before they go bad.

Built to solve a simple, everyday problem: finding expired food (like forgotten mozzarella) at the back of the fridge and having to throw it away.

## Why This Project Exists

Most pantry and expiry-tracking apps are either locked behind subscriptions, cluttered with ads, or require too much manual typing to stick with long term. **FridgeFirst** aims to be a lightweight, free, and privacy-friendly alternative built around a simple loop: **scan once, eat in time, waste less.**

![Four screens of the app: the eat-first list, the open fridge with a product on every shelf, the details of an opened mozzarella, and the freezer](docs/images/app.png)

*Screens of the first version, taken from its browser preview.*

## Project Status

**The first version (`0.1.0`) is written and being tested.** It is not in the app stores yet. It runs from this repository on iPhone, Android and, as a preview, in a browser.

What it does:

- **Eat first:** the most urgent food is always on top, with clear tags for today, the next 3 days and later.
- **Full fridge view:** an open fridge where every product stands in its own place: a shelf, a drawer or the door. The app suggests the place and you can change it. Urgent products are outlined.
- **In stock:** a plain list of names and amounts for a quick look in the shop, fridge and freezer together. A tap shows the dates and your notes. What ran out in the last 30 days is on top, as suggestions of what to buy.
- **Suggested dates:** the app suggests an "eat by" date, shortens it when a package is opened, and lets you type in the printed date.
- **"Use by" is not "best before":** after a "use by" date the app says not to eat it. After "best before" it says to check it first.
- **Quick adding:** recently added products in one tap, several at once, another package with a different date, and a warning before you add the same thing twice.
- **Pieces:** eat, open or freeze one yogurt out of four.
- **Weight:** note the grams for meat and fish, in the fridge and the freezer.
- **Notes:** add the brand, the shop or anything else, and find the product by it.
- **No printed date:** for loose vegetables, fruit or meat from the counter you set how many days it may stay in the fridge.
- **Freezer:** when something went in and how long it has been there, without a due date.
- **Morning reminder:** what to eat within 3 days, planned on the phone itself. You turn it on in the settings.
- **Search** across the fridge and the freezer, **your own photos**, **dark mode**, **Polish and English**.
- **Private:** no account, and everything stays on your phone unless you share your fridge.
- **Shared fridge (built, waiting for its server):** one list for the whole household. You invite people with a code that works for 24 hours. Changes made without internet are merged later: two people who each ate one of four yogurts leave two.

## Roadmap

- [x] Design the main screens
- [x] Initialize Expo + TypeScript project structure
- [x] Create `data/shelf_life.json` starter dataset (46 products)
- [x] Build "Add item" screen with manual entry
- [x] Implement "Eat first" sorted fridge list with expiration alerts
- [ ] Test on real iPhones and Android phones
- [ ] Publish first testable build (`v0.1.0`)
- [ ] Share one fridge within a household (built and tested against a local server, the real one comes next)
- [ ] Add the barcode scanner (Open Food Facts), later
- [ ] Add basic recipe matching / suggestion view

## Running It

You need [Node.js](https://nodejs.org/) 22.13 or newer.

```bash
npm install
npx expo start
```

Then scan the code with Expo Go on your phone, or press `w` for the browser preview. Reminders do not work in the browser. If Expo Go does not support this Expo version yet, make a development build with `npx expo run:android` or `npx expo run:ios`.

```bash
npm test            # date rules, pieces, reminders, saved data
npm run typecheck
npm run lint
```

## How It Is Built

- **App:** React Native with Expo (SDK 58), Expo Router and TypeScript
- **Storage:** AsyncStorage, one document on the phone
- **Code:** rules without any screens in `src/domain`, screens in `src/screens`, both languages in `src/i18n/strings.ts`

### Shelf-life data

`data/shelf_life.json` holds the suggested days for every product. Most values are the careful end of the ranges published by [FoodSafety.gov](https://www.foodsafety.gov/food-safety-charts/cold-food-storage-charts) and [Clemson University](https://hgic.clemson.edu/factsheet/food-storage-refrigerator-freezer/). Products missing there, such as hummus, ketchup, jam, juice and kefir, have our own cautious estimates. They are hints: the date on the package always comes first.

| Field | Meaning |
| --- | --- |
| `spot` | where it usually lies in the fridge: `top`, `middle` or `bottom` shelf, `vegetables` or `fruit` drawer, `door` |
| `fridge_days` | days in the fridge, or `null` for freezer-only products |
| `opened_days` | days after opening, or `null` when opening makes no difference |
| `date_type` | the wording usually printed on it: `use_by` or `best_before` |
| `packaged` | whether it usually has a printed date |
| `photos` | names of its pictures in `assets/products` |
| `aliases` | other words that find it |

After adding pictures, run `npm run photos`.

### Product photos

The ready product photos were made with AI for this project and show no real brands. A real package may look different.

## Contributing

Contributions are very welcome, even at this early stage! Great ways to help:

- Expanding and improving ingredient shelf-life data (for different storage conditions: fridge, freezer, opened vs. unopened)
- Translations and localization (starting with English and Polish)
- Testing on iOS and Android devices
- Building the barcode scanner and recipe suggestions

Feel free to open an issue to suggest ideas or report problems.

## License

MIT License — see `LICENSE` for details.

## Shared fridge server

Sharing uses a Firebase project: Firestore for the data and anonymous sign-in, so nobody needs an account. The access rules are in [`server/firestore.rules`](server/firestore.rules). The app offers sharing only when it is built with these two public values, for example from a `.env` file:

```
EXPO_PUBLIC_HOME_PROJECT=your-project-id
EXPO_PUBLIC_HOME_KEY=your-web-api-key
```

To try it without a real project, run `npx firebase-tools emulators:start --project demo-fridge` in `server/` and build with `EXPO_PUBLIC_HOME_PROJECT=demo-fridge`, `EXPO_PUBLIC_HOME_KEY=demo` and `EXPO_PUBLIC_HOME_EMULATOR=localhost`.
