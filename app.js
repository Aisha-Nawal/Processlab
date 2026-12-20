"use strict";
const $ = id => document.getElementById(id);
const colors = ["#087e8b","#406bc5","#9d641b","#7b55af","#9a476a","#387847","#4d647c","#bc573c","#3765a5","#67672a"];
const short = {fcfs:"FCFS",sjf:"SJF",srtf:"SRTF",rr:"RR",priority:"Priority"};
const hints = {fcfs:"Runs the earliest-arrived ready process until it finishes.",sjf:"Runs the shortest available CPU burst to completion.",srtf:"Preempts if another ready process has a shorter remaining burst.",rr:"Each ready process receives one quantum, then returns to the back of the queue if unfinished.",priority:"Runs the available process with the smallest priority number to completion."};
let current = null, all = [], colorMap = new Map();
const format = (n,d=2) => Number(n).toFixed(d);
function el(tag,text,cls) {const x=document.createElement(tag);if(text!==undefined)x.textContent=text;if(cls)x.className=cls;return x;}
function addRow(p) {
  if ($("inputRows").rows.length >= 20) {showError("Maximum 20 processes.");return;}
  if (!p) {
    const used = new Set([...$("inputRows").querySelectorAll(".pid")].map(x=>x.value));
    let n=1;while(used.has("P"+n))n++;
    p={id:"P"+n,arrival:0,burst:1,priority:1};
  }
  const tr=el("tr");
  [["id","text",p.id],["arrival","number",p.arrival],["burst","number",p.burst],["priority","number",p.priority]].forEach(([key,type,value])=>{
    const td=el("td"),input=el("input");input.type=type;input.value=value;input.dataset.key=key;input.setAttribute("aria-label",key+" for "+p.id);
    if (key==="id") {input.className="pid";input.maxLength=12;}
    else {input.min=key==="arrival"?0:1;input.max=key==="priority"?99:1000;input.step=1;}
    td.append(input);tr.append(td);
  });
  const td=el("td"),btn=el("button","×","remove");btn.setAttribute("aria-label","Remove process "+p.id);btn.onclick=()=>{tr.remove();dirty();};td.append(btn);tr.append(td);$("inputRows").append(tr);
}
function load(rows) {$("inputRows").replaceChildren();rows.forEach(addRow);}
function workload() {
  return [...$("inputRows").rows].map(tr=>{
    const p={};tr.querySelectorAll("input").forEach(x=>p[x.dataset.key]=x.type==="number"?(x.value.trim()===""?NaN:Number(x.value)):x.value);return p;
  });
}
function showError(message){$("error").hidden=false;$("error").textContent=message;$("status").textContent="";}
function dirty() {if(current)$("status").textContent="Inputs changed. Run simulation to update results.";}
function updateSettings() {const a=$("algorithm").value;$("quantumLabel").hidden=a!=="rr";$("hint").textContent=hints[a];dirty();}
function renderTimeline(r) {
  const container=$("timeline");container.replaceChildren();
  const inner=el("div",undefined,"timeline-inner");inner.style.minWidth=Math.max(300,Math.min(r.metrics.makespan*38,18000),Math.min(r.timeline.length*35,18000))+"px";
  const blockWrap=el("div",undefined,"blocks");
  const boundaries = new Set([0,r.metrics.makespan]);
  r.timeline.forEach(seg=>{
    const b=el("div",seg.id,seg.id==="IDLE"?"block idle":"block");b.style.flexBasis=(100*(seg.end-seg.start)/r.metrics.makespan)+"%";b.style.background=colorMap.get(seg.id)||"#8997a5";b.title=seg.id+" from "+seg.start+" to "+seg.end;blockWrap.append(b);
    boundaries.add(seg.start);boundaries.add(seg.end);
  });
  inner.append(blockWrap);
  const allBounds=[...boundaries].sort((a,b)=>a-b);
  let lastPercent=-100;
  allBounds.forEach((x,i)=>{
    const percent=100*x/r.metrics.makespan;
    if(i!==0&&i!==allBounds.length-1&&(percent-lastPercent<3||100-percent<3))return;
    const tick=el("span",String(x),"tick"+(i===0?" first":i===allBounds.length-1?" last":""));tick.style.left=percent+"%";inner.append(tick);lastPercent=percent;
  });
  container.append(inner);$("legend").replaceChildren();
  const ids=[...new Set(r.timeline.map(x=>x.id))];
  ids.forEach(id=>{const entry=el("span"),swatch=el("i",undefined,"swatch");swatch.style.background=colorMap.get(id)||"#8997a5";entry.append(swatch,document.createTextNode(id));$("legend").append(entry);});
}
function renderRows(r) {
  $("resultRows").replaceChildren();
  r.rows.forEach(p=>{const tr=el("tr");[p.id,p.arrival,p.burst,p.start,p.completion,p.turnaround,p.waiting,p.response].forEach(v=>tr.append(el("td",String(v))));$("resultRows").append(tr);});
}
function renderComparison() {
  if(!all.length)return;
  const metric=$("metric").value, max=Math.max(...all.map(r=>r.metrics[metric])), min=Math.min(...all.map(r=>r.metrics[metric]));
  $("bars").replaceChildren();$("compareRows").replaceChildren();
  all.forEach(r=>{
    const bar=el("div",undefined,"bar-row"),track=el("div",undefined,"bar-track"),fill=el("div",undefined,"bar-fill"+(r.metrics[metric]===min?" best":""));fill.style.width=(max?100*r.metrics[metric]/max:0)+"%";track.append(fill);
    bar.append(el("strong",short[r.algorithm]),track,el("span",format(r.metrics[metric],metric==="contextSwitches"?0:2),"bar-number"));$("bars").append(bar);
    const tr=el("tr");[short[r.algorithm],format(r.metrics.averageWaiting),format(r.metrics.averageTurnaround),format(r.metrics.averageResponse),r.metrics.contextSwitches,format(r.metrics.utilization)+"%"].forEach(v=>tr.append(el("td",String(v))));$("compareRows").append(tr);
  });
}
function run(){
  try{
    const data=workload(),q=$("quantum").value.trim()===""?NaN:Number($("quantum").value);
    // Comparison always includes RR, so it needs a valid quantum even if another policy is selected.
    if(!Number.isInteger(q)||q<1||q>1000){$("algorithm").value="rr";updateSettings();throw new Error("Enter a time quantum from 1 to 1000, then run again.");}
    const results=Scheduler.compare(data,q);
    const r=results.find(x=>x.algorithm===$("algorithm").value);current=r;all=results;colorMap=new Map(data.map((p,i)=>[p.id.trim(),colors[i%colors.length]]));
    $("error").hidden=true;$("status").textContent="Simulation complete · "+data.length+" processes";
    $("algorithmName").textContent=r.name+(r.quantum?" · quantum "+r.quantum:"");$("waiting").textContent=format(r.metrics.averageWaiting);$("turnaround").textContent=format(r.metrics.averageTurnaround);$("response").textContent=format(r.metrics.averageResponse);$("utilization").textContent=format(r.metrics.utilization,1)+"%";$("elapsed").textContent="0 – "+r.metrics.makespan+" units";$("busy").textContent=r.metrics.busy;$("idle").textContent=r.metrics.idle;$("throughput").textContent=format(r.metrics.throughput,3);$("switches").textContent=r.metrics.contextSwitches;
    renderTimeline(r);renderRows(r);renderComparison();
  }catch(e){showError(e.message);}
}
function csv(){
  if(!current){showError("Run a valid simulation before exporting.");return;}
  const fields=["id","arrival","burst","priority","start","completion","turnaround","waiting","response"];
  const lines=[["Algorithm",current.name],["Quantum",current.quantum??"N/A"],[],fields,...current.rows.map(p=>fields.map(f=>p[f])),[],["Metric","Value"],...Object.entries(current.metrics),[],["Timeline process","Start","End"],...current.timeline.map(v=>[v.id,v.start,v.end])];
  const value=lines.map(row=>row.map(cell=>'"'+String(cell).replaceAll('"','""')+'"').join(",")).join("\r\n");
  const url=URL.createObjectURL(new Blob([value],{type:"text/csv;charset=utf-8;"}));const a=el("a");a.href=url;a.download="processlab-"+current.algorithm+".csv";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
$("inputRows").addEventListener("input",dirty);$("quantum").addEventListener("input",dirty);$("algorithm").addEventListener("change",updateSettings);$("metric").addEventListener("change",renderComparison);
$("add").onclick=()=>{addRow();dirty();};$("sample").onclick=()=>{load(Scheduler.sample());$("quantum").value=2;run();};$("run").onclick=run;$("csv").onclick=csv;
$("reset").onclick=()=>{load([{id:"P1",arrival:0,burst:1,priority:1}]);$("algorithm").value="fcfs";$("quantum").value=2;updateSettings();run();};
load(Scheduler.sample());updateSettings();run();
