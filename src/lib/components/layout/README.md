# Layout components

Import components directly from their `.svelte` files. `TableHeader` is a column header cell (`th`), matching Shopify's API; `TableHeaderCell` is an alias component with the same props. `TableHeaderRow` owns the semantic `thead` and `tr`, so place it directly inside Table. `TableHead` is available when manually composing a custom header structure; do not wrap TableHeaderRow in it. TableBody and TableFooter render tbody and tfoot.

All layout styling uses explicit semantic props rather than DOM rest-prop forwarding. Box, Grid, Stack and GridItem render basic prop styles as inline CSS on the server using the exported `layoutStyles` helper from `layout.ts`; Svelte updates those styles declaratively. Only responsive `@container` prop values use a client action and ResizeObserver, so those values are omitted during SSR until the container can be measured. QueryContainer provides native inline-size containment and both `s-default` and its optional container name.

Responsive layout strings support a single documented branch such as `@container (inline-size > 400px) 1fr 1fr 1fr, 1fr`, with <, <=, >, >=, px or rem. Arbitrary multi-branch/named query expressions are not implemented. Plain CSS grid track strings including repeat(), minmax(), and subgrid pass as semantic grid props. Stack direction is block or inline (or a supported responsive string).

Table auto variant keeps native table layout with accessible keyboard scrolling. The explicit list variant always renders divided records, with kicker, primary/secondary, inline and labeled cell placement. Cells get header labels, format and listSlot metadata automatically. TableRow clickDelegate only clicks a matching interactive descendant; keyboard users access that original control normally.

Native callbacks are `onload`, `onerror`, `onnextpage`, `onpreviouspage`, and `onremove`; snippet slots use camelCase.
