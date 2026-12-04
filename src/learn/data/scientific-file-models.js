export const measurementFields = ['sample_id', 'temperature', 'unit', 'site'];

export const measurementCases = [
  { id: 'valid', label: 'Valid file' },
  { id: 'number', label: 'Text: eighteen' },
  { id: 'nonfinite', label: 'Text: NaN' },
  { id: 'unit', label: 'Unit: F' },
  { id: 'duplicate', label: 'Repeated ID' },
];

export function measurementRows(caseId = 'valid') {
  const rows = [['001', '18.5', 'C', 'room,north'], ['002', '', 'C', 'room south'], ['003', '0', 'C', 'room south']];
  if (caseId === 'number') rows[0][1] = 'eighteen';
  if (caseId === 'nonfinite') rows[0][1] = 'NaN';
  if (caseId === 'unit') rows[2][2] = 'F';
  if (caseId === 'duplicate') rows[2][0] = '001';
  return rows;
}

/** Which source cell each variation changes: [record index, field index]. */
export const changedCell = { valid: null, number: [0, 1], nonfinite: [0, 1], unit: [2, 2], duplicate: [2, 0] };

/** One CSV text line per record, quoted the way Python's csv writer quotes it. */
export const csvLine = row => row.map(cell => cell.includes(',') ? `"${cell}"` : cell).join(',');

export function measurementModel(caseId = 'valid') {
  const rows = measurementRows(caseId);
  const csv = [measurementFields, ...rows].map(csvLine).join('\n') + '\n';
  const typed = rows.map(([id, raw, unit, site], index) => {
    const value = raw === '' ? null : Number(raw);
    const conversionError = raw !== '' && Number.isNaN(value) && raw !== 'NaN';
    return { id, raw, value, unit, site, index, conversionError };
  });
  const conversionErrors = typed.filter(row => row.conversionError).map(row => `Record ${row.index + 1}: temperature cannot be converted to a number.`);
  const seen = new Set();
  const validationErrors = [];
  for (const row of typed) {
    if (!/^\d{3}$/.test(row.id) || seen.has(row.id)) validationErrors.push(`Record ${row.index + 1}: sample_id must be three digits and unique.`);
    seen.add(row.id);
    if (!row.conversionError && row.value !== null && (!Number.isFinite(row.value) || row.value < -80 || row.value > 80)) validationErrors.push(`Record ${row.index + 1}: temperature must be finite and between -80 and 80.`);
    if (row.unit !== 'C') validationErrors.push(`Record ${row.index + 1}: expected unit C; received ${row.unit}.`);
  }
  return { csv, rows, typed, conversionErrors, validationErrors, valid: conversionErrors.length === 0 && validationErrors.length === 0 };
}

/** Python's repr of a converted temperature: float('0') is 0.0, float('NaN') is nan. */
export function floatRepr(value) {
  if (value === null) return 'None';
  if (Number.isNaN(value)) return 'nan';
  return Number.isInteger(value) ? `${value}.0` : String(value);
}

export const gateNames = ['sample_id', 'convert', 'range', 'unit', 'site'];

/** Each record passes the gates in the importer's order and stops at its first failure.
 * cells[gate][record] = { text, status: 'pass' | 'fail' | 'skip' }. */
export function gateModel(caseId = 'valid') {
  const rows = measurementRows(caseId);
  const seen = new Map();
  const cells = gateNames.map(() => []);
  const failures = [];
  rows.forEach(([id, raw, unit, site], r) => {
    let stopped = false;
    const put = (gate, text, ok, detail) => {
      if (stopped) { cells[gate][r] = { text: 'not tested', status: 'skip' }; return; }
      cells[gate][r] = { text, status: ok ? 'pass' : 'fail' };
      if (!ok) { stopped = true; failures.push({ record: r, gate, detail }); }
    };
    const firstUse = seen.get(id);
    put(0, `'${id}'`, /^[0-9]{3}$/.test(id) && firstUse === undefined, firstUse === undefined ? 'not three digits' : `already used by record ${firstUse + 1}`);
    if (!seen.has(id)) seen.set(id, r);
    const number = raw === '' ? null : (raw === 'NaN' ? NaN : (/^[-+]?\d+(\.\d+)?$/.test(raw) ? Number(raw) : undefined));
    put(1, number === undefined ? `'${raw}'` : floatRepr(number), number !== undefined, `float('${raw}') raises ValueError`);
    put(2, number === undefined ? '' : floatRepr(number), number === null || (Number.isFinite(number) && number >= -80 && number <= 80), 'nan is not a finite reading');
    put(3, `'${unit}'`, unit === 'C', `unit ${unit} in a Celsius batch`);
    put(4, `'${site}'`, site.trim() !== '', 'blank site');
  });
  const measured = rows.map(row => row[1]).filter(raw => raw !== '').map(Number);
  const mean = measured.length ? measured.reduce((a, b) => a + b, 0) / measured.length : null;
  return { rows, cells, failures, accepted: failures.length === 0, records: rows.length, measured: measured.length, missing: rows.length - measured.length, mean };
}

export const oldMeasurementFile = 'sample_id,temperature\n001,18\n002,20\n';

export const newMeasurementFile = 'sample_id,temperature\n001,22\n002,24\n';

export function publicationTrace(strategy = 'replace', fail = false) {
  const prefix = 'sample_id,temperature\n001,22\n';
  const staged = strategy === 'replace';
  const snapshots = [
    { label: 'Before the update', destination: oldMeasurementFile, temporary: null, note: 'A new reader sees the complete old file.' },
    { label: staged ? 'Open a separate temporary file' : 'Open the destination with mode w', destination: staged ? oldMeasurementFile : '', temporary: staged ? '' : null, note: staged ? 'The published path is untouched. The new file has its own name in the same directory.' : 'Opening with w truncates the destination immediately; the old contents are gone.' },
    { label: 'Write the header and first record', destination: staged ? oldMeasurementFile : prefix, temporary: staged ? prefix : null, note: staged ? 'Only the staging file is partial. Readers of the published path still see the old complete file.' : 'The destination is now partial. A fresh reader can see only one of the two new records.' },
  ];
  if (fail) return [...snapshots, { ...snapshots[2], label: 'Writer fails here', note: staged ? 'The old published file remains usable. Discard the abandoned temporary file after investigating the failure.' : 'Failure does not reconstruct the old file. The published path contains an incomplete replacement.' }];
  snapshots.push({ label: 'Finish, close and validate the new file', destination: staged ? oldMeasurementFile : newMeasurementFile, temporary: staged ? newMeasurementFile : null, note: 'The new data has both expected records. A successful write still needs the schema checks and a round trip.' });
  if (staged) snapshots.push({ label: 'Replace the published name', destination: newMeasurementFile, temporary: null, note: 'A successful replace on the same filesystem switches the name to the complete new file. This alone is not a power-loss durability protocol.' });
  return snapshots;
}
