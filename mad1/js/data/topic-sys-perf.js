/* sys-perf: bits per character, growth rates, memory hierarchy and disks, DRAM bandwidth, latency, server capacity.
 * Teaching prose is [ADDED]. Every number is recomputed in tests/assertions_sys-perf.py. */
APP.registerTopic("sys-perf",{
 name:"System Performance, Hardware & Encoding",
 intro:"This topic is the arithmetic behind a web app: how many **bits** a piece of text needs, how **running time** grows with input, how fast **disks and memory** move data, how long a signal takes to cross the world, and how many requests a **server** can take.\n\nEvery PYQ here is a short calculation with one formula. The marks are lost in the same three places each time: bits versus bytes, a missing × 60 or × 2, and choosing a limit that is not the real **bottleneck**. Each lesson gives the formula and walks through those traps.",
 tagline:"The arithmetic behind a web app: how many bits text needs, how running time grows, how fast disks and memory move data, and how many users a server can take.",
 story:"Every request costs something: **bits** on the wire, **time** in the code, **bytes per second** from memory and disk, and **milliseconds** travelling across the world. This topic is the back-of-the-envelope maths for those costs.\n\nThe PYQs are short calculations. Almost all of them go wrong in the same three places: mixing **bits and bytes**, forgetting a **× 60** or a **× 2**, and missing which limit is the real **bottleneck**. Each lesson gives one formula and the traps around it.",
 mindmap:{center:"Performance arithmetic",branches:[
  {t:"Encoding",kids:["distinct symbols","⌈log₂ k⌉ bits","× length"]},
  {t:"Growth",kids:["plug in n","scale by f(n₂)/f(n₁)","constants matter"]},
  {t:"Hierarchy",kids:["register → HDD","latency","density"]},
  {t:"Disks",kids:["RPM ÷ 60","bits per turn","worst = one turn"]},
  {t:"DRAM",kids:["bus ÷ 8","× clock","× 2 DDR","× channels"]},
  {t:"Network",kids:["distance ÷ speed","min of limits","size for the peak"]}]},
 connect:[["bits per character","request size","fewer bits per character, smaller pages"],["bandwidth","requests per second","link rate ÷ bits per request"],["latency","response time","each leg plus server time"],["peak load","RAM needed","capacity is sized for the busiest moment"]],
 roadmap:[["Start here: units from zero","units"],["Bits for a character set","encoding"],["Running time: plug in and scale","complexity"],["Memory hierarchy and disks","hierarchy"],["DRAM bandwidth","dram"],["Propagation delay","latency"],["Server capacity","capacity"]],
 prereqs:["rf-http"],
 concepts:{
  "bit-encoding":{name:"Bits per character",sub:"bit-encoding",ease:1,repair:"With k different symbols, a fixed-length code needs ⌈log₂ k⌉ bits per symbol, so 27 symbols need 5 bits and 8 need 3. The document's size is its length (every character, spaces included) times that number. Adding symbols only changes the bits per character."},
  "growth-fit":{name:"Running time: plug in and scale",sub:"time-complexity",ease:2,repair:"To compare two formulas at a given n, substitute n and compute; constants can beat a better Big O. To predict a new time from a measured one, multiply by f(n₂)/f(n₁), because the constant cancels. For n log₁₀ n going from 10^7 to 10^8 the factor is 10 × 8/7."},
  "memory-hierarchy":{name:"Memory hierarchy",sub:"hardware-bandwidth",ease:1,repair:"From top to bottom: registers, SRAM cache, DRAM, SSD, HDD. Going down, latency rises, throughput falls and capacity (density) rises. So the HDD has the highest latency and lowest throughput, and registers hold the fewest bits."},
  "disk-rotation":{name:"Disk rotation",sub:"hardware-bandwidth",ease:2,repair:"Revolutions per second = RPM ÷ 60, and a disk delivers bits per revolution × revolutions per second. The worst-case delay before a sector arrives is one full turn, while the average is half a turn. Convert MB to Mbit (× 8) before dividing."},
  "dram-bandwidth":{name:"DRAM bandwidth",sub:"hardware-bandwidth",ease:2,repair:"Peak bandwidth = (bus width ÷ 8) bytes × clock × transfers per cycle × channels. DDR means 2 transfers per cycle and dual channel means × 2 again. A 64-bit bus is 8 bytes."},
  "propagation-delay":{name:"Propagation and processing delay",sub:"latency-capacity",ease:1,repair:"Travel time = distance ÷ signal speed, about 2 × 10^8 m/s in cable and 3 × 10^8 m/s through air. A round trip adds the request leg, any processing time and the response leg, each with its own speed."},
  "server-capacity":{name:"Server capacity",sub:"latency-capacity",ease:2,repair:"Each resource gives a limit: the app's pages per second, the link's bits per second ÷ bits per request, and memory ÷ memory per user. The server handles the smallest of these limits. Size memory for the peak load, not the average."}
 },
 sections:[
 {id:"units",mistakes:[["1 KB is always 1024 bytes.","The exam usually states 1 KB = 1000 B; use the unit the question gives.","A question says 1 KB = 1000 B: 4 KB in bytes? (4000.)"],["A link of 8 Mbps moves 8 MB each second.","Mbps counts bits; divide by 8 for bytes.","8 Mbps in MB/s? (1.)"],["ms and µs are the same size.","1 ms = 1000 µs; milli is a thousandth, micro a millionth.","How many µs in 2 ms? (2000.)"]],terms:[["bit / byte","one 0 or 1 / a group of 8 bits"],["k, M, G, T","kilo, mega, giga, tera: × 1000 each step (or × 1024 when the question says so)"],["b vs B","small b is bits, capital B is bytes"],["ms, µs, ns","milli, micro, nano: a thousandth, a millionth, a billionth of a second"],["rate","an amount per unit of time, such as bits per second"]],title:"Start here: units from zero",studying:"the units every question in this topic uses",why:"most wrong answers here are a units slip, not a wrong formula",plain:"Write every number with its unit, convert to one unit, then compute.",concepts:["server-capacity","bit-encoding"],
  diagnostic:{id:"sp-diag-u",concept:"server-capacity",type:"MCQ",stem:"How many bits are in 3 bytes?",options:["24","3","8","38"],key:"A",diff:"easy",hints:["8 bits per byte."],explain:"3 × 8 = 24."},
  core:[
   {t:"p",text:"Every calculation in this topic is a chain of unit changes. If you carry the unit along with each number, the formula almost writes itself: you multiply or divide until the unit you want is left."},
   {t:"co",kind:"analogy",text:"Units are like currencies. You cannot add rupees to dollars until you convert one of them; you cannot divide megabits by kilobytes until both are bits. The analogy stops at exchange rates: unit factors (8, 1000, 60) never change."},
   {t:"table",title:"The conversions you need",head:["From","To","Do"],rows:[["bytes (B)","bits (b)","× 8"],["kilo (k)","plain units","× 1000 (or × 1024 if the question says so)"],["mega (M)","kilo (k)","× 1000"],["giga (G)","mega (M)","× 1000"],["seconds","milliseconds (ms)","× 1000"],["minutes","seconds","× 60"],["per minute","per second","÷ 60"]]},
   {t:"co",kind:"def",text:"**Rate × time = amount.** A link of 100 Mbit/s for 2 s moves 200 Mbit. Turned round: **amount ÷ rate = time**, and **amount ÷ time = rate**. Every capacity, disk and delay question in this topic is one of these three."},
   {t:"ex",level:"foundation",title:"How long does a 5 MB file take on a 10 Mbps link?",problem:"File 5 MB (1 MB = 1000 KB = 10^6 B). Link 10 Mbps.",asked:"Time in seconds.",idea:"Same unit first: bits.",steps:["5 MB = 5 × 10^6 B = 40 × 10^6 bits.","10 Mbps = 10 × 10^6 bits per second.","Time = 40 × 10^6 ÷ 10 × 10^6 = 4 s."],answer:"4 seconds [assert:Tsys-perf-22]",mistake:"Dividing 5 by 10 and answering 0.5 s: that forgets bytes are 8 bits."},
   {t:"ex",level:"exam",title:"Requests per second from a link",problem:"A 2 Mbps link. Each response is 25 KB (1 KB = 1000 B).",asked:"Responses per second.",idea:"Rate ÷ size, both in bits.",steps:["25 KB = 25 000 B = 200 000 bits.","2 Mbps = 2 000 000 bits per second.","2 000 000 ÷ 200 000 = 10 per second."],answer:"10 responses per second [assert:Tsys-perf-22]",mistake:"Using 25 KB as 25 000 bits: you get 80, eight times too many."},
   {t:"handTrace",title:"Convert",prompt:"Fill each value in the unit asked (1 K = 1000).",cols:["value","asked in","answer"],given:[["2 bytes","bits","?"],["3 MB","bits","?"],["0.5 s","ms","?"],["6000 per minute","per second","?"]],blanks:[[0,2],[1,2],[2,2],[3,2]],key:["16","24000000","500","100"]},
   {t:"co",kind:"tip",text:"Write the unit after every number on paper, then cancel units like fractions: (bits) ÷ (bits per second) leaves seconds. If the unit that is left is not the one asked for, a step is missing."}
  ],
  deep:[{t:"p",text:"**Why both 1000 and 1024 appear.** Storage and network sellers use powers of 1000; memory chips and operating systems often use powers of 1024 (sometimes written KiB, MiB). The exam states which to use; when it does not, compute both and see which option matches."}],
  remember:["8 bits = 1 byte; small b is bits, capital B is bytes.","k, M, G go up by 1000 (1024 only when stated).","rate × time = amount; amount ÷ rate = time.","Convert to one unit before you divide."],
  teachBack:{prompt:"Why does a 5 MB file take 4 s, not 0.5 s, on a 10 Mbps link?",model:"5 MB is 40 Mbit because a byte is 8 bits, and 40 Mbit at 10 Mbit per second takes 4 seconds."},
  quiz:[
   {id:"sp-u-q1",concept:"server-capacity",type:"NUM",stem:"4 KB (1 KB = 1000 B) in bits?",key:32000,diff:"easy",hints:["× 1000 then × 8."],explain:"4000 × 8 = 32 000.",asserts:["Tsys-perf-22"]},
   {id:"sp-u-q2",concept:"server-capacity",type:"MCQ",stem:"An 80 Mbit file on a 20 Mbps link takes:",options:["4 s","0.25 s","1600 s","100 s"],key:"A",diff:"easy",hints:["amount ÷ rate."],explain:"80 ÷ 20 = 4 s.",asserts:["Tsys-perf-22"]},
   {id:"sp-u-q3",concept:"bit-encoding",type:"TF",stem:"\"MB\" and \"Mb\" mean the same amount.",key:"B",diff:"easy",hints:["Capital B."],explain:"False: MB is megabytes, Mb is megabits, 8 times smaller."}
  ]},
 {id:"encoding",mistakes:[["Only letters count as characters.", "Spaces and punctuation used in the text are symbols too and need codes.", "Does \"a b\" use 2 or 3 distinct symbols? (3: a, space, b.)"], ["Use 8 bits per character because that is a byte.", "\"Minimum encoding\" means the fewest bits that give every used symbol its own code.", "How many bits for 5 symbols? (3, not 8.)"]],terms:[["bit", "one 0 or 1"], ["character set", "the different symbols a text may use"], ["fixed-length code", "every symbol gets the same number of bits"], ["⌈log₂ k⌉", "the smallest b with 2^b ≥ k"]],title:"Bits for a character set",studying:"how many bits a document needs",why:"three PYQs (9 marks)",plain:"Count the different symbols, take the bits that fit them, multiply by the length.",concepts:["bit-encoding"],
  diagnostic:{id:"sp-diag-e",concept:"bit-encoding",type:"MCQ",stem:"How many bits per symbol for 27 symbols?",options:["5","4","27","6"],key:"A",diff:"easy",hints:["2^5 = 32."],explain:"5."},
  core:[
   {t:"table",title:"Symbols → bits",head:["Distinct symbols k","Bits ⌈log₂ k⌉","Why"],rows:[["2","1","2^1 = 2"],["3 to 4","2","2^2 = 4"],["5 to 8","3","2^3 = 8"],["9 to 16","4","2^4 = 16"],["17 to 32","5","2^5 = 32 (26 letters + space = 27)"],["33 to 64","6","2^6 = 64"]]},
   {t:"co",kind:"formula",text:"Size in bits = (number of characters, spaces included) × ⌈log₂(number of distinct characters)⌉. [assert:Tsys-perf-04]"},
   {t:"ex",level:"foundation",title:"hello world",problem:"\"hello world\" with a minimum fixed-length code over its own characters.",asked:"Size in bits.",idea:"Distinct symbols decide the bits; the length decides the total.",steps:["Distinct: h e l o space w r d = 8 → 3 bits.","Length: 11.","11 × 3 = 33."],answer:"33 bits [assert:Tsys-perf-04]",mistake:"Counting l and o once in the length too; the length counts every character."},
   {"t":"ex","level":"exam","title":"A pangram","problem":"\"pack my box with five dozen liquor jugs\", stored with the smallest fixed-length code for the characters used.","asked":"Size in bits.","idea":"A pangram uses all 26 letters; the space is one more symbol.","steps":["27 symbols need 5 bits, since $2^4 = 16 < 27 \\le 32$.","The text has 32 letters and 7 spaces: 39 characters.","$39 \\times 5 = 195$."],"answer":"195 bits [assert:Tsys-perf-60]","mistake":"Leaving out spaces (160) or using 7-bit ASCII (273)."},
   {"t":"yourMove","id":"sp-move-grow","title":"Growing the character set","state":{"text":"A 3000-character document uses 16 symbols. One new symbol is added to the set."},"prompt":"By how many bits does the same document grow?","choices":["3000","0","1","15000"],"key":"A","why":["Yes: 16 symbols fit in 4 bits but 17 need 5, so every character costs one bit more.","16 was exactly full, so one more symbol forces a longer code.","The extra bit is paid by every character, not once.","That is the whole new size, not the growth."]},
   {t:"p",text:"**Common character sets and their bits.** The exam often describes the set in words instead of listing it. Count the symbols, then take the smallest power of two that is at least that count."},
   {t:"table",title:"Sets described in words",head:["Set","Symbols","Bits each"],rows:[["lower-case letters","26","5"],["lower-case letters and digits","36","6"],["both cases and digits","62","6"],["both cases, digits and space","63","6"],["printable ASCII (letters, digits, punctuation, space)","95","7 [assert:Tsys-perf-23]"]]},
   {t:"co",kind:"extra",text:"Real systems store English text in 8-bit bytes (ASCII or UTF-8), wasting a bit or more per character; compression (for example Huffman codes, which give frequent letters shorter codes) wins it back. Questions saying \"minimum encoding\" ignore both and want the fixed-length count."},
   {t:"ex",level:"exam",title:"How much text fits?",problem:"Text uses 26 lower-case letters plus space and full stop (28 symbols), stored with minimum fixed-length encoding in 1 KB (1000 bytes).",asked:"How many characters fit?",idea:"Bits available ÷ bits per character.",steps:["28 symbols → 5 bits (16 < 28 ≤ 32).","1000 bytes = 8000 bits.","8000 ÷ 5 = 1600 characters."],answer:"1600 characters [assert:Tsys-perf-24]",mistake:"Dividing 1000 by 5 and forgetting bytes are 8 bits."}
  ],
  deep:[{t:"p",text:"**Variable-length codes** (Huffman) can do better than ⌈log₂ k⌉ on average by giving common characters shorter codes. PYQs saying \"minimum encoding\" mean the fixed-length count."}],
  remember:["Bits per symbol = ⌈log₂ k⌉.","The space is a symbol.","Size = length × bits per symbol.","Adding symbols changes only the bits per symbol."],
  teachBack:{prompt:"Why does adding 5 symbols to an 8-symbol set add exactly 2000 bits to a 2000-character document?",model:"8 symbols fit in 3 bits but 13 need 4, so each of the 2000 characters needs one more bit."},
  quiz:[
   {id:"sp-e-q1",concept:"bit-encoding",type:"MCQ",stem:"Bits per symbol for 9 symbols:",options:["4","3","9","5"],key:"A",diff:"easy",hints:["8 is not enough."],explain:"4.",asserts:["Tsys-perf-04"]},
   {id:"sp-e-q2",concept:"bit-encoding",type:"NUM",stem:"\"the five boxing wizards jump quickly\" (36 characters, 27 distinct). Bits?",key:180,diff:"medium",hints:["5 bits each."],explain:"180.",asserts:["Tsys-perf-02"]},
   {id:"sp-e-q3",concept:"bit-encoding",type:"TF",stem:"Doubling the number of distinct symbols from 16 to 32 adds one bit per character.",key:"A",diff:"easy",hints:["4 → 5."],explain:"True.",asserts:["Tsys-perf-04"]}
  ]},
 {id:"complexity",mistakes:[["The lower Big O always wins.", "Big O ignores constants; at a given n the constants can decide.", "0.001n vs 500√n at n = 10^4: which is faster? (0.001n.)"], ["Scaling n log n by 10 multiplies time by 10.", "The log also grows, so the factor is 10 × (log ratio).", "n log10 n from 10^7 to 10^8: factor? (10 × 8/7.)"]],terms:[["running time", "how long code takes as the input grows"], ["n", "the size of the input, such as the number of records"], ["Big O", "how fast time grows for very large n, ignoring constants"], ["constant", "the fixed multiplier in front, like 500 in 500√n"]],title:"Running time: plug in and scale",studying:"comparing formulas at a real n and predicting new times",why:"two PYQs (7.5 marks)",plain:"Compute at the n you are given; scale by the ratio of the formulas.",concepts:["growth-fit"],
  diagnostic:{id:"sp-diag-c",concept:"growth-fit",type:"MCQ",stem:"An O(n²) job takes 1 s for n = 1000. About how long for n = 2000?",options:["4 s","2 s","1 s","8 s"],key:"A",diff:"easy",hints:["Square the ratio."],explain:"4 s."},
  core:[
   {t:"co",kind:"formula",text:"T(n₂) = T(n₁) × f(n₂) ÷ f(n₁). For f = n²: square the ratio of n. For f = n log₁₀ n from 10^7 to 10^8: × 10 × 8/7. [assert:Tsys-perf-07]"},
   {t:"ex",level:"foundation",title:"0.001n vs 500√n at 10^8",problem:"T_A = 0.001n ms, T_B = 500√n ms, n = 10^8.",asked:"Which is faster?",idea:"Plug in.",steps:["T_A = 10^5 ms.","T_B = 500 × 10^4 = 5 × 10^6 ms.","A is 50× faster."],answer:"A [assert:Tsys-perf-05]",mistake:"Choosing B because √n grows more slowly; that only wins after n = 2.5 × 10^11."},
   {"t":"ex","level":"exam","title":"Scale from a test run","problem":"A takes $C_A\\, n\\log_{10}n$ and measured 240 ms at $n=10^4$. B takes $C_B\\, n^2$ and measured 90 ms at $n=10^4$.","asked":"Both times at $n=10^6$.","idea":"Divide the two equations: the constant cancels.","steps":["A: $\\dfrac{10^6 \\times 6}{10^4 \\times 4} = 150$, so $240 \\times 150 = 36000$ ms.","B: $(10^6/10^4)^2 = 10^4$, so $90 \\times 10^4 = 900000$ ms."],"answer":"36000 ms and 900000 ms [assert:Tsys-perf-61]","mistake":"Multiplying A by 100 only, which ignores the log factor."},
   {t:"handTrace",title:"Scale by the ratio",prompt:"Measured 100 ms at n = 10^6. Fill the time at n = 10^7 for each growth.",cols:["growth","time at 10^7 (ms)"],given:[["n","?"],["n²","?"],["√n","?"]],blanks:[[0,1],[1,1],[2,1]],key:["1000","10000","316"]},
   {t:"co",kind:"warn",text:"Big O describes very large n. A question that gives a specific n wants the numbers computed; the constant 500 in 500√n is huge."},
   {t:"p",text:"**Turning operations into seconds.** A modern machine does very roughly 10^9 simple operations per second. Multiply out the formula for your n, divide by 10^9, and you get a feel for the time: this is how to sanity-check an answer."},
   {t:"table",title:"At about 10^9 operations per second",head:["Growth","n","Operations","Time"],rows:[["n log₂ n","10^6","about 2 × 10^7","about 20 ms"],["n","10^9","10^9","1 s"],["n²","10^5","10^10","10 s [assert:Tsys-perf-23]"]]},
   {t:"ex",level:"exam",title:"Is n² good enough?",problem:"A sort runs in n² steps at 10^9 steps per second; the app sorts 10^5 records on every request.",asked:"About how long per request?",idea:"Square n, divide by the speed.",steps:["(10^5)² = 10^10 steps.","10^10 ÷ 10^9 = 10 s per request."],answer:"About 10 s: far too slow for a web request [assert:Tsys-perf-23]",mistake:"Forgetting to square n and answering 0.1 ms."}
  ],
  deep:[{t:"p",text:"**Break-even point.** Set the two formulas equal: 0.001n = 500√n gives √n = 5 × 10^5, so n = 2.5 × 10^11. Below it A is faster, above it B. [assert:Tsys-perf-05]"}],
  remember:["Given n: compute both.","Scale: × f(n₂)/f(n₁).","n²: square the ratio; n log n: ratio × log ratio.","Constants decide below the break-even n."],
  teachBack:{prompt:"Why is the n log₁₀ n time at 10^8 not just 10 times the time at 10^7?",model:"The log part also grows, from 7 to 8, so the factor is 10 × 8/7, about 11.4."},
  quiz:[
   {id:"sp-c-q1",concept:"growth-fit",type:"NUM",stem:"O(n²): 350 ms at 10^7. ms at 10^8?",key:35000,diff:"easy",hints:["× 100."],explain:"35000.",asserts:["Tsys-perf-06"]},
   {"type":"MCQ","stem":"$T_A = 0.5n$ and $T_B = 40\\sqrt{n}$ (ms). At $n = 10^6$, which package is faster?","options":["A","B","equal","cannot tell"],"key":"B","hints":["Work out both numbers: $\\sqrt{10^6} = 1000$."],"explain":"A takes 500000 ms and B takes 40000 ms.","optionNotes":{"A":"A's small constant does not help here: it grows with n, B only with √n.","C":"500000 and 40000 differ.","D":"Both formulas and n are given."},"asserts":["Tsys-perf-62"],"concept":"growth-fit","diff":"easy","id":"sp-c-q2"},
   {id:"sp-c-q3",concept:"growth-fit",type:"TF",stem:"The algorithm with the better Big O is always faster.",key:"B",diff:"easy",hints:["Constants."],explain:"False: only beyond the break-even n."}
  ]},
 {id:"hierarchy",mistakes:[["RPM is revolutions per second.", "RPM is per minute; divide by 60 for per second.", "6000 RPM in revolutions per second? (100.)"], ["The worst rotational delay is half a turn.", "Half a turn is the average; the worst case is a full turn.", "Worst delay at 6000 RPM? (10 ms.)"]],terms:[["latency", "the delay before data starts arriving"], ["throughput", "how much data arrives per second"], ["RPM", "revolutions per minute of a spinning disk"], ["SSD / HDD", "flash storage with no moving parts / a spinning magnetic disk"]],title:"Memory hierarchy and disks",studying:"where data lives and how fast a disk delivers it",why:"four PYQs (10 marks)",plain:"Going down the hierarchy: slower, bigger. For disks: RPM ÷ 60, bits per turn.",concepts:["memory-hierarchy","disk-rotation"],
  diagnostic:{id:"sp-diag-h",concept:"disk-rotation",type:"MCQ",stem:"6000 RPM is how many revolutions per second?",options:["100","6000","360000","10"],key:"A",diff:"easy",hints:["÷ 60."],explain:"100."},
  core:[
   {t:"table",title:"The hierarchy (typical figures)",head:["Level","Latency","Capacity","Notes"],rows:[["Register","< 1 ns","bytes","inside the CPU; lowest density"],["SRAM cache","~1 ns","MB","fast, expensive"],["DRAM","~80 ns","GB","main memory"],["SSD","~100 µs","TB","no moving parts"],["HDD","~10 ms","TB","spinning disk; highest latency, lowest throughput"]]},
   {t:"co",kind:"formula",text:"Disk throughput (bit/s) = bits per revolution × (RPM ÷ 60). Worst-case rotational delay = one revolution = 60 ÷ RPM seconds. [assert:Tsys-perf-13]"},
   {"t":"ex","level":"foundation","title":"Lens speed limit","problem":"The lens reads 48,000 bit/s and 400 bits pass under it in one turn.","asked":"Maximum RPM.","idea":"Bits per second ÷ bits per turn = turns per second.","steps":["$48000 / 400 = 120$ turns per second.","$\\times 60 = 7200$ per minute."],"answer":"7200 RPM [assert:Tsys-perf-63]","mistake":"Answering 120, which is per second."},
   {"t":"ex","level":"exam","title":"HDD to match an SSD","problem":"An SSD gives 150 MB/s. A hard disk passes 8 Mbit under the head in one turn.","asked":"RPM needed to match it.","idea":"Put both in bits first.","steps":["$150 \\times 8 = 1200$ Mbit/s.","$1200 / 8 = 150$ turns per second.","$\\times 60 = 9000$ RPM."],"answer":"9000 RPM [assert:Tsys-perf-64]","mistake":"Dividing 150 by 8 without converting bytes to bits."},
   {t:"player",title:"Waiting for the sector",frames:[{state:{text:"Disk at 6000 RPM: one turn every 10 ms."},caption:"100 turns per second."},{state:{text:"Best case: the sector is right under the head → 0 ms."},caption:"Lucky."},{state:{text:"Worst case: it just passed → a full turn, 10 ms."},caption:"\"Maximum delay\" = one revolution. Average = 5 ms."}]},
   {t:"p",text:"**Average versus worst rotational delay.** The worst case waits a full turn; on average the sector is half a turn away. At 7200 RPM one turn takes 60/7200 s ≈ 8.33 ms, so the average rotational delay is about 4.17 ms."},
   {t:"table",title:"Rotational delay",head:["RPM","One turn","Average (half)","Worst (full)"],rows:[["6000","10 ms","5 ms","10 ms"],["7200","8.33 ms","4.17 ms","8.33 ms [assert:Tsys-perf-23]"]]},
   {t:"p",text:"**Total time to read from a disk.** One disk read has three parts: moving the head to the right track (**seek**), waiting for the sector to come round (**rotation**, half a turn on average), and reading the data (**transfer** = size ÷ throughput)."},
   {t:"ex",level:"exam",title:"Read 1 MB from a 7200 RPM disk",problem:"Average seek 4 ms; 7200 RPM; transfer rate 200 MB/s; read 1 MB (decimal).",asked:"Average total time.",idea:"seek + average rotation + transfer.",steps:["Seek: 4 ms.","Rotation: half of 60/7200 s ≈ 4.17 ms.","Transfer: 1 MB ÷ 200 MB/s = 5 ms.","Total ≈ 13.17 ms. (Without the transfer, the access delay alone is about 8.17 ms.)"],answer:"about 13.2 ms [assert:Tsys-perf-24]",mistake:"Using a full turn (8.33 ms) for the average rotation."}
  ],
  deep:[{t:"p",text:"**Density** here means how many bits fit in a given amount of hardware. Registers are few and large per bit; disks pack terabytes. That is why \"lowest density\" points at registers."}],
  remember:["Register → SRAM → DRAM → SSD → HDD: slower and bigger.","HDD: highest latency, lowest throughput.","rev/s = RPM ÷ 60.","Worst delay = one turn; average = half."],
  teachBack:{prompt:"Why is the worst-case delay a full revolution on a disk that spins one way?",model:"If the sector has just passed the head, the disk must turn all the way round before it comes back."},
  quiz:[
   {id:"sp-h-q1",concept:"disk-rotation",type:"NUM",stem:"Worst-case rotational delay (ms) at 12000 RPM?",key:5,diff:"easy",hints:["200 rev/s."],explain:"5 ms.",asserts:["Tsys-perf-13"]},
   {id:"sp-h-q2",concept:"memory-hierarchy",type:"MCQ",stem:"Lowest throughput:",options:["HDD","SSD","DRAM","SRAM"],key:"A",diff:"easy",hints:["Moving parts."],explain:"HDD.",asserts:["Tsys-perf-14"]},
   {id:"sp-h-q3",concept:"disk-rotation",type:"MCQ",stem:"180 MB/s in Mbit/s:",options:["1440","22.5","180","1800"],key:"A",diff:"easy",hints:["× 8."],explain:"1440.",asserts:["Tsys-perf-08"]}
  ]},
 {id:"dram",mistakes:[["A 64-bit bus moves 64 bytes.", "Bits ÷ 8 = bytes: 64 bits is 8 bytes.", "32-bit bus in bytes? (4.)"], ["Always multiply by 2 for channels.", "Use the channel factor only when the question says dual channel.", "No channels mentioned: factor? (1.)"]],terms:[["DRAM", "the main memory (RAM) of a computer"], ["bus width", "how many bits move together in one transfer"], ["clock", "how many cycles per second, in MHz or GHz"], ["DDR", "double data rate: two transfers per clock cycle"], ["channel", "one memory interface; dual channel means two working together"]],title:"DRAM bandwidth",studying:"peak memory bandwidth from bus, clock and mode",why:"three PYQs (12 marks)",plain:"Bytes per transfer × transfers per second × channels.",concepts:["dram-bandwidth"],
  diagnostic:{id:"sp-diag-d",concept:"dram-bandwidth",type:"MCQ",stem:"A 64-bit bus moves how many bytes per transfer?",options:["8","64","16","4"],key:"A",diff:"easy",hints:["÷ 8."],explain:"8."},
  core:[
   {t:"co",kind:"formula",text:"Bandwidth (B/s) = (bus bits ÷ 8) × clock (Hz) × transfers per cycle (DDR = 2) × channels (dual = 2)."},
   {t:"flow",caption:"Build the number",W:360,H:330,nodes:[{id:"a",text:"bus 64 bits → 8 bytes",x:180,y:30,kind:"start",w:220},{id:"b",text:"× clock (e.g. 400 MHz)",x:180,y:100,w:220},{id:"c",text:"× 2 if DDR",x:180,y:170,w:200},{id:"d",text:"× 2 if dual channel",x:180,y:240,w:200},{id:"e",text:"÷ 10^9 → GB/s",x:180,y:305,kind:"end",w:180}],edges:[["a","b"],["b","c"],["c","d"],["d","e"]]},
   {"t":"ex","level":"foundation","title":"2 GHz, DDR, one channel","problem":"64-bit bus, 2 GHz clock, DDR.","asked":"Peak GB/s.","idea":"bytes per transfer × clock × 2.","steps":["64 bits = 8 bytes; $8 \\times 2 \\times 10^9 = 16$ GB/s.","DDR transfers twice per cycle: $\\times 2 = 32$ GB/s.","No channel factor is given, so there is one."],"answer":"32 GB/s [assert:Tsys-perf-65]","mistake":"Stopping at 16, or adding a channel factor that is not there."},
   {"t":"ex","level":"exam","title":"One channel or two","problem":"64-bit DDR memory at 600 MHz, first with one channel, then with two.","asked":"GB/s for each.","idea":"Same formula; the channel count multiplies the result.","steps":["One channel: $8 \\times 600 \\times 10^6 \\times 2 = 9.6$ GB/s.","Two channels: $\\times 2 = 19.2$ GB/s."],"answer":"9.6 and 19.2 GB/s [assert:Tsys-perf-65]","mistake":"Forgetting that DDR and dual channel are two separate factors of 2."},
   {"t":"handTrace","title":"Fill the bandwidths","prompt":"64-bit bus, DDR. Fill GB/s.","cols":["clock","channels","GB/s"],"given":[["300 MHz","1","?"],["300 MHz","2","?"],["600 MHz","2","?"],["2 GHz","1","?"]],"blanks":[[0,2],[1,2],[2,2],[3,2]],"key":["4.8","9.6","19.2","32"]},
   {t:"p",text:"**From bandwidth to time.** Bandwidth is a rate, so time = amount ÷ bandwidth. A 25.6 GB/s module reads 8 GB in 8 ÷ 25.6 = 0.3125 s at its peak; real programs take longer."},
   {t:"ex",level:"exam",title:"How long to read the data?",problem:"A dual-channel DDR module gives 25.6 GB/s. A program reads 8 GB.",asked:"The fastest possible time.",idea:"amount ÷ rate, same units.",steps:["8 GB ÷ 25.6 GB/s.","= 0.3125 s."],answer:"0.3125 s [assert:Tsys-perf-23]",mistake:"Multiplying instead of dividing."},
   {t:"p",text:"**Reading a module's name.** Memory sold as DDR4-3200 already counts both transfers per clock: 3200 means 3200 million transfers per second (the clock is 1600 MHz). With a 64-bit (8-byte) bus, one channel gives 3200 × 10^6 × 8 = 25.6 GB/s. Do not multiply by 2 again for DDR when the number is already in transfers."},
   {t:"table",title:"Clock versus transfers",head:["Given","Means","Bandwidth (64-bit, 1 channel)"],rows:[["clock 1600 MHz, DDR","3200 million transfers/s","25.6 GB/s"],["DDR4-3200","3200 million transfers/s","25.6 GB/s [assert:Tsys-perf-24]"]]}
  ],
  deep:[{t:"p",text:"**Peak, not real.** This is the theoretical maximum; real programs reach less because of row switches, refresh and access patterns."}],
  remember:["64 bits = 8 bytes.","DDR × 2, dual channel × 2.","Use only the factors the question states.","Recompute when one number changes."],
  teachBack:{prompt:"Why does DDR double the bandwidth without changing the clock?",model:"It transfers data on both the rising and the falling edge of each clock cycle, so two transfers happen per cycle."},
  quiz:[
   {id:"sp-d-q1",concept:"dram-bandwidth",type:"NUM",stem:"64-bit, 800 MHz, DDR, single channel. GB/s?",key:12.8,diff:"easy",hints:["8 × 800 M × 2."],explain:"12.8.",asserts:["Tsys-perf-10"]},
   {id:"sp-d-q2",concept:"dram-bandwidth",type:"MCQ",stem:"Without DDR, 64-bit at 1 GHz gives:",options:["8 GB/s","16 GB/s","64 GB/s","1 GB/s"],key:"A",diff:"easy",hints:["One transfer per cycle."],explain:"8 GB/s.",asserts:["Tsys-perf-11"]},
   {id:"sp-d-q3",concept:"dram-bandwidth",type:"TF",stem:"Dual channel doubles peak bandwidth.",key:"A",diff:"easy",hints:["Two interfaces."],explain:"True."}
  ]},
 {id:"latency",mistakes:[["Use one speed for the whole round trip.", "Each leg uses the speed of its own medium.", "Cable there, air back: two speeds or one? (Two.)"], ["Distance in km can go straight into the formula.", "Speeds are in m/s, so convert km to m first.", "3000 km in metres? (3 × 10^6.)"]],terms:[["propagation delay", "the time a signal needs to travel a distance"], ["processing delay", "time the server spends before it answers"], ["round trip", "the request going out plus the response coming back"]],title:"Propagation and processing delay",studying:"how long a request and its response take to travel",why:"one PYQ (3 marks), and the idea behind CDNs",plain:"Each leg: distance ÷ speed; then add the server's time.",concepts:["propagation-delay"],
  diagnostic:{id:"sp-diag-l",concept:"propagation-delay",type:"MCQ",stem:"3000 km by cable at 2 × 10^8 m/s takes:",options:["15 ms","10 ms","1.5 ms","150 ms"],key:"A",diff:"easy",hints:["3 × 10^6 ÷ 2 × 10^8."],explain:"15 ms."},
  core:[
   {t:"co",kind:"formula",text:"Total delay = (request distance ÷ its speed) + processing time + (response distance ÷ its speed). Cable ≈ 2 × 10^8 m/s, air ≈ 3 × 10^8 m/s."},
   {t:"ex",level:"foundation",title:"One leg",problem:"6000 km by cable.",asked:"ms.",idea:"distance ÷ speed.",steps:["6 × 10^6 ÷ 2 × 10^8 = 0.03 s."],answer:"30 ms",mistake:"Forgetting to convert km to m."},
   {"t":"ex","level":"exam","title":"Cable out, air back","problem":"6000 km. The request travels by cable ($2 \\times 10^8$ m/s), the response by air ($3 \\times 10^8$ m/s), and the server takes 20 ms.","asked":"Total delay.","idea":"Time each leg with its own speed, then add.","steps":["Request: $6 \\times 10^6 / 2 \\times 10^8 = 30$ ms.","Server: 20 ms.","Response: $6 \\times 10^6 / 3 \\times 10^8 = 20$ ms.","Total 70 ms."],"answer":"70 ms [assert:Tsys-perf-66]","mistake":"Using the cable speed for both legs (80 ms)."},
   {t:"yourMove",id:"sp-move-cdn",title:"Move the server closer",state:{text:"Users are 3000 km away by cable (15 ms each way). A CDN copy is placed 300 km away."},prompt:"Round-trip travel time now?",choices:["3 ms","30 ms","1.5 ms","15 ms"],key:"A",why:["Yes: 1.5 ms each way.","That is the old round trip.","That is one way only.","That is one old leg."]},
   {t:"p",text:"**Two kinds of delay on a link.** Propagation delay is distance ÷ signal speed: how long one bit takes to travel. Transmission delay is size ÷ bandwidth: how long it takes to push all the bits onto the link. A big file over a slow link is limited by transmission; a tiny request over a long distance is limited by propagation."},
   {t:"compare",title:"Propagation and transmission",cols:["","Propagation","Transmission"],rows:[["Formula","distance ÷ speed","size in bits ÷ bandwidth"],["Grows with","distance","file size"],["Example","3000 km of cable: 15 ms","1 MB over 100 Mbps: 80 ms [assert:Tsys-perf-23]"]]},
   {t:"ex",level:"exam",title:"How long does the page take?",problem:"A page needs three 500 KB images over a 10 Mbps link; one 50 ms round trip starts the transfer; ignore everything else.",asked:"About how long until all three images have arrived?",idea:"Transmission of all the bytes plus the round trip.",steps:["3 × 500 KB = 1500 KB = 12 Mbit.","12 Mbit ÷ 10 Mbps = 1.2 s = 1200 ms.","Plus 50 ms: 1250 ms."],answer:"about 1.25 s [assert:Tsys-perf-24]",mistake:"Using 1500 instead of 12 000 kbit (forgetting × 8)."}
  ],
  deep:[{t:"p",text:"**Propagation vs transmission.** Propagation is travel time (distance ÷ speed). Transmission is the time to push the bits onto the link (size ÷ bandwidth). PYQs here use propagation plus a fixed processing delay."}],
  remember:["Time = distance ÷ speed.","Cable 2 × 10^8 m/s, air 3 × 10^8 m/s.","Add each leg and the server delay.","Closer servers cut latency."],
  teachBack:{prompt:"Why is the answer 55 ms and not 60 ms?",model:"The response travels through air, which is faster: 10 ms instead of 15, so 15 + 30 + 10 = 55."},
  quiz:[
   {id:"sp-l-q1",concept:"propagation-delay",type:"NUM",stem:"3000 km through air at 3 × 10^8 m/s, in ms?",key:10,diff:"easy",hints:["÷."],explain:"10.",asserts:["Tsys-perf-15"]},
   {id:"sp-l-q2",concept:"propagation-delay",type:"MCQ",stem:"Request 15 ms, server 30 ms, response 15 ms. Total?",options:["60 ms","45 ms","30 ms","15 ms"],key:"A",diff:"easy",hints:["Add."],explain:"60 ms."},
   {id:"sp-l-q3",concept:"propagation-delay",type:"TF",stem:"A faster medium for the response shortens the total delay.",key:"A",diff:"easy",hints:["One leg is shorter."],explain:"True."}
  ]},
 {id:"capacity",mistakes:[["The network limit is the answer.", "The answer is the smallest of all limits, which may be the app.", "App 100/s, network 125/s: capacity? (100.)"], ["Mbps and MB/s are the same.", "Mbps is megabits; MB/s is megabytes: a factor of 8.", "1 Gbps in MB/s? (125.)"]],terms:[["bandwidth", "how many bits per second a link can carry"], ["bottleneck", "the slowest part, which limits the whole system"], ["peak load", "the busiest moment you must still handle"], ["Mbps vs MB/s", "megabits per second vs megabytes per second (× 8 apart)"]],title:"Server capacity",studying:"how many requests or users a server can handle",why:"five PYQs (15 marks)",plain:"Work out every limit; the smallest one is the answer. Size for the peak.",concepts:["server-capacity"],
  diagnostic:{id:"sp-diag-k",concept:"server-capacity",type:"MCQ",stem:"App: 100 pages/s. Network: 125 requests/s. Maximum?",options:["100","125","225","25"],key:"A",diff:"easy",hints:["Smaller limit."],explain:"100."},
  core:[
   {t:"co",kind:"formula",text:"Network limit = link (bit/s) ÷ (bytes per request × 8). Capacity = min(app limit, network limit, memory ÷ memory per user, …). [assert:Tsys-perf-21]"},
   {"t":"ex","level":"foundation","title":"Header plus payload","problem":"8 Mbps line; each request carries a 2 KB header and a 3 KB payload (1 KB = 1000 B).","asked":"Requests per second.","idea":"Every byte uses the line.","steps":["$5000 \\times 8 = 40{,}000$ bits.","$8{,}000{,}000 / 40{,}000 = 200$."],"answer":"200 [assert:Tsys-perf-67]","mistake":"Counting only the payload."},
   {"t":"ex","level":"exam","title":"Which limit binds?","problem":"8 cores, 32 GB, 2 Gbps. The app alone can build 4000 pages per second; each page sends 250 KB.","asked":"Maximum requests per second.","idea":"Work out each limit and keep the smallest.","steps":["250 KB = 2 Mbit.","Network: $2000 / 2 = 1000$ per second.","App: 4000 per second.","The smaller is 1000."],"answer":"1000 (the network binds) [assert:Tsys-perf-67]","mistake":"Answering 4000 without checking the link."},
   {t:"compare",title:"Two capacity questions",cols:["","Pages question A","Pages question B"],rows:[["App limit","100/s","500/s"],["Network limit","500 Mbps ÷ 4 Mbit = 125/s","1 Gbps ÷ 0.8 Mbit = 1250/s"],["Answer","100 (app) [assert:Tsys-perf-17]","500 (app)"]]},
   {"t":"yourMove","id":"sp-move-peak","title":"Size the RAM","state":{"text":"Viewers over an evening peak at 800 and average 500. Each stream needs 2 GB of server memory."},"prompt":"Minimum RAM to serve everyone at every moment?","choices":["1.6 TB","1.0 TB","1.6 GB","0.8 TB"],"key":"A","why":["Yes: size for the peak, 800 × 2 GB = 1600 GB.","That uses the average; at the peak the memory runs out.","1600 GB is 1.6 TB, not 1.6 GB.","That forgets the 2 GB per viewer."]},
   {t:"p",text:"**How many requests are in flight at once.** If requests arrive at a steady rate and each takes a fixed time, the number being handled at any moment is rate × time. At 200 requests per second, each taking 50 ms, about 10 are in progress at once; size workers and memory for that number, at the peak rate."},
   {t:"ex",level:"exam",title:"Workers needed",problem:"Peak traffic is 200 requests per second; each request keeps a worker busy for 50 ms.",asked:"How many requests are in progress at the same time?",idea:"rate × time per request.",steps:["200 per second × 0.05 s.","= 10 at once."],answer:"10 [assert:Tsys-perf-23]",mistake:"Answering 200: that is per second, not at one moment."},
   {t:"p",text:"**The CPU is a limit too.** If each request needs a fixed amount of CPU time, the processor can finish at most (cores ÷ CPU time per request) requests per second. Add it to the list of limits and take the smallest, just like the network and the app."},
   {t:"table",title:"Limits for one server",head:["Resource","Formula","Example"],rows:[["CPU","cores ÷ CPU time per request","8 ÷ 0.040 s = 200 per second"],["network","link bits/s ÷ bits per response","500 Mbps ÷ 4 Mbit = 125 per second"],["app","its own maximum rate","100 per second"],["capacity","the smallest","100 per second [assert:Tsys-perf-24]"]]}
  ],
  deep:[{t:"p",text:"**Sessions in memory.** 1.5 million sessions × 4 KB = 6 × 10^9 B = 6 GB (decimal units). Use the units the question states; with 1024 the figure would be a little different. [assert:Tsys-perf-20]"}],
  remember:["Bits = bytes × 8.","Network limit = link ÷ bits per request.","Answer = the smallest limit.","Memory: peak users × memory per user."],
  teachBack:{prompt:"Why is the answer 100 and not 125 for the 500 Mbps server that makes 100 pages per second?",model:"The network could carry 125 images per second, but the app only produces 100 pages per second, so the app is the bottleneck."},
  quiz:[
   {id:"sp-k-q1",concept:"server-capacity",type:"NUM",stem:"1 Gbps in MB/s?",key:125,diff:"easy",hints:["÷ 8."],explain:"125.",asserts:["Tsys-perf-21"]},
   {id:"sp-k-q2",concept:"server-capacity",type:"NUM",stem:"Peak 1900 viewers × 3 GB. TB?",key:5.7,diff:"easy",hints:["5700 GB."],explain:"5.7.",asserts:["Tsys-perf-16"]},
   {id:"sp-k-q3",concept:"server-capacity",type:"MCQ",stem:"App 500/s, network 1250/s, CPU 2000/s. Capacity?",options:["500","1250","2000","3750"],key:"A",diff:"easy",hints:["min."],explain:"500.",asserts:["Tsys-perf-18"]}
  ]}
 ],
 practice:[
  {id:"sp-v6",concept:"dram-bandwidth",type:"MCQ",stem:"Variation (not yet asked): DDR4-3200, 64-bit, one channel. Bandwidth?",options:["25.6 GB/s","51.2 GB/s","12.8 GB/s","3.2 GB/s"],key:"A",diff:"hard",hints:["3200 already counts both edges."],explain:"25.6 GB/s.",asserts:["Tsys-perf-24"]},
  {id:"sp-v7",concept:"server-capacity",type:"NUM",stem:"Variation: 8 cores, each request needs 40 ms of CPU. Maximum requests per second from the CPU?",key:200,diff:"medium",hints:["cores ÷ time."],explain:"200.",asserts:["Tsys-perf-24"]},
  {id:"sp-v1",concept:"bit-encoding",type:"MCQ",stem:"Variation (not yet asked): a text uses both cases of letters and the digits. Bits per character?",options:["6","5","7","8"],key:"A",diff:"medium",hints:["62 symbols."],explain:"6.",asserts:["Tsys-perf-23"]},
  {id:"sp-v2",concept:"growth-fit",type:"MCQ",stem:"Variation: n² steps with n = 10^5 at 10^9 steps per second take about:",options:["10 s","0.1 s","100 s","1 ms"],key:"A",diff:"medium",hints:["10^10 steps."],explain:"10 s.",asserts:["Tsys-perf-23"]},
  {id:"sp-v3",concept:"disk-rotation",type:"NUM",stem:"Variation: average rotational delay at 6000 RPM, in ms?",key:5,diff:"easy",hints:["Half a turn."],explain:"5 ms.",asserts:["Tsys-perf-13"]},
  {id:"sp-v4",concept:"propagation-delay",type:"NUM",stem:"Variation: transmission time of 1 MB over 100 Mbps, in ms?",key:80,diff:"medium",hints:["8 Mbit ÷ 100 Mbps."],explain:"80 ms.",asserts:["Tsys-perf-23"]},
  {id:"sp-v5",concept:"server-capacity",type:"NUM",stem:"Variation: 200 requests per second, each taking 50 ms. How many are in progress at once?",key:10,diff:"medium",hints:["rate × time."],explain:"10.",asserts:["Tsys-perf-23"]},
  {id:"sp-p1",concept:"growth-fit",type:"MCQ",stem:"An O(n) job takes 2 s for 10^6 items. Time for 5 × 10^6?",options:["10 s","2 s","50 s","25 s"],key:"A",diff:"easy",hints:["Linear."],explain:"10 s."},
  {id:"sp-p2",concept:"memory-hierarchy",type:"MCQ",stem:"Which sits between SRAM cache and SSD?",options:["DRAM","HDD","Registers","Tape"],key:"A",diff:"easy",hints:["Main memory."],explain:"DRAM.",asserts:["Tsys-perf-14"]},
  {id:"sp-p3",concept:"memory-hierarchy",type:"TF",stem:"Registers have the highest density (most bits stored) in the hierarchy.",key:"B",diff:"medium",hints:["A few bytes."],explain:"False: they hold the fewest bits."},
  {id:"sp-p4",concept:"propagation-delay",type:"NUM",stem:"9000 km by cable at 2 × 10^8 m/s. One-way delay in ms?",key:45,diff:"easy",hints:["9 × 10^6 ÷ 2 × 10^8."],explain:"45 ms."},
  {id:"sp-p5",concept:"propagation-delay",type:"MCQ",stem:"1500 km by air each way plus 20 ms at the server. Total delay?",options:["30 ms","25 ms","20 ms","40 ms"],key:"A",diff:"medium",hints:["5 ms each way."],explain:"5 + 20 + 5 = 30 ms."},
  {id:"sp-p6",concept:"server-capacity",type:"MCQ",stem:"A 100 Mbps link, 250 KB per response (decimal). Responses per second?",options:["50","400","12.5","100"],key:"A",diff:"medium",hints:["2 Mbit each."],explain:"50."}
 ],
 test:[
  {id:"sp-t1",concept:"bit-encoding",type:"MCQ",stem:"A 100-character text over 20 distinct symbols, minimum fixed-length encoding:",options:["500 bits","2000 bits","400 bits","700 bits"],key:"A",diff:"easy",hints:["5 bits."],explain:"100 × 5 = 500.",asserts:["Tsys-perf-04"]},
  {id:"sp-t2",concept:"growth-fit",type:"MCQ",stem:"O(n²): 1 s at n = 10^4. At n = 10^5?",options:["100 s","10 s","1000 s","1 s"],key:"A",diff:"easy",hints:["Ratio 10, squared."],explain:"100 s."},
  {id:"sp-t3",concept:"memory-hierarchy",type:"MCQ",stem:"Highest latency:",options:["HDD","DRAM","SRAM","Register"],key:"A",diff:"easy",hints:["Spinning."],explain:"HDD.",asserts:["Tsys-perf-14"]},
  {id:"sp-t4",concept:"disk-rotation",type:"MCQ",stem:"A disk reads 1 Mbit per revolution at 7200 RPM. Throughput?",options:["120 Mbit/s","7200 Mbit/s","60 Mbit/s","1 Mbit/s"],key:"A",diff:"medium",hints:["120 rev/s."],explain:"120 Mbit/s."},
  {id:"sp-t5",concept:"dram-bandwidth",type:"MCQ",stem:"64-bit, 400 MHz, DDR, dual channel:",options:["12.8 GB/s","25.6 GB/s","6.4 GB/s","51.2 GB/s"],key:"A",diff:"easy",hints:["8 × 400 M × 2 × 2."],explain:"12.8.",asserts:["Tsys-perf-09"]},
  {id:"sp-t6",concept:"propagation-delay",type:"MCQ",stem:"3000 km cable there, air back, 30 ms server:",options:["55 ms","60 ms","50 ms","45 ms"],key:"A",diff:"medium",hints:["15 + 30 + 10."],explain:"55 ms.",asserts:["Tsys-perf-15"]},
  {id:"sp-t7",concept:"server-capacity",type:"MCQ",stem:"5 Mbps line, 10 KB per request (decimal). Requests per second?",options:["62","500","125","31"],key:"A",diff:"medium",hints:["80 kbit each."],explain:"62.",asserts:["Tsys-perf-19"]}
 ],
 remember:{
  facts:["Bits per symbol = ⌈log₂ k⌉; size = length × bits; the space counts.","Compare at the given n; scale by f(n₂)/f(n₁).","Register → SRAM → DRAM → SSD → HDD: slower and bigger; HDD has the highest latency and lowest throughput.","Disk: rev/s = RPM ÷ 60; throughput = bits per turn × rev/s; worst delay = one turn.","DRAM: (bus ÷ 8) × clock × 2 (DDR) × channels.","Latency: distance ÷ speed per leg + processing.","Capacity: min of all limits; size memory for the peak."],
  traps:[{text:"Leaving out the space when counting symbols or length.",cause:"thinking only letters count"},{text:"Stopping at revolutions per second.",cause:"forgetting × 60"},{text:"Using 64 as bytes for a 64-bit bus.",cause:"skipping ÷ 8"},{text:"Answering the network limit when the app is slower.",cause:"checking one limit"},{text:"Using bytes where the link is in bits.",cause:"skipping × 8"},{text:"Picking an algorithm by Big O at a small n.",cause:"ignoring constants"}],
  formulas:[{tex:"b = \\lceil \\log_2 k \\rceil",means:"bits per symbol for k distinct symbols",when:"minimum fixed-length encoding"},{tex:"T(n_2) = T(n_1)\\,\\frac{f(n_2)}{f(n_1)}",means:"scale a measured time",when:"same algorithm, new n"},{tex:"BW = \\frac{w}{8}\\, f \\cdot 2 \\cdot c",means:"DRAM bytes per second",when:"bus width w, clock f, DDR, c channels"},{tex:"\\text{RPS} = \\min\\left(\\text{app}, \\frac{\\text{link}}{8 \\cdot \\text{bytes}}\\right)",means:"requests per second",when:"server capacity"}],
  examMoves:[["Bits for text","distinct (with space) → ⌈log₂⌉ → × length","45–60 s","the space"],["Scale a time","× f(n₂)/f(n₁)","60 s","log factor"],["Disk / DRAM","units first, then the formula","45–60 s","× 60, ÷ 8"],["Capacity","each limit, then min","60 s","bits vs bytes"]],
  hooks:["Bytes are fat bits: × 8 on the wire.","The slowest pipe sets the flow.","A disk's worst day is one full turn."],
  cues:[["\"minimum encoding\"","⌈log₂ distinct⌉ × length"],["\"RPM\"","÷ 60 for per second"],["\"DDR\" / \"dual channel\"","× 2 / × 2"],["\"maximum requests per second\"","min of limits"],["\"at any point of time\"","size for the peak"]],
  selector:[["encoding","count symbols, then length"],["timing","plug in, or scale by ratio"],["hardware","convert units first"],["capacity","list every limit, take the min"]]},
 methodCards:[{qType:"Bits for a sentence",recipe:"Distinct characters (space included) → ⌈log₂⌉ → × number of characters."},{qType:"Which package / new time",recipe:"Plug in n, or scale by f(n₂)/f(n₁)."},{qType:"Disk",recipe:"Bytes → bits; rev/s = RPM ÷ 60; worst delay one turn."},{qType:"DRAM",recipe:"bus ÷ 8 × clock × 2 (DDR) × channels."},{qType:"Latency",recipe:"Each leg distance ÷ speed, plus server time."},{qType:"Capacity",recipe:"Every limit in requests/s; answer the smallest; memory for the peak."}],
 flash:[
  {front:"Bits for 27 symbols",back:"5.",kind:"idea"},
  {front:"Is the space a symbol?",back:"Yes.",kind:"trap"},
  {front:"Scale a running time",back:"× f(n₂)/f(n₁).",kind:"idea"},
  {front:"Highest latency in the hierarchy",back:"HDD.",kind:"idea"},
  {front:"RPM → rev/s",back:"÷ 60.",kind:"idea"},
  {front:"Worst rotational delay",back:"One full turn.",kind:"trap"},
  {front:"DRAM bandwidth",back:"(bus/8) × clock × 2 (DDR) × channels.",kind:"idea"},
  {front:"Cable / air speed",back:"2 × 10^8 / 3 × 10^8 m/s.",kind:"idea"},
  {front:"Max requests per second",back:"min of all limits.",kind:"trap"},
  {front:"1 Gbps in MB/s",back:"125.",kind:"idea"}
 ],
 checklist:["I can count bits for a sentence or a character set.","I can compare and scale running times.","I can place storage in the hierarchy.","I can compute disk RPM, throughput and delay.","I can compute DRAM bandwidth.","I can add propagation delays and find a server's bottleneck."],
 cheat:{methods:["⌈log₂ k⌉ × length.","× f(n₂)/f(n₁).","RPM ÷ 60; (bus/8) × f × 2 × c.","min(app, link ÷ 8·bytes)."],traps:["Space is a symbol.","× 8 for bits.","× 60 for RPM.","Peak, not average."]}
});

