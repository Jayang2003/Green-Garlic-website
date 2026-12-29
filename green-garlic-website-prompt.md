# Build prompt: Green Garlic restaurant website

Copy everything below into your AI website builder or coding tool, and attach the `images` folder.

---

## 1. Goal
Build a responsive, next-generation website for **Green Garlic**, a restaurant on Sindhu Bhavan Road, Ahmedabad. Guests should feel they have walked into the restaurant, see every dish with a picture, and book a table. The feel is realistic 3D and cinematic, but light and airy.

Take structural inspiration from a story-led restaurant site: numbered full-screen menu, one long scroll, course-by-course menu. Do not copy any other site's text, logo, colours or images.

## 2. Tech
- **Frontend:** React + Vite, Tailwind CSS
- **3D and motion:** React Three Fiber, Drei, GSAP ScrollTrigger, Lenis
- **Backend:** Python, FastAPI, SQLite. A starting version is in `/backend`; use it and do not rewrite it
- All content (dishes, prices, hours) in one `data.js` file
- Project folders: `/frontend`, `/backend`, `/images`
- The frontend reads the API address from `VITE_API_URL` (local default `http://localhost:8000`)

API:
- `GET /api/availability?day=YYYY-MM-DD&slot=HH:MM` returns booked tables
- `POST /api/bookings` with `day, slot, guests, table_no (optional), name, phone, note`. Returns 201, or 409 if the table is taken, or 422 if input is invalid. Phone is 10 to 13 digits with no spaces (optional leading +)
- `GET /api/bookings` is for staff, with the `X-Admin-Key` header

## 3. Design system
- Background `#FFFDF9`, alternate section `#F7F4EC`, soft green `#EEF1E5`
- Text `#2B2A26`, secondary text `#66635B`
- Accent olive `#4D6B45`, small details gold `#B8975A`
- Headings: Cormorant Garamond 600. Body: Montserrat 400/500/600
- Rounded cards (20px), pill buttons, soft warm shadows, generous spacing
- No black or dark backgrounds anywhere

## 4. 3D and realism
- Daylight dining room: arched windows, wooden floor, round white tables, sage chairs, brass pendant lamps, green plants
- Physically based materials, HDRI daylight, soft contact shadows, gentle depth of field
- Camera path tied to scroll: outside door → doors open → walk down the aisle → stop at a table → turn to the kitchen
- Use GLB models with Draco compression and KTX2 textures; lazy load
- If I supply a real walk-through video, use it (scrubbed by scroll) instead of the modelled room
- On weak phones or when reduced motion is on, show still images with slow fades
- Show a light loading screen with the name and a progress line

## 5. Global elements
**Header:** "Explore" button left, GREEN GARLIC centre, "Reserve a Table" right. Sticky, turns solid on scroll.

**Full-screen menu:** two columns on desktop, one on mobile.
- Left (two thirds): large serif links with small numbers: 00 Home, 01 Our Story, 02 The Menu (sub-links: Food Menu, Drinks Menu), 03 Gallery, 04 Private Dining, 05 Visit & Contact. Under them: Reserve and Order buttons.
- Right (one third): logo, Find Us, Reservations, Follow Us (Instagram).
- Close button top right. Links stagger in. Escape key closes it.

## 6. Sections, in order

**6.1 Hero / entrance** (full screen). 3D exterior, `restaurant-exterior.png` as fallback. Heading "Come in. Your table is waiting." Buttons: "View Menu", "Reserve a Table". Scrolling opens the doors and moves inside.

**6.2 Our Story.** Image and text side by side. Heading "North Indian and street food favourites, made to share". Body: [MY STORY]. One highlighted quote: [MY PROMISE TO GUESTS].

**6.3 Signature plates.** Small spaced label "The Masterpieces", then ONE large round plate at a time, swipeable, slowly rotating with a soft shadow, and a "View the full gallery" button. Below it, a gold band of moving words with star separators: Fresh · Spice · Tandoor · Street · Butter · Garlic.

**6.4 Course by course.** Four large cards: Starters, Main Courses, Desserts, Signature Drinks. Hover lifts the card in 3D. Click opens the menu filtered to that course.

**6.4b Signature dishes.** "Dishes with a story to tell": tall photo cards with a small badge at top left, name and description over the bottom of the photo, then "Explore the full menu" and "Download menu" buttons.

**6.5 The Room.** 3D dining room (`restaurant-dining-room.png`) with glowing points on tables. Tapping one flies the camera closer and opens a card with a dish picture, name and price.

**6.6 Kitchen and gallery.** `restaurant-kitchen.png` as a wide banner, then a photo grid with a lightbox.

**6.7 Full menu.** Search box, filter pills (All, Starters, Main Courses, Desserts, Signature Drinks), three cards per row on desktop, one on mobile. Each card: picture, name (never cut off), one-line description, price, "+ Add". Clicking opens a detail popup with quantity. A cart button shows the total of priced items.

**6.8 Rating.** "4.8 ★, 107 Google reviews" with a link to Google. Do not invent review quotes.

