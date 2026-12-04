# Independent UI review: shared lab presentation

27 November 2026. I reviewed this as an independent UI reviewer and did not write the change. I
checked the five changed files, the default-size claim, the colour mapping, real large text,
keyboard access and the ledger dry run. I used the before (`dist-shared-investigation-before`,
port 5951) and after (`dist-shared-investigation`, port 5952) builds in Edge (Playwright, channel
`msedge`, reduced motion).

**Verdict: passed.** There is no material defect. Two minor notes follow. Neither blocks
applying the ledger plan.

## What I checked

- **Source identity.** All five files match the after-hashes in `source-changes.json`. The before
  build predates every edit (11:54, first edit 11:55). The after build (12:12) is newer than all
  five files and contains `nt-lab-label`/`wc-lab-label`. The before build has neither.
- **Diff correctness.**
  - Both label rules use the standard clip pattern: `position:absolute`, 1×1 px,
    `margin:-1px`, `overflow:hidden`, `clip-path:inset(50%)`, `white-space:nowrap`, `border:0`.
    They do not use `display:none` or `visibility:hidden`. Measured after: display block, visible,
    absolute, 1×1 px.
  - Specificity is safe. `.lesson-lab.nt-lab` (0,2,0) beats `.lesson-lab` (0,1,0) in `lessons.css`,
    whatever the load order. `.lesson-lab.nt-lab > .nt-lab-label` (0,3,0) beats `.lesson-lab h3`,
    `.lesson-lab p` and `.lesson-eyebrow`. No stylesheet in `src/` reintroduces a frame or styles
    the hidden heading. The only other `.nt-lab` rules (`reliability.css`, `systems-structures.css`,
    `ensemble-methods-labs.css`) style content, not the frame.
  - Neither hidden element contains a focusable control. No reader script builds an outline from
    `h3`.
  - Each rem/em value equals the old px value at 16 px. SVG text in `.nt-diagram` stays px, as
    the README says.
  - There is no green or olive left in the three CSS files. I checked every hex value for hue and
    saturation, and looked for named, `rgb()` and `hsl()` colours.
- **Default size: 9 lessons × 1280/768/390, before against after (27 page pairs).**
  - **Lessons.** Bash and threads (`MechanismLab`, `wv-figure`), notebooks, Git, pandas, testing,
    API design and arrays. Linux basics is the control. It renders only `LearningResources` from
    the module and has no investigation. No math or other non-programming lesson renders either
    wrapper: Naive Bayes imports `NaiveBayesLabs`, which uses `Investigation`, but its lesson
    doesn't import that file.
  - **Frames and headings.** Every after section has border 0, padding 0, a transparent fill and
    radius 0. Each loses 88–362 px (the 362 px is arrays at 768, which the README's sample did not
    include).
  - **Outside the labs.** I checked 6 576 element boxes per width across the nine lessons. Every
    one keeps its x, width and height. Each moves up by exactly the height the labs above it lost
    (tolerance 1.2 px): 0 failures.
  - **Inside the labs.**
    - The ordered list of visible controls is identical before and after in every lab.
    - No controls overlap, no descendant passes its section, and section x and width are
      unchanged.
    - Article text length is identical, there is no page overflow and there are no console errors.
    - Linux basics is identical.
