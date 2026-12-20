# Optional personal video demo script (about 3 minutes)

Use the supplied MP4 or record your own browser walkthrough with this narration. If recording your own, save it as `assets/processlab-demo.mp4` to keep the embedded player working.

**0:00–0:25 — Introduction**  
Hi, I am Aisha Nawal from CSE323, Section 06. My project is ProcessLab, a CPU scheduling simulator that demonstrates how different scheduling algorithms choose processes and affect performance.

**0:25–0:50 — Workload**  
Load the sample workload. Every process has an arrival time, CPU burst, and priority. The arrival is when it enters the ready queue. The burst is how many units of CPU time it requires. We assume a single CPU with no context-switch overhead.

**0:50–1:20 — FCFS and SJF**  
Select FCFS and run. P1 runs first, then P2, P3 and P4. Average waiting is 4.75 units. Change to SJF. P1 still starts first, but once it completes, the shortest arrived job is P3. The average waiting becomes 4 units.

**1:20–1:50 — SRTF and RR**  
Select SRTF. At time 2, P2 arrives and has less remaining work than P1, so the CPU switches. Next, choose RR with quantum 2. Processes receive fixed time slices, which changes response time and the Gantt chart.

**1:50–2:20 — Results and priority**  
Select priority scheduling. Smaller priority values mean higher priority. The results table calculates turnaround, waiting and response for each process. Scroll to the comparison chart. For the sample, SRTF has the lowest waiting time, but the best policy depends on the workload.

**2:20–2:45 — Validation and export**  
Reset and enter P1 with arrival 3, burst 2 and P2 with arrival 8, burst 1. Illustrate six idle units and 33.3% utilization. Try burst zero to show validation. Restore the sample and export CSV.

**2:45–3:00 — Conclusion**  
The core engine is independent of the interface. The test suite checks known schedules and 500 randomized policy runs. This project shows ready queues, preemption, scheduling metrics, input validation and visual reporting in one tool.
