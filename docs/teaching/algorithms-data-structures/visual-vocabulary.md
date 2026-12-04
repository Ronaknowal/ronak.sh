# Algorithms & Data Structures: visual vocabulary

This section contract governs drawings and labs in the Algorithms & data structures lessons. It records the conventions settled by the first lessons revised under the 2026-11-27 skill-conformance pass. Those lessons are arrays and hash maps, linked lists, hashing, heaps and tries, trees, and binary search and two pointers; their drawing files carry the same rules in their headers. Each topic still declares its own identity mapping before using it. The neutral charcoal and amber site theme holds. No green or olive.

## Objects

- **Array cell or slot:** a charcoal box with a sand outline, its value in bold. Spare capacity is a dashed, dimmed slot. Gaps between cells are thin ticks when a lesson reasons about boundaries rather than cells.
- **Node:** a two-field box `[value | next]` for linked structures, and a circle holding its key for trees. A reference is an arrow leaving the dot in the field that holds it. A tree's left link goes down-left and its right link down-right.
- **None / empty:** the ⊥ mark drawn where the reference would be. An EMPTY hash slot is also ⊥. A deleted slot (tombstone) is hatched and labelled DEL.
- **Stack:** a vertical column open at the top, with a TOP tag. A queue or ring is a row of slots with head and next tags outside the slots.
- **Hash step:** key → hash box (`18 mod 4 = 2`) → bucket → chain.
- **Range tree (segment tree and its persistent versions):** may be drawn as nested interval boxes, each box spanning exactly the cells it summarises, with its storage index in the corner (children of p are 2p and 2p+1). The prose says so before the first such tree. A lesson that reuses this tree as a node-link drawing says in one sentence how the two pictures correspond.
- **Graph:** vertices are circles with their IDs, and edges carry their weights on the edge. A directed edge has an arrowhead. Visited or settled vertices are dashed and dimmed, never recoloured green.

## Roles and state

- **Pointer names** (head, L, H, mid, read, write, slow, fast …) are outlined tags placed above the cell, node or boundary they name, with a short line dropping to it. Amber is the first pointer and blue the second.
- **Active step:** the cell, node or edge being read, compared or written has an amber outline and tint. A newly written reference or a moved/copied value is a dashed amber arrow. A replaced reference is dim, dashed and struck with ×.
- **Path and pending work:** nodes on the current search path, or pending on the call stack or queue, have a blue outline. Emitted output gets a light neutral fill.
- **Finished or proved:** cells and nodes that no longer matter are dashed and dimmed. Unreachable nodes are dimmed and dashed. Brackets under cells name a region (kept prefix, unknown middle, partition sides).
- **Identity:** one hue follows one item across every view and step. The hues are blue, rose, violet and cream; everything else stays sand. Different kinds of object never share an identity hue.
- **Ordered quantities** (costs, loads, distances) use one charcoal-to-amber sequential scale, with its legend inside the drawing.

## Layout and text

- **Drawing size:** drawings are SVG at most about 340–360 viewBox units wide, or are laid out in CSS pixels from the measured column width (as in the trees lesson). Labels must stay at 12 CSS px or more at 390 px with a 32 px default font. Long sequences wrap into rows (eight array cells, five list nodes) instead of scrolling sideways.
- **Text sizes:** set them with explicit classes, so the shared narrow-width SVG rules do not override them. Use named code fonts (`"JetBrains Mono", "Fira Code", Consolas, monospace`), never bare `monospace`, with ligatures off.
- **Multi-panel figures** (before/after, two policies) stack vertically when narrow. Prose never says "left" or "right" for stacked panels.
- **Labs:** inline under the shared `Investigation`/`MechanismLab` wrappers, with the question as a lead sentence in the prose. Show the drawing first, then one control row and the stepper beneath it, then one live sentence. Labs carry no eyebrow, no visible h3 and no frame.
