# New product: BolKhata — a voice business partner for small shops

## The idea
Crores of kirana shops, tailors, vegetable sellers and street vendors keep their accounts in paper notebooks or not at all. Apps like Khatabook need typing and English menus. BolKhata lets the owner just speak, in any Indian language or English, all day long:

- "Ramesh ne 200 ka aata udhaar liya" → saves a credit entry for Ramesh
- "Aaj 50 kilo chawal aaya, 2400 rupaye" → saves a purchase and adds stock
- "Kitna paisa baaki hai?" → speaks back who owes what
- "Shaam ka hisaab batao" → speaks the day's sales, spending and profit

What is new (not done this way before):
1. **Whole business by voice, no forms** — every entry is made, checked and corrected by speaking. The app reads each entry back and saves it only after the owner says yes.
2. **Mixed-language understanding** — handles Hinglish and local words for items and amounts ("dhai sau", "do darjan").
3. **Spoken evening summary** — a short daily report in the owner's language.
4. **Polite reminder messages** — drafts a payment reminder to a customer in that customer's language, ready to share on WhatsApp.
5. **Loan-ready record** — turns months of spoken entries into a simple business report a shopkeeper can show for a small loan (clearly labelled as self-reported, not a credit score).

## Who it is for
Small shop owners, vendors and home businesses in India, many with low reading comfort or who prefer their own language.

## Screens
- **Speak** (home): big microphone, live captions, read-back cards with Yes / Change.
- **Today**: sales, spending, profit and recent entries.
- **Udhaar**: who owes money, how much and since when; reminder drafts.
- **Stock**: items, quantities, low-stock warnings.
- **Report**: monthly summary and the loan-ready record, downloadable.
- **How it works**: judge walkthrough with sample phrases.

## What happens to HearMe
The healthcare app is replaced in this project: new name, screens, voice instructions, README and pitch points. Docker setup and the public GitHub requirements stay working.

## Technical details
- Reuse the existing live voice hook and relay; replace the healthcare instructions with bookkeeping tools: `add_entry` (sale, purchase, expense, credit given, payment received), `query_ledger`, `daily_summary`, `draft_reminder`. Every write tool returns a proposal; saving happens only through a confirm RPC after a spoken or tapped yes.
- New tables with per-owner row-level security: `businesses`, `customers`, `entries` (type, amount, item, quantity, customer, spoken text, language), `items`. Sign-in required to save; a clearly labelled sample shop is viewable without sign-in so judges can open the app with no keys.
- Remove facility, booking, staff and notification tables and screens.
- Tests for balance and profit calculations and Indian number words.
- Update README, AGENTS.md, memory brand line, project name; regenerate the pitch deck PDF.

## Optional ideas
- Photo of a paper bill turned into entries.
- Shared access for a family member helping at the shop.
