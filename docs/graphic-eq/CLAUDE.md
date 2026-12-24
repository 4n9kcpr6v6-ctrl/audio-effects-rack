# SLIDE RULE rules

Shared rules are in the root `CLAUDE.md`. These apply only to the graphic EQ, `graphic-eq.html`.

- The spec and plan are approved (2026-12-24), and all three phases are built; phase 3 is in review. Work on the `slide-rule` branch.
- The band widths (`EQ_WIDEST`, `EQ_NARROWEST`) were kept by the user after hearing them. Don't narrow them without asking.
- Bands store slider positions (their boost at ±12 dB). Their sound depends on RANGE; never store actual decibels.
- The sliders are one tab stop: Left and Right move between bands, Up and Down change the value.
- The panel shows only the VU meters as lit parts: no band lamps, spectrum or curve display.
- The EQ is linear: keep it that way (filters and gains only), so the router can share its copies.
- Its settings and sound code are in every page, identical, like every effect's.
