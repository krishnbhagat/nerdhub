import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import test from "node:test";

const bank = JSON.parse(readFileSync(new URL("../bank.json", import.meta.url)));

test("OPPE bank contains only original problems with valid schema and unique checks", () => {
  assert.ok(bank.length >= 3);
  assert.equal(new Set(bank.map((q) => q.id)).size, bank.length);
  for (const q of bank) {
    assert.equal(q.source, "original:nerdhub-oss", q.id);
    assert.equal(new Set([q.sample_input, q.extra[0], q.check[0]]).size, 3, q.id);
    for (const s of [
      q.title,
      q.statement,
      q.pattern,
      q.topic,
      q.hint,
      q.input_format,
      q.output_format,
      q.sample_input,
      q.sample_output,
      ...q.extra,
      ...q.check,
    ]) {
      assert.ok(typeof s === "string" && s.trim(), q.id);
    }
  }
});