- **Colour mapping.** Computed colours and state screenshots, with two operations done in
  worker A, one in worker B, and the notebook, bash pipe and Git remote figures:
  - **Thread operations.** Done `#726345`, next `#d6b468` on `#302b1c`, pending `#3a362e`. All
    three remain distinct. Done against next was 1.26:1 in luminance before (they differed only in
    hue) and is 2.95:1 now. Done against pending falls from 3.95:1 to 2.05:1, and done against the
    page from 8.2:1 to 3.5:1. Each row also carries ✓/→/· and the words "done / next operation /
    pending", so colour is not the only cue (minor note 2).
  - **Values.** The thread-local value is warm white `#e7deca`, against the shared counter's amber
    `#e5c875`. They differ in hue as before, and their labels ("Private snapshot", "One shared
    counter") and positions also tell them apart. The notebook's saved output and kernel values
    are still one shared colour, and the edited value is still the amber `mark`. Output text
    contrast on its fill rises from 9.9:1 to 13:1.
  - **Worker lanes.** A solid neutral top rule is still distinct from the dashed amber rule for
    waiting. The dash itself carries the difference.
  - **Bash and Git.** Producer/consumer and pipe, Git remote and local repository: these stay
    neutral, and the active links stay amber.
- **Colour words in lessons.** I searched the 15 topic files and 16 lab/figure components that use
  these styles for green, olive, lime, colour, amber, gold, yellow and highlight. No caption or
  prose names a removed colour. The only hits are "red → green → refactor" (testing, TDD
  terminology), "A green exit" (`TestingLabs.jsx:36`, meaning a passing run) and "green owl/fox"
  sample data (arrays §188–190). None of them refers to a drawn colour.
- **Real 32 px default font.** I used a persistent Edge profile with
  `{"webkit":{"webprefs":{"default_font_size":32}}}`. Every page reported html 32 px. I tested 11
  lessons at 390 and 768, before and after: the nine programming lessons above (except the Linux
  basics control) plus OS processes, matplotlib and linked lists.
  - No control overlaps. No lab or `wv-figure` descendant passes its container, and nothing passes
    the column.
  - Page overflow is identical before and after: notebooks 110 px and testing 48 px at 390, both
    from content outside these components. Every other page is 0.
  - The thread protocol select truncates its closed text at 390, as the README notes.
- **Keyboard and names.**
  - Every after-build section is exposed as a `region` whose accessible name is its title, and has
    a level-3 heading of the same name (`getByRole`, 27 sections).
  - I tabbed from a probe just before each section until focus left it. This ran at default 1280
    and 390 (6 lessons) and at 32 px 390 and 768 (11 lessons). Every enabled visible control was
    reached, every focused control showed an outline, and every one was on screen.
  - Reset was reached in every lab that has one. The bash `bash-status` lab has no Reset in either
    build; that is topic-owned.
- **Ledger dry run.**
  - `python -B docs/teaching/lab-presentation/update-ledger-bindings.py` prints
    `{"refreshed": 0, "leftUnchanged": 14}`. It reproduces `ledger-update-plan.json` byte for byte
    (sha256 `a89f9ef1…`). `lesson-delivery-progress.json` is unchanged (sha256 `a126a05e…`,
    no git change).
  - I checked the reasoning independently and allowed for line endings. I accepted either the
    CRLF or the LF hash for every bound file, and either `before` or `beforeGitBlobLF` for the five
    changed files. All 14 rows are still stale on content that differs:
    - their own topic file;
    - in their implementation bindings, `Prose.jsx`, `Headings.jsx`, `Code.jsx`, `Callout.jsx`,
      `Figure.jsx`, `LessonElements.jsx` and `lessons.css`;
    - for decorators and iterators, also the uncommitted lab rewrites.

    So "0 refreshed / 14 unchanged" is correct, and not an artefact of CRLF and LF.

## Minor notes

### 1. Minor: the ledger script compares changed files against the CRLF hash

`matched_before` compares a changed file's binding with `CHANGES[path]['before']`, the
working-tree CRLF hash. The ledger binds `beforeGitBlobLF`. A row that was current except for
these files would therefore be counted stale and left alone. `--apply` would also write CRLF
`after` hashes into a ledger that binds LF blobs. Neither happens today, because every row is
stale for other reasons (see above). If the script is reused, accept `beforeGitBlobLF` in
`matched_before` and write the LF-normalised after hash. Otherwise, record in the README that the
script is only correct while no row is refreshed. Not required for this change.

### 2. Minor, optional: "done" is quieter than before

Thread "done" is now a 3.5:1 muted amber rule (it was an 8:1 green one). It is close to pending
(2.05:1). The ✓ mark and the word "done" carry the state, so this is acceptable. If the owner
wants the three states to separate at a glance, use a lighter neutral for done, such as `#9a8f78`
(about 6:1 on the page, about 3.5:1 against pending, and still clearly darker than the next fill).

## Not required (outside this change)

- Some chrome remains inside the labs: `.wc-state` (bordered, filled state panels), `.wc-feedback`
  (filled bar with a rule) and `.nt-records` (bordered rows). These are drawing and readout
  elements rather than a lab frame, but the skill prefers "one live sentence or a small labelled
  readout". This could be a later presentation pass.
- The teaching follow-ups in the README stand. Each lab now needs its question stated in the prose
  just before it, and the framed `.lesson-lab` labs in pandas and Linux basics are unchanged.

Scratch evidence (scripts, raw JSON and screenshots) is in
`%TEMP%/claude/…/scratchpad/lab-ui-review/` and was not copied into the repository. Both servers
were stopped.
