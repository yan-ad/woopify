# Lightweight Table interactions

Table shares DataTable's safe row delegation and pagination shortcuts without taking ownership of data, sorting, or fetching.

```svelte
<Table
  paginate
  start={1}
  end={20}
  hasNextPage={true}
  onnextpage={loadNext}
  onpreviouspage={loadPrevious}
>
  <TableBody>
    <TableRow clickDelegate="order-42">
      <TableCell><Link id="order-42" href="/orders/42">Order 42</Link></TableCell>
      <TableCell>Paid</TableCell>
    </TableRow>
  </TableBody>
</Table>
```

- `clickDelegate` targets an interactive descendant by ID. Only delegated rows highlight on hover. Modifier/non-primary clicks, nested interactive controls, selected text, disabled targets, and loading tables do not delegate. Native links/buttons remain keyboard accessible.
- `paginate`, `hasNextPage`, `hasPreviousPage`, `onnextpage` and `onpreviouspage` remain controlled by your application. Optional `start`/`end` show the same animated inclusive range as DataTable.
- Previous/next controls include J/K shortcut tooltips. Shortcuts respect loading, text editing, open dialogs/popovers and the focused table; without table focus only the first paginated table handles them.
- Pagination stays inline rather than using DataTable's viewport dock. Table does not add TanStack, automatic slicing, sticky header duplication or row selection. Horizontal scrolling contains sideways gestures without trapping vertical page scroll.
