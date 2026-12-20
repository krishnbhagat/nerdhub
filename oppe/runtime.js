// The frame has a unique opaque origin. Its worker receives only local runtime
// files and this run's input. No site storage, network, or account is needed.
function isolate() {
  const channel = new MessageChannel();
  let worker;
  channel.port1.onmessage = ({ data }) => {
    if (data.files) {
      const url = URL.createObjectURL(
        new Blob(
          [data.files["pyodide.js"], "\n", data.files["pyodide.asm.js"], "\n", data.files["worker.js"]],
          { type: "text/javascript" },
        ),
      );
      worker = new Worker(url);
      URL.revokeObjectURL(url);
      worker.onerror = (e) => channel.port1.postMessage({ error: e.message });
      worker.onmessage = (e) => channel.port1.postMessage(e.data);
    }
    if (data.stop) worker.terminate();
    else worker.postMessage(data);
  };
  parent.postMessage("oppe-ready", "*", [channel.port2]);
}

let assets, cancel;
async function load() {
  const files = [
    "pyodide.js",
    "pyodide.asm.js",
    "pyodide.asm.wasm",
    "python_stdlib.zip",
    "pyodide-lock.json",
    "worker.js",
  ];
  return Object.fromEntries(
    await Promise.all(
      files.map(async (name) => {
        const res = await fetch(name === "worker.js" ? name : "vendor/" + name);
        if (!res.ok) throw Error("Could not load " + name);
        return [name, await res.blob()];
      }),
    ),
  );
}
export function stop() {
  cancel?.();
}
export function execute(code, inputs, trace, status) {
  stop();
  return new Promise((resolve, reject) => {
    const frame = document.createElement("iframe");
    frame.hidden = true;
    frame.sandbox = "allow-scripts";
    let port,
      timer,
      done = false;
    const results = [];
    function finish(error) {
      if (done) return;
      done = true;
      clearTimeout(timer);
      window.removeEventListener("message", ready);
      port?.postMessage({ stop: true });
      port?.close();
      frame.remove();
      cancel = null;
      if (error) reject(Error(error));
      else resolve(results);
    }
    function next() {
      if (results.length === inputs.length) return finish();
      status(
        trace ? "Recording steps…" : "Running case " + (results.length + 1) + " of " + inputs.length + "…",
      );
      clearTimeout(timer);
      timer = setTimeout(() => finish("Time limit reached (5 seconds). Check your loop conditions."), 5000);
      port.postMessage({ code, input: inputs[results.length], trace });
    }
    async function ready(e) {
      if (e.source !== frame.contentWindow || e.data !== "oppe-ready") return;
      window.removeEventListener("message", ready);
      port = e.ports[0];
      port.onmessage = ({ data }) => {
        if (done) return;
        if (data.error) return finish(String(data.error));
        if (data.ready) return next();
        results.push(data);
        next();
      };
      try {
        assets ??= load();
        const files = await assets;
        if (!done) port.postMessage({ files });
      } catch {
        assets = null;
        finish("Python failed to download. Check your connection and retry.");
      }
    }
    cancel = () => finish("Stopped.");
    status("Starting Python locally… First load is about 14 MB.");
    timer = setTimeout(() => finish("Python took too long to start. Retry when connected."), 60000);
    window.addEventListener("message", ready);
    frame.srcdoc = `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval' blob:; worker-src blob:; connect-src 'none'"><script>(${isolate.toString()})()</script>`;
    document.body.append(frame);
  });
}