/* Lesson additions: a picture first, then a method, a tricky example and a quick check. */
(function(add){var secs=APP.topics["sys-perf"].sections;Object.keys(add).forEach(function(id){
 var core=secs.filter(function(s){return s.id===id})[0].core,first=add[id][0],rest=add[id][1];
 var at=core.findIndex(function(b){return /^(player|yourMove|handTrace)$/.test(b.t)});if(at<0)at=core.length;
 core.splice.apply(core,[at,0].concat(rest));if(first)core.unshift(first)})})({
 "complexity": [
  {
   "t": "co",
   "kind": "analogy",
   "title": "Cooking for a crowd",
   "text": "Peeling one potato per guest grows in step with the guests. Introducing every guest to every other guest grows much faster. Running time describes how the work grows as the crowd grows."
  },
  [
   {
    "t": "flow",
    "caption": "From one measurement to a prediction",
    "W": 360,
    "H": 254,
    "alt": "From one measurement to a prediction: one measured time, then solve for the constant, then put in the new n, then compare the real times",
    "nodes": [
     {
      "id": "n0",
      "text": "one measured time",
      "x": 180,
      "y": 28,
      "w": 320,
      "h": 42,
      "kind": "start"
     },
     {
      "id": "n1",
      "text": "solve for the constant",
      "x": 180,
      "y": 94,
      "w": 320,
      "h": 42,
      "kind": "step"
     },
     {
      "id": "n2",
      "text": "put in the new n",
      "x": 180,
      "y": 160,
      "w": 320,
      "h": 42,
      "kind": "step"
     },
     {
      "id": "n3",
      "text": "compare the real times",
      "x": 180,
      "y": 226,
      "w": 320,
      "h": 42,
      "kind": "end"
     }
    ],
    "edges": [
     [
      "n0",
      "n1"
     ],
     [
      "n1",
      "n2"
     ],
     [
      "n2",
      "n3"
     ]
    ]
   },
   {
    "t": "table",
    "title": "How to answer",
    "head": [
     "Step",
     "Do this"
    ],
    "rows": [
     [
      "1",
      "Write the formula for each program with its constant."
     ],
     [
      "2",
      "Find the constant from the one measurement given."
     ],
     [
      "3",
      "Put in the asked value of $n$, keeping the same time unit."
     ],
     [
      "4",
      "Compare the numbers, not the Big O names."
     ]
    ]
   },
   {
    "t": "ex",
    "level": "tricky",
    "title": "The worse Big O wins",
    "problem": "Program A takes $100n$ steps and program B takes $2n^2$ steps. Which is faster at $n=10$, and where do they tie?",
    "asked": "A winner and a crossover size.",
    "idea": "Put the numbers in, then set the two formulas equal.",
    "steps": [
     "At $n=10$: A needs $1000$ steps and B needs $200$.",
     "Set $2n^2=100n$.",
     "For $n>0$ this gives $n=50$.",
     "Above $50$, A is faster."
    ],
    "answer": "B is faster at $n=10$; they tie at $n=50$.",
    "mistake": "Choosing A only because $n$ grows more slowly than $n^2$."
   },
   {
    "t": "co",
    "kind": "tip",
    "title": "Check your answer in ten seconds",
    "text": "Doubling $n$ multiplies the time by 2 for $n$, by 4 for $n^2$ and by 8 for $n^3$."
   }
  ]
 ],
 "hierarchy": [
  {
   "t": "co",
   "kind": "analogy",
   "title": "Desk, shelf and warehouse",
   "text": "Your hand holds a few things instantly, the desk holds more, a shelf more still, and a warehouse almost everything but takes a trip. Computer memory is arranged the same way: nearer means faster, smaller and costlier per byte."
  },
  [
   {
    "t": "flow",
    "caption": "Faster and smaller at the top",
    "W": 360,
    "H": 320,
    "alt": "Faster and smaller at the top: register: fastest, smallest, then cache (SRAM), then main memory (DRAM), then SSD, then hard disk: slowest, largest",
    "nodes": [
     {
      "id": "n0",
      "text": "register: fastest, smallest",
      "x": 180,
      "y": 28,
      "w": 320,
      "h": 42,
      "kind": "start"
     },
     {
      "id": "n1",
      "text": "cache (SRAM)",
      "x": 180,
      "y": 94,
      "w": 320,
      "h": 42,
      "kind": "step"
     },
     {
      "id": "n2",
      "text": "main memory (DRAM)",
      "x": 180,
      "y": 160,
      "w": 320,
      "h": 42,
      "kind": "step"
     },
     {
      "id": "n3",
      "text": "SSD",
      "x": 180,
      "y": 226,
      "w": 320,
      "h": 42,
      "kind": "step"
     },
     {
      "id": "n4",
      "text": "hard disk: slowest, largest",
      "x": 180,
      "y": 292,
      "w": 320,
      "h": 42,
      "kind": "end"
     }
    ],
    "edges": [
     [
      "n0",
      "n1"
     ],
     [
      "n1",
      "n2"
     ],
     [
      "n2",
      "n3"
     ],
     [
      "n3",
      "n4"
     ]
    ]
   },
   {
    "t": "table",
    "title": "How to answer",
    "head": [
     "Step",
     "Do this"
    ],
    "rows": [
     [
      "1",
      "Change RPM to revolutions per second by dividing by 60."
     ],
     [
      "2",
      "One turn takes the inverse of that number in seconds."
     ],
     [
      "3",
      "Multiply bits per turn by turns per second for throughput."
     ],
     [
      "4",
      "Divide by 8 only if bytes are asked."
     ]
    ]
   },
   {
    "t": "ex",
    "level": "tricky",
    "title": "From spin speed to megabytes",
    "problem": "A disk spins at $6000$ RPM and $1.2$ Mbit pass the head per turn. Give the throughput in MB/s and the worst and average rotational delay.",
    "asked": "Three numbers.",
    "idea": "Turns per second first.",
    "steps": [
     "$6000/60=100$ turns per second.",
     "$1.2\\times100=120$ Mbit/s.",
     "$120/8=15$ MB/s.",
     "One turn is $10$ ms, so the worst delay is $10$ ms and the average is $5$ ms."
    ],
    "answer": "$15$ MB/s, worst $10$ ms, average $5$ ms.",
    "mistake": "Answering 120 MB/s, which confuses bits with bytes."
   },
   {
    "t": "co",
    "kind": "tip",
    "title": "Check your answer in ten seconds",
    "text": "The average rotational delay is always half of the worst one."
   }
  ]
 ],
 "dram": [
  {
   "t": "co",
   "kind": "analogy",
   "title": "Lanes on a road",
   "text": "The bus width is how many people sit in each car, the clock is how often cars leave, DDR sends two cars per tick, and each channel is another lane. Bandwidth multiplies all four."
  },
  [
   {
    "t": "table",
    "title": "How to answer",
    "head": [
     "Step",
     "Do this"
    ],
    "rows": [
     [
      "1",
      "Turn the bus width into bytes: bits divided by 8."
     ],
     [
      "2",
      "Decide whether the number given is a clock or a count of transfers."
     ],
     [
      "3",
      "Multiply by 2 for DDR only when a clock is given."
     ],
     [
      "4",
      "Multiply by the number of channels."
     ]
    ]
   },
   {
    "t": "ex",
    "level": "tricky",
    "title": "Name, channels and time",
    "problem": "Two channels of DDR4-2400, each 64 bits wide. How long does it take to read $19.2$ GB at peak?",
    "asked": "A time in seconds.",
    "idea": "2400 already counts transfers.",
    "steps": [
     "One transfer moves $64/8=8$ bytes.",
     "One channel: $2400\\times10^6\\times8=19.2$ GB/s.",
     "Two channels: $38.4$ GB/s.",
     "Time $=19.2/38.4=0.5$ s."
    ],
    "answer": "$0.5$ s",
    "mistake": "Multiplying by 2 again for DDR."
   },
   {
    "t": "co",
    "kind": "tip",
    "title": "Check your answer in ten seconds",
    "text": "A 64-bit channel moves 8 bytes per transfer, so multiply the million-transfers number by 8 to get MB/s."
   }
  ]
 ],
 "latency": [
  {
   "t": "co",
   "kind": "analogy",
   "title": "A delivery lorry",
   "text": "Propagation is the time the lorry spends on the road. Transmission is the time spent loading the boxes onto it. A faster loading dock does not shorten the road."
  },
  [
   {
    "t": "flow",
    "caption": "Where the time goes",
    "W": 360,
    "H": 320,
    "alt": "Where the time goes: push the request onto the link, then travel to the server, then server processes, then push the reply onto the link, then reply travels back",
    "nodes": [
     {
      "id": "n0",
      "text": "push the request onto the link",
      "x": 180,
      "y": 28,
      "w": 320,
      "h": 42,
      "kind": "start"
     },
     {
      "id": "n1",
      "text": "travel to the server",
      "x": 180,
      "y": 94,
      "w": 320,
      "h": 42,
      "kind": "step"
     },
     {
      "id": "n2",
      "text": "server processes",
      "x": 180,
      "y": 160,
      "w": 320,
      "h": 42,
      "kind": "step"
     },
     {
      "id": "n3",
      "text": "push the reply onto the link",
      "x": 180,
      "y": 226,
      "w": 320,
      "h": 42,
      "kind": "step"
     },
     {
      "id": "n4",
      "text": "reply travels back",
      "x": 180,
      "y": 292,
      "w": 320,
      "h": 42,
      "kind": "end"
     }
    ],
    "edges": [
     [
      "n0",
      "n1"
     ],
     [
      "n1",
      "n2"
     ],
     [
      "n2",
      "n3"
     ],
     [
      "n3",
      "n4"
     ]
    ]
   },
   {
    "t": "table",
    "title": "How to answer",
    "head": [
     "Step",
     "Do this"
    ],
    "rows": [
     [
      "1",
      "Change distance to metres."
     ],
     [
      "2",
      "Divide by the signal speed for each direction separately."
     ],
     [
      "3",
      "If a size and bandwidth are given, add size in bits divided by bits per second."
     ],
     [
      "4",
      "Add processing time and convert to the asked unit."
     ]
    ]
   },
   {
    "t": "ex",
    "level": "tricky",
    "title": "All three delays together",
    "problem": "A request travels $1500$ km by cable, the server works for $5$ ms, and a $2$ MB reply returns over the same cable on a $16$ Mbps link. Ignore the size of the request. Total time?",
    "asked": "One time.",
    "idea": "Add propagation both ways, processing and transmission.",
    "steps": [
     "One way: $1.5\\times10^6/(2\\times10^8)=7.5$ ms.",
     "Both ways: $15$ ms.",
     "Transmission: $2\\times8\\times10^6/(16\\times10^6)=1$ s.",
     "Total $=0.015+0.005+1=1.02$ s."
    ],
    "answer": "$1.02$ s",
    "mistake": "Forgetting to change megabytes into bits."
   },
   {
    "t": "co",
    "kind": "tip",
    "title": "Check your answer in ten seconds",
    "text": "For a large file on a slow link the answer should be close to size divided by bandwidth."
   }
  ]
 ]
});

