/* Cheat sheet cards for Web Architecture, HTTP and Scaling. Format: see js/cheat-data/flask-core.js. */
(function () {
  "use strict";
  var R = String.raw;
  window.CHEATDATA = window.CHEATDATA || {};
  function box(x, y, w, h, cls) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="8" class="' + cls + '"/>'; }
  function text(x, y, label, extra) { return '<text x="' + x + '" y="' + y + '" text-anchor="middle"' + (extra || "") + ">" + label + "</text>"; }
  var ARROW = '<defs><marker id="cs-w1" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L8 4L0 8z" class="s-fill"/></marker></defs>';
  function arrow(d) { return '<path d="' + d + '" class="s-line" marker-end="url(#cs-w1)"/>'; }

  var TRIP = '<svg viewBox="0 0 320 76" role="img" aria-label="Look up the address, send the request, get the response, display it">' + ARROW
    + ["1 DNS", "2 request", "3 response", "4 display"].map(function (l, i) { return box(2 + i * 81, 22, 72, 30, i ? "s-box" : "s-ok") + text(38 + i * 81, 41, l); }).join("")
    + arrow("M75 37H82") + arrow("M156 37H163") + arrow("M237 37H244")
    + text(38, 70, "name to IP", ' class="s-mut"') + text(281, 70, "browser", ' class="s-mut"') + "</svg>";

  var SCALE = '<svg viewBox="0 0 320 96" role="img" aria-label="Scale up makes one server bigger; scale out adds more servers behind the same link">'
    + box(20, 8, 76, 66, "s-ok") + text(58, 45, "bigger") + text(58, 90, "scale up", ' class="s-mut"')
    + box(150, 8, 46, 46, "s-box") + box(206, 8, 46, 46, "s-box") + box(262, 8, 46, 46, "s-box")
    + '<path d="M173 54V66H285V54M229 54V76" class="s-line"/>' + text(229, 90, "scale out, shared link", ' class="s-mut"') + "</svg>";

  window.CHEATDATA["web-arch"] = {
    lookup: [
      ["\"GET vs HEAD\", \"order of tasks\", MVC matching", "DNS → request → response → display", "wa-http"],
      ["\"SSR\", \"CSR\", \"initial page load\"", "SSR: server builds HTML; CSR: browser builds it", "wa-render"],
      ["\"stateless\", \"cookies\"", "server remembers nothing; cookies carry identity", "wa-cookies"],
      ["\"scale up / out\", Gbps, \"ACID / BASE\"", "compare the need with each limit", "wa-scale"],
      ["\"IaaS / PaaS / SaaS\"", "what do you still manage?", "wa-cloud"],
      ["\"redundancy\", \"replication\"", "for safety of data, not speed", "wa-redundancy"]
    ],
    cards: [
      {
        id: "wa-http", wide: true, concept: ["http-methods"], title: "A request, start to finish",
        idea: "The browser finds the server's address, asks, gets an answer, then draws it.",
        spot: ["\"identify the correct order of tasks\"", "\"GET is the same as HEAD\"", "match-the-following"],
        keys: [["GET", "retrieves the resource at a URI"], ["HEAD", "headers only, no body"], ["GET, POST, PUT, DELETE", "HTTP request methods"], ["MVC", "a software architecture pattern"], ["client-server", "clients and servers are distinct roles"], ["IP", "standards for addressing and routing data"]],
        ex: {
          concept: true, head: ["Step", "What happens"],
          steps: [["First", "ask DNS for the IP of example.com"], ["Second", "send the HTTPS request"], ["Third", "server sends the page or an error code"], ["Fourth", "browser assembles and displays it"]]
        },
        svg: TRIP,
        trick: "Each step needs the previous one's result: no IP, no request.",
        trap: "\"GET transfers the header section only\" describes **HEAD**."
      },
      {
        id: "wa-render", concept: ["ssr-csr"], title: "Server-side vs client-side rendering",
        idea: "The question is who turns data into HTML.",
        spot: ["\"nearly empty HTML skeleton\"", "\"Jinja2 vs JavaScript rendering\""],
        keys: [["SSR", "server sends a complete page, e.g. Jinja2"], ["CSR", "server sends a skeleton; JavaScript builds the page"]],
        ex: {
          concept: true, head: ["Claim", "Belongs to"],
          steps: [["Faster first page load", "SSR"], ["Better search engine optimisation", "SSR"], ["Nearly empty HTML skeleton", "CSR"], ["Less rendering work on the server", "CSR"]]
        },
        tables: [{ cap: "Side by side", head: ["", "SSR", "CSR"], rows: [["HTML built by", "server", "browser"], ["Server load", "higher", "lower"], ["First view", "faster", "slower"]] }],
        trick: "Check each statement alone against the table.",
        trap: "A description of CSR is often labelled SSR."
      },
      {
        id: "wa-cookies", concept: ["cookies-stateless"], title: "Stateless servers and cookies",
        idea: "HTTP forgets you after each request; a cookie reminds the server.",
        spot: ["\"the term stateless\"", "\"statements about cookies\""],
        keys: [["stateless", "the server holds no information about the client's state"], ["cookie", "small data the browser keeps and sends back"], ["can hold", "location, login data, language"]],
        ex: {
          concept: true, head: ["Statement", "True?"],
          steps: [["Cookies let the app recognise users", "yes"], ["Cookies can hold login and language", "yes"], ["Stateless means no physical machine", "no"], ["Stateless means short-lived server", "no"]]
        },
        trick: "Stateless is about memory of the client, nothing else.",
        trap: "\"All of these\" is offered with the wrong meanings of stateless."
      },
      {
        id: "wa-scale", concept: ["scaling"], title: "Scale up or scale out",
        idea: "Work out what you need, then see which limit it hits.",
        spot: ["\"10 Gigabit per second\"", "\"backbone link\"", "\"ACID / BASE\""],
        tex: [R`\text{Gbps}=\frac{8\,rB}{10^9}`],
        keys: [["$r$", "requests per second"], ["$B$", "bytes per response"], ["scale up", "a bigger machine: more RAM or CPU"], ["scale out", "more machines"]],
        ex: {
          run: "py", head: ["Expression", "Result"],
          code: "r, B = 10_000, 50_000   # 50 KB\nneed = r * B * 8 / 1e9  # Gbps",
          steps: [["need", "4.0"], ["need < 10   # one server's link", "True"]]
        },
        svg: SCALE,
        tables: [{ cap: "Database words", head: ["Term", "Typical match"], rows: [["ACID", "financial transactions"], ["BASE", "social media"]] }],
        trick: "If the need fits one server and the shared link is no bigger, scaling out adds no network capacity.",
        trap: "4 Gbps needed on a 10 Gbps server: scale **up**, not out."
      },
      {
        id: "wa-cloud", concept: ["cloud-models"], title: "IaaS, PaaS, SaaS",
        idea: "The three differ in how much the provider runs for you.",
        spot: ["\"language execution environment, OS, web server and database\""],
        keys: [["IaaS", "infrastructure: you manage the OS upward"], ["PaaS", "platform: you bring only your code"], ["SaaS", "software: you just use it"]],
        ex: {
          concept: true, head: ["Need", "Model"],
          steps: [["A place to build and run my app", "PaaS"], ["A bare virtual machine", "IaaS"], ["A ready application to use", "SaaS"]]
        },
        tables: [{ cap: "Who manages", head: ["Layer", "IaaS", "PaaS", "SaaS"], rows: [["hardware", "provider", "provider", "provider"], ["OS, runtime", "you", "provider", "provider"], ["application", "you", "you", "provider"]] }],
        trick: "Developer writing their own app, platform supplied → PaaS.",
        trap: "An operating system in the list does not make it IaaS if the whole development environment is supplied."
      },
      {
        id: "wa-redundancy", concept: ["redundancy-replication"], title: "Redundancy and replication",
        idea: "Keeping spare copies protects against loss.",
        spot: ["two statements: redundancy and replication"],
        keys: [["redundancy", "extra components in case one fails"], ["replication", "copies of data, so losing one loses nothing"]],
        ex: {
          concept: true, head: ["Statement", "True?"],
          steps: [["Redundancy is for speed and less load", "no"], ["Replication prevents data loss", "yes"]]
        },
        trick: "Redundancy and replication answer \"what if it breaks?\".",
        trap: "Reading redundancy as a performance technique."
      }
    ]
  };
})();
