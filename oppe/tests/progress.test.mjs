import test from "node:test";
import assert from "node:assert/strict";
import { progressStore } from "../progress.js";

function fixture(initial = null) {
  let raw = initial;
  const warnings = [];
  const storage = { getItem: () => raw, setItem: (_, value) => { raw = value; } };
  const open = () => progressStore(storage, (message) => warnings.push(message));
  return { storage, open, warnings };
}

test("two editors cannot silently replace newer drafts or timed mock answers", () => {
  const { open, warnings } = fixture();
  const a = open(), b = open();
  const first = a.load(), second = b.load();
  first.work.one = { code: "print(1)" };
  first.mock = { answers: { two: { code: "print(2)" } } };
  assert.ok(a.save(first));
  second.work.one = { code: "print(3)" };
  assert.equal(b.save(second), false);
  assert.equal(b.save(second), false);
  assert.equal(warnings.length, 1);
  assert.deepEqual(open().load(), first);
  assert.equal(second.work.one.code, "print(3)");
});

test("a clear cannot be undone by a stale editor", () => {
  const { open, storage } = fixture('{"work":{"one":{}}}');
  const tab = open(), data = tab.load();
  storage.setItem(null, null);
  assert.equal(tab.current(), false);
  assert.equal(tab.save(data), false);
  assert.deepEqual(open().load(), { work: {} });
});

test("broken or unavailable storage leaves a usable, unsaved workspace", () => {
  for (const raw of ["{", "null", "5", "[]", '{"work":2}', '{"mock":{}}']) {
    const { storage, open } = fixture(raw);
    const tab = open();
    assert.deepEqual(tab.load(), { work: {} });
    assert.equal(tab.save({}), false);
    assert.equal(storage.getItem(), raw);
  }
  const { storage, open } = fixture();
  const tab = open(), data = tab.load();
  storage.setItem = () => { throw Error("quota"); };
  assert.equal(tab.save(data), false);
  assert.ok(tab.blocked);
});
