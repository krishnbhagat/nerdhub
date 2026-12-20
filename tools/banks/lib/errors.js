'use strict';
// Every problem the pipeline can find is an issue with a stable code, so tests and CI logs can name it.

const issue = (code, message, extra = {}) => ({ code, message, ...extra });

class BankError extends Error {
  constructor(issues) {
    super(`${issues.length} bank issue(s):\n${issues.map((i) => `  [${i.code}] ${i.message}`).join('\n')}`);
    this.name = 'BankError';
    this.issues = issues;
    this.codes = [...new Set(issues.map((i) => i.code))];
  }
}

module.exports = { issue, BankError };
