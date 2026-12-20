/* Cheat sheet cards for Python: decorators, logging and argv. Format: see js/cheat-data/flask-core.js. */
(function () {
  "use strict";
  window.CHEATDATA = window.CHEATDATA || {};
  function box(x, y, w, h, cls) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="8" class="' + cls + '"/>'; }
  function text(x, y, label, extra) { return '<text x="' + x + '" y="' + y + '" text-anchor="middle"' + (extra || "") + ">" + label + "</text>"; }

  var LAYERS = '<svg viewBox="0 0 320 112" role="img" aria-label="With stacked decorators the lower one wraps the function first, and the upper one wraps that">'
    + box(4, 4, 312, 104, "s-box") + text(160, 22, "@modify: runs last, reverses")
    + box(32, 32, 256, 68, "s-box") + text(160, 50, "@update: halves")
    + box(86, 60, 148, 32, "s-ok") + text(160, 80, "mylist: squares") + "</svg>";

  var LEVELS = ["DEBUG", "INFO", "WARNING", "ERROR", "CRITICAL"];
  var BAR = '<svg viewBox="0 0 320 54" role="img" aria-label="Levels from lowest to highest; with level INFO only DEBUG is dropped">'
    + LEVELS.map(function (l, i) { var x = [2, 56, 104, 184, 240][i], w = [52, 46, 78, 54, 78][i]; return box(x, 4, w, 28, i ? "s-ok" : "s-bad") + text(x + w / 2, 22, l); }).join("")
    + text(28, 48, "dropped", ' class="s-mut"') + text(192, 48, "printed when level=INFO", ' class="s-mut"') + "</svg>";

  window.CHEATDATA["python-fund"] = {
    lookup: [
      ["wrapper never calls `func`", "the original body never runs", "py-dead"],
      ["\"before / after\" prints around `func(...)`", "trace the wrapper line by line", "py-order"],
      ["`return result + 5`, `x**2`", "compute the original, then apply the change", "py-result"],
      ["two `@` lines", "`a(b(f))`: lower change first", "py-stack"],
      ["`level=logging.…`, DEBUG, INFO", "only the threshold and above print", "py-levels"],
      ["`format=`, `sys.argv[1]`", "argv holds strings; copy the format exactly", "py-argv"]
    ],
    cards: [
      {
        id: "py-dead", wide: true, concept: ["dead-original"], title: "Decorator that ignores the original",
        idea: "`@d` replaces your function with whatever `d` returns.",
        spot: ["the inner function has no `func(...)` call", "the parameter has an odd name, such as `n`"],
        code: "@modify\ndef f(n): ...\n\n# means exactly\nf = modify(f)",
        keys: [["decorator", "takes a function, returns a replacement"], ["wrapper", "the replacement; its body is what runs"], ["`func`", "the original: runs only where it is called"]],
        ex: {
          run: "py", head: ["Call", "Output"],
          code: "def modify(n):            # n IS the function\n    def modifier(n):\n        return \"modifier ran\"\n    return modifier\n\n@modify\ndef list_num(n):\n    return list(range(n))",
          steps: [["list_num(10)", "modifier ran"], ["list_num.__name__", "modifier"]]
        },
        trick: "Search the wrapper for `func(`. If it is not there, ignore the original completely.",
        trap: "What the original would have printed is a tempting wrong option."
      },
      {
        id: "py-order", concept: ["wrapper-order"], title: "Order of the printed lines",
        idea: "Lines appear in the order the `print` calls execute.",
        spot: ["\"Before function execution\"", "`print(greet(\"Ram\"))`", "`func()` called twice"],
        code: "def wrapper(name):\n    print(\"Before\")\n    result = func(name)\n    print(\"After\")\n    return result",
        keys: [["`print`", "shows text at once"], ["`return`", "hands a value back; nothing shows until printed"], ["`return a, b`", "a tuple, printed in round brackets"]],
        ex: {
          run: "py", head: ["Call", "Output"],
          code: "def twice(func):\n    def inner():\n        print(\"started\")\n        return func(), func()\n    return inner\n\n@twice\ndef get():\n    return \"data\"",
          steps: [["print(get())", "started\n('data', 'data')"]]
        },
        trick: "Wrapper prints first; the outer `print` of the returned value comes last.",
        trap: "Calling a function that only `return`s prints nothing."
      },
      {
        id: "py-result", concept: ["wrapper-result"], title: "Wrapper changes the result",
        idea: "Work out what the original returns, then do what the wrapper does to it.",
        spot: ["`result = func(p, q)`", "`return result + 5`"],
        code: "def wrapper(a, b):\n    x = func(a, b)\n    return x ** 2",
        keys: [["inner value", "from the original function"], ["outer value", "what the caller receives"]],
        ex: {
          run: "py", head: ["Call", "Output"],
          code: "def square(func):\n    def wrapper(a, b):\n        return func(a, b) ** 2\n    return wrapper\n\n@square\ndef foo(x, y):\n    return x - y",
          steps: [["foo(5, 2)", "9"]]
        },
        trick: "Two steps on paper: `5 - 2 = 3`, then `3² = 9`.",
        trap: "Stopping at the intermediate value (3) is the usual slip."
      },
      {
        id: "py-stack", concept: ["stacked-order"], title: "Two decorators",
        idea: "The decorator nearest `def` wraps first, so its change is applied first.",
        spot: ["two `@` lines above one `def`"],
        code: "@modify\n@update\ndef mylist(l): ...\n\nmylist = modify(update(mylist))",
        keys: [["`res[::-1]`", "reverses; does not sort"], ["`x / 2`", "gives a float: `8.0`"]],
        ex: {
          run: "py", head: ["Call", "Output"],
          code: "def modify(f):\n    return lambda l: f(l)[::-1]\ndef update(f):\n    return lambda l: [x / 2 for x in f(l)]\n\n@modify\n@update\ndef mylist(l):\n    return [i ** 2 for i in l]",
          steps: [["mylist([2, 4, 1])", "[0.5, 8.0, 2.0]"]]
        },
        svg: LAYERS,
        trick: "Read the results from the inside out: original, lower `@`, upper `@`.",
        trap: "Applying the top decorator first, or sorting instead of reversing."
      },
      {
        id: "py-levels", concept: ["log-levels"], title: "Logging levels",
        idea: "`level` is a threshold: quieter messages are thrown away.",
        spot: ["`basicConfig(level=...)`", "`python log.py 25 5`", "`logging.debug` in one branch"],
        code: "import logging\nlogging.basicConfig(\n    level=logging.INFO,\n    format=\"%(levelname)s - %(message)s\")",
        keys: [["order", "DEBUG < INFO < WARNING < ERROR < CRITICAL"], ["no `level=`", "the threshold is WARNING"], ["method", "threshold first, then follow the `if`"]],
        ex: {
          run: "script", head: ["Command", "Output"],
          code: "import logging, sys\nlogging.basicConfig(\n    level=logging.INFO,\n    format=\"%(levelname)s - %(message)s\")\na, b = int(sys.argv[1]), int(sys.argv[2])\nlogging.info(\"checking\")\nif a % b == 0:\n    logging.debug(\"divides\")\nelse:\n    logging.warning(\"does not divide\")",
          steps: [["python app.py 25 5", "INFO - checking"], ["python app.py 25 4", "INFO - checking\nWARNING - does not divide"]]
        },
        svg: BAR,
        trick: "Cross out every call below the threshold before reading the branches.",
        trap: "A DEBUG line under `level=INFO` prints nothing, even though the branch ran."
      },
      {
        id: "py-argv", concept: ["log-format-argv"], title: "Log format and `sys.argv`",
        idea: "The format string is a template for each line; the command words arrive as strings.",
        spot: ["`%(levelname)s:%(message)s`", "`if sys.argv[1] == 'debug'`"],
        code: "# python code.py debug\nsys.argv      # ['code.py', 'debug']\nsys.argv[1]   # 'debug'",
        keys: [["`argv[0]`", "the file name"], ["`argv[1]`", "first word after it, always a `str`"], ["`int(...)`", "needed before arithmetic"]],
        ex: {
          run: "script", head: ["Command", "Output"],
          code: "import logging, sys\nlogging.basicConfig(\n    level=logging.INFO,\n    format=\"%(levelname)s:%(message)s\")\nlogging.warning(\"testing\")\nif sys.argv[1] == \"info\":\n    logging.info(\"works\")\nif sys.argv[1] == \"debug\":\n    logging.debug(\"debugging\")\nlogging.warning(\"done\")",
          steps: [["python app.py debug", "WARNING:testing\nWARNING:done"], ["python app.py info", "WARNING:testing\nINFO:works\nWARNING:done"]]
        },
        trick: "The word typed after the file name picks the branch; it does **not** set the log level.",
        trap: "`%(levelname)s:%(message)s` has no spaces around the colon. Options with `INFO: x` are wrong."
      }
    ]
  };
})();
