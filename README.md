# RT Shoes

Designed and developed by Rishabh Shah.

## Run the store

Extract the entire ZIP, keep the folders together and open `index.html` with a modern browser. No build or installation is needed. To serve the store on localhost, run `python -m http.server 8000` in this directory and open http://localhost:8000/ in a browser.

To use a static host, upload the contents of this directory with `index.html` at the top level. The other HTML files preserve bookmarks to the old pages. The original Crocs link now opens all shoes because the supplied catalogue has no Crocs records.

## Try it

- Switch the three featured shoes with the thumbnail buttons, chevrons or a swipe.
- Press / to search, or open a collection and use Filters to combine brand, style, UK size, colour, rating and price.
- Use the heart to save a pair. Open Quick shop with the plus button or select the product to view details and enlarge its photo.
- Choose a size and colour, add a pair to your bag and apply a code. Try COMET15 with Comet X Lows in your bag.
- Use fictional delivery details to test checkout. Card, UPI and cash on delivery are simulations. No bank, payment gateway, shipment, email service or remote account system is connected.
- Open My orders through the account menu or Track order in the footer. Download an invoice, print it or use native file sharing when supported. Tracking advances every 30 seconds for demonstration.

The browser stores the wishlist, bag, shopping profile, demo address, email preferences and orders locally. Use sample information. Data is specific to a browser and origin. Some browsers limit storage when opening files directly. For reliable persistence, use the hosted version or localhost. Clearing site data removes local orders.

## Customise

- `js/products.js` holds all 36 original product records, the pictured colour mapping, sizing and three sample listings for the Nike feature images. IDs 37–39 use illustrative names and prices. Review them before commercial use. Only supplied views are shown for colour options without a distinct photograph.
- `js/config.js` holds the ten coupon rules, shipping threshold and fees.
- `js/store.js` handles saved data, bag totals, cards and common UI controls.
- `js/app.js` contains page navigation, featured shoes, home collections, local profile and developer credit.
- `js/shop.js` covers product pages, filters, wishlist, search and quick shopping.
- `js/checkout.js` contains checkout, demo orders, tracking and browser-generated invoices.
- `css/` contains the layout, interaction styles and responsive rules. Motion follows the device’s reduced-motion preference.
- `assets/logos/` contains the RT Shoes wordmark, favicon and Rishabh Shah developer logo. The developer credit links to the portfolio.
- `assets/products/` retains the original shoe artwork. The feature background, category artwork and updated Lunar image are generated campaign visuals in `assets/feature/`.
- DM Sans and Oswald are bundled with their SIL Open Font Licenses. The original MIT software license is included. Product photography, marks and brands belong to their respective owners.

Review all product links, sample pricing, available sizes, store policies and image rights before a commercial launch. The original external listing URLs are retained for reference and rely on the merchants.
