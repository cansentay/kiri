// An open step's log keeps its place when the Builds view is drawn again: on each
// list change, each tick and each answer for a running build. Its log scrolls in a
// box of its own, and every redraw put it back at the top (#1007).
const R = [];
const t = (name, fn) => { try { fn(); R.push("PASS " + name); } catch (e) { R.push("FAIL " + name + ": " + e.message); } };
const eq = (a, b, m) => { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(m + ": got " + JSON.stringify(a) + " want " + JSON.stringify(b)); };
const at = new Date(Date.now() - 60e3).toISOString();
const running = { builder: "kiri", id: "b1", name: "api", status: "Running", started: at, completed: null, steps: 3, done: 1, cached: 0 };
const lines = (n) => Array.from({ length: n }, (_, i) => `#7 ${i}.0 compiling module ${i}`).join("\n");
const step = (name, log) => ({ name, started: at, completed: null, cached: false, error: null, log });
const answer = (make) => ({ type: "build", builder: "kiri", id: "b1", name: "api", status: "Running", started: at, total: 3, done: 1, cached: 0,
  steps: [step("[1/3] RUN npm ci", lines(150)), step("[2/3] RUN make", lines(make))], warnings: [] });
const A = "[1/3] RUN npm ci", B = "[2/3] RUN make";
const logOf = (name) => [...document.querySelectorAll(".bl-step")].find((s) => s.querySelector("[data-blstep]").dataset.blstep === name)?.querySelector(".bl-log");
const toggle = (name) => document.querySelector(`[data-blstep="${CSS.escape(name)}"]`).click();
const read = () => { logOf(A).scrollTop = 300; logOf(B).scrollTop = 900; };
const places = () => [logOf(A).scrollTop, logOf(B).scrollTop];
show("builds");
kiri.on({ type: "builds", builds: [running] });
kiri.on(answer(200));
toggle(A);
toggle(B);
t("both logs are taller than their box (the test needs them to scroll)", () => {
  eq([A, B].map((n) => logOf(n).scrollHeight - logOf(n).clientHeight > 1000), [true, true], "scrolls");
});
t("a list change keeps each log where it was read", () => {
  read();
  kiri.on({ type: "lists", containers: [], images: [], volumes: [], networks: [] });
  eq(places(), [300, 900], "scrolled to");
});
t("the view's tick keeps them too", () => {
  read();
  kiri.on({ type: "builds", builds: [running] });
  eq(places(), [300, 900], "scrolled to");
});
t("a running step's log that grows keeps its place", () => {
  read();
  kiri.on(answer(260));
  eq(places(), [300, 900], "scrolled to");
});
t("a log closed and opened again starts at its top", () => {
  read();
  toggle(B);
  toggle(B);
  eq(places(), [300, 0], "scrolled to");
});
report(R);
