# The Final Screening — Class Album

A graduation album built with Vite, React, JavaScript, and Tailwind CSS. It includes 72 editable album slots, a class contact sheet, the farewell film, campus chapters, and browser-local signing.

## Open the project

Use Node.js 20.19+ on the 20.x line or Node.js 22.12+.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. Use `npm run build` to rebuild `dist/` and `npm run preview` to open that production build. Serve `dist/` over HTTP for deployment. It also works under a directory URL with a trailing slash.

## Replace the sample roster and portraits

**Portrait matches: 0 of 72.** The supplied project has sample campus media and a film. All slots `classmate-001` through `classmate-072` use fictional roster details and labeled sample portraits.

1. Put your portrait files in `public/media/portraits/`. Confirm each match against a roster or filename mapping before assigning the file.
2. In `src/data/roster.js`, find the slot and edit its second argument for the exact roll number and its third argument for the full name. Keep the roll number in quotes. Keep the first argument fixed because it determines the stable ID used by saved notes.
3. Fill `image` with a path relative to `public/`. An optional `thumbnail` is used for faster loading and falls back to the full image. Adjust `portraitPosition` to center the face in the 4:5 crop.
4. Set `demoDetails: false` after replacing the roster details. Set `demoPortrait: ''` to use initials while a confirmed photo is pending.

For example, a confirmed match could look like this.

```js
slot('001', '0047-A', 'Verified Full Name', {
  image: 'media/portraits/0047-A.jpg',
  thumbnail: 'media/portraits/0047-A-thumb.webp',
  portraitPosition: '50% 37%',
  branch: 'Computer Science & Engineering',
  section: 'Section D',
  memory: 'A short memory from this classmate.',
  demoDetails: false,
  demoPortrait: '',
}),
```

The album uses roll-number order. Branch and section default to the batch settings. A failed portrait shows initials and a photo-unavailable label.

## Change the batch, film, and memories

Edit `src/data/farewell.js` for the site title, college, branch, section, batch year, film and poster paths, campus chapters, and sample credits. Put replacement media in `public/media/`. Film and chapter videos can use WebVTT captions. Set the relevant `sample` flags to `false` when replacing sample media.

## Notes and keepsakes

Sign the batch from the header or start **Pass the Pen** from the back of a classmate’s card. **Sign next classmate** continues in roll-number order and wraps to the first unsigned slot when needed. Notes are saved in this browser at the same site address, including its port. Earlier batch notes under `final-screening.notes.v1` are supported. Download a typed or drawn signature as a 1080 × 1350 PNG from the save confirmation or Credits.

The bundled EB Garamond and Inter fonts include their licenses in `public/media/licenses/`.