/* Rebuilt lessons: every systems lesson, each as one step-by-step explanation.
   A number stands for an existing block of that lesson, so nothing already written is lost. */
(function(L){APP.topics["sys-perf"].sections.forEach(function(s){var plan=L[s.id];if(!plan)return;var old=s.core;
 if(old.length!==plan[1])throw new Error("lesson "+s.id+" changed: "+old.length+" blocks");
 s.core=plan[0].map(function(x){return typeof x==="number"?old[x]:x})})})({
 "units": [
  [
   {
    "t": "p",
    "text": "**The question this lesson answers.** Why do two students with the same method get answers that differ by a factor of 8?"
   },
   0,
   {
    "t": "p",
    "text": "**Why it works this way.** Storage is counted in bytes and links are quoted in bits. A formula is only right when both sides use the same unit."
   },
   1,
   2,
   3,
   4,
   5,
   6,
   7,
   {
    "t": "co",
    "kind": "remember",
    "title": "Memory line",
    "text": "**Small b is bits, capital B is bytes; convert first.**"
   },
   {
    "t": "table",
    "title": "Method for any exam question",
    "head": [
     "Step",
     "Do this"
    ],
    "rows": [
     [
      "1",
      "Write each number with its unit."
     ],
     [
      "2",
      "Convert to one unit."
     ],
     [
      "3",
      "Compute."
     ],
     [
      "4",
      "Convert to the unit asked."
     ]
    ]
   },
   {
    "t": "handTrace",
    "title": "Your turn",
    "prompt": "Convert.",
    "cols": [
     "case",
     "your answer"
    ],
    "given": [
     [
      "bits in 3 bytes",
      "?"
     ],
     [
      "bytes in 32 bits",
      "?"
     ]
    ],
    "blanks": [
     [
      0,
      1
     ],
     [
      1,
      1
     ]
    ],
    "key": [
     "24",
     "4"
    ]
   }
  ],
  8
 ],
 "encoding": [
  [
   {
    "t": "p",
    "text": "**The question this lesson answers.** How few bits can store each character of a message, and how big is the whole message?"
   },
   0,
   {
    "t": "p",
    "text": "**Why it works this way.** With k bits there are 2 to the power k different patterns, so you need the smallest k whose patterns cover every symbol."
   },
   {
    "t": "player",
    "title": "26 letters and a space, 1000 characters",
    "frames": [
     {
      "state": {
       "out": "symbols: 26 + 1 = 27"
      },
      "caption": "The space counts."
     },
     {
      "state": {
       "out": "symbols: 26 + 1 = 27\n2^4 = 16 < 27 <= 32 = 2^5"
      },
      "caption": "Four bits are too few."
     },
     {
      "state": {
       "out": "symbols: 26 + 1 = 27\n2^4 = 16 < 27 <= 32 = 2^5\nbits per symbol: 5"
      },
      "caption": "So five bits each."
     },
     {
      "state": {
       "out": "symbols: 26 + 1 = 27\n2^4 = 16 < 27 <= 32 = 2^5\nbits per symbol: 5\nsize: 1000 x 5 = 5000 bits = 625 bytes"
      },
      "caption": "Multiply, then divide by 8."
     }
    ]
   },
   1,
   2,
   3,
   4,
   5,
   6,
   7,
   8,
   {
    "t": "co",
    "kind": "remember",
    "title": "Memory line",
    "text": "**Count symbols, round the log up, multiply by length.**"
   },
   {
    "t": "table",
    "title": "Method for any exam question",
    "head": [
     "Step",
     "Do this"
    ],
    "rows": [
     [
      "1",
      "Count the different symbols, including the space."
     ],
     [
      "2",
      "Take the smallest power of two that is not smaller."
     ],
     [
      "3",
      "Multiply by the number of characters."
     ],
     [
      "4",
      "Convert bits to bytes if asked."
     ]
    ]
   },
   {
    "t": "handTrace",
    "title": "Your turn",
    "prompt": "Bits per symbol.",
    "cols": [
     "case",
     "your answer"
    ],
    "given": [
     [
      "for 8 symbols",
      "?"
     ],
     [
      "for 9 symbols",
      "?"
     ]
    ],
    "blanks": [
     [
      0,
      1
     ],
     [
      1,
      1
     ]
    ],
    "key": [
     "3",
     "4"
    ]
   }
  ],
  9
 ],
 "complexity": [
  [
   {
    "t": "p",
    "text": "**The question this lesson answers.** One measurement is given. How do you predict the time for a much larger input?"
   },
   0,
   1,
   {
    "t": "p",
    "text": "**Why it works this way.** The formula tells how time grows with n, and the single measurement fixes the constant in front."
   },
   2,
   3,
   4,
   5,
   6,
   7,
   8,
   9,
   10,
   11,
   12,
   {
    "t": "co",
    "kind": "remember",
    "title": "Memory line",
    "text": "**Scale by the ratio of the formula.**"
   },
   {
    "t": "handTrace",
    "title": "Your turn",
    "prompt": "Time multiplier when n doubles.",
    "cols": [
     "case",
     "your answer"
    ],
    "given": [
     [
      "n",
      "?"
     ],
     [
      "n squared",
      "?"
     ]
    ],
    "blanks": [
     [
      0,
      1
     ],
     [
      1,
      1
     ]
    ],
    "key": [
     "2",
     "4"
    ]
   }
  ],
  13
 ],
 "hierarchy": [
  [
   {
    "t": "p",
    "text": "**The question this lesson answers.** Why does a computer use several kinds of memory instead of only the fastest?"
   },
   0,
   1,
   {
    "t": "p",
    "text": "**Why it works this way.** Fast memory is expensive for each byte, so a little fast memory keeps what is used often and a lot of slow memory keeps the rest."
   },
   2,
   3,
   4,
   5,
   6,
   7,
   8,
   9,
   10,
   11,
   12,
   13,
   {
    "t": "co",
    "kind": "remember",
    "title": "Memory line",
    "text": "**Nearer is faster, smaller and dearer.**"
   },
   {
    "t": "handTrace",
    "title": "Your turn",
    "prompt": "Answer faster or slower.",
    "cols": [
     "case",
     "your answer"
    ],
    "given": [
     [
      "SSD compared with HDD",
      "?"
     ],
     [
      "DRAM compared with cache",
      "?"
     ]
    ],
    "blanks": [
     [
      0,
      1
     ],
     [
      1,
      1
     ]
    ],
    "key": [
     "faster",
     "slower"
    ]
   }
  ],
  14
 ],
 "dram": [
  [
   {
    "t": "p",
    "text": "**The question this lesson answers.** Where do the factors in the bandwidth formula come from?"
   },
   0,
   1,
   {
    "t": "p",
    "text": "**Why it works this way.** Each transfer carries a fixed number of bytes. Counting transfers each second and the number of parallel paths gives the bytes each second."
   },
   2,
   3,
   4,
   5,
   6,
   7,
   8,
   9,
   10,
   11,
   12,
   {
    "t": "co",
    "kind": "remember",
    "title": "Memory line",
    "text": "**Width, clock, transfers per clock, channels.**"
   },
   {
    "t": "table",
    "title": "Method for any exam question",
    "head": [
     "Step",
     "Do this"
    ],
    "rows": [
     [
      "1",
      "Bytes per transfer."
     ],
     [
      "2",
      "Transfers per second."
     ],
     [
      "3",
      "Multiply by the channels."
     ],
     [
      "4",
      "Convert to GB/s."
     ]
    ]
   },
   {"t":"handTrace","title":"Your turn","prompt":"GB/s for a 64-bit bus.","cols":["case","your answer"],"given":[["1.6 GHz, single transfer","?"],["1.6 GHz, DDR","?"]],"blanks":[[0,1],[1,1]],"key":["12.8","25.6"]}
  ],
  13
 ],
 "latency": [
  [
   {
    "t": "p",
    "text": "**The question this lesson answers.** A message goes to a server and back. Which delays add up?"
   },
   0,
   1,
   {
    "t": "p",
    "text": "**Why it works this way.** A signal cannot travel faster than its medium allows, so distance costs time even for one bit; the server then adds its own work."
   },
   2,
   3,
   4,
   5,
   6,
   7,
   8,
   9,
   10,
   11,
   {
    "t": "co",
    "kind": "remember",
    "title": "Memory line",
    "text": "**Out, work, back.**"
   },
   {
    "t": "table",
    "title": "Method for any exam question",
    "head": [
     "Step",
     "Do this"
    ],
    "rows": [
     [
      "1",
      "Convert distance to metres."
     ],
     [
      "2",
      "Time each direction with its own speed."
     ],
     [
      "3",
      "Add processing time."
     ],
     [
      "4",
      "State the unit."
     ]
    ]
   },
   {
    "t": "handTrace",
    "title": "Your turn",
    "prompt": "Time in ms for 2000 km of cable.",
    "cols": [
     "case",
     "your answer"
    ],
    "given": [
     [
      "one way",
      "?"
     ],
     [
      "there and back",
      "?"
     ]
    ],
    "blanks": [
     [
      0,
      1
     ],
     [
      1,
      1
     ]
    ],
    "key": [
     "10",
     "20"
    ]
   }
  ],
  12
 ],
 "capacity": [
  [
   {
    "t": "p",
    "text": "**The question this lesson answers.** A server has several limits. Which one decides how many requests it can serve?"
   },
   0,
   {
    "t": "p",
    "text": "**Why it works this way.** Every request needs a share of each resource, and the resource that runs out first stops all further requests."
   },
   {
    "t": "player",
    "title": "100 Mbit/s link, 50 KB replies, CPU limit 400",
    "frames": [
     {
      "state": {
       "out": "reply: 50 000 x 8 = 400 000 bits"
      },
      "caption": "Bytes become bits."
     },
     {
      "state": {
       "out": "reply: 50 000 x 8 = 400 000 bits\nnetwork: 100 000 000 / 400 000 = 250 per s"
      },
      "caption": "The link's limit."
     },
     {
      "state": {
       "out": "reply: 50 000 x 8 = 400 000 bits\nnetwork: 100 000 000 / 400 000 = 250 per s\nCPU: 400 per s"
      },
      "caption": "The other limit."
     },
     {
      "state": {
       "out": "reply: 50 000 x 8 = 400 000 bits\nnetwork: 100 000 000 / 400 000 = 250 per s\nCPU: 400 per s\nanswer: 250 per s"
      },
      "caption": "The smaller one decides."
     }
    ]
   },
   1,
   2,
   3,
   4,
   5,
   6,
   7,
   8,
   {
    "t": "co",
    "kind": "remember",
    "title": "Memory line",
    "text": "**The smallest limit wins.**"
   },
   {
    "t": "table",
    "title": "Method for any exam question",
    "head": [
     "Step",
     "Do this"
    ],
    "rows": [
     [
      "1",
      "Compute the limit from each resource."
     ],
     [
      "2",
      "Use matching units."
     ],
     [
      "3",
      "Take the smallest."
     ],
     [
      "4",
      "Compare it with the peak demand."
     ]
    ]
   },
   {
    "t": "handTrace",
    "title": "Your turn",
    "prompt": "Requests per second.",
    "cols": [
     "case",
     "your answer"
    ],
    "given": [
     [
      "network allows 250, CPU allows 400",
      "?"
     ],
     [
      "network allows 900, CPU allows 400",
      "?"
     ]
    ],
    "blanks": [
     [
      0,
      1
     ],
     [
      1,
      1
     ]
    ],
    "key": [
     "250",
     "400"
    ]
   }
  ],
  9
 ]
});

