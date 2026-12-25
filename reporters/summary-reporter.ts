import { appendFileSync } from 'fs';
import type { FullResult, Reporter, TestCase, TestResult } from '@playwright/test/reporter';

/** Lists flaky and slowest tests, in the console and in the GitHub Actions job summary. */
export default class SummaryReporter implements Reporter {
  private readonly durations = new Map<string, number>();
  private readonly flaky = new Set<string>();

  onTestEnd(test: TestCase, result: TestResult) {
    const name = test.titlePath().filter(Boolean).join(' > ');
    this.durations.set(name, result.duration);
    if (test.outcome() === 'flaky') this.flaky.add(name);
  }

  onEnd(result: FullResult) {
    const slowest = [...this.durations].sort((a, b) => b[1] - a[1]).slice(0, 5);
    const report = [
      `### Run ${result.status}`,
      `Flaky tests: ${this.flaky.size}`,
      ...[...this.flaky].map((name) => `- ${name}`),
      'Slowest tests:',
      ...slowest.map(([name, ms]) => `- ${(ms / 1000).toFixed(1)}s ${name}`),
    ].join('\n');
    console.log(`\n${report}`);
    if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${report}\n`);
  }
}
