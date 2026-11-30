# DatePicker reference research

Reference: https://shopify.dev/docs/api/app-home/latest/web-components/forms/date-picker

Inspected live Shopify CDN-rendered default and example frames in Chrome: September 2026 single selection, May 2025 range, and May–June 2025 cross-month range. Raw computed anatomy is retained locally in `.playwright/date-picker-research.json` (ignored development artifact).

## Observed baseline

- Single calendar at 320px width: 226px height for a five-week month.
- Each month has 12px inline insets, a 34px heading region (28px content plus 6px bottom space), 32px weekday row, and 32px date rows.
- Heading separates month/year by 8px, uses 13px text with weight 600.
- Weekdays use 11px/14px text; days use 13px/20px text.
- Selected dates use #101010 with white text and 10px corners.
- Range endpoints remain black; interior dates use #f2f2f2 and square edges to create continuous rows. Endpoints have directional joins.
- Two-month examples divide available width equally with separate headings and navigation at the outer edges.

## Implementation and verification

The local calendar now uses a fluid equal-column layout and SVG chevrons, preserves the existing date restrictions, hidden form values, reset, and keyboard-navigation behavior, and supports the reference `visibleMonths="auto"` value. DateField popovers retain a 320px calendar wrapper.

Chrome assertions verified 320×226px single-month geometry, 11px weekdays, 226px aligned two-month layout, gray range interiors, two black range endpoints, and the DateField popup width. Unit tests cover range endpoints/interiors, cross-month rendering, same-day ranges, auto mode, and existing keyboard interactions.

This is measured baseline alignment, not a complete pixel-perfect or all-state equivalence certificate. Endpoint contour rasterization, hover previews during an incomplete range, every restriction combination, and narrow multi-month responsive behavior still require dedicated comparison.
