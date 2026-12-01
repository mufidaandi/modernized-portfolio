# Blueprints

Use these as starting points when planning. Always adapt them to what the client actually said. Tab labels are ≤ 10 characters; bubbles are ordered closest-to-thumb first.

## Reference build: 3rd Space (café POS + inventory)

The quality bar for this skill. Screenshots are in `reference/screens/`:

| File | Shows |
|---|---|
| `d-dashboard.png` | Desktop dashboard: dark sidebar with brand, hello banner, KPI row with deltas, hourly chart, top sellers, stock alerts |
| `d-pos.png` | Register: tile grid with categories + order side panel (split workspace) |
| `d-audit.png` | Audit trail: integrity banner, filters, category chips, hash column |
| `d-settings.png` | Tenant branding: logo previews, accent swatches, appearance, profile |
| `f-approval.png` | Manager approval PIN pad over a blurred page |
| `m-dashboard.png` | iPhone: dark header, banner, 2-up KPIs, tab bar with raised logo button |
| `m-fab-open.png` | iPhone: bubble menu open (two arched rows), X button in accent |
| `m-cart-sheet.png` | iPhone: order side panel as a bottom sheet |
| `m2-inv.png` | iPhone: table rows as compact cards with meters and status badges |
| `m-lock.png` | Lock screen: "Who's on the counter?" staff grid |
| `stage-iphone.png`, `stage-ipad.png` | Desktop device-preview stage with iPhone 16 / iPad (A16) frames |

What it contained (tabs → bubbles):
- **Main tabs:** Home (dashboard) · Register (POS) · Orders (bar queue + history) · Inventory (stock, menu & recipes, stock ledger, purchase orders, suppliers)
- **Bubbles:** Cash & Shifts · Reports · Customers · Audit Trail · Staff · Settings
- **Flows:** drink → options sheet → cart → discount (approval) → pay (cash change / card / QR) → receipt → bar queue → mark ready → hand off; refund/void with reason + manager PIN; receive a PO → stock up → a sold-out item comes back; close shift with blind count → variance; change the brand color live.
- **Data:** 27 products with recipes, 35 stock items, 5 suppliers, 6 staff, 24 members, ~3,400 orders over 30 days, 60 shifts, POs, a stock ledger, and ~4,000 hash-chained audit entries. Regenerated daily.
- **Demo moments:** recipe-driven inventory (sell a latte → beans, milk and cups go down; an ingredient at zero → "Sold out"), the barista refund needing a manager PIN, "Verify chain" on the audit trail, live rebranding, and the iPhone bubble menu inside the device stage.

## Domain blueprints

### Café / restaurant / bar (POS)
- Tabs: Home · Register · Orders · Inventory (or Tables, for full-service)
- Bubbles: Cash & Shifts · Reports · Customers · Audit Trail · Staff · Settings
- Flows: order with options → pay → receipt → kitchen/bar board; refund with approval; stock deduction by recipe; shift close.
- Data: menu + options, recipes, orders with peaks, shifts, suppliers. Moments: sold-out by ingredient, approval PIN, Z-reading.

### Retail store / boutique / pharmacy
- Tabs: Home · Sell · Sales · Products
- Bubbles: Stock & POs · Reports · Customers · Promotions · Audit Trail · Settings
- Flows: scan/search → cart → split payment → receipt; returns/exchanges; low-stock → auto PO; variants (size/color).
- Moments: barcode search, variant picker, return with approval, a low-stock alert turning into a PO.

### Salon / spa / clinic appointments (booking)
- Tabs: Home · Calendar · Bookings · Clients
- Bubbles: Services · Staff & Shifts · Payments · Reports · Audit Trail · Settings
- Flows: new booking (service → staff → time slot) → confirm → check-in → checkout; reschedule/cancel with reason; walk-in queue.
- Data: services with durations and prices, staff schedules, ~30 days of bookings with no-shows. Moments: drag-free slot picker (day columns), no-show badge, client history.

### Medical clinic / dental (patient flow)
- Tabs: Home · Queue · Patients · Schedule
- Bubbles: Billing · Records · Inventory · Reports · Audit Trail · Settings
- Flows: register patient → triage → consult → prescription document → billing; record access logged in the audit trail.
- Use clearly fake patient data, and add a "Demo – no real patient data" label. Moments: patient-flow board, printable prescription, access audit.

### School / training center (enrollment)
- Tabs: Home · Students · Classes · Payments
- Bubbles: Enrollment · Attendance · Grades · Reports · Audit Trail · Settings
- Flows: enroll (student → program → schedule → fees) → payment plan → receipt; attendance count grid; balance reminders.

### Gym / studio (membership)
- Tabs: Home · Check-in · Members · Classes
- Bubbles: Plans & Billing · Trainers · Reports · Store · Audit Trail · Settings
- Flows: check-in by name/QR → membership status; class booking with capacity; renew plan → payment.

### Delivery / logistics / field service
- Tabs: Home · Jobs · Map/Dispatch · Fleet
- Bubbles: Drivers · Customers · Billing · Reports · Audit Trail · Settings
- Flows: new job → assign driver → status board (Pending → En route → Delivered) with proof-of-delivery; failed delivery reason.
- Map: a stylized SVG grid with pins is enough (no external map APIs).

### Hotel / resort / rentals
- Tabs: Home · Front Desk · Rooms · Bookings
- Bubbles: Housekeeping · Guests · Billing · Reports · Audit Trail · Settings
- Flows: check-in (booking → room → deposit) → folio charges → check-out invoice; housekeeping board.

### Warehouse / inventory / manufacturing
- Tabs: Home · Stock · Orders · Receiving
- Bubbles: Suppliers · Transfers · Counts · Reports · Audit Trail · Settings
- Flows: receive PO → put-away; pick/pack orders board; cycle count grid with variance; transfer between locations.

### Real estate / property management
- Tabs: Home · Properties · Tenants · Payments
- Bubbles: Maintenance · Leases · Owners · Reports · Audit Trail · Settings
- Flows: maintenance request board; rent ledger with overdue badges; lease detail document.

### CRM / sales pipeline / agency
- Tabs: Home · Pipeline · Contacts · Tasks
- Bubbles: Deals · Quotes · Reports · Team · Audit Trail · Settings
- Flows: lead → deal board stages → quote document → won; activity timeline per contact.

### HR / payroll / attendance
- Tabs: Home · People · Time · Payroll
- Bubbles: Leave · Documents · Reports · Roles · Audit Trail · Settings
- Flows: clock-in/out; leave request → manager approval PIN; payslip document; payroll run summary panel.

### Internal dashboard / analytics only
- Tabs: Overview · one tab for each of the three key areas
- Bubbles: Reports · Alerts · Data Sources · Users · Audit Trail · Settings
- Keep it interactive: filters, date ranges, drill-down detail modals, CSV export, alert acknowledgment.

## When the client's needs don't fit 4 tabs

- Put sub-areas inside a tab with `.tabs` (e.g. Inventory → Stock / Menu / Ledger / POs / Suppliers).
- Promote to a main tab only what staff use many times a day; everything else goes in bubbles.
- More than 6 secondary areas: merge them (e.g. "Reports" holds sales, staff and tax sub-tabs).
