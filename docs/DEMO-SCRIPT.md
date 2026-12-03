# Demo script (about 8 minutes)

Start with a freshly seeded database (`npm run seed`) and both services running (`npm run dev`). Keep the API health check and the public site in separate tabs.

## 1. Public site — 1 minute

1. Open `/`. Point out the clean B2B hero and the immediate value proposition: roll-level inventory and precise cutting.
2. Scroll once through the eight tape families and the industries/capabilities sections.
3. Follow **Products**, **Industries** or **Capabilities** in the header; each scrolls to its stable section.
4. Open **Contact**, submit a short enquiry, and show the real success state. Mention it is persisted, not faked.

## 2. Employee Portal — 3 minutes

1. Click **Employee portal** (or open `/employee/inventory`). Note there is no login for this demo.
2. Search `VHB`, pick a product, and show the available metres and roll count.
3. Click **Cut** on that product. Select the oldest available roll; point out FIFO.
4. Enter `35` and show the live preview: the roll drops from its current balance to 35 m less.
5. Try an over-cut larger than the remaining length: the preview turns red and the submit button is disabled before the request.
6. Record a valid cut. Show the toast and the updated balance.
7. Open **Add stock**. Pick the same product, choose a vendor, keep the standard roll length, and receive one roll. Show the new unique roll code and the updated totals.
8. Open **History** and filter to `CUT`. The new ledger row shows before/after balances and the roll code.

## 3. Admin Portal — 3 minutes

1. Click **Admin view** or open `/admin/dashboard`.
2. Walk the four KPIs: total products, available rolls, available metres, inventory value. Explain they are derived from rolls.
3. Show the low-stock alert and panel; open **View all** and point out `CRITICAL` versus `LOW` based on half the minimum.
4. Open **Products**. Search for a product and edit a harmless field (for example the description). Save and show the toast.
5. Deactivate a product. It disappears from the default list and from employee selection; open status **All** to show it remains with its history.
6. Open **Vendors**. Show the vendor list, then **View purchases** for the vendor used in the receipt. The receipt from the Employee Portal appears in the summary and latest receipts.
7. Return to the dashboard and show recent movements and the charts reflecting the day's activity.

## 4. Close — 1 minute

1. Back to the public site, open the footer and show the consistent Motobond Industries branding and contact block.
2. State the operating guarantee: cuts are rejected, never clamped; every movement is recorded; stock always replays from rolls.
3. Mention the sample contact details are placeholders to confirm before launch, and that authentication is intentionally out of scope for this demo.

## Recovery notes

- If the database was changed too much during rehearsal, run `npm run seed` and refresh.
- If the first Render request is slow, wait for the free instance to wake; `/api/health` confirms readiness.
- If a product cannot be cut, confirm it is active and has an `AVAILABLE` roll; damaged and depleted rolls are intentionally excluded.
