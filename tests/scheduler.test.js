"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const S = require("../scheduler.js");
const one = (id,arrival,burst,priority=1)=>({id,arrival,burst,priority});
const schedule = r => r.timeline.map(x=>[x.id,x.start,x.end]);
test("FCFS matches the hand-worked workload",()=>{
  const r=S.simulate(S.sample(),"fcfs");
  assert.deepEqual(schedule(r),[["P1",0,7],["P2",7,11],["P3",11,12],["P4",12,16]]);
  assert.equal(r.metrics.averageWaiting,4.75);
});
test("SJF selects shortest arrived job, not the globally shortest unavailable job",()=>{
  const r=S.simulate(S.sample(),"sjf");
  assert.deepEqual(schedule(r),[["P1",0,7],["P3",7,8],["P2",8,12],["P4",12,16]]);
  assert.equal(r.metrics.averageWaiting,4);
});
test("SRTF preempts at new arrivals with shorter remaining work",()=>{
  const r=S.simulate(S.sample(),"srtf");
  assert.deepEqual(schedule(r),[["P1",0,2],["P2",2,4],["P3",4,5],["P2",5,7],["P4",7,11],["P1",11,16]]);
  assert.equal(r.metrics.averageWaiting,3);assert.equal(r.metrics.averageResponse,0.5);
});
test("Round Robin puts new arrivals before a process requeued at a boundary",()=>{
  const r=S.simulate([one("A",0,4),one("B",2,1)],"rr",2);
  assert.deepEqual(schedule(r),[["A",0,2],["B",2,3],["A",3,5]]);
  assert.equal(r.rows[1].response,0);
});
test("Round Robin sample has exact expected schedule and metrics",()=>{
  const r=S.simulate(S.sample(),"rr",2);
  assert.deepEqual(schedule(r),[["P1",0,2],["P2",2,4],["P1",4,6],["P3",6,7],["P2",7,9],["P4",9,11],["P1",11,13],["P4",13,15],["P1",15,16]]);
  assert.equal(r.metrics.averageWaiting,5);assert.equal(r.metrics.averageTurnaround,9);assert.equal(r.metrics.contextSwitches,8);
});
test("Priority is non-preemptive and smaller numbers are higher priority",()=>{
  const r=S.simulate(S.sample(),"priority");
  assert.deepEqual(schedule(r),[["P1",0,7],["P2",7,11],["P4",11,15],["P3",15,16]]);
  assert.equal(r.metrics.averageWaiting,5.5);
});
test("Initial and intermediate idle gaps are included in elapsed time",()=>{
  for(const a of Object.keys(S.names)){
    const r=S.simulate([one("A",3,2),one("B",8,1)],a,2);
    assert.deepEqual(schedule(r),[["IDLE",0,3],["A",3,5],["IDLE",5,8],["B",8,9]]);
    assert.equal(r.metrics.idle,6);assert.equal(r.metrics.averageWaiting,0);
    assert.ok(Math.abs(r.metrics.utilization-100/3)<1e-9);assert.equal(r.metrics.contextSwitches,0);
  }
});
test("Single process, RR merged slices and actual dispatches",()=>{
  const r=S.simulate([one("A",0,5)],"rr",2);
  assert.deepEqual(schedule(r),[["A",0,5]]);assert.equal(r.dispatches.length,3);assert.equal(r.rows[0].waiting,0);
});
test("Ties follow arrival then input order",()=>{
  for(const a of Object.keys(S.names)){
    const r=S.simulate([one("B",0,1),one("A",0,1),one("C",0,1)],a,2);
    assert.deepEqual(r.timeline.map(x=>x.id),["B","A","C"]);
  }
});
test("Invalid inputs are rejected",()=>{
  for(const input of [[],[one("A",-1,2)],[one("A",0,0)],[one("A",0,1.5)],[one("A",0,1),one("A",2,1)],[one("IDLE",0,1)],[one("A",0,1,0)]]) assert.throws(()=>S.simulate(input,"fcfs"));
  assert.throws(()=>S.simulate(S.sample(),"rr",0));assert.throws(()=>S.simulate(S.sample(),"other"));
});
test("Calling all algorithms does not mutate the input",()=>{
  const input=S.sample(),original=JSON.stringify(input);assert.equal(S.compare(input).length,5);assert.equal(JSON.stringify(input),original);
});
test("Randomized invariant checks: 100 workloads x five policies",()=>{
  let seed=42;const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n;};
  for(let k=0;k<100;k++){
    const input=Array.from({length:1+rand(10)},(_,i)=>one("P"+i,rand(18),1+rand(12),1+rand(5)));
    for(const r of S.compare(input,1+rand(6))){
      assert.equal(r.timeline[0].start,0);assert.equal(r.timeline.at(-1).end,r.metrics.makespan);
      for(let i=1;i<r.timeline.length;i++) assert.equal(r.timeline[i-1].end,r.timeline[i].start);
      for(const p of r.rows){
        const segments=r.timeline.filter(x=>x.id===p.id);
        assert.equal(segments.reduce((sum,x)=>sum+x.end-x.start,0),p.burst);
        assert.ok(segments.every(x=>x.start>=p.arrival));
        assert.equal(p.completion,segments.at(-1).end);assert.equal(p.start,segments[0].start);
        assert.equal(p.turnaround,p.completion-p.arrival);assert.equal(p.waiting,p.turnaround-p.burst);
        assert.equal(p.response,p.start-p.arrival);assert.ok(p.waiting>=0&&p.response>=0);
      }
      assert.equal(r.metrics.busy+r.metrics.idle,r.metrics.makespan);assert.ok(r.metrics.utilization>0&&r.metrics.utilization<=100);
    }
  }
});
