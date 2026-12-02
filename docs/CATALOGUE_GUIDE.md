# Vasukii catalogue: how it works and how to manage it

## What was built
- **Taxonomy** (`src/data/taxonomy.json`): 10 plant categories with subcategories, plus 5 supply categories (Pots, Soil, Seeds, Tools, Combos) because the shop sells non-plant items too. Empty categories and collections are hidden in the shop.
- **Catalogue** (`src/data/catalog.json`): all 72 existing products, same names, prices, images, blurbs and display chips. New fields: slug, category/subcategory, botanical + common names, Hindi names, synonyms, tags, structured plant attributes, status, stock.
- **Shop**: category and subcategory pills with counts, 19 collections (rule-based or manual), search (names, botanical names, synonyms, Hindi names, typo tolerance), filters (environment, sunlight, maintenance, watering, size, growth habit, placement, price range, availability), sorting, "Show more" paging, removable filter chips, and shareable links like `/shop?cat=indoor-plants&sub=foliage-plants` or `/shop?col=beginner-friendly`.
- **Admin** at `/admin` (Firebase): Google login, dashboard, product add/edit/delete/publish, stock, images, categories, tags, collections, CSV import.
- Everything falls back to the bundled catalogue if Firebase is not set up, so the shop never breaks.

## Security
- Admin access is enforced by Firestore/Storage **security rules** on Google's servers (`firestore.rules`, `storage.rules`), limited to one verified Google email. The check in the page only hides the screens.
- Drafts are unreadable by the public. Customers can only read published products.
- No secret keys are in the code. The `VITE_FIREBASE_*` values are public identifiers.
- `/admin` is `noindex` and is a separate JavaScript chunk that shoppers never download.

## Daily use
- **Add a product:** Admin → Products → + Add product. Required: name, price, category. Save as Draft first if you want, then Publish.
- **Edit / unpublish / delete:** Products list → Edit, Unpublish or Delete. Prefer Unpublish; Delete is permanent.
- **Stock:** set a number in the product. Blank = not tracked (shown as available). 0 = out of stock, button disabled. 1 to 5 = low stock on the dashboard.
- **Categories:** Categories tab. You can rename safely. A category with products or subcategories can't be deleted.
- **Tags:** Tags tab. Spelling variants are the same tag, so duplicates can't be created. Only unused tags can be deleted.
- **Collections:** rule-based ones fill automatically from tags and attributes (badge "Rule-based"). Manual ones hold the products you pick (badge "Manual"). "Air-Friendly Indoor Plants" and "Trending" start empty (manual) because there is no verified data yet, so they stay hidden until you add products.
- **Best Sellers:** products whose badge is "Bestseller" (you set this). **New Arrivals / Featured / Seasonal:** tick the boxes on the product.
- **Bulk import:** Import tab → download the template → fill → upload → review the preview → confirm. Imported products are created as drafts. Duplicates (same name) and invalid rows are skipped and listed.

## Items that need your review
See `classification-report.csv`: 14 products are marked NEEDS REVIEW (uncertain botanical name, mixed species in one listing, or ambiguous common name). All plant care attributes (sunlight, watering, maintenance, placement) are provisional horticultural suggestions, flagged `attrsVerified = false`, so please confirm them. Pet safety is **never** inferred: only the values you originally provided are used, so the Pet-Friendly collection has just those 5 products.

## Known limitations
- No per-product pages exist on the site (the original site has none), so related-plants and detail-page fields were not added. Say the word if you want product pages.
- The shop loads all published products once and filters in the browser (fast and cheap up to roughly 2,000 to 3,000 products). Beyond that, move to server-side queries with composite indexes.
- Admin product search matches names that start with your text.
- Orders, payments and customer accounts are unchanged: cart and WhatsApp checkout stay as before. No wishlist existed.
- Only 11 of 72 products have photos. Add more through the admin.
- I could not test against your live Firebase project. Everything except the Firebase calls was tested (see ADMIN_SETUP.md; test the admin after setup).
