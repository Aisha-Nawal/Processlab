/* Pure CPU scheduling engine. Runs in a browser or Node.js without dependencies.
   Time is integer-valued; smaller priority numbers indicate higher priority. */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.Scheduler = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";
  const names = {
    fcfs: "First Come, First Served",
    sjf: "Shortest Job First",
    srtf: "Shortest Remaining Time First",
    rr: "Round Robin",
    priority: "Priority (non-preemptive)"
  };
  function validate(input, algorithm, quantum) {
    if (!Object.prototype.hasOwnProperty.call(names, algorithm)) throw new Error("Choose a supported algorithm.");
    if (!Array.isArray(input) || input.length < 1 || input.length > 20) throw new Error("Enter 1 to 20 processes.");
    const ids = new Set();
    const processes = input.map((p, i) => {
      const id = String(p.id == null ? "" : p.id).trim();
      if (!/^[A-Za-z][A-Za-z0-9_-]{0,11}$/.test(id)) throw new Error("Process ID must start with a letter and contain 1–12 letters, digits, _ or -.");
      if (ids.has(id) || id.toLowerCase() === "idle") throw new Error("Process IDs must be unique; IDLE is reserved.");
      ids.add(id);
      const {arrival, burst, priority = 1} = p;
      if (!Number.isInteger(arrival) || arrival < 0 || arrival > 1000) throw new Error(id + ": arrival must be an integer from 0 to 1000.");
      if (!Number.isInteger(burst) || burst < 1 || burst > 1000) throw new Error(id + ": burst must be an integer from 1 to 1000.");
      if (!Number.isInteger(priority) || priority < 1 || priority > 99) throw new Error(id + ": priority must be an integer from 1 to 99.");
      return {id, arrival, burst, priority, order: i, remaining: burst, start: null, completion: null};
    });
    if (algorithm === "rr" && (!Number.isInteger(quantum) || quantum < 1 || quantum > 1000)) throw new Error("Quantum must be an integer from 1 to 1000.");
    return processes;
  }
  const tie = (a,b) => a.arrival - b.arrival || a.order - b.order;
  function simulate(input, algorithm = "fcfs", quantum = 2) {
    const processes = validate(input, algorithm, quantum);
    const pending = [...processes].sort(tie);
    const ready = [], timeline = [], dispatches = [];
    let t = 0, next = 0, done = 0;
    const admit = () => { while (next < pending.length && pending[next].arrival <= t) ready.push(pending[next++]); };
    function append(id, start, end) {
      if (end <= start) return;
      const last = timeline[timeline.length - 1];
      if (last && last.id === id && last.end === start) last.end = end;
      else timeline.push({id, start, end});
    }
    while (done < processes.length) {
      admit();
      if (!ready.length) {
        // Jump over an idle gap rather than iterating over every empty tick.
        append("IDLE", t, pending[next].arrival);
        t = pending[next].arrival;
        admit();
      }
      if (algorithm === "sjf") ready.sort((a,b) => a.burst - b.burst || tie(a,b));
      if (algorithm === "srtf") ready.sort((a,b) => a.remaining - b.remaining || tie(a,b));
      if (algorithm === "priority") ready.sort((a,b) => a.priority - b.priority || tie(a,b));
      const p = ready.shift();
      if (p.start === null) p.start = t;
      // SRTF only needs reconsideration at the next arrival, not every unit.
      let duration = p.remaining;
      if (algorithm === "rr") duration = Math.min(quantum, p.remaining);
      if (algorithm === "srtf" && next < pending.length) duration = Math.min(duration, pending[next].arrival - t);
      const end = t + duration;
      append(p.id, t, end);
      dispatches.push({id: p.id, start: t, end});
      t = end; p.remaining -= duration;
      admit(); // arrivals at the quantum boundary join before the old process
      if (p.remaining === 0) { p.completion = t; done++; }
      else ready.push(p);
    }
    const rows = processes.map(({id, arrival, burst, priority, start, completion}) => {
      const turnaround = completion - arrival;
      return {id, arrival, burst, priority, start, completion, turnaround, waiting: turnaround - burst, response: start - arrival};
    });
    const average = key => rows.reduce((sum,p) => sum + p[key], 0) / rows.length;
    const busy = rows.reduce((sum,p) => sum + p.burst, 0);
    const active = timeline.filter(x => x.id !== "IDLE");
    const switches = active.reduce((sum,x,i) => sum + Number(i > 0 && x.start === active[i-1].end && x.id !== active[i-1].id), 0);
    return {algorithm, name:names[algorithm], quantum: algorithm === "rr" ? quantum : null, rows, timeline, dispatches,
      metrics: {averageWaiting: average("waiting"), averageTurnaround: average("turnaround"), averageResponse: average("response"),
        makespan: t, busy, idle: t - busy, utilization: busy / t * 100, throughput: rows.length / t, contextSwitches: switches}};
  }
  function compare(input, quantum = 2) { return Object.keys(names).map(a => simulate(input, a, quantum)); }
  const sample = () => [
    {id:"P1",arrival:0,burst:7,priority:2},
    {id:"P2",arrival:2,burst:4,priority:1},
    {id:"P3",arrival:4,burst:1,priority:3},
    {id:"P4",arrival:5,burst:4,priority:2}
  ];
  return {names, simulate, compare, sample};
});
