// Concatenated after Pyodide in the isolated worker. Trace only student lines.
const harness = `
import io, sys, json, traceback, reprlib
def _run(source, sample, tracing):
    old = sys.stdin, sys.stdout, sys.stderr
    frames = []
    class Output(io.StringIO):
        def write(self, s):
            if self.tell() + len(s) > 32000:
                raise ValueError("Output exceeds 32,000 characters")
            return super().write(s)
    out = Output()
    sys.stdin, sys.stdout, sys.stderr = io.StringIO(sample + '\\n'), out, out
    def capture(frame, event, arg):
        if frame.f_code.co_filename != 'answer.py': return None
        if event in ('line','return') and len(frames)<200:
            values = {k:reprlib.repr(v) for k,v in list(frame.f_locals.items())[:18] if not k.startswith('__') and not callable(v)}
            frames.append([frame.f_lineno,frame.f_code.co_name,event,values,out.getvalue()[-300:]])
        return capture
    error = ''
    try:
        compiled = compile(source,'answer.py','exec')
        if tracing: sys.settrace(capture)
        exec(compiled,{'__name__':'__main__'})
    except SystemExit as exc:
        if exc.code: error=str(exc)
    except BaseException:
        error=traceback.format_exc(limit=-5)[-2000:]
    finally:
        sys.settrace(None)
        sys.stdin, sys.stdout, sys.stderr=old
    return json.dumps(dict(output=out.getvalue(),errorText=error,frames=frames))
_run(_source,_sample,_tracing)
`;
let runtime;
self.onmessage = async ({ data }) => {
  try {
    if (data.files) {
      self.fetch = async (url) => {
        const name = String(url).split("/").pop();
        if (!Object.hasOwn(data.files, name))
          throw Error("Only the bundled Python standard library is available.");
        return new Response(data.files[name], {
          headers: {
            "Content-Type": name.endsWith(".wasm") ? "application/wasm" : "application/octet-stream",
          },
        });
      };
      runtime = await self.loadPyodide({ indexURL: "https://runtime.invalid/" });
      postMessage({ ready: true });
    } else {
      runtime.globals.set("_source", data.code);
      runtime.globals.set("_sample", data.input);
      runtime.globals.set("_tracing", data.trace);
      postMessage(JSON.parse(runtime.runPython(harness)));
    }
  } catch (e) {
    postMessage({ error: String(e) });
  }
};
