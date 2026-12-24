# About the invented invoices

Every invoice in this lesson is made up and drawn by `invoices.py`. No document, firm, person or customer is real, and no public set of
receipts or forms is included. Each sheet carries the words "Invented example, not a real invoice". All names of firms, places
and customers, "Millbrook Seed Library" among them, were made up; any likeness to a real one is chance.

**Fonts.** The pictures use DejaVu Sans, DejaVu Serif, DejaVu Sans Mono and STIX General from the matplotlib package (licences: Bitstream
Vera Fonts licence with the DejaVu changes; STIX's own licence, based on the SIL Open Font License). Font files are not included here.

**What we built in.** All label wordings of the test also occur in training. A value stands right of its label or below it, except in four test
layouts, where it stands above. The due date is absent in 25% of invoices and blank in 10%; a tax is missing in 10%; a delivery charge between
tax and total stands in 10%; 60 extra invoices have a misprinted total. All these shares were set by us.

**Two repairs.** We made two repairs to the generator after checks of simple clues (such as "the largest amount" or "the word nearest the left
edge") and before any rule or model was scored. A clue that needs no reading had found up to 85% of the values of a field. After the second
repair the validation and test layouts were drawn again with a new seed, 2612, written down beforehand.

**The second run.** `many_layouts.py` draws 200 training layouts (seed 4390, 6 invoices each) and 42 test layouts (seed 4391, 15 invoices each): 30 with
a combination of pieces that no training layout and no layout of the first run has, and 12 with a new piece. The generator itself is unchanged.