/* One more trap per lesson: a tricky worked example before the memory line. */
(function(E){APP.topics["sys-perf"].sections.forEach(function(s){var x=E[s.id];if(!x)return;var at=s.core.findIndex(function(b){return b.title==="Memory line"});
 s.core.splice(at<0?s.core.length:at,0,x)})})({
 "units": {
  "t": "ex",
  "level": "tricky",
  "title": "Megabits and megabytes",
  "problem": "How long does a 10 MB file take over a 40 Mbps link, ignoring everything else? Use decimal units.",
  "asked": "Seconds.",
  "idea": "Convert bytes to bits first.",
  "steps": [
   "$10$ MB is $80$ Mbit.",
   "$80/40=2$ s."
  ],
  "answer": "$2$ s",
  "mistake": "Dividing 10 by 40 and answering 0.25 s."
 },
 "encoding": {
  "t": "ex",
  "level": "tricky",
  "title": "Ten digits",
  "problem": "A message of 200 characters uses only the digits 0 to 9, each stored in the fewest equal number of bits. How many bytes?",
  "asked": "Bytes.",
  "idea": "Round the number of bits per symbol up.",
  "steps": [
   "Three bits give only 8 patterns.",
   "Four bits are needed.",
   "$200\\times4=800$ bits $=100$ bytes."
  ],
  "answer": "$100$ bytes",
  "mistake": "Using 3.32 bits per symbol."
 },
 "capacity": {"t":"ex","level":"tricky","title":"The fast link is not the limit","problem":"A link carries 4 Gbit/s, each reply is 2 MB, and the CPU can serve 100 requests per second.","asked":"How many does the link allow, and what is the capacity?","idea":"Compute every limit and keep the smallest.","steps":["A reply is 16 Mbit.","The link allows $4000/16 = 250$ per second.","The CPU allows 100."],"answer":"Link 250, capacity 100 requests per second.","mistake":"Stopping at the network limit."}
});

