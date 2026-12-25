// Optional companion to commitlint. Read one commit message from a file or stdin.
import { readFileSync } from 'node:fs';

const symbols = ['[\\o/]', '[%&!]', '[???]', '[>>>]'];

function leadingSignal(text) {
  return text.match(/^\[(?:YAY|UGH|WHY|WARN)\]/i)?.[0]
    ?? symbols.find(symbol => text.startsWith(symbol));
}

function checkSignals(message) {
  // Leave type, scope and other Conventional Commits checks to commitlint.
  const header = message.split(/\r?\n/).find(line => line.trim() && !line.startsWith('#'));
  const prefix = header?.match(/^[^\s:()!]+(?:\(.*?\))?(!?): /);
  if (!prefix) return;

  const description = header.slice(prefix[0].length);
  const signal = leadingSignal(description);
  if (!signal) return;

  const remainder = description.slice(signal.length);
  const summary = remainder.trimStart();
  if (leadingSignal(summary)) return 'Choose only one leading signal.';
  if (!remainder.startsWith(' ') || !summary) return 'Follow the signal with a space and a summary.';

  const warning = signal.toUpperCase() === '[WARN]' || signal === '[>>>]';
  const breaking = prefix[1] === '!' || /^BREAKING[ -]CHANGE:/m.test(message);
  if (warning && breaking) return 'Remove ' + signal + ' from this breaking change.';
}

const error = checkSignals(readFileSync(process.argv[2] ?? 0, 'utf8'));
if (error) {
  console.error('Git Notation: ' + error);
  process.exitCode = 1;
}
