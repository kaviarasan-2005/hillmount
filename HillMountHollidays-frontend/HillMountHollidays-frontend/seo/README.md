WhatsApp link previews
=====================

Run `npm run build` and deploy the entire `dist` directory, including its page
subdirectories and `social` images. `npm run check:previews` checks the built files.
The Vite plugin generates initial HTML metadata for the main public pages;
adding tags only from a React effect would leave crawlers dependent on JavaScript.

For example, `/speciality-tours/index.html` contains the speciality page title,
description and the absolute public JPEG URL. Existing React routing still runs
normally. Express static hosting, Vercel and Netlify can serve these files before
the SPA fallback. Any other web-server configuration must also serve existing
files/directories before falling back to the root index.html.

Edit `socialMetadata.js` to change the descriptions. The public origin is
`https://www.hillmountholidays.com`. The two JPEGs are generated from existing site
artwork with `npm run generate:previews`; no third-party placeholder photos are used.
This covers the main listing pages, not individual database-driven blog/tour
pages or different query-string filter combinations. Those need their own HTML
metadata generation if distinct previews are required.

After deployment, check View Page Source for the public speciality URL. It must
contain `og:title`, `og:description` and `og:image`; the image URL must open without
login and return an actual JPEG. A localhost URL cannot be fetched by WhatsApp.
Share the public link again after deployment. Previously generated previews may
remain cached; existing sent messages will not necessarily change. WhatsApp
controls the final card layout and whether a preview is shown.
