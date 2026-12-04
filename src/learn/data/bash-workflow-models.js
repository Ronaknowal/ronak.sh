// `fields` is what default field splitting makes of the unquoted expansion; `split` is the final
// unquoted argument list after pathname expansion against `files` (the fixture's directory).
export const argumentCases = {
  spaces: { value: 'run alpha.csv', files: ['run alpha.csv'], fields: ['run', 'alpha.csv'], split: ['run', 'alpha.csv'] },
  wildcard: { value: '*.csv', files: ['a.csv', 'run alpha.csv'], fields: ['*.csv'], split: ['a.csv', 'run alpha.csv'] },
  empty: { value: '', files: [], fields: [], split: [] },
};

export function argumentTrace(caseId, quoted) {
  const fixture = argumentCases[caseId];
  if (!fixture) throw new Error('Unknown argument fixture');
  return { value: fixture.value, argv: quoted ? [fixture.value] : fixture.split,
    fields: quoted ? [fixture.value] : fixture.fields,
    globbed: !quoted && fixture.fields.some(f => /[*?[]/.test(f)), directory: ['a.csv', 'run alpha.csv'],
    phases: ['Read command syntax', `Expand $value to ${JSON.stringify(fixture.value)}`,
      quoted ? 'Double quotes retain this one argument, even when empty' : 'Apply default IFS splitting, then filename expansion',
      'Launch the command with the resulting argument boundaries'] };
}

export function pipelineStatus(statuses, pipefail) {
  if (!statuses.length || statuses.some(n => !Number.isInteger(n) || n < 0 || n > 255)) throw new Error('Invalid statuses');
  return pipefail ? [...statuses].reverse().find(n => n !== 0) ?? 0 : statuses.at(-1);
}

/** Index of the command whose status the parent reports, or -1 when pipefail finds no failure. */
export function pipelineStatusSource(statuses, pipefail) {
  if (!pipefail) return statuses.length - 1;
  for (let i = statuses.length - 1; i >= 0; i--) if (statuses[i] !== 0) return i;
  return -1;
}

export function publicationTrace(failure = false) {
  return [
    { step: 'Validate input and create owned workspace', staged: 'absent', visible: 'previous complete report', status: 'not started' },
    { step: 'Write staged file inside destination directory', staged: 'partial new report', visible: 'previous complete report', status: 'running' },
    { step: failure ? 'Producer exits 4: reject its partial output' : 'Producer exits 0: accept complete output', staged: failure ? 'partial new report' : 'complete new report', visible: 'previous complete report', status: failure ? 'failed (4)' : 'success (0)' },
    { step: failure ? 'Skip rename; cleanup removes staged file' : 'Rename staged file to destination; cleanup removes workspace', staged: 'absent', visible: failure ? 'previous complete report' : 'complete new report', status: failure ? 'failure returned' : 'success returned' },
  ];
}

/* Directory-entry states for the publication drawing. outputs/report.json already names the
 * count 3 report from 'run alpha.csv'. Modes: 'success' runs run-report.sh on empty.csv,
 * 'failure' runs it on invalid.csv, 'direct' runs `python3 report.py invalid.csv > outputs/report.json`.
 * report.py prints its JSON only after reading every row, so a failed run writes 0 bytes.
 * Blocks: old = the count 3 report, new = the count 0 report, empty = a file holding 0 bytes.
 * report: which block the name report.json points to; staging: whether .report.XXXXXX/ exists;
 * result: block named by the staged result.json (null: no such name); orphan: the old block has
 * lost its name; status: the worker's exit status once known. */
export const publicationModes = ['failure', 'success', 'direct'];

export function publicationScenes(mode) {
  if (mode === 'direct') return [
    { step: 'The shell opens report.json for writing before python3 starts: its old bytes are truncated away.', report: 'empty', staging: false, result: null, orphan: false, status: null },
    { step: 'report.py reads invalid.csv; it has printed nothing yet.', report: 'empty', staging: false, result: null, orphan: false, status: null },
    { step: 'report.py rejects the nonfinite reading in invalid.csv and exits 4 without printing a report.', report: 'empty', staging: false, result: null, orphan: false, status: 4 },
    { step: 'Nothing can restore the old bytes: report.json is an empty file and the count 3 report is gone.', report: 'empty', staging: false, result: null, orphan: false, status: 4 },
  ];
  if (mode !== 'success' && mode !== 'failure') throw new Error('Unknown publication mode');
  const ok = mode === 'success';
  return [
    { step: 'mktemp -d creates the private staging directory .report.XXXXXX/ inside outputs/.', report: 'old', staging: true, result: null, orphan: false, status: null },
    { step: 'The shell creates result.json in staging (0 bytes) and starts report.py with stdout redirected there.', report: 'old', staging: true, result: 'empty', orphan: false, status: null },
    ok ? { step: 'report.py reads empty.csv, prints its JSON into result.json and exits 0.', report: 'old', staging: true, result: 'new', orphan: false, status: 0 }
       : { step: 'report.py rejects the nonfinite reading in invalid.csv and exits 4; result.json is still empty.', report: 'old', staging: true, result: 'empty', orphan: false, status: 4 },
    ok ? { step: 'mv renames result.json onto report.json in one step; the EXIT trap removes the staging directory.', report: 'new', staging: false, result: null, orphan: true, status: 0 }
       : { step: 'The wrapper skips mv and exits 4; the EXIT trap deletes the staging directory and its empty file.', report: 'old', staging: false, result: null, orphan: false, status: 4 },
  ];
}
