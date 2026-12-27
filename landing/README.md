# CitySeva landing page

One scrolling page: React, TypeScript, Tailwind 4, shadcn layout, Framer Motion and Three.js. It links to the live app and does not touch its code or data.

    npm install
    npm run dev
    npm run build     # output in dist/

To put it on Vercel, create a project from this repository and set Root Directory to `landing`.

- Links, APK version and category text: `src/lib/content.ts`. Changing the APK also means updating the version and size in `src/components/Closing.tsx` and regenerating `public/apk-qr.svg`.
- 3D city: `src/lib/city.ts` (camera stops are in `SHOTS`).
- Hero film: `src/lib/film.ts`, drawn live from the layers in `public/hyd/` (made from the app's own Charminar and market photos).
- 3D logo: `src/lib/emblem.ts`, with shapes traced from the logo in `src/lib/emblem.json`.
- Smooth scrolling: `src/lib/scroll.ts` (Lenis).

## Credits

- Photos, Unsplash License: [Charminar, Ranjini Hemanth](https://unsplash.com/photos/charminar-in-silhouette-against-the-sky-kxajUExU9-Y) and [Hyderabad market, arihant daga](https://unsplash.com/photos/aerial-photography-of-people-and-vehicles-near-mosque-at-daytime-a9KHeyRyFJU). The dusk colours, lamps and light trails are added.
- Lenis by darkroom.engineering, MIT.
- Container Scroll Animation, @manuarora700 on 21st.dev, adapted in `src/components/ui/`.
- The scroll-driven hero and halftone footer are original code inspired by Hero Scrub (@jean.duthil13) and Halftone Wordmark Footer (@kedhareswer).
- Anek typefaces by Ek Type, SIL OFL.