/* One method table per lesson. */
(function(ids){APP.topics["sys-perf"].sections.forEach(function(s){if(ids.indexOf(s.id)<0)return;
 if(!s.core.some(function(b){return b.title==="How to answer"}))return;
 s.core=s.core.filter(function(b){return b.title!=="Method for any exam question"})})})(["dram", "latency"]);

/* Tips and tricks boxes. */
(function(T){APP.topics["sys-perf"].sections.forEach(function(s){if(!T[s.id])return;
  var at=s.core.findIndex(function(b){return b.title==="Memory line"||(b.t==="co"&&b.kind==="remember")});if(at<0)at=s.core.length;
  s.core.splice(at,0,T[s.id])})})({
 "encoding": {
  "t": "co",
  "kind": "tip",
  "title": "Tips and tricks",
  "text": "- Learn the jumps: up to 32 symbols need 5 bits, up to 64 need 6, up to 128 need 7.\n- Count the space and punctuation if the question lists them.\n- Convert to bytes only at the end, by dividing bits by 8."
 },
 "capacity": {
  "t": "co",
  "kind": "tip",
  "title": "Tips and tricks",
  "text": "- Write the unit beside every number and cancel units as you multiply.\n- Compute every limit separately, then take the smallest.\n- 1 ms is $10^{-3}$ s: convert before dividing."
 }
});

