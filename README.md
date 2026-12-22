# IRTRIP — Ireland, January 2027

A static, mobile-first trip planner for 23–30 January 2027. No database or accounts.

## Use

Open index.html, or serve this folder with a static HTTP server. For GitHub Pages, choose **Settings → Pages → Deploy from a branch → main / (root)**. Offline caching requires HTTPS (localhost also works for development), and an initial connected load.

- Edit each day, schedule and saved place; move activities up/down or between days.
- Track expenses and edit category budgets, check off packing items, and save ideas.
- All personal changes stay in localStorage. Export/import JSON to share or recover edits; imports replace the current data. No cross-device live sync.
- Map pins use approximate coordinates. Online tiles and external links require a network connection. Exact directions links search the supplied name/address.
- Default dates and timings are planning suggestions. Check actual flight/rental arrangements, seasonal opening hours and bookings. No reservations were made. Public source files contain only the draft trip, not locally recorded expenses.

## Credits

Photo sources:
- [Copper Coast UNESCO Global Geopark 14.jpg](https://commons.wikimedia.org/wiki/File:Copper_Coast_UNESCO_Global_Geopark_14.jpg), Pocyun photograph, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
- [Ha' Penny Bridge over the river Lilley.jpg](https://commons.wikimedia.org/wiki/File:Ha%27_Penny_Bridge_over_the_river_Lilley.jpg), Curtiscmb, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
- [Kilkenny Castle from river.jpg](https://commons.wikimedia.org/wiki/File:Kilkenny_Castle_from_river.jpg), Stevage, [CC BY-SA 2.5](https://creativecommons.org/licenses/by-sa/2.5/).

Images resized and converted to WebP, with layout crops via CSS; the image adaptations retain their respective licenses. Leaflet 1.9.4 is vendored under its BSD 2-Clause license (assets/leaflet-LICENSE.txt). Map tiles © OpenStreetMap contributors.

Offline geographic outline: Natural Earth 1:50m Admin 0 Countries (public domain), simplified to the trip region.
