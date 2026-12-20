// Optional terminal interface: node cli.js [workload.json] [quantum]
const fs = require("node:fs");
const S = require("./scheduler.js");
try {
  const input = process.argv[2] ? JSON.parse(fs.readFileSync(process.argv[2], "utf8")) : S.sample();
  const quantum = process.argv[3] == null ? 2 : Number(process.argv[3]);
  const rows = S.compare(input, quantum);
  console.table(rows.map(r => ({algorithm:r.algorithm,waiting:r.metrics.averageWaiting.toFixed(2),turnaround:r.metrics.averageTurnaround.toFixed(2),response:r.metrics.averageResponse.toFixed(2),utilization:r.metrics.utilization.toFixed(2)+"%",switches:r.metrics.contextSwitches})));
  for(const r of rows) console.log(r.algorithm.toUpperCase()+": "+r.timeline.map(x=>x.id+"["+x.start+"-"+x.end+"]").join(" → "));
} catch (err) { console.error("Error:",err.message); process.exitCode=1; }
