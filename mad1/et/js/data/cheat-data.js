/* Cheat sheet for MAD 1 End term, written by hand; emit leaves it alone. */
(function () {
  var A = window.APP;
  A.cheat = A.cheat || {};
  A.cheat["md-web"] = {
 "lookup": [
  [
   "Who is which",
   "The starter is the client.",
   "",
   "clients-servers-and-network-styles"
  ],
  [
   "Pick a status",
   "First digit, then the case.",
   "",
   "http-messages-methods-and-status-codes"
  ],
  [
   "Split a URL",
   "Four cuts.",
   "",
   "addresses-dns-and-how-a-request-travels"
  ],
  [
   "Sort components",
   "Output, action, data.",
   "",
   "model-view-and-controller"
  ],
  [
   "Name the heuristic",
   "Find the missing information.",
   "",
   "usability-and-design-heuristics"
  ]
 ],
 "cards": [
  {
   "id": "clients-servers-and-network-styles",
   "concept": [
    "clients-servers-and-network-styles"
   ],
   "tone": 1,
   "title": "Client, server, state",
   "spot": [
    "“stateless”, “stateful”",
    "Client–server or peer to peer"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{client asks}} \\to \\htmlClass{nh-i2}{\\text{server answers}}",
   "parts": [
    [
     "$\\text{client asks}$",
     "The side that starts.",
     1
    ],
    [
     "$\\text{server answers}$",
     "The side that waits.",
     2
    ]
   ],
   "tiny": {
    "ask": "A server keeps nothing between requests. What is it called?",
    "answer": "Stateless."
   },
   "trick": "Ask who starts the exchange.",
   "trap": "A role is a program, not a machine.",
   "drill": [
    "6406531423227",
    "6406531252020",
    "6406531252001",
    "6406531231128",
    "6406531039247",
    "640653903829"
   ]
  },
  {
   "id": "http-messages-methods-and-status-codes",
   "concept": [
    "http-messages-methods-and-status-codes"
   ],
   "tone": 2,
   "title": "Methods and status codes",
   "spot": [
    "A status number",
    "GET, POST, curl, headers"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{2xx worked}} \\;\\; \\htmlClass{nh-i2}{\\text{4xx you}} \\;\\; \\htmlClass{nh-i3}{\\text{5xx server}}",
   "parts": [
    [
     "$\\text{2xx worked}$",
     "200, 201, 204.",
     1
    ],
    [
     "$\\text{4xx you}$",
     "400, 403, 404, 405.",
     2
    ],
    [
     "$\\text{5xx server}$",
     "500, 503.",
     3
    ]
   ],
   "tiny": {
    "ask": "Right address, wrong method: which code?",
    "answer": "405."
   },
   "trick": "`curl -i` shows status and headers.",
   "trap": "POST does not encrypt.",
   "drill": [
    "6406532128246",
    "6406532128223",
    "6406531852129",
    "6406531231119",
    "640653903841",
    "640653903828"
   ]
  },
  {
   "id": "addresses-dns-and-how-a-request-travels",
   "concept": [
    "addresses-dns-and-how-a-request-travels"
   ],
   "tone": 3,
   "title": "Parts of an address",
   "spot": [
    "“components of the URL”",
    "Port not written"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{scheme://host:port}} ,\\; \\htmlClass{nh-i2}{\\text{/path?query}} ,\\; \\htmlClass{nh-i3}{\\text{\\#fragment}}",
   "parts": [
    [
     "$\\text{scheme://host:port}$",
     "Whom to reach and how.",
     1
    ],
    [
     "$\\text{/path?query}$",
     "What is asked for.",
     2
    ],
    [
     "$\\text{\\#fragment}$",
     "Stays in the browser.",
     3
    ]
   ],
   "tiny": {
    "ask": "Default port of https?",
    "answer": "443."
   },
   "trick": "Cut at `://`, `/`, `?`, `#`.",
   "trap": "The fragment is never sent.",
   "drill": [
    "6406532128214",
    "640653697623",
    "640653695831",
    "640653563844",
    "640653454743",
    "640653451344"
   ]
  },
  {
   "id": "model-view-and-controller",
   "concept": [
    "model-view-and-controller"
   ],
   "tone": 4,
   "title": "Model, view, controller",
   "spot": [
    "“which is the view?”",
    "A list of components"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{view}} \\to \\htmlClass{nh-i2}{\\text{controller}} \\to \\htmlClass{nh-i3}{\\text{model}}",
   "parts": [
    [
     "$\\text{view}$",
     "What the user sees or hears.",
     1
    ],
    [
     "$\\text{controller}$",
     "Handles the action.",
     2
    ],
    [
     "$\\text{model}$",
     "Data and rules.",
     3
    ]
   ],
   "tiny": {
    "ask": "Where does a rule about the data belong?",
    "answer": "In the model."
   },
   "trick": "A view can be sound or speech.",
   "trap": "Rules kept in a page are skipped by other pages.",
   "drill": [
    "6406531404638",
    "6406531252018",
    "6406531231110",
    "640653611059",
    "640653608789",
    "640653608765"
   ]
  },
  {
   "id": "usability-and-design-heuristics",
   "concept": [
    "usability-and-design-heuristics"
   ],
   "tone": 5,
   "title": "Design heuristics",
   "spot": [
    "A Nielsen heuristic",
    "What a confused user lacks"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{show status}} \\;\\; \\htmlClass{nh-i2}{\\text{explain errors}}",
   "parts": [
    [
     "$\\text{show status}$",
     "Say what is happening.",
     1
    ],
    [
     "$\\text{explain errors}$",
     "Say what went wrong.",
     2
    ]
   ],
   "tiny": {
    "ask": "A button click gives no sign at all. Which heuristic?",
    "answer": "Visibility of system status."
   },
   "trick": "Name what the user could not know.",
   "trap": "Looks are rarely the fault.",
   "drill": [
    "6406531423231",
    "640653454776",
    "640653451377"
   ]
  }
 ]
};
  A.cheat["md-perf"] = {
 "lookup": [
  [
   "Change base",
   "Group the bits.",
   "",
   "bits-number-bases-and-text-encodings"
  ],
  [
   "How long",
   "Bits over rate.",
   "",
   "transfer-time-bandwidth-and-latency"
  ],
  [
   "Throughput",
   "Smallest limit.",
   "",
   "requests-per-second-and-round-trips"
  ],
  [
   "Pick storage",
   "How often is it read?",
   "",
   "storage-devices-and-the-memory-hierarchy"
  ],
  [
   "Speed up reads",
   "Keep a copy close.",
   "",
   "caching-replication-and-scaling"
  ]
 ],
 "cards": [
  {
   "id": "bits-number-bases-and-text-encodings",
   "concept": [
    "bits-number-bases-and-text-encodings"
   ],
   "tone": 1,
   "title": "Bases and encodings",
   "spot": [
    "Binary, octal, hex",
    "Bytes of a text"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{1 hex = 4 bits}} \\;\\; \\htmlClass{nh-i2}{\\text{1 byte = 8 bits}}",
   "parts": [
    [
     "$\\text{1 hex = 4 bits}$",
     "Group from the right.",
     1
    ],
    [
     "$\\text{1 byte = 8 bits}$",
     "An ASCII letter.",
     2
    ]
   ],
   "tiny": {
    "ask": "Binary 1111 0000 in hex?",
    "answer": "F0."
   },
   "trick": "Octal groups three bits, hex four.",
   "trap": "UTF-8 is not one byte for every character.",
   "drill": [
    "6406531252010",
    "6406531252000",
    "6406531231115",
    "640653903852",
    "640653903832",
    "640653903825"
   ]
  },
  {
   "id": "transfer-time-bandwidth-and-latency",
   "concept": [
    "transfer-time-bandwidth-and-latency"
   ],
   "tone": 2,
   "title": "Transfer time",
   "spot": [
    "Mbps with MB",
    "Distance and signal speed"
   ],
   "formula": "\\htmlClass{nh-i1}{\\frac{\\text{bits}}{\\text{bps}}} + \\htmlClass{nh-i2}{\\frac{d}{v}}",
   "parts": [
    [
     "$\\frac{\\text{bits}}{\\text{bps}}$",
     "Time to send.",
     1
    ],
    [
     "$\\frac{d}{v}$",
     "Time to travel.",
     2
    ]
   ],
   "tiny": {
    "ask": "8 Mb over 2 Mbps takes how long?",
    "answer": "4 s."
   },
   "trick": "Turn bytes into bits first.",
   "trap": "A wider link does not shorten the distance.",
   "drill": [
    "6406532128220",
    "6406532128219",
    "6406531423238",
    "6406531404634",
    "6406531252017",
    "6406531252004"
   ]
  },
  {
   "id": "requests-per-second-and-round-trips",
   "concept": [
    "requests-per-second-and-round-trips"
   ],
   "tone": 3,
   "title": "Requests per second",
   "spot": [
    "“maximum requests”",
    "Processor, memory, network limits"
   ],
   "formula": "\\htmlClass{nh-i1}{\\min(\\text{limits})}",
   "parts": [
    [
     "$\\min(\\text{limits})$",
     "The bottleneck decides.",
     1
    ]
   ],
   "tiny": {
    "ask": "Limits are 300 and 120 per second. Served?",
    "answer": "120."
   },
   "trick": "Work each limit out alone.",
   "trap": "Never add or average limits.",
   "drill": [
    "6406532128228",
    "640653903836",
    "640653903835",
    "640653902472",
    "640653816154",
    "640653815134"
   ]
  },
  {
   "id": "storage-devices-and-the-memory-hierarchy",
   "concept": [
    "storage-devices-and-the-memory-hierarchy"
   ],
   "tone": 4,
   "title": "Storage and disks",
   "spot": [
    "rpm, latency",
    "Hot or cold storage"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{worst}=\\tfrac{60}{\\text{rpm}}\\text{ s}} \\;\\; \\htmlClass{nh-i2}{\\text{avg}=\\tfrac{1}{2}\\,\\text{worst}}",
   "parts": [
    [
     "$\\text{worst}=\\tfrac{60}{\\text{rpm}}\\text{ s}$",
     "One full turn.",
     1
    ],
    [
     "$\\text{avg}=\\tfrac{1}{2}\\,\\text{worst}$",
     "Half a turn.",
     2
    ]
   ],
   "tiny": {
    "ask": "6000 rpm: average rotational wait?",
    "answer": "5 ms."
   },
   "trick": "Turns per second first.",
   "trap": "Worst case is a whole turn, not half.",
   "drill": [
    "6406532128235",
    "6406531252034",
    "6406531231138",
    "6406531039227",
    "640653903831",
    "640653902460"
   ]
  },
  {
   "id": "caching-replication-and-scaling",
   "concept": [
    "caching-replication-and-scaling"
   ],
   "tone": 5,
   "title": "Cache and replicas",
   "spot": [
    "The same data read often",
    "Surviving a failure"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{cache}} \\;\\; \\htmlClass{nh-i2}{\\text{replica}}",
   "parts": [
    [
     "$\\text{cache}$",
     "Reuse an answer.",
     1
    ],
    [
     "$\\text{replica}$",
     "A second copy of the data.",
     2
    ]
   ],
   "tiny": {
    "ask": "What can a cache serve by mistake?",
    "answer": "Old data."
   },
   "trick": "Reads repeat: cache.",
   "trap": "Copies must be kept in step.",
   "drill": [
    "640653566117",
    "640653563837"
   ]
  }
 ]
};
  A.cheat["md-frontend"] = {
 "lookup": [
  [
   "What is submitted",
   "Read the names.",
   "",
   "html-elements-attributes-and-forms"
  ],
  [
   "Colour of a line",
   "Specificity, then order.",
   "",
   "css-selectors-the-box-and-layout"
  ],
  [
   "Is it accepted",
   "Apply each attribute.",
   "",
   "form-validation-in-the-browser"
  ],
  [
   "After n clicks",
   "Trace the variable.",
   "",
   "javascript-and-the-document"
  ],
  [
   "Name the principle",
   "Sense, use, follow, support.",
   "",
   "accessibility-principles"
  ]
 ],
 "cards": [
  {
   "id": "html-elements-attributes-and-forms",
   "concept": [
    "html-elements-attributes-and-forms"
   ],
   "tone": 1,
   "title": "Elements and forms",
   "spot": [
    "Block or inline",
    "`action`, `method`, `name`"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{name=value}} \\to \\htmlClass{nh-i2}{\\text{action}}",
   "parts": [
    [
     "$\\text{name=value}$",
     "What a control sends.",
     1
    ],
    [
     "$\\text{action}$",
     "Where it is sent.",
     2
    ]
   ],
   "tiny": {
    "ask": "Is a control without `name` submitted?",
    "answer": "No."
   },
   "trick": "Default method is GET.",
   "trap": "`id` is not sent.",
   "drill": [
    "6406532128244",
    "6406531423240",
    "6406531404636",
    "6406531404631",
    "6406531039229",
    "640653816153"
   ]
  },
  {
   "id": "css-selectors-the-box-and-layout",
   "concept": [
    "css-selectors-the-box-and-layout"
   ],
   "tone": 2,
   "title": "Which style wins",
   "spot": [
    "“how will it render?”",
    "Several rules for one element"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{id}} > \\htmlClass{nh-i2}{\\text{class}} > \\htmlClass{nh-i3}{\\text{element}}",
   "parts": [
    [
     "$\\text{id}$",
     "Strongest selector.",
     1
    ],
    [
     "$\\text{class}$",
     "Next.",
     2
    ],
    [
     "$\\text{element}$",
     "Weakest.",
     3
    ]
   ],
   "tiny": {
    "ask": "`.a` says blue, a later `p` says red. A `p` of class a?",
    "answer": "Blue."
   },
   "trick": "List rules per element, then rank.",
   "trap": "Order only breaks a tie.",
   "drill": [
    "6406532128216",
    "6406531423233",
    "6406531404640",
    "6406531404637",
    "6406531252008",
    "6406531231113"
   ]
  },
  {
   "id": "form-validation-in-the-browser",
   "concept": [
    "form-validation-in-the-browser"
   ],
   "tone": 3,
   "title": "Browser validation",
   "spot": [
    "`required`, `pattern`, `min`",
    "What the form accepts"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{page check}} \\ne \\htmlClass{nh-i2}{\\text{server check}}",
   "parts": [
    [
     "$\\text{page check}$",
     "For convenience.",
     1
    ],
    [
     "$\\text{server check}$",
     "For safety.",
     2
    ]
   ],
   "tiny": {
    "ask": "Can a `required` rule be skipped by curl?",
    "answer": "Yes."
   },
   "trick": "Test every attribute in turn.",
   "trap": "Never trust the browser alone.",
   "drill": [
    "6406532128227",
    "6406531852132",
    "6406531404629",
    "6406531252007",
    "6406531039243",
    "640653611036"
   ]
  },
  {
   "id": "javascript-and-the-document",
   "concept": [
    "javascript-and-the-document"
   ],
   "tone": 4,
   "title": "Script and the DOM",
   "spot": [
    "`getElementById`, events",
    "“after clicking”"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{find}} \\to \\htmlClass{nh-i2}{\\text{listen}} \\to \\htmlClass{nh-i3}{\\text{change}}",
   "parts": [
    [
     "$\\text{find}$",
     "Get the node.",
     1
    ],
    [
     "$\\text{listen}$",
     "Wait for the event.",
     2
    ],
    [
     "$\\text{change}$",
     "Edit the node.",
     3
    ]
   ],
   "tiny": {
    "ask": "What does a lookup of a missing id give?",
    "answer": "null."
   },
   "trick": "Run the handler once per click.",
   "trap": "The file on the server does not change.",
   "drill": [
    "6406532128239",
    "6406531852125",
    "6406531852124",
    "6406531852114",
    "6406531852113",
    "6406531423250"
   ]
  },
  {
   "id": "accessibility-principles",
   "concept": [
    "accessibility-principles"
   ],
   "tone": 5,
   "title": "Four principles",
   "spot": [
    "“which principle?”",
    "Alt text, keyboard, captions"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{perceivable}} \\;\\; \\htmlClass{nh-i2}{\\text{operable}} \\;\\; \\htmlClass{nh-i3}{\\text{understandable}} \\;\\; \\htmlClass{nh-i4}{\\text{robust}}",
   "parts": [
    [
     "$\\text{perceivable}$",
     "Can be sensed.",
     1
    ],
    [
     "$\\text{operable}$",
     "Can be used.",
     2
    ],
    [
     "$\\text{understandable}$",
     "Is clear.",
     3
    ],
    [
     "$\\text{robust}$",
     "Works with tools.",
     4
    ]
   ],
   "tiny": {
    "ask": "Keyboard-only use is which principle?",
    "answer": "Operable."
   },
   "trick": "Ask which ability is served.",
   "trap": "Colour must not be the only cue.",
   "drill": [
    "6406531252009",
    "6406531231111",
    "640653903830",
    "640653563856"
   ]
  }
 ]
};
  A.cheat["md-python"] = {
 "lookup": [
  [
   "Output of a command",
   "Strings until converted.",
   "",
   "command-line-arguments-and-program-flow"
  ],
  [
   "What is printed",
   "Track objects.",
   "",
   "strings-collections-functions-and-decorators"
  ],
  [
   "Sum a column",
   "Skip the header.",
   "",
   "files-csv-and-charts"
  ]
 ],
 "cards": [
  {
   "id": "command-line-arguments-and-program-flow",
   "concept": [
    "command-line-arguments-and-program-flow"
   ],
   "tone": 1,
   "title": "Arguments and main",
   "spot": [
    "`sys.argv`",
    "`__name__ == \"__main__\"`"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{argv}[0]} + \\htmlClass{nh-i2}{\\text{argv}[1{:}]}",
   "parts": [
    [
     "$\\text{argv}[0]$",
     "The program's name.",
     1
    ],
    [
     "$\\text{argv}[1{:}]$",
     "The words typed, all strings.",
     2
    ]
   ],
   "tiny": {
    "ask": "Run as `p.py 2 3`: what is `argv[1]+argv[2]`?",
    "answer": "'23'."
   },
   "trick": "Write the list first.",
   "trap": "Guarded code does not run on import.",
   "drill": [
    "6406532128226",
    "6406531852106",
    "6406531423246",
    "6406531423234",
    "6406531404643",
    "6406531039216"
   ]
  },
  {
   "id": "strings-collections-functions-and-decorators",
   "concept": [
    "strings-collections-functions-and-decorators"
   ],
   "tone": 2,
   "title": "Copies and methods",
   "spot": [
    "Two names, one list",
    "Decorators"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{b = a}} \\ne \\htmlClass{nh-i2}{\\text{b = a[:]}}",
   "parts": [
    [
     "$\\text{b = a}$",
     "Another name.",
     1
    ],
    [
     "$\\text{b = a[:]}$",
     "A copy.",
     2
    ]
   ],
   "tiny": {
    "ask": "What does `[2,1].sort()` return?",
    "answer": "None."
   },
   "trick": "`@d` above f means `f = d(f)`.",
   "trap": "String methods return new strings.",
   "drill": [
    "6406532128242",
    "6406531423241",
    "6406531404648",
    "6406531404639",
    "6406531252019",
    "6406531231121"
   ]
  },
  {
   "id": "files-csv-and-charts",
   "concept": [
    "files-csv-and-charts"
   ],
   "tone": 3,
   "title": "Files and CSV",
   "spot": [
    "`open`, `csv`",
    "A chart saved to a file"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{w erases}} \\;\\; \\htmlClass{nh-i2}{\\text{a appends}}",
   "parts": [
    [
     "$\\text{w erases}$",
     "Starts empty.",
     1
    ],
    [
     "$\\text{a appends}$",
     "Writes at the end.",
     2
    ]
   ],
   "tiny": {
    "ask": "What type is a CSV cell?",
    "answer": "A string."
   },
   "trick": "The header is not a data row.",
   "trap": "Convert before adding.",
   "drill": []
  }
 ]
};
  A.cheat["md-flask"] = {
 "lookup": [
  [
   "Which function",
   "Match the path first.",
   "",
   "routes-and-url-variables"
  ],
  [
   "What is shown",
   "Verb, then values.",
   "",
   "reading-the-request"
  ],
  [
   "Final page",
   "Follow every redirect.",
   "",
   "responses-errors-and-redirects"
  ],
  [
   "Build a URL",
   "Endpoint, then arguments.",
   "",
   "building-addresses-with-url-for"
  ]
 ],
 "cards": [
  {
   "id": "routes-and-url-variables",
   "concept": [
    "routes-and-url-variables"
   ],
   "tone": 1,
   "title": "Matching a route",
   "spot": [
    "A URL and several routes",
    "`<int:n>`, trailing slash"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{404 no rule}} \\ne \\htmlClass{nh-i2}{\\text{405 wrong verb}}",
   "parts": [
    [
     "$\\text{404 no rule}$",
     "Path or converter fails.",
     1
    ],
    [
     "$\\text{405 wrong verb}$",
     "Path fits, method does not.",
     2
    ]
   ],
   "tiny": {
    "ask": "`/n/<int:x>` asked for `/n/a`?",
    "answer": "404."
   },
   "trick": "Path, converter, then method.",
   "trap": "`int` refuses a minus sign.",
   "drill": [
    "6406532128241",
    "6406532128231",
    "6406531852103",
    "6406531423235",
    "6406531423230",
    "6406531404649"
   ]
  },
  {
   "id": "reading-the-request",
   "concept": [
    "reading-the-request"
   ],
   "tone": 2,
   "title": "Where values arrive",
   "spot": [
    "`request.args` or `request.form`",
    "Cookies and sessions"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{args: the URL}} \\ne \\htmlClass{nh-i2}{\\text{form: the body}}",
   "parts": [
    [
     "$\\text{args: the URL}$",
     "After the question mark.",
     1
    ],
    [
     "$\\text{form: the body}$",
     "A posted form.",
     2
    ]
   ],
   "tiny": {
    "ask": "`args['q']` with no q: status?",
    "answer": "400."
   },
   "trick": "Look at how it was sent.",
   "trap": "A visit by address is a GET.",
   "drill": [
    "6406531423260",
    "6406531423259",
    "6406531423258",
    "6406531423252",
    "6406531423229",
    "6406531404661"
   ]
  },
  {
   "id": "responses-errors-and-redirects",
   "concept": [
    "responses-errors-and-redirects"
   ],
   "tone": 3,
   "title": "Endings of a view",
   "spot": [
    "`redirect`, `abort`",
    "`return body, code`"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{body, status}} ,\\; \\htmlClass{nh-i2}{\\text{redirect 302}} ,\\; \\htmlClass{nh-i3}{\\text{abort(n)}}",
   "parts": [
    [
     "$\\text{body, status}$",
     "Sent as given.",
     1
    ],
    [
     "$\\text{redirect 302}$",
     "A second request follows.",
     2
    ],
    [
     "$\\text{abort(n)}$",
     "Stops with error n.",
     3
    ]
   ],
   "tiny": {
    "ask": "A view returns None: status?",
    "answer": "500."
   },
   "trick": "Follow redirects to the end.",
   "trap": "Code after abort never runs.",
   "drill": [
    "6406531404657",
    "640653903842",
    "640653902474",
    "640653902453",
    "640653566099",
    "640653454774"
   ]
  },
  {
   "id": "building-addresses-with-url-for",
   "concept": [
    "building-addresses-with-url-for"
   ],
   "tone": 4,
   "title": "url_for",
   "spot": [
    "“which call gives this URL?”",
    "Links in a template"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{function name}} \\to \\htmlClass{nh-i2}{\\text{address}}",
   "parts": [
    [
     "$\\text{function name}$",
     "The endpoint.",
     1
    ],
    [
     "$\\text{address}$",
     "Variables in the path, extras as query.",
     2
    ]
   ],
   "tiny": {
    "ask": "`url_for('static', filename='a.js')`?",
    "answer": "/static/a.js."
   },
   "trick": "Find the function, not the path.",
   "trap": "A missing variable raises BuildError.",
   "drill": [
    "6406532128225",
    "6406531252011",
    "6406531231126",
    "6406531231117",
    "6406531039217",
    "640653816127"
   ]
  }
 ]
};
  A.cheat["md-template"] = {
 "lookup": [
  [
   "Terminal output",
   "Copy text, fill braces.",
   "",
   "what-a-template-renders"
  ],
  [
   "Rendered list",
   "One turn per line.",
   "",
   "loops-conditions-and-filters-in-templates"
  ],
  [
   "Final HTML",
   "Lay blocks into the layout.",
   "",
   "render-template-folders-and-static-files"
  ]
 ],
 "cards": [
  {
   "id": "what-a-template-renders",
   "concept": [
    "what-a-template-renders"
   ],
   "tone": 1,
   "title": "What prints",
   "spot": [
    "`Template(...).render`",
    "A name that is not passed"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{\\{\\{ \\}\\} prints}} \\;\\; \\htmlClass{nh-i2}{\\text{undefined: nothing}}",
   "parts": [
    [
     "$\\text{\\{\\{ \\}\\} prints}$",
     "A value.",
     1
    ],
    [
     "$\\text{undefined: nothing}$",
     "Never passed.",
     2
    ]
   ],
   "tiny": {
    "ask": "`{{ a }}` with `a=0`?",
    "answer": "0."
   },
   "trick": "Replace one brace pair at a time.",
   "trap": "None prints as None.",
   "drill": [
    "6406531852112",
    "6406531852111",
    "6406531039248",
    "640653816149",
    "640653454761",
    "640653451362"
   ]
  },
  {
   "id": "loops-conditions-and-filters-in-templates",
   "concept": [
    "loops-conditions-and-filters-in-templates"
   ],
   "tone": 2,
   "title": "Loops and filters",
   "spot": [
    "`loop.index`, `for ... if`",
    "`|` filters"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{index}: 1,2,\\dots} \\ne \\htmlClass{nh-i2}{\\text{index0}: 0,1,\\dots}",
   "parts": [
    [
     "$\\text{index}: 1,2,\\dots$",
     "Counts from one.",
     1
    ],
    [
     "$\\text{index0}: 0,1,\\dots$",
     "Counts from zero.",
     2
    ]
   ],
   "tiny": {
    "ask": "`'ab'|upper`?",
    "answer": "AB."
   },
   "trick": "Filter the list before numbering.",
   "trap": "A set inside a loop is lost.",
   "drill": [
    "6406531852118",
    "6406531852117",
    "6406531852109",
    "6406531852102",
    "6406531252024",
    "6406531231127"
   ]
  },
  {
   "id": "render-template-folders-and-static-files",
   "concept": [
    "render-template-folders-and-static-files"
   ],
   "tone": 3,
   "title": "Files and layouts",
   "spot": [
    "`render_template`, `extends`",
    "templates and static"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{layout}} + \\htmlClass{nh-i2}{\\text{child blocks}}",
   "parts": [
    [
     "$\\text{layout}$",
     "The frame with blocks.",
     1
    ],
    [
     "$\\text{child blocks}$",
     "What fills them.",
     2
    ]
   ],
   "tiny": {
    "ask": "Where does `render_template` look?",
    "answer": "templates/."
   },
   "trick": "An unfilled block keeps its content.",
   "trap": "Text outside a child's blocks is dropped.",
   "drill": [
    "6406532128237",
    "6406531423237",
    "6406531404633",
    "6406531252015",
    "6406531231112",
    "6406531231107"
   ]
  }
 ]
};
  A.cheat["md-rest"] = {
 "lookup": [
  [
   "Good design",
   "Nouns and methods.",
   "",
   "rest-constraints-and-resource-design"
  ],
  [
   "Status of a request",
   "Path, then method.",
   "",
   "flask-restful-resources-and-routes"
  ],
  [
   "Parsed values",
   "Type, default, location.",
   "",
   "parsing-request-arguments"
  ],
  [
   "Find a field",
   "Endpoints live in paths.",
   "",
   "api-documentation-with-openapi"
  ]
 ],
 "cards": [
  {
   "id": "rest-constraints-and-resource-design",
   "concept": [
    "rest-constraints-and-resource-design"
   ],
   "tone": 1,
   "title": "REST rules",
   "spot": [
    "“RESTful”",
    "Which method to use"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{noun in path}} + \\htmlClass{nh-i2}{\\text{verb in method}}",
   "parts": [
    [
     "$\\text{noun in path}$",
     "The resource.",
     1
    ],
    [
     "$\\text{verb in method}$",
     "The action.",
     2
    ]
   ],
   "tiny": {
    "ask": "Which common method is not idempotent?",
    "answer": "POST."
   },
   "trick": "Strike out verbs in paths.",
   "trap": "REST does not require JSON.",
   "drill": [
    "6406531404646",
    "6406531404627"
   ]
  },
  {
   "id": "flask-restful-resources-and-routes",
   "concept": [
    "flask-restful-resources-and-routes"
   ],
   "tone": 2,
   "title": "Flask-RESTful classes",
   "spot": [
    "`add_resource`",
    "A request to a resource"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{HTTP verb}} \\to \\htmlClass{nh-i2}{\\text{method name}}",
   "parts": [
    [
     "$\\text{HTTP verb}$",
     "What was sent.",
     1
    ],
    [
     "$\\text{method name}$",
     "get, post, put, delete.",
     2
    ]
   ],
   "tiny": {
    "ask": "A class with only `get` receives a POST?",
    "answer": "405."
   },
   "trick": "Address first, then method.",
   "trap": "marshal_with drops unlisted keys.",
   "drill": [
    "6406532128230",
    "6406531852131",
    "6406531423247",
    "6406531252023",
    "6406531231118",
    "6406531039237"
   ]
  },
  {
   "id": "parsing-request-arguments",
   "concept": [
    "parsing-request-arguments"
   ],
   "tone": 3,
   "title": "RequestParser",
   "spot": [
    "`add_argument`",
    "`type`, `default`, `location`"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{default fills}} \\ne \\htmlClass{nh-i2}{\\text{required: 400}}",
   "parts": [
    [
     "$\\text{default fills}$",
     "When absent.",
     1
    ],
    [
     "$\\text{required: 400}$",
     "When absent.",
     2
    ]
   ],
   "tiny": {
    "ask": "`type=int` given `x`: status?",
    "answer": "400."
   },
   "trick": "Read every keyword of the argument.",
   "trap": "Only `append` keeps repeats.",
   "drill": [
    "6406532128229",
    "640653903850",
    "640653902465",
    "640653815124",
    "640653695861",
    "640653695859"
   ]
  },
  {
   "id": "api-documentation-with-openapi",
   "concept": [
    "api-documentation-with-openapi"
   ],
   "tone": 4,
   "title": "OpenAPI",
   "spot": [
    "An API description file",
    "`paths`, `info`"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{paths}} \\;\\; \\htmlClass{nh-i2}{\\text{info}}",
   "parts": [
    [
     "$\\text{paths}$",
     "The endpoints.",
     1
    ],
    [
     "$\\text{info}$",
     "Title and version.",
     2
    ]
   ],
   "tiny": {
    "ask": "Where are response codes listed?",
    "answer": "Under each method of a path."
   },
   "trick": "Think of it as the contract.",
   "trap": "It describes; it does not run.",
   "drill": [
    "640653816151"
   ]
  }
 ]
};
  A.cheat["md-db"] = {
 "lookup": [
  [
   "Result of a query",
   "Filter, group, sort.",
   "",
   "sql-queries"
  ],
  [
   "Which columns",
   "Keys on the many side.",
   "",
   "models-keys-and-relationships"
  ],
  [
   "Value of result",
   "Rows, then the ending.",
   "",
   "querying-and-changing-rows-with-sqlalchemy"
  ],
  [
   "Read a diagram",
   "Keys, then NULL marks.",
   "",
   "entity-relationship-diagrams"
  ],
  [
   "Pick a store",
   "Shape of the data.",
   "",
   "choosing-a-database"
  ]
 ],
 "cards": [
  {
   "id": "sql-queries",
   "concept": [
    "sql-queries"
   ],
   "tone": 1,
   "title": "SQL",
   "spot": [
    "SELECT with WHERE, GROUP BY",
    "NULL in a column"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{WHERE}} \\to \\htmlClass{nh-i2}{\\text{GROUP}} \\to \\htmlClass{nh-i3}{\\text{ORDER}}",
   "parts": [
    [
     "$\\text{WHERE}$",
     "Keeps rows.",
     1
    ],
    [
     "$\\text{GROUP}$",
     "Makes groups.",
     2
    ],
    [
     "$\\text{ORDER}$",
     "Sorts.",
     3
    ]
   ],
   "tiny": {
    "ask": "Does `COUNT(col)` count NULL?",
    "answer": "No."
   },
   "trick": "Run the clauses in this order.",
   "trap": "`= NULL` matches nothing.",
   "drill": [
    "6406531039228",
    "640653903826",
    "640653816147",
    "640653815137",
    "640653454746",
    "640653451379"
   ]
  },
  {
   "id": "models-keys-and-relationships",
   "concept": [
    "models-keys-and-relationships"
   ],
   "tone": 2,
   "title": "Models and keys",
   "spot": [
    "`ForeignKey`, `relationship`",
    "“one to many”"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{ForeignKey: column}} \\ne \\htmlClass{nh-i2}{\\text{relationship: attribute}}",
   "parts": [
    [
     "$\\text{ForeignKey: column}$",
     "Stored in the database.",
     1
    ],
    [
     "$\\text{relationship: attribute}$",
     "Lives in Python.",
     2
    ]
   ],
   "tiny": {
    "ask": "Which side of one to many holds the key?",
    "answer": "The many side."
   },
   "trick": "ForeignKey takes table.column.",
   "trap": "relationship takes a class name.",
   "drill": [
    "6406532128243",
    "6406531852108",
    "6406531423239",
    "6406531404656",
    "6406531404635",
    "6406531252028"
   ]
  },
  {
   "id": "querying-and-changing-rows-with-sqlalchemy",
   "concept": [
    "querying-and-changing-rows-with-sqlalchemy"
   ],
   "tone": 3,
   "title": "SQLAlchemy queries",
   "spot": [
    "`filter_by`, `first`, `all`",
    "add, commit, delete"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{all: list}} \\;\\; \\htmlClass{nh-i2}{\\text{first: one or None}}",
   "parts": [
    [
     "$\\text{all: list}$",
     "Maybe empty.",
     1
    ],
    [
     "$\\text{first: one or None}$",
     "A single object.",
     2
    ]
   ],
   "tiny": {
    "ask": "Is an added object saved without commit?",
    "answer": "No."
   },
   "trick": "Note how the query ends.",
   "trap": "`filter_by` takes keywords, `filter` expressions.",
   "drill": [
    "6406532128236",
    "6406532128217",
    "6406531852126",
    "6406531852121",
    "6406531852120",
    "6406531423228"
   ]
  },
  {
   "id": "entity-relationship-diagrams",
   "concept": [
    "entity-relationship-diagrams"
   ],
   "tone": 4,
   "title": "ER diagrams",
   "spot": [
    "PK and FK boxes",
    "“what can be inferred”"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{FK}} \\to \\htmlClass{nh-i2}{\\text{PK}}",
   "parts": [
    [
     "$\\text{FK}$",
     "The referring column.",
     1
    ],
    [
     "$\\text{PK}$",
     "The row referred to.",
     2
    ]
   ],
   "tiny": {
    "ask": "A `NOT NULL` FK means what?",
    "answer": "Every row has a parent."
   },
   "trick": "The FK side is the many side.",
   "trap": "Nothing says a parent has children.",
   "drill": [
    "640653816132",
    "640653697639",
    "640653566098"
   ]
  },
  {
   "id": "choosing-a-database",
   "concept": [
    "choosing-a-database"
   ],
   "tone": 5,
   "title": "Kinds of database",
   "spot": [
    "A use case",
    "ORM, persistence"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{tables: relational}} \\;\\; \\htmlClass{nh-i2}{\\text{time: time series}}",
   "parts": [
    [
     "$\\text{tables: relational}$",
     "Linked rows.",
     1
    ],
    [
     "$\\text{time: time series}$",
     "Readings by time.",
     2
    ]
   ],
   "tiny": {
    "ask": "What does an ORM map classes to?",
    "answer": "Tables."
   },
   "trick": "Ask how the data will be read.",
   "trap": "A variable is not storage.",
   "drill": [
    "6406531252027",
    "6406531039245",
    "640653697656",
    "640653695843",
    "640653608773"
   ]
  }
 ]
};
  A.cheat["md-security"] = {
 "lookup": [
  [
   "Access question",
   "Identity, then permission.",
   "",
   "authentication-and-access-control"
  ],
  [
   "Name the defence",
   "Match it to the sink.",
   "",
   "common-attacks-and-defences"
  ]
 ],
 "cards": [
  {
   "id": "authentication-and-access-control",
   "concept": [
    "authentication-and-access-control"
   ],
   "tone": 1,
   "title": "Who may do what",
   "spot": [
    "RBAC, ABAC",
    "401 or 403"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{authenticate}} \\to \\htmlClass{nh-i2}{\\text{authorize}}",
   "parts": [
    [
     "$\\text{authenticate}$",
     "Who are you?",
     1
    ],
    [
     "$\\text{authorize}$",
     "May you?",
     2
    ]
   ],
   "tiny": {
    "ask": "Signed in but not allowed: code?",
    "answer": "403."
   },
   "trick": "A fact tested means attribute-based.",
   "trap": "A hidden link guards nothing.",
   "drill": [
    "6406532128234",
    "6406531039244",
    "640653566129",
    "640653566114",
    "640653451349"
   ]
  },
  {
   "id": "common-attacks-and-defences",
   "concept": [
    "common-attacks-and-defences"
   ],
   "tone": 2,
   "title": "Common attacks",
   "spot": [
    "Bots, injection, scripts",
    "A defence to choose"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{SQL: parameters}} \\;\\; \\htmlClass{nh-i2}{\\text{XSS: escaping}}",
   "parts": [
    [
     "$\\text{SQL: parameters}$",
     "Keeps input out of the query.",
     1
    ],
    [
     "$\\text{XSS: escaping}$",
     "Keeps input out of the page.",
     2
    ]
   ],
   "tiny": {
    "ask": "What stops scripted form spam?",
    "answer": "CAPTCHA or a rate limit."
   },
   "trick": "See where the input ends up.",
   "trap": "HTTPS does not stop injection.",
   "drill": [
    "6406531252003"
   ]
  }
 ]
};
  A.cheat["md-testing"] = {
 "lookup": [
  [
   "Count passes",
   "Collect, select, run.",
   "",
   "running-and-selecting-pytest-tests"
  ],
  [
   "Match a type",
   "Scope and viewpoint.",
   "",
   "levels-and-kinds-of-testing"
  ],
  [
   "Fewest calls",
   "Cover each branch.",
   "",
   "code-coverage"
  ],
  [
   "Which command",
   "Where must the change be?",
   "",
   "version-control-with-git"
  ],
  [
   "Name the service",
   "Who manages what?",
   "",
   "continuous-integration-deployment-and-cloud"
  ],
  [
   "Lines written",
   "Compare levels.",
   "",
   "logging-and-monitoring"
  ]
 ],
 "cards": [
  {
   "id": "running-and-selecting-pytest-tests",
   "concept": [
    "running-and-selecting-pytest-tests"
   ],
   "tone": 1,
   "title": "What pytest runs",
   "spot": [
    "`pytest -k`, `-m`",
    "Fixtures and raises"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{collect test*}} \\to \\htmlClass{nh-i2}{\\text{select}} \\to \\htmlClass{nh-i3}{\\text{report}}",
   "parts": [
    [
     "$\\text{collect test*}$",
     "Files, functions, Test classes.",
     1
    ],
    [
     "$\\text{select}$",
     "By name or mark.",
     2
    ],
    [
     "$\\text{report}$",
     "Pass or fail each.",
     3
    ]
   ],
   "tiny": {
    "ask": "Is `def check_x()` collected?",
    "answer": "No."
   },
   "trick": "List the collected names first.",
   "trap": "A fixture is fresh for each test.",
   "drill": [
    "6406532128233",
    "6406532128221",
    "6406531852135",
    "6406531852134",
    "6406531852128",
    "6406531852115"
   ]
  },
  {
   "id": "levels-and-kinds-of-testing",
   "concept": [
    "levels-and-kinds-of-testing"
   ],
   "tone": 2,
   "title": "Kinds of testing",
   "spot": [
    "Match the type",
    "Black or white box"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{unit: one piece}} \\;\\; \\htmlClass{nh-i2}{\\text{integration: together}}",
   "parts": [
    [
     "$\\text{unit: one piece}$",
     "Alone.",
     1
    ],
    [
     "$\\text{integration: together}$",
     "Several pieces.",
     2
    ]
   ],
   "tiny": {
    "ask": "Re-running old tests after a change is?",
    "answer": "Regression testing."
   },
   "trick": "Ask what is exercised.",
   "trap": "Black box never reads the code.",
   "drill": [
    "6406531423242",
    "6406531404641",
    "640653903844",
    "640653902455",
    "640653816136",
    "640653815116"
   ]
  },
  {
   "id": "code-coverage",
   "concept": [
    "code-coverage"
   ],
   "tone": 3,
   "title": "Coverage",
   "spot": [
    "Statement, branch, condition",
    "Fewest test calls"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{every line}} \\ne \\htmlClass{nh-i2}{\\text{every way}}",
   "parts": [
    [
     "$\\text{every line}$",
     "Statement.",
     1
    ],
    [
     "$\\text{every way}$",
     "Branch.",
     2
    ]
   ],
   "tiny": {
    "ask": "An `if` with no else: calls for branch coverage?",
    "answer": "Two."
   },
   "trick": "Write true and false per decision.",
   "trap": "Full coverage does not prove correctness.",
   "drill": [
    "640653697636",
    "640653695847"
   ]
  },
  {
   "id": "version-control-with-git",
   "concept": [
    "version-control-with-git"
   ],
   "tone": 4,
   "title": "Git",
   "spot": [
    "A command to choose",
    "Branches and staging"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{add}} \\to \\htmlClass{nh-i2}{\\text{commit}} \\to \\htmlClass{nh-i3}{\\text{push}}",
   "parts": [
    [
     "$\\text{add}$",
     "Stage.",
     1
    ],
    [
     "$\\text{commit}$",
     "Record.",
     2
    ],
    [
     "$\\text{push}$",
     "Share.",
     3
    ]
   ],
   "tiny": {
    "ask": "Which changes the current branch: fetch or pull?",
    "answer": "pull."
   },
   "trick": "Say which of the places changes.",
   "trap": "Merge brings the named branch into yours.",
   "drill": [
    "6406532128215",
    "6406531423232",
    "6406531252002",
    "6406531231109",
    "640653816156",
    "640653815136"
   ]
  },
  {
   "id": "continuous-integration-deployment-and-cloud",
   "concept": [
    "continuous-integration-deployment-and-cloud"
   ],
   "tone": 5,
   "title": "Delivery and cloud",
   "spot": [
    "CI, CD",
    "IaaS, PaaS, SaaS"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{integrate}} \\to \\htmlClass{nh-i2}{\\text{deliver}} \\to \\htmlClass{nh-i3}{\\text{deploy}}",
   "parts": [
    [
     "$\\text{integrate}$",
     "Merge and test often.",
     1
    ],
    [
     "$\\text{deliver}$",
     "Ready to release.",
     2
    ],
    [
     "$\\text{deploy}$",
     "Released.",
     3
    ]
   ],
   "tiny": {
    "ask": "You manage only code. Which service?",
    "answer": "PaaS."
   },
   "trick": "Ask what the provider manages.",
   "trap": "Delivery is not deployment.",
   "drill": [
    "640653816157",
    "640653611041",
    "640653566119",
    "640653563836",
    "640653454775",
    "640653451376"
   ]
  },
  {
   "id": "logging-and-monitoring",
   "concept": [
    "logging-and-monitoring"
   ],
   "tone": 1,
   "title": "Logging",
   "spot": [
    "`basicConfig(level=...)`",
    "Server or app log"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{DEBUG}} < \\htmlClass{nh-i2}{\\text{INFO}} < \\htmlClass{nh-i3}{\\text{WARNING}} < \\htmlClass{nh-i4}{\\text{ERROR}}",
   "parts": [
    [
     "$\\text{DEBUG}$",
     "10.",
     1
    ],
    [
     "$\\text{INFO}$",
     "20.",
     2
    ],
    [
     "$\\text{WARNING}$",
     "30, the default.",
     3
    ],
    [
     "$\\text{ERROR}$",
     "40.",
     4
    ]
   ],
   "tiny": {
    "ask": "Level INFO: is debug written?",
    "answer": "No."
   },
   "trick": "The level and above are written.",
   "trap": "Configure once, before the first message.",
   "drill": [
    "6406532128245",
    "6406532128218",
    "6406531852133",
    "6406531404645",
    "640653903846",
    "640653902459"
   ]
  }
 ]
};
})();