**6.9 Private dining.** "Celebrate with us" plus an enquiry button that calls the restaurant.

**6.10 Two ways to enjoy.** Dine In (scrolls to booking) and At Home (link: [MY SWIGGY LINK]).

**6.11 Table booking.** Fields: date, time (6:00 PM to 12:00 AM, every 30 minutes), guests, name, phone, special request. Optional 3D floor plan with 9 tables: free, selected, booked. Validate every field, block past dates, show a confirmation. Send bookings to the Python API. After saving, show "Booking request received, we will call to confirm". If the API fails, show an error and the phone number.

**6.12 Visit and footer.** Map, address, hours, phone, Instagram, large GREEN GARLIC wordmark.

## 6b. Motion and phone layout
- Phone first: logo left, three-line menu icon right, header stays on top
- Hero: looping muted video of the dining room (poster image until loaded), centred text, "View Menu" outline button above a gradient "Reserve a Table" button
- Tiny floating light specks over section backgrounds
- Sections and cards fade and rise as they enter the screen
- Course cards stack in one column: large photo, then title and one line
- Menu view: sticky, sideways-scrolling category tabs; each category opens with a captioned photo, then a simple list of name, price and description
- Drinks get their own tabbed list
- A slim vertical tab on the right edge for seasonal offers: [MY OFFER], hidden if empty
- Keep all of this light: cream and white backgrounds where the reference video uses navy

## 7. Content
- Address: Sindhu Bhavan Marg, beside Ornet Park 1, PRL Colony, Thaltej, Ahmedabad 380059
- Hours: every day, 6:00 PM to 1:00 AM (check before launch)
- Phone: 097148 58282 (check before launch)
- Instagram: https://www.instagram.com/thegreengarlic/

Prices marked * are samples. Replace them with real ones. [PRICE] means not known yet.

| Course | Dish | Price | Image file |
|---|---|---|---|
| Starters | Paneer Tikka | ₹260* | starter-paneer-tikka |
| Starters | Hara Bhara Kebab | ₹220* | starter-hara-bhara-kebab |
| Starters | Veg Manchurian | ₹210* | starter-veg-manchurian |
| Starters | Dahi Puri | ₹120* | starter-dahi-puri |
| Starters | Cheesy Corn Nachos | [PRICE] | starter-cheesy-corn-nachos |
| Main Courses | Paneer Butter Masala | ₹290* | main-paneer-butter-masala |
| Main Courses | Dal Makhani | ₹240* | main-dal-makhani |
| Main Courses | Cheese Vegetable Biryani | [PRICE] | main-cheese-vegetable-biryani |
| Main Courses | Regular Bhaji Pav | [PRICE] | main-regular-bhaji-pav |
| Main Courses | Pulav | [PRICE] | main-pulav |
| Main Courses | Masala Dosa | [PRICE] | main-masala-dosa |
| Main Courses | Garlic Naan | ₹80* | main-garlic-naan |
| Desserts | Gulab Jamun | ₹110* | dessert-gulab-jamun |
| Desserts | Rasmalai | ₹130* | dessert-rasmalai |
| Desserts | Sizzling Brownie | ₹190* | dessert-sizzling-brownie |
| Desserts | Gajar Halwa | ₹140* | dessert-gajar-halwa |
| Desserts | Pista Kulfi | ₹100* | dessert-pista-kulfi |
| Signature Drinks | Mango Lassi | ₹120* | drink-mango-lassi |
| Signature Drinks | Mint Mojito | ₹130* | drink-mint-mojito |
| Signature Drinks | Masala Chaas | ₹70* | drink-masala-chaas |
| Signature Drinks | Blue Lagoon | ₹140* | drink-blue-lagoon |
| Signature Drinks | Cold Coffee | ₹150* | drink-cold-coffee |

Image files are PNGs in `/images`. Load them by these names so a replacement photo with the same name works with no code change (crop with `object-fit: cover`).

## 8. Quality bar
- Works at 360px to 1920px wide
- First view loads in under 3 seconds on 4G; 3D loads afterwards
- Keyboard accessible, readable contrast, alt text on every image
- SEO title, description and Restaurant structured data

## 9. Build order
1. Layout, content and booking form (connected to the API) with still images
2. Animations and full-screen menu
3. 3D scenes and camera path
4. Mobile testing and speed, then deploy

---

## Optional: prompts to make realistic photos

Use in any AI image tool, and change the bracketed part. Label such pictures as illustrative; your own photos are better.

- **Dish:** "Photorealistic food photograph of [DISH NAME], served in an Indian restaurant, 45 degree angle, soft window daylight, white linen table, shallow depth of field, no text, 3:2"
- **Drink:** "Photorealistic photograph of [DRINK NAME] in a tall glass, condensation, bright light background, soft daylight, no text, 3:2"
- **Room:** "Photorealistic wide interior of a bright restaurant, arched windows, wooden floor, round white tables, sage chairs, brass pendants, plants, eye level from the entrance, 16:9"
