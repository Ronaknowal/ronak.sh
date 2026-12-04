export function scheduleTrace(quantum=1,io=true) {
  const jobs={A:{pc:0,value:0,state:'ready',wake:null,code:io?['+1','I/O','+1']:['+1','+1','+1']},B:{pc:0,value:0,state:'ready',wake:null,code:['+10','+10','+10']}};
  let ready=['A','B'],running=null,slice=0,time=0;
  const timeline=[],trace=[];
  const save=(note,cpu=null)=>trace.push({time,cpu,note,ready:[...ready],jobs:structuredClone(jobs),timeline:[...timeline]});
  save('Both processes are ready. Their saved counters and next-instruction positions are separate.');
  while(Object.values(jobs).some(j=>j.state!=='exited')&&time<30) {
    for(const id of ['A','B'])if(jobs[id].state==='waiting'&&jobs[id].wake<=time){jobs[id].state='ready';ready.push(id);}
    if(!running&&ready.length){running=ready.shift();slice=quantum;jobs[running].state='running';}
    const cpu=running;
    let note;
    if(!cpu){note='No process is ready; this CPU interval is idle while the I/O wait continues.';timeline.push('idle');}
    else {
      const job=jobs[cpu],instruction=job.code[job.pc];job.pc++;slice--;timeline.push(cpu);
      if(instruction==='I/O'){job.state='waiting';job.wake=time+3;running=null;note=`${cpu} requests I/O. It cannot run for the next two intervals; its next instruction is saved at ${job.pc}.`;}
      else {job.value+=Number(instruction);note=`${cpu} executes ${instruction}: counter = ${job.value}. Only this process's counter changes.`;
        if(job.pc===job.code.length){job.state='exited';running=null;note+=' It has finished.';}
        else if(!slice){job.state='ready';ready.push(cpu);running=null;note+=' The time slice ends; save its position and put it at the back of the ready queue.';}
      }
    }
    time++;save(note,cpu);
  }
  return trace;
}

/** Which intervals of a finished or partial trace A spent waiting for its I/O (not running, not ready). */
export function waitingIntervals(trace, step, id='A') {
  const out=[];
  for(let t=1;t<=step;t++)if(trace[t].jobs[id].state==='waiting'&&trace[t].cpu!==id)out.push(t-1);
  return out;
}

// Toy 16-byte pages. Page 0 is shared read/execute code in frame 0; page 1 is private data
// (A in frame 3, B in frame 5); page 2 is a valid anonymous page that is not yet resident,
// given frame 6 (A) or frame 4 (B) when the fault is serviced; page 3 is unmapped.
export const demandFrame={A:6,B:4};
export function translationModel(process='A',address=22,access='read') {
  const pageSize=16,page=Math.floor(address/pageSize),offset=address%pageSize;
  const table=[{page:0,frame:0,rights:'r-x',resident:true},{page:1,frame:process==='A'?3:5,rights:'rw-',resident:true},{page:2,frame:null,rights:'rw-',resident:false}];
  const entry=table.find(p=>p.page===page);
  let kind='resident',frame=entry?.frame??null,value=page===1?(process==='A'?17:42):8;
  if(!entry){kind='unmapped';value=null;}
  else if(access==='write'&&!entry.rights.includes('w')){kind='protection';value=null;}
  else if(!entry.resident){kind='demand';frame=demandFrame[process];value=0;}
  if(access==='write'&&['resident','demand'].includes(kind))value=99;
  const physical=frame===null||value===null?null:frame*pageSize+offset;
  return {process,address,access,pageSize,page,offset,table,entry:entry??null,kind,frame,physical,value};
}

/** The lab's page-table line and its live result sentence for one translation. */
export function translationText(m) {
  const who=`Process ${m.process}`;
  const entry=!m.entry?`${m.process}'s page table: no entry for page ${m.page}`
    :m.entry.resident?`${m.process}'s page table: page ${m.page} → frame ${m.entry.frame} · ${m.entry.rights} · present`
    :`${m.process}'s page table: page ${m.page} → not present · ${m.entry.rights}`;
  const split=`virtual ${m.address} = page ${m.page} × 16 + offset ${m.offset}`;
  let result;
  if(m.kind==='resident')result=`${who} ${m.access==='write'?'writes 99 to':'reads value '+m.value+' from'} physical byte ${m.physical} (${m.frame} × 16 + ${m.offset}).`;
  else if(m.kind==='demand')result=`Page fault on a valid page: the kernel gives ${m.process}'s page 2 a zero-filled frame ${m.frame}, updates the entry and retries, so the ${m.access==='write'?'write of 99 lands in':'read of 0 comes from'} physical byte ${m.physical} (${m.frame} × 16 + ${m.offset}).`;
  else if(m.kind==='protection')result=`Protection fault: page 0 is code (r-x) and is not copy-on-write, so the kernel refuses the write. No physical byte is reached; an unhandled fault like this normally ends the process.`;
  else result=`Invalid access: page 3 has no mapping, so there is no frame to reach. On Linux an unhandled access like this ends the process with SIGSEGV.`;
  return {entry,split,result};
}

// After a fork-like start, A and B map their page 1 to A's frame 3 (byte value 17).
// B then writes 42. Private mapping: copy-on-write gives B frame 5. Shared mapping: both keep frame 3.
export function sharingTrace(shared=false) {
  const initial={aFrame:3,bFrame:3,frames:{3:17},aValue:17,bValue:17};
  return [
    {...initial,phase:'Before the write',note:shared?'Both page tables map page 1 to frame 3 with a shared, writable entry. Both read 17.':'Both page tables map page 1 to frame 3, marked read-only for copy-on-write. Both read 17; nothing has been copied yet.'},
    {...initial,phase:shared?'B writes 42: allowed':'B writes 42: write fault',note:shared?'B\'s entry is writable and shared, so the write may go straight to frame 3.':'The entry is read-only, so B\'s write faults into the kernel. The kernel sees a private copy-on-write page: B is entitled to its own writable copy.'},
    {...initial,...(shared?{}:{bFrame:5,frames:{3:17,5:17}}),phase:shared?'Keep the shared frame':'Copy and remap B',note:shared?'No copy is made: both entries still point at frame 3.':'The kernel copies frame 3 into a free frame 5 and points B\'s entry at it, now writable. A still maps frame 3. The values are equal, but later writes are separate.'},
    {...initial,...(shared?{frames:{3:42},aValue:42,bValue:42}:{bFrame:5,frames:{3:17,5:42},bValue:42}),phase:'Write complete',note:shared?'B\'s 42 is in frame 3, so A reads 42 through its own shared mapping.':'The retried write puts 42 in frame 5. B reads 42; A still reads 17 from frame 3.'},
  ];
}
