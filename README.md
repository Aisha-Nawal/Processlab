# ProcessLab — CPU Scheduling Simulator

An educational operating systems project for CSE323, Section 06, by Aisha Nawal. ProcessLab models a single CPU and shows how the selection policy changes the order of process execution. It compares five scheduling algorithms using the same input workload and visualizes the results in a Gantt chart.

## Run the project

1. Download or clone the repository.
2. Open `index.html` in a modern browser (Chrome, Edge or Firefox). No backend, database, dependency installation or internet connection is required.
3. Click **Load sample workload**, select an algorithm, set the quantum for Round Robin, and click **Run simulation**.
4. View the Gantt chart, statistics, per-process results and comparison chart. Choose a different comparison metric or export results as CSV.

## Scheduling algorithms

| Algorithm | Behavior |
|---|---|
| FCFS | First ready process runs to completion. |
| SJF | Shortest burst among ready processes runs to completion. |
| SRTF | Shortest remaining burst runs; a new shorter job may preempt it. |
| Round Robin | Processes take turns using a fixed time quantum. |
| Priority | Highest-priority ready process runs to completion (1 is highest). |

### Sample experiment

| ID | Arrival | CPU burst | Priority |
|---|---:|---:|---:|
| P1 | 0 | 7 | 2 |
| P2 | 2 | 4 | 1 |
| P3 | 4 | 1 | 3 |
| P4 | 5 | 4 | 2 |

Round Robin quantum = 2.

| Algorithm | Average waiting | Average turnaround | Average response | Process switches |
|---|---:|---:|---:|---:|
| FCFS | 4.75 | 8.75 | 4.75 | 3 |
| SJF | 4.00 | 8.00 | 4.00 | 3 |
| SRTF | 3.00 | 7.00 | 0.50 | 5 |
| RR | 5.00 | 9.00 | 1.50 | 8 |
| Priority | 5.50 | 9.50 | 5.50 | 3 |

All policies complete at time 16 and have 100% CPU utilization for this specific workload. SRTF has the lowest average waiting time, but no scheduling policy is universally best.

## Design and skills

- **Scheduling and data structures:** event-driven simulation with a pending list, ready queue, and process state records.
- **Correctness:** deterministic tie-breaking, boundary handling, input validation and automated tests.
- **Visualization:** proportional timeline, metrics, process table and comparison chart.
- **Software engineering:** reusable calculation engine, separated presentation layer, no third-party dependencies, CLI interface and CSV export.

### Metrics

- Turnaround = completion − arrival
- Waiting = turnaround − original burst
- Response = first start − arrival
- CPU utilization = total busy time / elapsed time × 100
- Throughput = completed processes / elapsed time
- Process switches count transitions directly from one running process to a different running process (transitions to/from idle are excluded).

## Verification

With Node.js 18 or newer installed:

```bash
npm test
npm run compare
node cli.js workload.json 2
```

The 12 tests include known hand-worked schedules, RR queue ordering, SRTF preemption, idle gaps, invalid values, deterministic ties, nonmutation, and 100 randomized workloads checked across five policies (500 runs). Actual test logs are in `tests/`. The application is supplied as browser-ready static files; verify the interface in your browser before submitting.

## Embedded demonstration

Open the **Demo** section on the project's GitHub Pages site to play the 2–5 minute captioned MP4. The video illustrates actual calculated scheduling data and test outcomes. It is a visual walkthrough, not a screen recording.

The local demo is at [assets/processlab-demo.mp4](assets/processlab-demo.mp4).

## Model assumptions

- One CPU, one CPU burst per process; no I/O or blocked state.
- Integer arrival, burst and quantum values; up to 20 processes.
- Zero context-switch cost; no starvation-prevention aging.
- FCFS, SJF and priority are non-preemptive; SRTF and RR can interrupt execution.
- Ties use arrival time, then original input order. RR arrivals at a quantum boundary enter before the preempted job.
- This is a **simulator**, not an operating system kernel or system process scheduler.

## Repository layout

- `index.html` — web interface, embedded MP4
- `styles.css` — responsive visual styling
- `scheduler.js` — portable scheduling engine
- `app.js` — workload editing, chart rendering, and CSV export
- `cli.js`, `workload.json` — terminal interface and sample
- `tests/` — automated tests and results
- `assets/` — poster and captioned MP4
- `PUBLISHING.md` — GitHub Pages instructions
- `DEMO_SCRIPT.md` — optional speaking script for a personal screen-recorded demo