/* Everyday pictures for the idea. */
(function(A){APP.topics["sys-perf"].sections.forEach(function(s){if(A[s.id])s.core.splice(1,0,A[s.id])})})({
 "encoding": {
  "t": "co",
  "kind": "analogy",
  "title": "Picture it",
  "text": "Numbering lockers with light switches: each extra switch doubles how many lockers you can name."
 },
 "capacity": {
  "t": "co",
  "kind": "analogy",
  "title": "Picture it",
  "text": "A queue through several doors: the narrowest door sets how many people get through each second."
 }
});

/* A diagram for each lesson that had none. */
(function(F){APP.topics["sys-perf"].sections.forEach(function(s){if(F[s.id])s.core.splice(2,0,F[s.id])})})({
 "units": {
  "t": "flow",
  "caption": "Keeping units straight",
  "W": 360,
  "H": 254,
  "alt": "Keeping units straight: write every number with its unit, then bytes times 8 gives bits, then convert ms to seconds, then cancel units, then calculate",
  "nodes": [
   {
    "id": "n0",
    "text": "write every number with its unit",
    "x": 180,
    "y": 28,
    "w": 320,
    "h": 42,
    "kind": "start"
   },
   {
    "id": "n1",
    "text": "bytes times 8 gives bits",
    "x": 180,
    "y": 94,
    "w": 320,
    "h": 42,
    "kind": "step"
   },
   {
    "id": "n2",
    "text": "convert ms to seconds",
    "x": 180,
    "y": 160,
    "w": 320,
    "h": 42,
    "kind": "step"
   },
   {
    "id": "n3",
    "text": "cancel units, then calculate",
    "x": 180,
    "y": 226,
    "w": 320,
    "h": 42,
    "kind": "end"
   }
  ],
  "edges": [
   [
    "n0",
    "n1"
   ],
   [
    "n1",
    "n2"
   ],
   [
    "n2",
    "n3"
   ]
  ]
 }
});

/* Teaching order: definitions before the examples that use them, easier examples first, and links to foundations. */
(function(t){
var sec=function(id){return t.sections.find(function(s){return s.id===id})};
var P={"latency":[16,[0,1,2,11,12,3,4,5,6,7,8,9,10,13,14,15]],"dram":[17,[0,1,2,3,4,13,14,5,6,7,8,9,10,11,12,15,16]]};
Object.keys(P).forEach(function(id){var s=sec(id),old=s.core;if(old.length!==P[id][0])throw new Error("lesson "+id+" changed: "+old.length+" blocks");s.core=P[id][1].map(function(i){return old[i]})});
})(APP.topics["sys-perf"]);
