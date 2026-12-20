/* Synchronized visualizer stage for sys-perf. Fresh numbers; arithmetic checked in tests/assertions_stages.py (Tstages-03). */
APP.registerStages("sys-perf",[
{sec:"latency",stage:{id:"perf-timeline",title:"Where the milliseconds of one request go",asserts:["Tstages-03"],H:196,
 nodes:[
  {id:"client",title:"Client",x:8,y:4,w:324,h:56,lines:["1200 km from the server"]},
  {id:"server",title:"Server, 4 cores",x:8,y:128,w:324,h:64,lines:["signal speed 200000 km/s","25 ms of CPU per request"]}],
 links:[["client","server"]],
 frames:[
  {caption:"One-way propagation delay is distance divided by signal speed: 1200 / 200000 s = 6 ms.",on:["client","server"],
   metrics:[["Clock","0 ms"],["One way","6 ms"],["Spent on CPU","0 ms"]],
   strip:{title:"Timeline",head:["Event","At","Added"],rows:[["start","0 ms","0 ms"]],mark:[0]}},
  {caption:"The TCP SYN crosses the distance. The client has sent no HTTP request yet.",on:["server"],
   edge:{from:"client",to:"server",label:"SYN, 6 ms",dir:"req"},
   metrics:[["Clock","6 ms"],["One way","6 ms"],["Spent on CPU","0 ms"]],
   strip:{title:"Timeline",head:["Event","At","Added"],rows:[["start","0 ms","0 ms"],["SYN arrives","6 ms","6 ms"]],mark:[1]}},
  {caption:"The SYN-ACK returns. One full round trip, 12 ms, has gone just on opening the connection.",on:["client"],
   edge:{from:"server",to:"client",label:"SYN-ACK, 6 ms",dir:"res"},
   metrics:[["Clock","12 ms"],["One way","6 ms"],["Spent on CPU","0 ms"]],
   strip:{title:"Timeline",head:["Event","At","Added"],rows:[["start","0 ms","0 ms"],["SYN arrives","6 ms","6 ms"],["SYN-ACK arrives","12 ms","6 ms"]],mark:[2]}},
  {caption:"The client sends its ACK together with the request, which takes another 6 ms to arrive.",on:["server"],
   edge:{from:"client",to:"server",label:"ACK and GET, 6 ms",dir:"req"},
   metrics:[["Clock","18 ms"],["One way","6 ms"],["Spent on CPU","0 ms"]],
   strip:{title:"Timeline",head:["Event","At","Added"],rows:[["SYN arrives","6 ms","6 ms"],["SYN-ACK arrives","12 ms","6 ms"],["GET arrives","18 ms","6 ms"]],mark:[2]}},
  {caption:"Processing delay: one core works on this request for 25 ms.",on:["server"],
   metrics:[["Clock","43 ms"],["One way","6 ms"],["Spent on CPU","25 ms"]],
   strip:{title:"Timeline",head:["Event","At","Added"],rows:[["SYN-ACK arrives","12 ms","6 ms"],["GET arrives","18 ms","6 ms"],["reply is ready","43 ms","25 ms"]],mark:[2]}},
  {caption:"The reply travels back. Total 49 ms: 24 ms of travel and 25 ms of work, ignoring transmission time.",on:["client"],
   edge:{from:"server",to:"client",label:"200 OK, 6 ms",dir:"res"},
   metrics:[["Clock","49 ms"],["One way","6 ms"],["Spent on CPU","25 ms"]],
   strip:{title:"Timeline",head:["Event","At","Added"],rows:[["GET arrives","18 ms","6 ms"],["reply is ready","43 ms","25 ms"],["reply arrives","49 ms","6 ms"]],mark:[2]}},
  {caption:"Capacity ignores travel time: each core finishes 1000 / 25 = 40 requests a second, so 4 cores give 160.",on:["server"],
   set:{server:["each core: 40 requests/s","4 cores: 160 requests/s"]},
   metrics:[["Per core","40 /s"],["Cores","4"],["Capacity","160 /s"]],
   strip:{title:"Two different questions",head:["Question","Answer"],rows:[["latency of one request","49 ms"],["requests served per second","160"]],mark:[1]}}
 ]}}
]);
