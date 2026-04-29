# Bella Tavola — Restaurant QR Menu

A modern, mobile-first multilingual QR menu website. Built with HTML, CSS, JavaScript, Bootstrap 5, and a JSON-driven menu so the restaurant can update items without touching code.

## Features

- **Mobile-first**, fast-loading, and elegant — designed primarily for phones scanning a QR code.
- **5 languages**: English, Italian, Spanish, German, French. The chosen language is remembered between visits via `localStorage`.
- **3 main categories**: Food, Drinks, Desserts. Drinks and Desserts have been refreshed from the uploaded Touring Café menu PDF.
- **Food subcategories**: Starters, Pasta, Risotto, Second Dishes, Large Salads, Pizza.
- **Drink subcategories** now mirror the uploaded Touring Café drink-menu pages: Italian Classic, My Select Signature, Martini’s The Legend, Pyrat Paradise, Surfin’ In The U.S.A., All Night Long, Responsible Driver, Touring Specialties, Gin Aromas & Vodka Charm, The Cellar, Beer, Spirits and Liqueur, Fresh Juices/Bottled Juices/Soft Drinks, and Coffee House.
- Each item shows photo, name, ingredients/description, and price. Complex drink prices such as happy-hour, wine-by-glass, bottle, and water-size prices are displayed as text.
- Compact list layout — **at least 6 items visible** per screen on a phone.
- Sticky header + sticky subcategory chips with **scroll-spy** highlighting.
- Smooth scroll to selected subcategory section.
- Compressed **WebP** images.
- Fully responsive (mobile / tablet / desktop).
- Accessible: focus rings, ARIA labels, reduced-motion support.

## Project structure

```
restaurant-menu/
├── index.html              # Entry point
├── css/
│   └── style.css           # All custom styles
├── js/
│   └── app.js              # Menu logic
├── data/
│   └── menu.json           # All menu data + translations
└── images/
    └── *.webp              # Compressed photos (53 items)
```

## How to use

1. Open `index.html` in any modern browser, **or** serve the folder with a static web server (recommended, because `fetch()` for the JSON file requires `http://` rather than `file://`):

   ```bash
   cd restaurant-menu
   python3 -m http.server 8000
   # then open http://localhost:8000
   ```

2. To deploy: upload the entire folder to any static host (Netlify, Vercel, GitHub Pages, an Apache/Nginx folder, etc.), then encode the public URL into a QR code printed on table cards.

## Customising the menu

Open `data/menu.json`. Every item has this shape:

```json
{
  "id": "p1",
  "image": "images/carbonara.webp",
  "name":        { "en": "Spaghetti Carbonara", "it": "...", "es": "...", "de": "...", "fr": "..." },
  "ingredients": { "en": "Spaghetti, guanciale, ...", "it": "...", "es": "...", "de": "...", "fr": "..." },
  "price": 13.50
}
```

To add a new item:

1. Drop a 400×400 WebP image into `images/`.
2. Add a new entry to the relevant array (e.g. `menu.food.pasta`).
3. Provide the 5 translations and the price.

To add a new language:

1. Add a translation block under `translations.<langCode>` mirroring the existing structure.
2. Add the `<langCode>` key to every item's `name` and `ingredients`.
3. In `js/app.js` add the language to the `LANGUAGES` array.

## Performance notes

- WebP images at 400×400, ~1–2 KB each → menu loads instantly even on 3G.
- The JSON file is preloaded.
- CSS is small and hand-written; Bootstrap is loaded from a CDN and used for utilities only.
- No build step. No framework. Just static files.

## Browser support

All evergreen browsers (Chrome, Safari, Firefox, Edge). iOS Safari 14+ and Android Chrome are fully supported including the backdrop-blur header.
