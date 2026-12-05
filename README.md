# Best Community Service website

React 18 + Vite 5 + React Router 6 build of the BCS Figma prototype (Team 21). Sample data only, no backend.

- Design tokens (colors, fonts) and the Button, Field, Chip, Badge, Header and Footer components come from the Figma file.
- Every screen is built from `docs/BCS_Prototype_Report_Team21.pdf`, then updated to match the newer canvas export, `Best Community Service Prototype.pdf`. That export is one 9640 × 45485 pt page holding all 66 frames. It's 64 MB, so it isn't kept in the repo.

## Run locally

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build to dist/
npm run preview  # serve dist/
```

## Tests

Run the app tests once with `npm test`, or use `npm run test:watch` while developing. The tests cover home-page rendering, service-search navigation, Spanish home content, and the not-found route.

## Deploy on Vercel

1. Push this repo to GitHub.
2. In Vercel, choose **Add New → Project** and import the repo. Vercel detects the **Vite** framework.
   - Build command: `npm run build`
   - Output directory: `dist`
3. Click **Deploy**.

`vercel.json` rewrites every path to `index.html`, so deep links such as `/classes/watercolor-landscapes` work after a page refresh.

You can also deploy from the command line with `npx vercel` (preview) and `npx vercel --prod` (production).

## Project layout

| Path | What it holds |
|---|---|
| `src/styles/tokens.css` | Figma color variables (BCS Tokens, Light mode), fonts, radii, shadows |
| `src/styles/global.css` | Base styles, layout utilities, component and header/footer styles |
| `src/styles/pages.css` | Page-specific styles |
| `src/components/` | Button, Field, Chip, Badge, Header, Footer, shared UI pieces, overlays, layout |
| `src/data/` | Sample data: rooms, classes, services (equipment, menus), orders, account/admin |
| `src/pages/` | One component per Figma frame, grouped by service |
| `src/lib/` | Overlay URL state, money formatting, icon map |

## Routes (one per Figma frame)

| Route | Figma frame |
|---|---|
| `/` | 00 Home |
| `/es` | 00 Inicio (Español) |
| `/events` | 1.1 Event Space Results |
| `/events/:roomId` | 1.1.3 Room Details |
| `/events/:roomId/reserve` | 1.2.1 Reservation Form |
| `/checkout/:orderId` | 10.2 Checkout (template) |
| `/success/:id` | 1.2.2 Booking Confirmation and every success page (template) |
| `/equipment` | 2.1 Equipment Catalog |
| `/equipment/booking` | 2.2 Rental Booking |
| `/catering` | 3.1 Catering Menus |
| `/catering/quote` | 3.2 Catering Order and Quote |
| `/classes` | 4.1 Classes Catalog |
| `/classes/:slug` | 4.2 Class Registration (template) |
| `/home-care` | 5.1 Home Care Request |
| `/rides` | 6.1 Ride Request |
| `/donate` | 7.1 Donate |
| `/donate/receipt` | 7.2 Donation Receipt |
| `/donate/manage` | 7.1.1 Manage Monthly Gift |
| `/donate/gift-settings` | 7.3 Manage Monthly Gift |
| `/volunteer` | 8.1 Volunteer Sign Up |
| `/volunteer/schedule` | 8.2 Volunteer Schedule |
| `/volunteer/log-hours` | 8.2.2 Log Hours |
| `/bundles/event-package` | 9.1 Event Package Builder |
| `/bundles/care-and-ride` | 9.2 Care and Ride Bundle |
| `/sign-in` | 10.1 Sign In |
| `/sign-in/create-account` | 10.1.1 Create Account |
| `/my-bookings` | 10.3 My Bookings |
| `/my-bookings/profile` | 10.1.3 User Profile |
| `/support` | 10.5 Support and Contact |
| `/admin` | 10.6 Admin Dashboard |
| `/admin/coordination` | 5.2 and 6.2 Care and Ride Coordination |

Overlays are part of the URL, so they can be linked and the Back button closes them: `?overlay=notifications`, `language`, `modify` (modify booking) and `waitlist`.

## Templates and their data

Repeated frames share one page component. Each page looks up its record by URL parameter.

| Template | Data | Example URLs |
|---|---|---|
| `pages/classes/ClassRegistration.jsx` | `classes` in `src/data/classes.js` | `/classes/watercolor-landscapes`, `/classes/spanish-for-health-care-workers` |
| `pages/Checkout.jsx` | `checkouts` in `src/data/orders.js` | `/checkout/room-main-hall`, `/checkout/equipment-rental`, `/checkout/event-package` |
| `pages/Success.jsx` | `successes` in `src/data/orders.js` | `/success/room-main-hall`, `/success/fundraiser-tickets`, `/success/volunteer-application` |
| `pages/events/RoomDetails.jsx`, `Reservation.jsx` | `rooms` in `src/data/rooms.js` | `/events/garden-pavilion`, `/events/garden-pavilion/reserve` |

To add a class, room, checkout or success page, add an entry to the data file. You don't need a new route or component.

How class registration routes:
- Full class: opens the waitlist overlay.
- Free class: goes to `/success/class-<slug>`.
- Paid class: goes to `/checkout/class-<slug>`.

## Notes and assumptions

- The PDF doesn't show the Home search-widget tabs other than Events (Equipment, Catering, Classes and so on), so their fields and Spanish labels are inferred.
- In the prototype, every room's "View details" opens Main Hall. Here each room has its own page, and the Garden Pavilion and Fellowship Hall details are sample data.
- Paid classes use a "Continue to payment" button that leads to checkout.
- On Support, the Privacy and Accessibility answers aren't in the frame. They appear only when a footer link targets them or a search matches.
- WBS reference numbers such as "(10.1.2)" were taken out of the visible text, as in the newer export.
- Admin sidebar items that aren't in the prototype are disabled.
- All forms are front-end only. Payment fields are placeholders and nothing is sent anywhere.
