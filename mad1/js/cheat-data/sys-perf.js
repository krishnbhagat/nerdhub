/* Cheat sheet cards for System Performance, Hardware and Encoding. Format: see js/cheat-data/flask-core.js. */
(function () {
  "use strict";
  var R = String.raw;
  window.CHEATDATA = window.CHEATDATA || {};
  function box(x, y, w, cls, label) {
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="30" rx="7" class="' + cls + '"/><text x="' + (x + w / 2) + '" y="' + (y + 19.5) + '" text-anchor="middle">' + label + "</text>";
  }
  var ARROW = function (id) { return '<defs><marker id="' + id + '" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L8 4L0 8z" class="s-fill"/></marker></defs>'; };

  var NECK = '<svg viewBox="0 0 320 128" role="img" aria-label="A server answers no faster than its slowest part: here the app makes 100 pages a second while the link could carry 125">' + ARROW("cs-s1")
    + box(4, 20, 112, "s-bad", "app: 100/s") + box(204, 20, 112, "s-box", "link: 125/s")
    + '<path d="M60 52L126 89M260 52L194 89" class="s-line" marker-end="url(#cs-s1)"/>' + box(65, 92, 190, "s-ok", "server: min = 100/s")
    + '<text x="60" y="14" text-anchor="middle" class="s-mut">make pages</text><text x="260" y="14" text-anchor="middle" class="s-mut">send them</text></svg>';

  var LEGS = '<svg viewBox="0 0 320 132" role="img" aria-label="Total wait is the trip there, the server delay, and the trip back">' + ARROW("cs-s2")
    + box(4, 4, 74, "s-box", "client") + box(242, 4, 74, "s-box", "server")
    + '<path d="M40 36V128M278 36V128" class="s-dash"/>'
    + '<path d="M40 56H275" class="s-line" marker-end="url(#cs-s2)"/><text x="159" y="51" text-anchor="middle">cable: 15 ms</text>'
    + '<path d="M278 60V90" class="s-hotline"/><text x="272" y="80" text-anchor="end">delay: 30 ms</text>'
    + '<path d="M278 106H43" class="s-okline" marker-end="url(#cs-s2)"/><text x="159" y="101" text-anchor="middle">air: 10 ms</text>'
    + "</svg>";

  window.CHEATDATA["sys-perf"] = {
    lookup: [
      ["\"requests per second\", cores, RAM, Mbps", "smaller of app rate and link rate", "sys-capacity"],
      ["\"memory bandwidth\", DDR, dual channel", "bytes × clock × 2 × channels", "sys-dram"],
      ["\"minimum encoding\", \"size of the document\"", "bits per symbol = ⌈log₂ of distinct symbols⌉", "sys-bits"],
      ["RPM, \"megabits per revolution\", \"maximum delay\"", "revolutions per second = RPM ÷ 60", "sys-disk"],
      ["`0.001n`, `n log n`, \"time to process records\"", "multiply the old time by f(new) ÷ f(old)", "sys-growth"],
      ["km, cable or air, \"how long will the client wait\"", "each leg = distance ÷ speed, then add", "sys-delay"],
      ["\"highest latency\", \"lowest density\", memory hierarchy", "register → SRAM → DRAM → SSD → HDD", "sys-memory"]
    ],
    cards: [
      {
        id: "sys-capacity", wide: true, concept: ["server-capacity"], title: "How many requests can it serve?",
        idea: "A server is a chain: it can go no faster than its slowest link.",
        spot: ["\"maximum number of requests per second\"", "\"minimum RAM required\"", "network in Mbps, response in KB"],
        tex: [R`\text{net}=\frac{\text{link bits/s}}{8B}`, R`\text{RPS}=\min(\text{app},\,\text{net})`, R`\text{RAM}=\text{users}\times m`],
        keys: [["$B$", "response size in bytes"], ["$m$", "memory per user; use **peak** users"], ["`Mbps`", "mega**bits** per second: 10⁶ bits/s"], ["`KB`", "kilo**bytes**: 1000 bytes unless told otherwise"], ["cores, RAM", "often unused decoys when the app rate is given"]],
        ex: {
          run: "py", head: ["Case", "Result"],
          code: "link = 500e6      # 500 Mbps\nbits = 500e3 * 8  # 500 KB\napp = 100         # per second",
          steps: [["link / bits", "125.0"], ["min(app, link / bits)", "100"], ["int(5e6 / (10e3 * 8))", "62"], ["1900 * 3 / 1000   # TB of RAM", "5.7"], ["1.5e6 * 4e3 / 1e9   # GB", "6.0"]]
        },
        claims: [["min(500, 1e9 / (100e3 * 8))", "500"]],
        svg: NECK,
        trick: "Compute both limits in requests per second, then take the smaller. Round **down**.",
        trap: "Dividing Mbps by KB without the `× 8` is wrong by a factor of 8. For RAM use the **peak** of the graph."
      },
      {
        id: "sys-dram", concept: ["dram-bandwidth"], title: "DRAM bandwidth",
        idea: "Each clock tick moves one bus-width of data, twice for DDR, once per channel.",
        spot: ["\"bus width of 64 bits\"", "\"DDR\"", "\"dual channel\""],
        tex: [R`BW=\frac{w}{8}\times f\times 2\times c`],
        keys: [["$w$", "bus width in bits"], ["$f$", "clock in hertz: 400 MHz = 400×10⁶"], ["2", "double data rate"], ["$c$", "channels: 1 single, 2 dual"]],
        ex: {
          run: "py", head: ["Case", "GB per second"], code: "def bw(w, f, c):\n    return w / 8 * f * 2 * c / 1e9",
          steps: [["bw(64, 400e6, 2)", "12.8"], ["bw(64, 800e6, 2)", "25.6"], ["bw(64, 1e9, 1)", "16.0"]]
        },
        trick: "For a 64-bit bus: `GB/s = 16 × GHz × channels`.",
        trap: "Read whether the question says dual channel. Leaving it out halves the answer."
      },
      {
        id: "sys-bits", concept: ["bit-encoding"], title: "Bits for a document",
        idea: "To give every symbol its own code you need enough bits to count all of them.",
        spot: ["\"minimum encoding\"", "\"character set\"", "\"by how many bits will it increase\""],
        tex: [R`b=\lceil\log_2 k\rceil`, R`\text{size}=b\times N`],
        keys: [["$k$", "**distinct** symbols, the space included"], ["$N$", "characters in the document, spaces included"], ["$\\lceil\\ \\rceil$", "round up"]],
        ex: {
          run: "py", head: ["Expression", "Result"],
          code: "from math import ceil, log2\ns = 'sphinx of black quartz judge my vow'",
          steps: [["len(set(s))", "27"], ["len(s)", "35"], ["ceil(log2(len(set(s)))) * len(s)", "175"], ["(ceil(log2(8 + 5)) - ceil(log2(8))) * 2000", "2000"]]
        },
        tables: [{ cap: "Bits needed", head: ["Symbols", "Bits"], rows: [["3 to 4", "2"], ["5 to 8", "3"], ["9 to 16", "4"], ["17 to 32", "5"]] }],
        claims: [["[ceil(log2(k)) for k in (3, 4, 5, 8, 9, 16, 17, 32)]", "[2, 2, 3, 3, 4, 4, 5, 5]"]],
        trick: "A sentence with all 26 letters and spaces has 27 symbols, so 5 bits each.",
        trap: "Forgetting the space as a symbol, or as a character in the length."
      },
      {
        id: "sys-disk", concept: ["disk-rotation"], title: "Spinning disks",
        idea: "Data passes under the head only as fast as the platter turns.",
        spot: ["\"RPM\"", "\"bits per revolution\"", "\"maximum delay before data transfer\""],
        tex: [R`\text{rate}=\frac{\text{RPM}}{60}\times D`, R`\text{worst delay}=\frac{60}{\text{RPM}}\,\text{s}`],
        keys: [["$D$", "data in one turn"], ["RPM", "turns per **minute**"], ["worst delay", "one full turn"], ["`MB` vs `Mb`", "byte vs bit: ×8"]],
        ex: {
          run: "py", head: ["Case", "Result"], code: "",
          steps: [["36000 / 600 * 60   # RPM", "3600.0"], ["round(180 * 8 / 4.8 * 60)   # RPM", "18000"], ["60 / 6000 * 1000   # ms", "10.0"]]
        },
        trick: "Find turns per second first, then multiply by 60 for RPM.",
        trap: "180 MB/s against 4.8 Mega**bits** per turn: convert to bits before dividing."
      },
      {
        id: "sys-growth", concept: ["growth-fit"], title: "Scaling a running time",
        idea: "If you know the shape of the cost, one measurement predicts every other size.",
        spot: ["\"complexity O(n log n)\"", "\"which package should be chosen\"", "\"time to process 10⁸ items\""],
        tex: [R`T(n_2)=T(n_1)\times\frac{f(n_2)}{f(n_1)}`],
        keys: [["$f(n)$", "the shape: $n$, $n^2$, $n\\log n$, $\\sqrt{n}$"], ["10× the data", "$n$: 10×, $n^2$: 100×"], ["choose", "put the real $n$ into both formulas"]],
        ex: {
          run: "py", head: ["Case", "Milliseconds"], code: "from math import log10, sqrt",
          steps: [["0.001 * 10**8", "100000.0"], ["500 * sqrt(10**8)", "5000000.0"], ["round(420 * (1e8 * log10(1e8)) / (1e7 * log10(1e7)))", "4800"], ["350 * (1e8 / 1e7) ** 2", "35000.0"]]
        },
        trick: "For $n\\log_{10} n$, going from $10^7$ to $10^8$ multiplies by $10\\times 8/7$.",
        trap: "A smaller big-O is not always faster at the given size. Substitute. In one past paper no option is fully correct: A takes 4800 ms, B 35000 ms."
      },
      {
        id: "sys-delay", concept: ["propagation-delay"], title: "Propagation delay",
        idea: "A signal needs distance ÷ speed to arrive, in each direction, plus any waiting.",
        spot: ["\"located 3000 km from the server\"", "\"speed on cable / in air\"", "\"how long will the client wait\""],
        tex: [R`t=\frac{d}{v_{\text{go}}}+t_{\text{server}}+\frac{d}{v_{\text{back}}}`],
        keys: [["$d$", "metres: 3000 km = 3×10⁶ m"], ["$v$", "may differ in each direction"], ["answer", "convert seconds to ms: ×1000"]],
        ex: {
          run: "py", head: ["Leg", "Milliseconds"], code: "d = 3000e3\ngo = d / 2e8 * 1000      # cable\nback = d / 3e8 * 1000    # air",
          steps: [["go", "15.0"], ["back", "10.0"], ["go + 30 + back", "55.0"]]
        },
        svg: LEGS,
        trick: "3000 km at 2×10⁸ m/s is 15 ms; at 3×10⁸ m/s it is 10 ms.",
        trap: "Doubling one leg when the return uses a different medium."
      },
      {
        id: "sys-memory", concept: ["memory-hierarchy"], title: "Memory hierarchy",
        idea: "The nearer a store is to the processor, the faster, smaller and costlier per byte it is.",
        spot: ["\"highest latency\"", "\"lowest density\"", "\"lowest throughput\""],
        keys: [["latency", "wait before data starts"], ["throughput", "data per second"], ["density", "bytes packed per unit area"]],
        ex: {
          concept: true, head: ["Property", "Store"],
          steps: [["Highest latency", "HDD"], ["Lowest density", "register"], ["Lowest throughput", "HDD"], ["Lowest latency", "register"]]
        },
        tables: [{ cap: "Top is fastest and smallest", head: ["Store", "Speed", "Size"], rows: [["register", "fastest", "bytes"], ["SRAM (cache)", "↓", "megabytes"], ["DRAM (main memory)", "↓", "gigabytes"], ["SSD", "↓", "larger"], ["HDD", "slowest", "largest"]] }],
        trick: "Write the five in order once; every property reads off one end or the other.",
        trap: "Highest latency and lowest throughput are both the HDD, so an option may repeat a letter."
      }
    ]
  };
})();
