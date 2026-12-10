# KartuLab

**Create Your Card. Make It Real.**

KartuLab is a local-first, installable web app for designing both sides of a card and exporting a PDF at the selected physical dimensions. It is built for personal, creative, community, event, and business card concepts.

> KartuLab is a design and print-preparation tool. It does not issue, verify, or authenticate identities. Do not use it to reproduce official credentials, payment cards, access cards, or another organization's branded membership card without authorization.

## Current implementation

- [x] Responsive card-design workspace with Oreo dark mode and soft neutral light mode
- [x] Twelve art-directed starter layouts with distinct visual systems
- [x] Front and back canvas
- [x] CR80 preset (85.60 × 53.98 mm) and editable dimensions
- [x] Add and edit text elements
- [x] Add colored shape elements
- [x] Upload image assets (up to 8 MB per image), including photo placeholder replacement
- [x] Generate QR codes from text or URLs
- [x] Drag elements directly on the card canvas; reposition, resize, duplicate, and delete from the inspector
- [x] Change text, shape, and side background colors
- [x] Save the current project in browser local storage
- [x] Export a two-page PDF with physical page dimensions
- [x] PWA manifest, app icon, and basic service-worker caching

## Tech stack

- React 18 + TypeScript
- Vite
- Lucide React
- jsPDF
- qrcode
- Web App Manifest + Service Worker

## Run locally

Requirements: Node.js 20 or newer and npm.

```bash
git clone https://github.com/Bagaas-ind/KartuLab.git
cd KartuLab
npm install
npm run dev
```

Open the local URL printed by Vite.

Production build:

```bash
npm run build
npm run preview
```

## How to use

1. Open KartuLab and rename the project.
2. Choose one of the twelve templates in the design gallery, or start from a blank card.
3. Choose the front or back side.
4. Add text, an image, a shape, or a QR code.
5. Select an element on the canvas to edit its content, color, position, or size. Drag it to move it.
6. Open **Ukuran** to confirm the card dimensions and background colors.
7. Save the project in the current browser.
8. Export the two-sided PDF and inspect it before sending it to a print shop.

## Print notes

The CR80 preset uses **85.60 × 53.98 mm**. The PDF contains two pages: front first, back second. Each page uses the selected card dimensions.

This initial version does not add bleed, crop marks, color-profile conversion, or printer-specific duplex alignment. Print shops have different workflows, so ask them to confirm bleed, safe area, color mode, scaling (100% / actual size), and front-to-back orientation before printing. Never use “fit to page” if the print provider requires exact dimensions.

The editor preview is a visual layout aid, not a calibrated proof of physical color or printer output.

## Data and privacy

The current project is stored in the browser's local storage on the device where it was created. Uploaded images are embedded in the project data. Clearing browser storage or switching devices can remove access to a locally saved project. Exported PDFs are generated in the browser; no KartuLab account or server upload is required by this version.

## Roadmap

- Alignment guides and snap-to-grid
- Safer element bounds and print safe-area guides
- Multi-project library with import/export project files
- Bulk card generation from CSV
- Print sheets with multiple cards per page
- Improved PWA offline experience and install guidance
- Automated tests for layout and PDF export

## License

No license has been added yet. Until a license is selected, the repository is shared publicly for review but reuse and redistribution are not explicitly granted.
