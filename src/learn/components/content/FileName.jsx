import { Fragment } from 'react';

/** A file name that can wrap after "_", "-", "." or "/" instead of in the middle of a word. */
export function FileName({ name }) {
  return String(name ?? '').split(/(?<=[_./-])/).map((part, i) => <Fragment key={i}>{i > 0 && <wbr />}{part}</Fragment>);
}
