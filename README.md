# CitySeva

CitySeva is a civic issue management platform that connects citizens and municipal authorities for transparent, end-to-end issue reporting, geospatial tracking, and verified resolution.

**Live Demo:** [https://city-seva.vercel.app](https://city-seva.vercel.app)

---

## Features

### Citizen Portal (`/citizen`)
- **Anonymous Issue Reporting:** Submit civic complaints with title, category, ward, landmark, description, and urgency level—no account required.
- **Interactive Map Pin Picker:** Powered by Leaflet and OpenStreetMap. Drop a pin manually or use **Use My Current Location** (browser GPS) to attach exact coordinates.
- **Before-Proof Photos:** Attach an image directly from mobile or desktop. Photos are compressed client-side into Base64 data URLs before saving to Firestore.
- **Instant Reference ID:** Generates a unique `CS-XXXX` tracking ID immediately upon submission.

### Public Tracking Portal (`/track`)
- **Live Status Lookup:** Citizens can search any `CS-XXXX` reference ID to view real-time status updates.
- **Visual Audit Timeline:** Displays a chronological log of every status change and resolution note.
- **Before & After Proof:** Shows side-by-side photographic proof once an authority resolves the issue.

### Authority Dashboard (`/authority`)
- **Protected Officer Access:** Secured with Firebase Authentication (`/authority/login`).
- **Real-Time Queue & KPIs:** Live Firestore snapshot showing Total, Pending, In Progress, and Resolved counts.
- **Filtering & Search:** Filter tickets by ward, status, reference ID, title, or landmark.
- **Live Issue Map (`ComplaintsMap`):** Plots all pinned complaints color-coded by status (Red: Pending, Gold: In Progress, Green: Resolved), synced with active filters.
- **Show My GPS:** One-click button to display the officer's current location on the map.
- **After-Proof Resolution:** Officers can upload an **After Proof** photo directly from a ticket card, automatically marking the issue as **Resolved** and logging the update in its timeline.

---

## Tech Stack

- **Frontend:** React, Vite, React Router, Tailwind CSS
- **Maps & Geolocation:** Leaflet, OpenStreetMap tiles, Browser Geolocation API
- **Backend & Database:** Firebase Authentication, Cloud Firestore
- **Hosting & Deployment:** Vercel (with `vercel.json` SPA rewrites)

---

## Project Structure

```text
cityseva/
├── public/
├── src/
│   ├── components/
│   │   ├── ComplaintsMap.jsx        # Live authority map with status pins & GPS button
│   │   └── LocationPickerMap.jsx    # Interactive citizen map pin picker
│   ├── constants/                   # Categories, wards, statuses, priorities
│   ├── features/
│   │   ├── authority/               # Login & AuthorityDashboardPage
│   │   ├── citizen/                 # ReportIssuePage
│   │   └── track/                   # Public tracking & timeline page
│   ├── services/
│   │   ├── complaints.js            # Firestore CRUD & live subscriptions
│   │   ├── firebase.js              # Firebase app initialization
│   │   └── media.js                 # Client-side Base64 image compression
│   ├── App.jsx
│   └── main.jsx
├── vercel.json                      # SPA routing rewrite for Vercel
└── package.json