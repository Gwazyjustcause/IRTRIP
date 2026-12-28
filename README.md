# IRTRIP — Ireland, January 2027

## Travel guide & route planner

All eight days are visible on the travel guide. The main plan covers arrival, Sunday Dublin, Monday and Wednesday family days, Tuesday Kilkenny, Thursday Cobh & Cork and the airport return. Friday’s Comeragh Mountains outing is optional; select **Include outing** to count its estimate. The hotel room is excluded from the €300 budget; €15 overnight hotel parking and Esquires breakfast are included in the main estimate.

The Route planner lets you select a day and journey, add saved places, search Ireland through Nominatim or drop a map pin, reorder stops, change walk/drive mode, and set dwell times. Calculate route to request actual path geometry and durations from the FOSSGIS OpenStreetMap/OSRM server. Sunday has an initial precomputed walking route which remains available offline (street tiles require internet), with cached results for later edits. Apply to Sunday transfers the route into the walking itinerary, updating stop order and estimated arrival times. Recheck opening hours after adjusting routes. Searches are explicitly triggered by the user and sent to public services with rate limiting; no accounts or API keys. Dashed straight-line previews are never represented as actual paths.


A static, mobile-first trip planner for 23–30 January 2027. No database or accounts.

## Use

Open index.html, or serve this folder with a static HTTP server. For GitHub Pages, choose **Settings → Pages → Deploy from a branch → main / (root)**. Offline caching requires HTTPS (localhost also works for development), and an initial connected load.

- Edit each day, schedule and saved place; move activities up/down or between days.
- Each activity has an editable estimate for two, a travel mode, and an optional/core budget flag. City visits use park-once walking loops and directions from the previous known stop; Dublin has two walking route links. Prices were researched in December 2026 where available, and other numbers are planning allowances; verify tariffs for January 2027.
- The single editable €300 budget excludes flights, rental and hotel room. The planned breakdown is calculated automatically from activity estimates: fuel, parking, tolls, food, activities, shopping and other. Expand each category to edit its itinerary costs. Actual expenses are tracked separately. The Titanic tour was removed; castle admission (€16 for two) remains optional.
- All personal changes stay in localStorage. Export/import JSON to share or recover edits; imports replace the current data. No cross-device live sync.
- Map pins use approximate coordinates. Online tiles and external links require a network connection. Directions use names/addresses; places without verified coordinates stay in the list and open in Google Maps.
- Default dates and timings are planning suggestions. Check actual flight/rental arrangements, seasonal opening hours and bookings. No reservations were made. Public source files contain only the draft trip, not locally recorded expenses.

## Credits

Photo sources:
- [Copper Coast UNESCO Global Geopark 14.jpg](https://commons.wikimedia.org/wiki/File:Copper_Coast_UNESCO_Global_Geopark_14.jpg), Pocyun photograph, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
- [Ha' Penny Bridge over the river Lilley.jpg](https://commons.wikimedia.org/wiki/File:Ha%27_Penny_Bridge_over_the_river_Lilley.jpg), Curtiscmb, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
- [Kilkenny Castle from river.jpg](https://commons.wikimedia.org/wiki/File:Kilkenny_Castle_from_river.jpg), Stevage, [CC BY-SA 2.5](https://creativecommons.org/licenses/by-sa/2.5/).

Images resized and converted to WebP, with layout crops via CSS; the image adaptations retain their respective licenses. Leaflet 1.9.4 is vendored under its BSD 2-Clause license (assets/leaflet-LICENSE.txt). Map tiles © OpenStreetMap contributors.

Offline geographic outline: Natural Earth 1:50m Admin 0 Countries (public domain), simplified to the trip region.

- [Clonmel Old Bridge](https://commons.wikimedia.org/wiki/File:Clonmel_-_R_Suir,_Old_Bridge_%5E_weir_-_geograph.org.uk_-_6008162.jpg), Colin Park, [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/).
- [Waterford Reginald’s Tower](https://commons.wikimedia.org/wiki/File:Waterford_Reginald%27s_Tower.jpg), Zairon, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- [Cobh Deck of Cards](https://commons.wikimedia.org/wiki/File:Cobh_-_West_View_Also_Known_Locally_As_The_%22Deck_Of_Cards%22_(7349162288).jpg), William Murphy, [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/).
- [Mahon Falls](https://commons.wikimedia.org/wiki/File:Mahon_falls_Co_Waterford.jpg), Limnoporus, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

## Route planner
- Select a day and journey, then reorder stops (drag or arrows), add saved places, search Ireland, or drop pins. Choose walking or driving, start time, and time at each stop. Calculate to obtain route distance and estimated arrival times; click Apply to Sunday to update its itinerary. All routes are saved locally.
- Routing uses FOSSGIS / OSRM at https://routing.openstreetmap.de/ (OpenStreetMap data), and user-triggered address search uses https://nominatim.openstreetmap.org/. Live routes, searches and online street tiles depend on internet and availability of public services. The original Dublin walking path and central Dublin street extract are bundled for offline viewing.
- Central Dublin vector extract (assets/dublin-map.js): © OpenStreetMap contributors, made available under the [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Derived from Overpass API data with bounding box (53.336, -6.291, 53.362, -6.243), named streets, main roads, public parks and river lines, rounded to 5 decimals. The modified vector database is distributed with this repository under ODbL 1.0. [OpenStreetMap copyright](https://www.openstreetmap.org/copyright). Simplified fallback is not a full navigational map.
