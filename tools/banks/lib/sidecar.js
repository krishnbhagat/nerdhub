'use strict';
const { issue } = require('./errors');

const REQUIRED = ['id', 'paper_date', 'paper_label', 'date_status', 'source_pdf', 'answer', 'answer_indices', 'answer_letters', 'options_count', 'key_source', 'status'];
const DATE_FORMAT = { given: /^\d{4}-\d{2}-\d{2}$/, 'day-missing': /^\d{4}-\d{2}$/ };

// Checks the shape of the sidecar rows and indexes them by id. Missing keys, duplicate ids and odd values fail the build.
function checkSidecar(rows) {
  const issues = [];
  const byId = new Map();
  if (!Array.isArray(rows)) return { issues: [issue('SIDECAR_SHAPE', 'the sidecar must be a JSON array')], byId };

  rows.forEach((r, i) => {
    if (!r || typeof r !== 'object') {
      issues.push(issue('SIDECAR_SHAPE', `sidecar row ${i} is not an object`));
      return;
    }
    const at = `sidecar row ${i} (id ${r.id})`;
    for (const k of REQUIRED) if (!(k in r)) issues.push(issue('MISSING_KEY', `${at}: missing key "${k}"`, { id: r.id }));
    if (typeof r.id !== 'string' || !r.id) {
      issues.push(issue('SIDECAR_SHAPE', `${at}: id must be a non-empty string`));
      return;
    }
    if (byId.has(r.id)) issues.push(issue('DUPLICATE_ID', `${at}: id appears twice in the sidecar`, { id: r.id }));
    else byId.set(r.id, r);

    const iso = r.date_status === 'day-missing' ? r.paper_date + '-01' : r.paper_date;
    const dateOk = Object.hasOwn(DATE_FORMAT, r.date_status) && DATE_FORMAT[r.date_status].test(String(r.paper_date))
      && Number.isFinite(Date.parse(iso)) && new Date(iso).toISOString().slice(0, 10) === iso;
    for (const k of ['source_pdf', 'paper_label']) {
      if (k in r && (typeof r[k] !== 'string' || !r[k].trim())) issues.push(issue('MISSING_SOURCE', `${at}: empty ${k}`, { id: r.id }));
    }
    if (!dateOk) issues.push(issue('BAD_DATE', `${at}: paper_date "${r.paper_date}" does not fit date_status "${r.date_status}"`, { id: r.id }));
    if (!['given', 'MISSING'].includes(r.status)) issues.push(issue('BAD_STATUS', `${at}: status "${r.status}"`, { id: r.id }));
    if (![null, 'option_band', 'accepted_answer'].includes(r.key_source)) {
      issues.push(issue('BAD_KEY_SOURCE', `${at}: key_source "${r.key_source}"`, { id: r.id }));
    }
    for (const k of ['answer', 'answer_indices', 'answer_letters']) {
      if (k in r && !Array.isArray(r[k])) issues.push(issue('SIDECAR_SHAPE', `${at}: ${k} must be an array`, { id: r.id }));
    }
  });
  return { issues, byId };
}

module.exports = { checkSidecar };
