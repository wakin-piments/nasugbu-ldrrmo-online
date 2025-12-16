## How this matches the topic proposal
Your topic proposal describes a portal that centralizes LDRRMO information for Nasugbu, Batangas
(advisories, contacts, evacuation/preparedness resources) and should be responsive and user-friendly.
This project scaffold includes:
- Public pages: Home, About, Contact
- Auth pages: Login, Registration
- User pages: Dashboard, Transactions
- Admin page: manage announcements + manage transactions + view users

You can extend:
- Add evacuation maps section (use an embedded OpenStreetMap view)
- Add downloadable PDFs/checklists
- Add FAQ and safety tips sections


### Evacuation map section
- `public/evacuation.html` uses Leaflet + OpenStreetMap.
- Sites are served from `/api/evacuation-sites` reading `data/evacuation-sites.json`.
- Replace sample markers with official Nasugbu evacuation centers.
