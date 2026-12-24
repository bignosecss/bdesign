import assert from "node:assert/strict";
import { mock, test } from "node:test";
import { createProgrammaticScrollLock } from "./programmatic-scroll.ts";

/** Minimal event targets so the helper runs without a DOM or browser. */
function createTarget() {
  const listeners = new Map();
  return {
    addEventListener(type, handler) {
      const list = listeners.get(type) ?? [];
      list.push(handler);
      listeners.set(type, list);
    },
    removeEventListener(type, handler) {
      const list = listeners.get(type) ?? [];
      listeners.set(
        type,
        list.filter((entry) => entry !== handler),
      );
    },
    dispatch(type, event = {}) {
      for (const handler of [...(listeners.get(type) ?? [])]) handler(event);
    },
    listenerCount(type) {
      return (listeners.get(type) ?? []).length;
    },
    totalListeners() {
      return [...listeners.values()].reduce((sum, list) => sum + list.length, 0);
    },
  };
}

function createElement() {
  const calls = [];
  return {
    calls,
    scrollIntoView(options) {
      calls.push(options);
    },
  };
}

function setup(options = {}) {
  const document = createTarget();
  const window = createTarget();
  const settled = [];
  const takeovers = [];
  const lock = createProgrammaticScrollLock({
    document,
    window,
    idleMs: 100,
    onSettle: (id) => settled.push(id),
    onUserTakeover: (id) => takeovers.push(id),
    ...options,
  });
  return { document, window, lock, settled, takeovers };
}

function withMockTimers(run) {
  mock.timers.enable({ apis: ["setTimeout"] });
  try {
    run();
  } finally {
    mock.timers.reset();
  }
}

test("locks until document scrollend and settles once with the target id", () => {
  const { document, window, lock, settled, takeovers } = setup();
  const element = createElement();
  lock.start(element, { id: "target" });
  assert.deepEqual(element.calls, [{ behavior: "smooth", block: "start" }]);
  assert.equal(lock.isLocked(), true);
  assert.equal(lock.activeId(), "target");

  // Both roots can report scrollend; the first settles and detaches the rest.
  document.dispatch("scrollend");
  assert.equal(lock.isLocked(), false);
  assert.equal(lock.activeId(), null);
  assert.deepEqual(settled, ["target"]);
  assert.deepEqual(takeovers, []);
  window.dispatch("scrollend");
  document.dispatch("scrollend");
  assert.deepEqual(settled, ["target"]);
  assert.equal(document.totalListeners(), 0);
  assert.equal(window.totalListeners(), 0);
});

test("settles on window scrollend when the document event is absent", () => {
  const { window, lock, settled } = setup();
  lock.start(createElement(), { id: "target" });
  window.dispatch("scrollend");
  assert.equal(lock.isLocked(), false);
  assert.deepEqual(settled, ["target"]);
});

test("idle fallback settles after the last scroll event", () => {
  withMockTimers(() => {
    const { window, lock, settled } = setup({ idleMs: 100 });
    lock.start(createElement(), { id: "target" });

    mock.timers.tick(80);
    assert.equal(lock.isLocked(), true);
    window.dispatch("scroll");
    mock.timers.tick(80);
    assert.equal(lock.isLocked(), true);
    mock.timers.tick(20);
    assert.equal(lock.isLocked(), false);
    assert.deepEqual(settled, ["target"]);
  });
});

test("scrollend-capable windows ignore slow gaps between scroll events", () => {
  withMockTimers(() => {
    const { window, lock, settled } = setup({ idleMs: 100 });
    window.onscrollend = null;
    lock.start(createElement(), { id: "target" });
    window.dispatch("scroll");
    mock.timers.tick(500);
    assert.equal(lock.isLocked(), true);
    assert.deepEqual(settled, []);
    window.dispatch("scrollend");
    assert.equal(lock.isLocked(), false);
    assert.deepEqual(settled, ["target"]);
  });
});

test("settles an already-at-target jump that fires no scroll events", () => {
  withMockTimers(() => {
    const { lock, settled } = setup({ idleMs: 100 });
    lock.start(createElement(), { id: "target" });
    mock.timers.tick(99);
    assert.equal(lock.isLocked(), true);
    mock.timers.tick(1);
    assert.equal(lock.isLocked(), false);
    assert.deepEqual(settled, ["target"]);
  });
});

test("a newer jump cancels the previous one and its settle callback", () => {
  withMockTimers(() => {
    const { document, lock, settled } = setup({ idleMs: 100 });
    const first = createElement();
    const second = createElement();
    lock.start(first, { id: "first" });
    lock.start(second, { id: "second" });
    assert.equal(lock.activeId(), "second");
    assert.equal(document.listenerCount("scrollend"), 1);

    document.dispatch("scrollend");
    assert.deepEqual(settled, ["second"]);
    mock.timers.tick(500);
    assert.deepEqual(settled, ["second"]);
  });
});

for (const event of ["wheel", "touchmove", "keydown"]) {
  test(`user ${event} releases the lock and reports the takeover`, () => {
    const { document, window, lock, settled, takeovers } = setup();
    lock.start(createElement(), { id: "target" });
    window.dispatch(event);
    assert.equal(lock.isLocked(), false);
    assert.deepEqual(takeovers, ["target"]);
    assert.deepEqual(settled, []);
    assert.equal(document.totalListeners(), 0);
    assert.equal(window.totalListeners(), 0);

    document.dispatch("scrollend");
    window.dispatch("scroll");
    assert.deepEqual(settled, []);
    assert.deepEqual(takeovers, ["target"]);
  });
}

test("cancel and dispose release without callbacks or listeners", () => {
  const { document, window, lock, settled, takeovers } = setup();
  lock.start(createElement(), { id: "first" });
  lock.cancel();
  assert.equal(lock.isLocked(), false);
  assert.equal(document.totalListeners() + window.totalListeners(), 0);

  lock.start(createElement(), { id: "second" });
  lock.dispose();
  assert.equal(lock.isLocked(), false);
  assert.equal(document.totalListeners() + window.totalListeners(), 0);
  assert.deepEqual(settled, []);
  assert.deepEqual(takeovers, []);
});

test("passes auto behavior under reduced motion", () => {
  const { lock } = setup();
  const element = createElement();
  lock.start(element, { id: "target", behavior: "auto" });
  assert.deepEqual(element.calls, [{ behavior: "auto", block: "start" }]);
});

test("releases the lock when scrollIntoView throws", () => {
  const { document, window, lock, settled } = setup();
  const failing = {
    scrollIntoView() {
      throw new Error("boom");
    },
  };
  assert.throws(() => lock.start(failing, { id: "target" }), /boom/);
  assert.equal(lock.isLocked(), false);
  assert.equal(document.totalListeners() + window.totalListeners(), 0);
  assert.deepEqual(settled, []);
});
