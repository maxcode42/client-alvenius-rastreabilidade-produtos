// Reporter Playwright em árvore, no estilo do Jest --verbose.
const path = require("path");

const FAILED = new Set(["failed", "timedOut", "interrupted"]);

function paint(code, text) {
  return process.env.NO_COLOR ? text : `\x1b[${code}m${text}\x1b[0m`;
}

function badge(pass) {
  const label = pass ? " PASS " : " FAIL ";
  if (process.env.NO_COLOR) return label;
  return pass
    ? `\x1b[42m\x1b[30m\x1b[1m${label}\x1b[0m`
    : `\x1b[41m\x1b[37m\x1b[1m${label}\x1b[0m`;
}

function formatTime(ms) {
  return ms >= 1000 ? `${(ms / 1000).toFixed(1)} s` : `${Math.round(ms)} ms`;
}

function stripAnsi(text) {
  // eslint-disable-next-line no-control-regex
  return String(text).replace(/\x1b\[[0-9;]*m/g, "");
}

class TreeReporter {
  constructor() {
    this.expected = new Map();
    this.files = new Map();
    this.printed = new Set();
    this.projectNames = new Set();
    this.counts = { passed: 0, failed: 0, skipped: 0, total: 0 };
    this.suites = { passed: 0, failed: 0, total: 0 };
    this.failures = [];
    this.start = Date.now();
  }

  printsToStdio() {
    return true;
  }

  onBegin(config, suite) {
    this.start = Date.now();
    this.testDir = config.projects[0]?.testDir || process.cwd();
    config.projects.forEach((project) => this.projectNames.add(project.name));
    this.order = new Map();
    for (const test of suite.allTests()) {
      this.order.set(test.id, this.order.size);
      const file = this.relativeFile(test);
      this.expected.set(file, (this.expected.get(file) || 0) + 1);
    }
  }

  relativeFile(test) {
    return path.relative(process.cwd(), test.location.file);
  }

  // Mantém só os níveis de describe e o título final do teste.
  titles(test) {
    const file = test.location.file;
    const names = new Set([
      path.basename(file),
      this.relativeFile(test),
      path.relative(this.testDir, file),
      path.relative(this.testDir, file).split(path.sep).join("/"),
    ]);
    return test
      .titlePath()
      .filter((title) => title && !this.projectNames.has(title))
      .filter((title) => !names.has(title));
  }

  onTestEnd(test, result) {
    const final =
      result.status === "passed" ||
      result.status === "skipped" ||
      test.results.length > test.retries;
    if (!final) return;

    const file = this.relativeFile(test);
    const entries = this.files.get(file) || [];
    entries.push({ test, result, titles: this.titles(test) });
    this.files.set(file, entries);

    if (entries.length >= (this.expected.get(file) || 0)) this.flush(file);
  }

  flush(file) {
    if (this.printed.has(file)) return;
    const entries = this.files.get(file);
    if (!entries || entries.length === 0) return;
    this.printed.add(file);

    entries.sort(
      (a, b) => this.order.get(a.test.id) - this.order.get(b.test.id),
    );

    const failed = entries.some((e) => FAILED.has(e.result.status));
    const lines = [`${badge(!failed)} ${file}`];
    let prevGroups = [];

    for (const { result, titles } of entries) {
      const groups = titles.slice(0, -1);
      const title = titles[titles.length - 1];

      let commonDepth = 0;
      while (
        commonDepth < Math.min(prevGroups.length, groups.length) &&
        prevGroups[commonDepth] === groups[commonDepth]
      ) {
        commonDepth += 1;
      }
      for (let depth = commonDepth; depth < groups.length; depth += 1) {
        lines.push(`${"  ".repeat(depth + 1)}${groups[depth]}`);
      }
      prevGroups = groups;

      const indent = "  ".repeat(groups.length + 1);
      const time = formatTime(result.duration);
      if (result.status === "passed") {
        lines.push(
          `${indent}${paint(32, "✓")} ${paint(2, `${title} (${time})`)}`,
        );
        this.counts.passed += 1;
      } else if (result.status === "skipped") {
        lines.push(
          `${indent}${paint(33, "○")} ${paint(2, `skipped ${title}`)}`,
        );
        this.counts.skipped += 1;
      } else {
        lines.push(`${indent}${paint(31, "✕")} ${title} (${time})`);
        this.counts.failed += 1;
        this.failures.push({ titles, result });
      }
      this.counts.total += 1;
    }

    this.suites.total += 1;
    if (failed) this.suites.failed += 1;
    else this.suites.passed += 1;

    process.stdout.write(`${lines.join("\n")}\n\n`);
  }

  onEnd() {
    for (const file of this.files.keys()) this.flush(file);

    if (this.failures.length > 0) {
      const out = [];
      for (const { titles, result } of this.failures) {
        out.push(paint(31, `● ${titles.join(" › ")}`), "");
        const errors = result.errors?.length
          ? result.errors
          : result.error
            ? [result.error]
            : [];
        for (const error of errors) {
          const text = error.stack || error.message || String(error);
          const shown = process.env.NO_COLOR ? stripAnsi(text) : text;
          out.push(
            shown
              .split("\n")
              .map((line) => `    ${line}`)
              .join("\n"),
            "",
          );
        }
      }
      process.stdout.write(`${out.join("\n")}\n`);
    }

    const label = (parts) => parts.filter(Boolean).join(", ");
    const c = this.counts;
    const s = this.suites;
    const suites = label([
      s.failed && paint(31, `${s.failed} failed`),
      paint(32, `${s.passed} passed`),
      `${s.total} total`,
    ]);
    const tests = label([
      c.failed && paint(31, `${c.failed} failed`),
      c.skipped && paint(33, `${c.skipped} skipped`),
      paint(32, `${c.passed} passed`),
      `${c.total} total`,
    ]);
    const seconds = ((Date.now() - this.start) / 1000).toFixed(2);

    process.stdout.write(
      `Test Suites: ${suites}\nTests:       ${tests}\nTime:        ${seconds} s\n`,
    );
  }
}

module.exports = TreeReporter;
