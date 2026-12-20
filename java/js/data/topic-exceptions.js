/* Topic: exceptions (Week 7). All teaching text is [ADDED]; every program is fresh (no past-question code).
 * Programs shown here are compiled and run by tests/assertions_exceptions.py, which reads them from this file. */
(function(){
function A(){return [].slice.call(arguments).map(function(n){return "Texceptions-"+n})}
function J(src){return "```java\n"+src+"\n```"}
/* choice question: rows are [choice, why, cause]; a row without a cause is correct */
function M(id,concept,diff,twist,stem,rows,hints,explain,asserts){
  var key=[],notes={},o={id:id,concept:concept,diff:diff,stem:stem,hints:hints,explain:explain,tag:"[ADDED]"};
  rows.forEach(function(r,i){var L="ABCDE"[i];notes[L]={why:r[1]};if(r[2])notes[L].cause=r[2];else key.push(L)});
  o.type=key.length>1?"MSQ":"MCQ";o.key=key.length>1?key:key[0];o.options=rows.map(function(r){return r[0]});o.optionNotes=notes;
  if(twist)o.twist=twist;if(asserts)o.asserts=asserts;return o;
}
function T(type,id,concept,diff,twist,stem,key,hints,explain,asserts){
  var o={id:id,concept:concept,type:type,diff:diff,stem:stem,key:key,hints:hints,explain:explain,tag:"[ADDED]"};
  if(twist)o.twist=twist;if(asserts)o.asserts=asserts;return o;
}
/* unwind canvas: frames [[id, method, status]] first called first; exc [class, frame id] */
function U(frames,exc){var c={kind:"unwind",frames:frames.map(function(f){return {id:f[0],method:f[1],status:f[2]}})};if(exc)c.exception={cls:exc[0],at:exc[1]};return c}
/* synced strip: only the calls that have not finished, bottom first */
function LIVE(ids){return {kind:"stack",title:"Calls still on the stack",items:ids.map(function(i){return {id:i,value:"`"+i+"`"}})}}
function MT(a,av,b,bv,c,cv){return [{label:a,value:av},{label:b,value:bv},{label:c,value:cv}]}

/* ================= programs ================= */
var VEND=`public class Main {
    static void drop(int coins) {
        System.out.println("check coins");
        if (coins < 2) {
            throw new IllegalStateException("need 2 coins");
        }
        System.out.println("can drops");
    }
    static void serve(int coins) {
        System.out.println("serve start");
        drop(coins);
        System.out.println("serve end");
    }
    public static void main(String[] args) {
        try {
            serve(1);
            System.out.println("thank you");
        } catch (IllegalStateException e) {
            System.out.println("refund: " + e.getMessage());
        }
        System.out.println("ready again");
    }
}`;
var SHELF=`public class Main {
    public static void main(String[] args) {
        int[] shelf = {7, 9};
        int[] asked = {1, 5, 0};
        for (int slot : asked) {
            try {
                System.out.println("slot " + slot);
                System.out.println("holds " + shelf[slot]);
            } catch (ArrayIndexOutOfBoundsException e) {
                System.out.println("no such slot");
            }
        }
        System.out.println("done");
    }
}`;
var ORDER=`public class Main {
    public static void main(String[] args) {
        try {
            Object label = "pen";
            Integer number = (Integer) label;
            System.out.println("number " + number);
        } catch (ArithmeticException e) {
            System.out.println("sum problem");
        } catch (RuntimeException e) {
            System.out.println("general problem");
        } catch (Exception e) {
            System.out.println("last resort");
        }
        System.out.println("end");
    }
}`;
var BREW=`public class Main {
    static void brew() {
        try {
            System.out.println("heat");
            throw new RuntimeException("no water");
        } finally {
            System.out.println("switch off");
        }
    }
    public static void main(String[] args) {
        try {
            brew();
            System.out.println("enjoy");
        } catch (RuntimeException e) {
            System.out.println("caught: " + e.getMessage());
        } finally {
            System.out.println("cup returned");
        }
    }
}`;

var PARCEL=`class LockerFullException extends Exception {
    LockerFullException(int bay) {
        super("bay " + bay + " is full");
    }
}
public class Main {
    static void store(int bay, boolean full) throws LockerFullException {
        if (full) {
            throw new LockerFullException(bay);
        }
        System.out.println("stored in bay " + bay);
    }
    public static void main(String[] args) {
        try {
            store(3, false);
            store(4, true);
            store(5, false);
        } catch (LockerFullException e) {
            System.out.println(e.getMessage());
        }
    }
}`;
var REFUSED=`class BlankNameException extends RuntimeException {
    BlankNameException(String message) {
        super(message);
    }
}
class Badge {
    static int started = 0;
    final String name;
    Badge(String name) {
        started++;
        if (name.isEmpty()) {
            throw new BlankNameException("badge " + started + " has no name");
        }
        this.name = name;
    }
}
public class Main {
    public static void main(String[] args) {
        Badge last = null;
        for (String name : new String[] {"Mei", "", "Omar"}) {
            try {
                last = new Badge(name);
            } catch (BlankNameException e) {
                System.out.println(e.getMessage());
            }
            System.out.println(last.name + " " + Badge.started);
        }
    }
}`;
var TEXT=`class JamException extends Exception {
    JamException(String message) {
        super(message);
    }
}
public class Main {
    public static void main(String[] args) {
        Exception plain = new Exception();
        JamException jam = new JamException("tray 2");
        System.out.println(plain.getMessage());
        System.out.println(jam.getMessage());
        System.out.println(jam);
    }
}`;

var BOOTH=`class SoldOutException extends Exception {
    SoldOutException(String message) {
        super(message);
    }
}
public class Main {
    static void sell(int left) throws SoldOutException {
        if (left == 0) {
            throw new SoldOutException("show is sold out");
        }
        System.out.println("ticket sold");
    }
    static void queue(int left) throws SoldOutException {
        try {
            sell(left);
            System.out.println("next person");
        } catch (SoldOutException e) {
            System.out.println("booth closes");
            throw e;
        }
    }
    public static void main(String[] args) {
        try {
            queue(4);
            queue(0);
            System.out.println("all served");
        } catch (SoldOutException e) {
            System.out.println("office: " + e.getMessage());
        }
    }
}`;
var SIBLING=`public class Main {
    static void ride() {
        try {
            throw new IllegalArgumentException("flat tyre");
        } catch (IllegalArgumentException e) {
            System.out.println("first handler");
            throw e;
        } catch (RuntimeException e) {
            System.out.println("second handler");
        }
        System.out.println("ride over");
    }
    public static void main(String[] args) {
        try {
            ride();
        } catch (RuntimeException e) {
            System.out.println("shop: " + e.getMessage());
        }
    }
}`;
var PRECISE=`class SoldOutException extends Exception { }
public class Main {
    static void sell() throws SoldOutException {
        throw new SoldOutException();
    }
    static void audit() throws SoldOutException {
        try {
            sell();
        } catch (Exception e) {
            System.out.println("noted");
            throw e;
        }
    }
    public static void main(String[] args) {
        try {
            audit();
        } catch (SoldOutException e) {
            System.out.println("handled " + e.getClass().getSimpleName());
        }
    }
}`;

var PRINTER=`class PrintJobException extends Exception {
    PrintJobException(String message) {
        super(message);
    }
}
public class Main {
    static void pull(int sheets) {
        if (sheets == 0) {
            throw new IllegalStateException("tray is empty");
        }
        System.out.println("sheet pulled");
    }
    static void print(int sheets) throws PrintJobException {
        try {
            pull(sheets);
        } catch (IllegalStateException low) {
            PrintJobException job = new PrintJobException("job 7 failed");
            job.initCause(low);
            throw job;
        }
    }
    public static void main(String[] args) {
        try {
            print(0);
        } catch (PrintJobException e) {
            System.out.println(e.getMessage());
            System.out.println(e.getCause().getMessage());
            System.out.println(e.getCause().getClass().getSimpleName());
        }
    }
}`;
var ONCE=`public class Main {
    public static void main(String[] args) {
        Exception root = new Exception("valve stuck");
        RuntimeException alarm = new RuntimeException("pump alarm", root);
        try {
            alarm.initCause(new Exception("power cut"));
        } catch (IllegalStateException refused) {
            System.out.println("cause is already set");
        }
        System.out.println(alarm.getCause().getMessage());
        System.out.println(root.getCause());
    }
}`;
var WRAPONLY=`public class Main {
    public static void main(String[] args) {
        Exception root = new Exception("valve stuck");
        RuntimeException alarm = new RuntimeException(root);
        System.out.println(alarm.getMessage());
        System.out.println(alarm.getCause() == root);
    }
}`;

var OVEN=`public class Main {
    static int bake(int degrees, int minutes) {
        assert degrees > 0 : "degrees must be positive";      // check 1
        assert minutes > 0 : "minutes must be positive";      // check 2
        int heat = degrees * minutes;
        assert heat < 10000 : "too much heat " + heat;        // check 3
        return heat;
    }
    public static void main(String[] args) {
        System.out.println(bake(180, 20));
        System.out.println(bake(200, 60));
        System.out.println("shelf clear");
    }
}`;
var BADGE=`public class Main {
    static String badge(String code) {
        assert code.length() == 4 : "four characters";   // check 1
        assert code != null : "code missing";            // check 2
        return "badge " + code;
    }
    public static void main(String[] args) {
        System.out.println(badge("AB12"));
        System.out.println(badge(null));
    }
}`;
var ERR=`public class Main {
    static void water(int ml) {
        assert ml > 0 : ml;
        System.out.println("poured " + ml);
    }
    public static void main(String[] args) {
        try {
            water(-4);
        } catch (Exception e) {
            System.out.println("exception handler");
        } catch (AssertionError e) {
            System.out.println("assertion handler: " + e.getMessage());
        }
        System.out.println("plant done");
    }
}`;

var PARK=`class Gate {
    static boolean admit(int age) {
        assert age >= 12 : "gate: too young";
        return true;
    }
}
class Ride {
    static boolean board(int height) {
        assert height >= 120 : "ride: too short";
        return true;
    }
}
public class Main {
    public static void main(String[] args) {
        System.out.println("ride " + Ride.board(150));
        System.out.println("gate " + Gate.admit(10));
        System.out.println("ride " + Ride.board(100));
        System.out.println("enjoy");
    }
}`;
var METER=`public class Main {
    static int reads = 0;
    static boolean sensorOk() {
        reads++;
        return true;
    }
    public static void main(String[] args) {
        assert sensorOk() : "sensor failed";
        System.out.println("reads " + reads);
    }
}`;

/* ================= players ================= */
var P_UNWIND=(function(){
  var C="IllegalStateException";
  return {t:"player",title:"A throw climbs down the stack",frames:[
    {canvas:U([["main","main","waiting"],["serve","serve(1)","waiting"],["drop","drop(1)","throwing"]],[C,"drop"]),active:["drop","exception"],metrics:MT("Live calls",3,"Lines printed",2,"Handler found","not yet"),caption:"`drop` throws. It has no `try`, so its remaining line, `can drops`, will never run.",sync:LIVE(["main","serve","drop"]),asserts:A(101)},
    {canvas:U([["main","main","waiting"],["serve","serve(1)","throwing"],["drop","drop(1)","unwound"]],[C,"serve"]),active:["serve","exception"],actionEdge:{from:"drop",to:"serve",label:"same exception moves to the caller"},metrics:MT("Live calls",2,"Lines printed",2,"Handler found","not yet"),caption:"`drop` is removed. `serve` has no `try` either, so `serve end` is skipped too.",sync:LIVE(["main","serve"]),asserts:A(101)},
    {canvas:U([["main","main","catching"],["serve","serve(1)","unwound"],["drop","drop(1)","unwound"]],[C,"main"]),active:["main","exception"],actionEdge:{from:"serve",to:"main",label:"reaches a try with a matching catch"},metrics:MT("Live calls",1,"Lines printed",2,"Handler found","`main`"),caption:"`main` was inside a `try`. The rest of that block, `thank you`, is skipped and `catch` is chosen.",sync:LIVE(["main"]),asserts:A(101)},
    {canvas:U([["main","main","catching"],["serve","serve(1)","unwound"],["drop","drop(1)","unwound"]]),active:["main"],metrics:MT("Live calls",1,"Lines printed",3,"Handler found","`main`"),caption:"The handler runs and prints `refund: need 2 coins`. The exception is now finished.",sync:LIVE(["main"]),asserts:A(101)},
    {canvas:U([["main","main","done"],["serve","serve(1)","unwound"],["drop","drop(1)","unwound"]]),active:["main"],metrics:MT("Live calls",0,"Lines printed",4,"Handler found","`main`"),caption:"Execution continues after the whole `try`-`catch`: `ready again`. It never jumps back into `drop`.",sync:LIVE([]),asserts:A(101)}
  ]};
})();
var P_FINALLY=(function(){
  var C="RuntimeException";
  return {t:"player",title:"Extra, not asked in PYQs: finally on the way out",frames:[
    {canvas:U([["main","main","waiting"],["brew","brew","throwing"]],[C,"brew"]),active:["brew","exception"],metrics:MT("Live calls",2,"Lines printed",1,"`finally` blocks run",0),caption:"`brew` has printed `heat` and thrown. Its `try` has no `catch`, only `finally`.",sync:LIVE(["main","brew"]),asserts:A(104)},
    {canvas:U([["main","main","waiting"],["brew","brew","throwing"]],[C,"brew"]),active:["brew"],metrics:MT("Live calls",2,"Lines printed",2,"`finally` blocks run",1),caption:"Before `brew` is removed, its `finally` runs and prints `switch off`. The exception is still pending.",sync:LIVE(["main","brew"]),asserts:A(104)},
    {canvas:U([["main","main","catching"],["brew","brew","unwound"]],[C,"main"]),active:["main","exception"],actionEdge:{from:"brew",to:"main",label:"exception leaves brew"},metrics:MT("Live calls",1,"Lines printed",2,"`finally` blocks run",1),caption:"Now `brew` is gone. `main` skips `enjoy` and picks its matching `catch`.",sync:LIVE(["main"]),asserts:A(104)},
    {canvas:U([["main","main","catching"],["brew","brew","unwound"]]),active:["main"],metrics:MT("Live calls",1,"Lines printed",3,"`finally` blocks run",1),caption:"The `catch` prints `caught: no water` first.",sync:LIVE(["main"]),asserts:A(104)},
    {canvas:U([["main","main","done"],["brew","brew","unwound"]]),active:["main"],metrics:MT("Live calls",0,"Lines printed",4,"`finally` blocks run",2),caption:"Then the `finally` of `main` prints `cup returned`. Order: `catch` first, its `finally` second.",sync:LIVE([]),asserts:A(104)}
  ]};
})();
var P_RETHROW=(function(){
  var C="SoldOutException";
  return {t:"player",title:"Caught, noted, thrown again",frames:[
    {canvas:U([["main","main","waiting"],["queue","queue(0)","waiting"],["sell","sell(0)","throwing"]],[C,"sell"]),active:["sell","exception"],metrics:MT("Exception objects",1,"Times caught",0,"Lines printed",2),caption:"`queue(4)` already printed two lines. Now `sell(0)` throws a new `SoldOutException`.",sync:LIVE(["main","queue","sell"]),asserts:A(121)},
    {canvas:U([["main","main","waiting"],["queue","queue(0)","catching"],["sell","sell(0)","unwound"]],[C,"queue"]),active:["queue","exception"],actionEdge:{from:"sell",to:"queue",label:"first catch"},metrics:MT("Exception objects",1,"Times caught",1,"Lines printed",3),caption:"`queue` catches it, so `next person` is skipped. The handler prints `booth closes`.",sync:LIVE(["main","queue"]),asserts:A(121)},
    {canvas:U([["main","main","waiting"],["queue","queue(0)","throwing"],["sell","sell(0)","unwound"]],[C,"queue"]),active:["queue","exception"],metrics:MT("Exception objects",1,"Times caught",1,"Lines printed",3),caption:"`throw e;` throws the **same object** again, from inside `queue`.",sync:LIVE(["main","queue"]),asserts:A(121,122)},
    {canvas:U([["main","main","catching"],["queue","queue(0)","unwound"],["sell","sell(0)","unwound"]],[C,"main"]),active:["main","exception"],actionEdge:{from:"queue",to:"main",label:"second catch"},metrics:MT("Exception objects",1,"Times caught",2,"Lines printed",3),caption:"`queue` is removed. `main` skips `all served` and enters its own `catch`.",sync:LIVE(["main"]),asserts:A(121)},
    {canvas:U([["main","main","done"],["queue","queue(0)","unwound"],["sell","sell(0)","unwound"]]),active:["main"],metrics:MT("Exception objects",1,"Times caught",2,"Lines printed",4),caption:"`main` prints `office: show is sold out`: the message never changed on the way.",sync:LIVE([]),asserts:A(121)}
  ]};
})();
var P_CHAIN=(function(){
  var L="IllegalStateException",H="PrintJobException";
  return {t:"player",title:"A low failure wrapped in a high one",frames:[
    {canvas:U([["main","main","waiting"],["print","print(0)","waiting"],["pull","pull(0)","throwing"]],[L,"pull"]),active:["pull","exception"],metrics:MT("Exception objects",1,"`job` cause","no `job` yet","Lines printed",0),caption:"`pull(0)` throws the low-level problem: `tray is empty`.",sync:LIVE(["main","print","pull"]),asserts:A(131)},
    {canvas:U([["main","main","waiting"],["print","print(0)","catching"],["pull","pull(0)","unwound"]],[L,"print"]),active:["print","exception"],actionEdge:{from:"pull",to:"print",label:"caught as low"},metrics:MT("Exception objects",1,"`job` cause","no `job` yet","Lines printed",0),caption:"`print` catches it and calls it `low`. Callers of `print` should hear about a print job, not a tray.",sync:LIVE(["main","print"]),asserts:A(131)},
    {canvas:U([["main","main","waiting"],["print","print(0)","catching"],["pull","pull(0)","unwound"]]),active:["print"],metrics:MT("Exception objects",2,"`job` cause","`low`","Lines printed",0),caption:"A second object, `job`, is built. `job.initCause(low)` stores the first one inside it.",sync:LIVE(["main","print"]),asserts:A(131)},
    {canvas:U([["main","main","waiting"],["print","print(0)","throwing"],["pull","pull(0)","unwound"]],[H,"print"]),active:["print","exception"],metrics:MT("Exception objects",2,"`job` cause","`low`","Lines printed",0),caption:"`throw job;` sends the **new** object upward. `low` travels inside it.",sync:LIVE(["main","print"]),asserts:A(131)},
    {canvas:U([["main","main","catching"],["print","print(0)","unwound"],["pull","pull(0)","unwound"]],[H,"main"]),active:["main","exception"],actionEdge:{from:"print",to:"main",label:"caught as PrintJobException"},metrics:MT("Exception objects",2,"`job` cause","`low`","Lines printed",0),caption:"`main` catches the high-level type. A `catch` for `IllegalStateException` would not match it.",sync:LIVE(["main"]),asserts:A(131)},
    {canvas:U([["main","main","done"],["print","print(0)","unwound"],["pull","pull(0)","unwound"]]),active:["main"],metrics:MT("Exception objects",2,"`job` cause","`low`","Lines printed",3),caption:"`getMessage()` reads the outer text; `getCause().getMessage()` reads the inner one.",sync:LIVE([]),asserts:A(131)}
  ]};
})();
var P_ASSERT=(function(){
  var C="AssertionError";
  return {t:"player",title:"The first false assert ends the run (-ea)",frames:[
    {canvas:U([["main","main","waiting"],["bake","bake(180, 20)","done"]]),active:["bake"],metrics:MT("Checks passed",3,"Lines printed",1,"Handler found","not needed"),caption:"All three checks of `bake(180, 20)` are true, so they are silent. `main` prints `3600`.",sync:LIVE(["main"]),asserts:A(141)},
    {canvas:U([["main","main","waiting"],["bake","bake(200, 60)","throwing"]],[C,"bake"]),active:["bake","exception"],metrics:MT("Checks passed",5,"Lines printed",1,"Handler found","not yet"),caption:"In `bake(200, 60)`, checks 1 and 2 pass and `heat` is 12000. Check 3 is false, so an `AssertionError` with its detail is thrown.",sync:LIVE(["main","bake"]),asserts:A(141)},
    {canvas:U([["main","main","throwing"],["bake","bake(200, 60)","unwound"]],[C,"main"]),active:["main","exception"],actionEdge:{from:"bake",to:"main",label:"no catch in bake"},metrics:MT("Checks passed",5,"Lines printed",1,"Handler found","not yet"),caption:"`bake` never returns a value, so the second `println` in `main` cannot run.",sync:LIVE(["main"]),asserts:A(141)},
    {canvas:U([["main","main","unwound"],["bake","bake(200, 60)","unwound"]]),active:["main"],metrics:MT("Checks passed",5,"Lines printed",1,"Handler found","none"),caption:"Nobody catches it. The program stops with the error; `shelf clear` is never printed.",sync:LIVE([]),asserts:A(141)}
  ]};
})();

/* ================= topic ================= */
APP.registerTopic("exceptions",{
 name:"Exception Handling and Assertions",
 tagline:"When a line fails, control leaves it. Your job is to say where it lands.",
 story:"A normal program runs line after line. A `throw` breaks that order: Java walks back through the calls that are still open, looking for someone willing to take the problem. Along the way, lines are skipped. Almost every question here asks **which lines still run**, **which object arrives**, and, for `assert`, **whether the check is even switched on**.",
 mindmap:{center:"Where does control go?",branches:[
  {t:"Throwing",kids:["throw object","skipped lines","stack unwinding"]},
  {t:"Handling",kids:["catch by type","catch order","continue after"]},
  {t:"Declaring",kids:["checked","unchecked","throws clause"]},
  {t:"Passing on",kids:["rethrow","wrap","cause"]},
  {t:"Checking",kids:["assert","first false one","-ea switch"]}]},
 connect:[
  ["throw","catch","the thrown object's class decides which handler matches"],
  ["checked","throws clause","a checked exception must be caught or declared, and the compiler enforces it"],
  ["catch","rethrow","a handler may do part of the work and pass the same object on"],
  ["rethrow","chaining","instead of the same object, a new one can carry the old one as its cause"],
  ["assert","unwinding","a failed check throws an `AssertionError`, which travels like any other throw"]],
 roadmap:[["A throw leaves the line","ex-flow"],["Your own types, checked or not","ex-custom"],["Catch and throw again","ex-rethrow"],["Keeping the first reason","ex-chain"],["Assertions in order","ex-assert"],["Switching assertions on","ex-ea"]],
 prereqs:["r-run","r-class","r-references"],
 prereqCheck:[
  M("ex-pre-1","checked-unchecked","easy",null,"A program prints one line and then fails while running. What do you see?",[
    ["Nothing, because the whole program is rejected","That describes a compilation error: the program never starts.","Mixing compile time and run time"],
    ["The printed line, then the report of the failure","What was printed stays printed."],
    ["The report only, and the printed line is removed","Output cannot be taken back.","Thinking a failure undoes output"]],["Did the program start?","Can printed text disappear?"],"A runtime failure keeps all earlier output.",A(241)),
  M("ex-pre-2","custom-exception","easy",null,"`class Base { Base(String s) { System.out.print(s); } }` `class Child extends Base { Child() { super(\"hi\"); } }` What does `new Child();` print?",[
    ["`hi`","`super(\"hi\")` passes the text to the parent constructor, which prints it."],
    ["Nothing","The parent constructor runs and prints.","Ignoring `super(...)`"],
    ["`Child`","No line prints a class name.","Guessing output"]],["Which constructor does `super` call?","What does it do with the text?"],"`super(...)` runs the parent constructor with that argument. Custom exceptions use exactly this.",A(242)),
  T("TF","ex-pre-3","try-abort","easy",null,"A variable of type `RuntimeException` may point to an object of a subclass such as `IllegalStateException`.","True",["Is the subclass a kind of the parent?","Think of an upcast."],"A parent-type variable accepts child objects. `catch` blocks match in the same way.",A(243))
 ],
 concepts:{
  "try-abort":{name:"Throw, catch and skipped lines",sub:"custom-exceptions",ease:1,repair:"Picture a finger on the running line. When something is thrown, the finger leaves that line and never returns to it. It lands in the nearest matching handler, and then moves to whatever follows that whole `try`-`catch` block."},
  "custom-exception":{name:"Custom exception classes",sub:"custom-exceptions",ease:1,repair:"Your own exception is an ordinary class that extends an exception class. The constructor hands a text to the parent with `super`, and `getMessage()` later returns exactly that text. The class name appears in output only if the code prints the object or its class."},
  "checked-unchecked":{name:"Checked and unchecked",sub:"custom-exceptions",ease:2,repair:"Look at the parent chain of the exception class. If it passes through `RuntimeException` or `Error`, the compiler asks nothing of you. Otherwise every method on the way must either catch it or announce it with `throws`."},
  "rethrow":{name:"Rethrowing",sub:"custom-exceptions",ease:2,repair:"A handler can print a note and then use `throw e;`. The same object starts travelling again from that point, so the rest of the method is skipped. The next handler must be further down the stack, in a caller or in an outer `try`."},
  "chaining":{name:"Chained exceptions",sub:"chained-exceptions",ease:2,repair:"Chaining puts one exception inside another, like a note in an envelope. `getMessage()` reads the envelope and `getCause()` opens it to give the inner object. The inner object is set once, by `initCause` or by a constructor."},
  "assert-first-fail":{name:"The first false assertion",sub:"assertions",ease:1,repair:"With assertions on, run the program line by line and test each `assert` only when control reaches it. A true one does nothing at all. The first false one throws, so nothing after it runs."},
  "assert-enable":{name:"Switching assertions on",sub:"assertions",ease:2,repair:"Assertions are off unless the `java` command turns them on. `-ea` turns them on for all your classes, while `-ea:Name` turns them on for that one class. In a class that is off, the condition is not even calculated."},
  "assert-order-null":{name:"Check order and `null`",sub:"assertions",ease:2,repair:"Checks protect only the lines after them. If a check calls a method on a variable that may be `null`, the `null` test must come first. Otherwise the call itself fails with a `NullPointerException` before any assertion can report the problem."}
 },
 sections:[
 /* ---------------- 1 ---------------- */
 {id:"ex-flow",title:"A throw leaves the line at once",studying:"which lines run, and which are skipped, when something is thrown",why:"most output questions in this topic are decided by skipped lines",plain:"A failing line does not finish. Control jumps to someone who can take over.",concepts:["try-abort"],needs:["r-run"],
  invariant:"A statement that throws never completes, and control never comes back to continue the block it left.",
  levers:["Move the `try` inside or outside a loop","Change the type named in `catch`","Change which call fails first","Remove the `catch` completely"],
  terms:[["exception","an object that describes a problem and can be thrown"],["throw","the statement that sends an exception object away from the current line"],["`try` block","the lines being watched for a thrown object"],["`catch` block","the lines that take over when a matching object is thrown; also called a handler"],["stack unwinding","removing unfinished calls, newest first, until a handler is found"],["uncaught","thrown and never matched by any handler, which ends the program"]],
  diagnostic:M("ex-flow-d","try-abort","easy",null,"Inside `main`: `try { System.out.print(\"a \"); Object x = null; x.hashCode(); System.out.print(\"b \"); } catch (RuntimeException e) { System.out.print(\"c \"); } System.out.print(\"d\");` What is printed?",[
    ["`a c d`","The failing call skips `b`, the handler runs, and the program goes on."],
    ["`a b c d`","`b` comes after the failing line, inside the same `try`.","Resuming the `try` block"],
    ["`a c`","After a handler, the program continues below the block.","Ending the program at `catch`"]],["Which line fails?","Where does control go after the handler?"],"The rest of the `try` is skipped; code after the whole block still runs.",A(231)),
  core:[
   {t:"p",text:"A vending machine runs three steps: `main` asks it to **serve**, serving asks it to **drop** a can, and dropping checks the coins. With one coin too few, the innermost step cannot do its job. It also does not know what to tell the customer. Who decides what happens next?"},
   {t:"p",text:"Think of a worker who meets a problem and passes it to the person who gave them the task, who passes it up again, until someone has instructions for it. The analogy stops here: in Java the workers who pass it on **never finish** their own task. Their remaining lines are dropped."},
   {t:"p",text:"**Why jump instead of continuing?** The next line usually depends on the failed one: you cannot say \"thank you\" for a can that never fell. So Java refuses to run on. It builds an **exception**, an object that records what went wrong, and **throws** it: it removes unfinished calls from the stack, newest first, until it finds one waiting inside a `try` with a `catch` that fits. This removal is **stack unwinding**."},
   {t:"co",kind:"def",title:"The shape",text:"`try { watched lines } catch (Type name) { handler }`. If a watched line (or anything it calls) throws an object that is a `Type`, the handler runs with `name` pointing at that object. Then execution continues **after** the whole block. If nothing is thrown, the handler is skipped."},
   {t:"ex",level:"foundation",title:"One coin short",problem:"What does the vending program print?",code:VEND,lang:"java",asked:"Every printed line, in order.",idea:"Follow the calls down to the `throw`, then walk back up and skip everything that was unfinished.",steps:["`main` enters its `try` and calls `serve(1)`, which prints `serve start`.","`serve` calls `drop(1)`, which prints `check coins`.","`1 < 2` is true, so `drop` throws. Its line `can drops` is skipped.","`drop` has no handler, and `serve` has none: `serve end` is skipped.","`main` has a matching `catch`. `thank you` is skipped, and the handler prints `refund: need 2 coins`.","After the block, `ready again` prints."],answer:"`serve start`, `check coins`, `refund: need 2 coins`, `ready again`",mistake:"Printing `serve end` or `thank you` after the handler, as if the skipped calls resumed.",asserts:A(101)},
   {t:"whatIf",base:"The vending program calls `serve(1)` inside a `try` whose handler names `IllegalStateException`.",twists:[
    {change:"The call becomes `serve(2)`.",predict:"Which lines print?",answer:"It prints `serve start`, `check coins`, `can drops`, `serve end`, `thank you`, `ready again`.",why:"Nothing is thrown, so no line is skipped and the handler is ignored.",asserts:A(102)},
    {change:"The handler names `ArithmeticException` instead.",predict:"What happens?",answer:"It prints `serve start` and `check coins`, then the run ends with an uncaught `IllegalStateException`.",why:"The thrown object is not an `ArithmeticException`, so no handler matches and `ready again` is never reached.",asserts:A(103)},
    {change:"The `try`-`catch` is moved into `serve`, around the call `drop(coins)` only, and `main` has no `try`.",predict:"Is `serve end` printed now?",answer:"Yes. It prints `serve start`, `check coins`, `refund: need 2 coins`, `serve end`, `thank you`, `ready again`.",why:"The exception stops in `serve`, so `serve` and `main` both finish normally.",asserts:A(105)}
   ]},
   P_UNWIND,
   {t:"ex",level:"exam",title:"A handler inside a loop",problem:"The shelf has two slots. What does this print?",code:SHELF,lang:"java",asked:"All printed lines.",idea:"The `try` is inside the loop, so a failure ends only the current round.",steps:["Round 1: `slot 1`, then `holds 9`.","Round 2: `slot 5` prints. Reading `shelf[5]` throws before the second line can print.","The handler prints `no such slot`. The loop body is finished, so the loop moves on.","Round 3: `slot 0`, then `holds 7`.","The loop ends and `done` prints."],answer:"`slot 1`, `holds 9`, `slot 5`, `no such slot`, `slot 0`, `holds 7`, `done`",mistake:"Stopping the whole loop at the first exception.",asserts:A(106)},
   {asserts:A(161),t:"contrast",title:"Where the try sits",lang:"java",left:{label:"Try inside the loop",code:"for (int slot : asked) {\n    try { read(slot); }\n    catch (ArrayIndexOutOfBoundsException e) { }\n}"},right:{label:"Try around the loop",code:"try {\n    for (int slot : asked) { read(slot); }\n}\ncatch (ArrayIndexOutOfBoundsException e) { }"},diff:"The position of `try` compared with `for`.",rule:"Inside: one round is lost and the loop goes on. Outside: all remaining rounds are lost."},
   {t:"yourMove",title:"Which line runs next?",id:"ex-ym-flow",state:{code:"try {\n    serve(1);                 // throws inside\n    System.out.println(\"thank you\");\n} catch (IllegalStateException e) {\n    System.out.println(\"refund\");\n}\nSystem.out.println(\"ready again\");",lang:"java"},prompt:"The handler has just printed `refund`. Which line runs next?",choices:["`System.out.println(\"thank you\");`","`System.out.println(\"ready again\");`","`serve(1);` once more"],key:1,why:["That line is in the block that was abandoned. Java does not go back into it.","The whole `try`-`catch` is now complete, so control continues below it.","Java never retries a failed call by itself."]},
   {t:"co",kind:"breaks",title:"When this breaks",text:"\"The handler takes over\" is true only when the **type** matches. A `catch` for an unrelated exception class is ignored, the object keeps travelling, and if it leaves `main` the program ends with an error report."}
  ],
  deep:[
   {t:"p",text:"**Matching by type.** Handlers are tried from top to bottom and the **first** one whose type fits is used. A parent type fits its children, so `catch (RuntimeException e)` also takes an `ArithmeticException` or a `ClassCastException`. At most one handler of a `try` runs."},
   {t:"ex",level:"tricky",title:"Three handlers, one chosen",problem:"The cast fails. Which message prints?",code:ORDER,lang:"java",asked:"Two lines.",idea:"Take the thrown class and test the handlers in order.",steps:["Casting the text to `Integer` throws a `ClassCastException`.","It is not an `ArithmeticException`, so the first handler is passed over.","It **is** a `RuntimeException`, so the second handler runs: `general problem`.","The third handler also fits, but only one handler runs. Then `end` prints."],answer:"`general problem`, then `end`",mistake:"Running every handler that fits.",asserts:A(107)},
   {asserts:A(107),t:"co",kind:"warn",text:"A child handler placed **after** its parent could never run, so `javac` rejects it. Write specific types first and general types last."},
   {t:"co",kind:"extra",title:"Extra, not asked in PYQs: finally",text:"A `finally` block runs when control leaves its `try`, whether the block ended normally or by an exception. With a `catch` in the same statement, the `catch` runs first and `finally` after it."},
   {t:"code",lang:"java",title:"Extra: two finally blocks",src:BREW,lines:[[7,"runs while `brew` is being left"],[17,"runs after the `catch` of `main`; the output is `heat`, `switch off`, `caught: no water`, `cup returned` [assert:Texceptions-104]"]]},
   P_FINALLY
  ],
  remember:["A throwing statement never finishes; the rest of its block is skipped.","Unfinished calls are removed newest first until a handler fits.","The first matching `catch` runs, and only that one.","After a handler, execution continues below the whole `try`-`catch`.","With no matching handler, earlier output stays and the program ends with an error."],
  teachBack:{prompt:"Why does a line after a failing call, in the same `try`, never run?",model:"Control left the block when the exception was thrown. A handler takes over, and Java then continues after the whole statement, not inside the abandoned block."},
  quiz:[
   T("SA","ex-flow-q1","try-abort","medium",null,"Type the printed text.\n"+J(`public class Main {
    static void step(int n) {
        System.out.print("in" + n + " ");
        if (n == 2) {
            throw new RuntimeException();
        }
        System.out.print("out" + n + " ");
    }
    public static void main(String[] args) {
        try {
            step(1);
            step(2);
            step(3);
        } catch (RuntimeException e) {
            System.out.print("stop ");
        }
        System.out.print("end");
    }
}`),"in1 out1 in2 stop end",["Which call throws?","Is the third call ever made?"],"The second call throws before printing its `out`, and the third call is skipped.",A(201)),
   M("ex-flow-q2","try-abort","medium","BOUNDARY","The very first line of a `try` block throws, and the `catch` matches. How many of the other lines in that `try` block run?",[
    ["All of them, after the handler","Java does not return to the block.","Resuming the `try` block"],
    ["None of them","The block is abandoned at the failing line."],
    ["Only the ones that do not use the failed value","Java does not analyse which lines depend on what.","Imagining a smart skip"]],["Where is control after the throw?","Does it ever come back?"],"Everything after the failing line in that block is skipped.",A(202)),
   M("ex-flow-q3","try-abort","medium",null,"What happens when this runs?\n"+J(`public class Main {
    public static void main(String[] args) {
        System.out.println("open");
        try {
            String s = null;
            s.length();
        } catch (ArithmeticException e) {
            System.out.println("handled");
        }
        System.out.println("close");
    }
}`),[["`open`, `handled`, `close`","The handler does not match a `NullPointerException`.","Thinking any `catch` takes anything"],["`open`, `close`","The exception is not silently dropped.","Thinking unmatched exceptions vanish"],["`open`, then an uncaught `NullPointerException`","No handler fits, so the program ends after the first line."],["A compilation error","The code is legal; the failure happens while running.","Mixing compile time and run time"]],["Which exception is thrown?","Does the handler's type fit it?"],"An unmatched exception ends the run, and earlier output stays.",A(203)),
   M("ex-flow-q4","try-abort","hard","REVERSE","The program must print `left 4 right`.\n"+J(`public class Main {
    public static void main(String[] args) {
        System.out.print("left ");
        try {
            int[] a = {4};
            System.out.print(a[0] + " ");
            System.out.print(a[1] + " ");
        } catch (/* FILL */ e) {
            System.out.print("right");
        }
    }
}`)+"\nWhich types can replace the comment?",[["`ArrayIndexOutOfBoundsException`","It is exactly the class thrown."],["`ArithmeticException`","The thrown object does not fit, so `right` is never printed.","Choosing an unrelated type"],["`RuntimeException`","A parent type also fits the thrown object."],["`ClassCastException`","No cast happens here.","Choosing an unrelated type"]],["What does `a[1]` throw?","Which types are that class or its parents?"],"The class itself and any parent of it will catch the object.",A(204))
  ]
 },
 /* ---------------- 2 ---------------- */
 {id:"ex-custom",title:"Your own types: checked or unchecked",studying:"how to define an exception class and what the compiler demands for it",why:"questions throw their own classes and ask for the message, or whether the code compiles",plain:"An exception class is a normal class. Its parent decides how strict the compiler is.",concepts:["custom-exception","checked-unchecked"],needs:["r-class"],
  invariant:"The parent chain of the exception class decides checked or unchecked; `throw` behaves the same way at run time for both.",
  levers:["Change the parent from `Exception` to `RuntimeException`","Delete a `throws` clause","Print the object instead of its message","Throw from a constructor instead of a method"],
  terms:[["custom exception","an exception class that you write yourself"],["checked exception","an exception the compiler forces you to catch or declare: `Exception` and its subclasses, except the `RuntimeException` branch"],["unchecked exception","`RuntimeException`, `Error` and their subclasses; the compiler demands nothing"],["`throws` clause","the part of a method header that announces which checked exceptions may leave the method"],["message","the text stored in an exception, returned by `getMessage()`"]],
  diagnostic:M("ex-cus-d","custom-exception","easy",null,"`class E extends Exception { E(String m) { super(m); } }` What does `new E(\"low\").getMessage()` return?",[
    ["`low`","The constructor hands the text to the parent, which stores it."],
    ["`E`","The class name is not the message.","Reading the class name as the message"],
    ["`null`","The text was passed up with `super(m)`.","Ignoring `super(m)`"]],["Where does `m` go?","Which method reads it back?"],"`super(m)` stores the message that `getMessage()` returns.",A(232)),
  core:[
   {t:"p",text:"A parcel locker must say **which** bay is full. The built-in exception classes know nothing about lockers or bays. How do you throw a problem with your own name and your own text, and how does the caller know it might happen?"},
   {t:"p",text:"Write a small class. It is like printing your own complaint form: the form's title is the class name, and the text you fill in is the **message**. The analogy stops here: this form must have an official parent, an existing exception class, or Java will not let you throw it."},
   {t:"p",text:"**Why a parent?** `catch` matches by type, so your class must sit in the type family that `throw` and `catch` understand. The family is rooted at `Throwable`. Its two main branches are `Error` (serious trouble in the machine) and `Exception` (problems a program may handle). Under `Exception` sits `RuntimeException`, mostly programming mistakes."},
   {asserts:A(163),t:"table",title:"Which branch decides the compiler's attitude",head:["You extend","Kind","Must the caller catch or declare it?"],rows:[["`Exception`","checked","yes"],["`RuntimeException`","unchecked","no"],["`Error`","unchecked","no"]]},
   {t:"co",kind:"def",title:"The catch-or-declare rule",text:"If a method body can let a **checked** exception escape, the header must list it (or a parent of it) after `throws`. Otherwise the body must catch it. `javac` checks this for every method. `throw` (a statement) sends an object; `throws` (in a header) only announces."},
   {t:"ex",level:"foundation",title:"A full bay",problem:"What does the locker program print?",code:PARCEL,lang:"java",asked:"The output.",idea:"The constructor builds the text; the handler reads it back with `getMessage()`.",steps:["`store(3, false)` skips the `if` and prints `stored in bay 3`.","`store(4, true)` builds a `LockerFullException`. Its constructor passes `bay 4 is full` to `super`.","The object leaves `store`. The call `store(5, false)` is skipped.","The handler prints `e.getMessage()`."],answer:"`stored in bay 3`, then `bay 4 is full`",mistake:"Printing the class name, or running the third call after the handler.",asserts:A(111)},
   {t:"whatIf",base:"The locker program compiles. `LockerFullException` extends `Exception`.",twists:[
    {change:"The words `throws LockerFullException` are removed from the header of `store`.",predict:"Does it compile?",answer:"No: it is a compilation error at the `throw` line, and `javac` also rejects the `catch` in `main`.",why:"A checked exception would escape a method that does not announce it. The handler in `main` names a checked class that can no longer arrive.",asserts:A(112)},
    {change:"The class extends `RuntimeException`, and the `throws` words stay removed.",predict:"Does it compile, and what prints?",answer:"It compiles and prints the same two lines.",why:"Unchecked exceptions need no announcement. At run time the throw travels in the same way.",asserts:A(113)},
    {change:"The original class is kept, but `main` calls `store(4, true);` with no `try` and no `throws`.",predict:"What happens?",answer:"It is a compilation error at that call.",why:"`main` is a method like any other: it must catch or declare.",asserts:A(114)}
   ]},
   {asserts:A(162),t:"contrast",title:"One word in the class header",lang:"java",left:{label:"Checked",code:"class FullException extends Exception { }\nstatic void add() {\n    throw new FullException();\n}"},right:{label:"Unchecked",code:"class FullException extends RuntimeException { }\nstatic void add() {\n    throw new FullException();\n}"},diff:"`Exception` against `RuntimeException`.",rule:"The left method does not compile without `throws FullException`; the right one does."},
   {t:"p",text:"**Throwing from a constructor.** A constructor may throw too. Then `new` does not produce a value: the assignment around it never happens."},
   {t:"ex",level:"exam",title:"A refused badge",problem:"The second name is blank. What does this print?",code:REFUSED,lang:"java",asked:"All lines.",idea:"A constructor that throws never returns a reference, so `last` keeps its old value. Work done before the `throw` is not undone.",steps:["Round 1: `new Badge(\"Mei\")` raises `started` to 1 and returns, so `last` is that badge: `Mei 1`.","Round 2: `started` becomes 2, then the blank name makes the constructor throw. The assignment to `last` never happens.","The handler prints `badge 2 has no name`.","The line after the `try`-`catch` still runs: `last` is Mei's badge, and `started` stayed 2, so it prints `Mei 2`.","Round 3: `new Badge(\"Omar\")` succeeds: `Omar 3`."],answer:"`Mei 1`, `badge 2 has no name`, `Mei 2`, `Omar 3`",mistake:"Thinking `last` becomes `null`, or that the failed construction also undoes `started++`.",asserts:A(115)},
   {t:"handTrace",title:"Trace the badge loop",prompt:"Fill the blank cells for the three rounds. Write a name for `last.name`, a number for `started`, and `yes` or `no`.",cols:["Round","`last.name` after it","`started` after it","handler entered?"],given:[["1","Mei","1","no"],["2","Mei","2","yes"],["3","Omar","3","no"]],blanks:[[1,1],[1,2],[1,3],[2,1],[2,2]],key:["Mei","2","yes","Omar","3"],asserts:A(115)},
   {t:"co",kind:"breaks",title:"When this breaks",text:"\"Unchecked needs nothing\" means nothing for the **compiler**. If no handler catches it, an unchecked exception still ends the program."}
  ],
  deep:[
   {t:"ex",level:"tricky",title:"Message or object",problem:"What do the three `println` calls print?",code:TEXT,lang:"java",asked:"Three lines.",idea:"`getMessage()` gives only the stored text. Printing the object calls its `toString()`, which gives the class name and then the message.",steps:["`new Exception()` stores no text, so its message is `null`.","`jam.getMessage()` returns `tray 2`.","`println(jam)` prints the class name, a colon, a space and the message."],answer:"`null`, `tray 2`, `JamException: tray 2`",mistake:"Expecting the class name from `getMessage()`.",asserts:A(116)},
   {asserts:A(116),t:"table",title:"Reading an exception object `e`",head:["Expression","Gives"],rows:[["`e.getMessage()`","the stored text, or `null`"],["`e.toString()`, used by `println(e)`","class name, then `: ` and the text if there is one"],["`e.getClass().getSimpleName()`","the class name alone"],["`e.getCause()`","the exception stored inside, or `null`"]]},
   {asserts:A(116),t:"co",kind:"warn",text:"A `catch` for a **checked** class that the `try` block can never throw is a compilation error. `catch (Exception e)` is always allowed, because it also covers unchecked exceptions."}
  ],
  remember:["A custom exception passes its text to `super`; `getMessage()` returns it.","Extending `Exception` makes it checked; extending `RuntimeException` or `Error` makes it unchecked.","Checked: catch it or declare it with `throws`, or the code does not compile.","A throwing constructor assigns nothing.","`println(e)` shows the class name; `getMessage()` does not."],
  teachBack:{prompt:"What changes, at compile time and at run time, when an exception's parent switches from `Exception` to `RuntimeException`?",model:"At compile time the catch-or-declare demand disappears. At run time the object is thrown and caught exactly as before."},
  quiz:[
   T("SA","ex-cus-q1","custom-exception","medium",null,"Type the printed line.\n"+J(`class FlatException extends RuntimeException {
    FlatException(String tyre) {
        super("flat: " + tyre);
    }
}
public class Main {
    public static void main(String[] args) {
        try {
            throw new FlatException("rear");
        } catch (FlatException e) {
            System.out.println("bike " + e.getMessage());
        }
    }
}`),"bike flat: rear",["What text goes to `super`?","What is added before printing?"],"The stored message is `flat: rear`, and the handler puts `bike ` in front.",A(205)),
   M("ex-cus-q2","checked-unchecked","medium",null,"`class A extends Exception { }` and `class B extends RuntimeException { }`. Which method headers and bodies compile?",[
    ["`static void f() { throw new A(); }`","`A` is checked and not declared.","Treating every exception as unchecked"],
    ["`static void f() { throw new B(); }`","`B` is unchecked, so no clause is needed."],
    ["`static void f() throws Exception { throw new A(); }`","A parent of `A` in the clause is enough."],
    ["`static void f() throws B { throw new A(); }`","`B` does not cover `A`.","Declaring an unrelated type"]],["Which class is checked?","Does the clause name it or a parent of it?"],"A checked exception needs itself or a parent in `throws`.",A(206)),
   M("ex-cus-q3","checked-unchecked","hard","REVERSE","The program must compile. `check` throws a `Bad` that extends `Exception`.\n"+J(`class Bad extends Exception { }
public class Main {
    static void check() throws Bad {
        throw new Bad();
    }
    /* FILL */
}`)+"\nWhich definitions of `main` can replace the comment?",[["`public static void main(String[] a) throws Bad { check(); }`","Declaring it is enough."],["`public static void main(String[] a) { check(); }`","The checked exception is neither caught nor declared.","Thinking `main` is exempt"],["`public static void main(String[] a) { try { check(); } catch (Bad e) { } }`","Catching it is enough."],["`public static void main(String[] a) { try { check(); } catch (RuntimeException e) { } }`","`Bad` is not a `RuntimeException`.","Catching an unrelated type"]],["What are the two ways to satisfy the compiler?","Check each choice for one of them."],"Either catch `Bad` (or a parent) or declare it.",A(207))
  ]
 },
 /* ---------------- 3 ---------------- */
 {id:"ex-rethrow",title:"Catch it, note it, throw it on",studying:"a handler that throws the same exception again",why:"several output questions print one line in an inner handler and another in an outer one",plain:"A handler may do a little and then pass the problem further.",concepts:["rethrow"],
  invariant:"`throw e;` sends the same object onward from the handler; no `catch` of that same `try` can take it again.",
  levers:["Delete the `throw e;` line","Remove `throws` from the middle method","Add a second `catch` to the same `try`","Move the failing call earlier or later"],
  terms:[["rethrow","throwing, from inside a `catch`, the exception that was just caught"],["caller","the method that made the current call"],["outer handler","a `catch` reached later, in a caller or in a surrounding `try`"]],
  diagnostic:M("ex-re-d","rethrow","easy",null,"`try { try { throw new RuntimeException(); } catch (RuntimeException e) { System.out.print(\"in \"); throw e; } } catch (RuntimeException e) { System.out.print(\"out\"); }` What is printed?",[
    ["`in `","The outer handler receives the rethrown object.","Stopping at the first handler"],
    ["`out`","The inner handler runs first and prints.","Skipping the inner handler"],
    ["`in out`","Inner handler first, then the rethrow reaches the outer one."]],["Which handler is closer to the throw?","What does `throw e;` do?"],"Both handlers run, nearest first.",A(233)),
  core:[
   {t:"p",text:"A ticket booth finds the show sold out. The booth must close its window, but it cannot decide what the customer is offered: that is the office's job. So the booth has to **react** and still let the office **hear** about the problem."},
   {t:"p",text:"Like a shop assistant who writes a complaint in the log and then hands the same complaint to the manager. The paper is not copied and not rewritten. The analogy stops at one point: the assistant stops working on that task the moment the paper is handed on."},
   {t:"p",text:"**Why does the rest follow from what you know?** A `catch` block is ordinary code. A `throw` inside it is an ordinary throw. By then control has left the `try`, so the handlers of that statement are no longer watching. The object goes to the callers."},
   {t:"co",kind:"def",title:"Rethrow",text:"Inside `catch (T e) { ... throw e; }` the method ends abruptly with `e`. If `e` may be checked, the method header must announce it with `throws`, exactly as for a new `throw`."},
   {t:"ex",level:"foundation",title:"The booth and the office",problem:"What does the booth program print?",code:BOOTH,lang:"java",asked:"Four lines in order.",idea:"One object, two handlers: the nearer one prints first, then passes the object on.",steps:["`queue(4)` calls `sell(4)`, which prints `ticket sold`; then `next person` prints.","`queue(0)` calls `sell(0)`, which throws. `next person` is skipped this time.","The handler in `queue` prints `booth closes` and runs `throw e;`.","The object leaves `queue`; `all served` is skipped.","The handler in `main` prints `office: show is sold out`."],answer:"`ticket sold`, `next person`, `booth closes`, `office: show is sold out`",mistake:"Printing the office line before the booth line.",asserts:A(121)},
   {t:"whatIf",base:"The booth program prints the booth line and then the office line.",twists:[
    {change:"The line `throw e;` is deleted.",predict:"What prints?",answer:"It prints `ticket sold`, `next person`, `booth closes`, `all served`.",why:"The handler in `queue` finishes the problem, so `main` never learns of it.",asserts:A(123)},
    {change:"`throw e;` stays, but `throws SoldOutException` is removed from the header of `queue`.",predict:"Does it compile?",answer:"No: it is a compilation error at `throw e;`, and `javac` also rejects the `catch` in `main`.",why:"A checked exception would leave a method that does not declare it, and `main` waits for a checked class that no call announces.",asserts:A(124)},
    {change:"The first call becomes `queue(0)` and the second `queue(4)`.",predict:"What prints?",answer:"It prints `booth closes`, then `office: show is sold out`.",why:"The first call throws, so the second call is never made.",asserts:A(125)}
   ]},
   P_RETHROW,
   {t:"yourMove",title:"After throw e",id:"ex-ym-re",state:{code:"static void queue(int left) throws SoldOutException {\n    try {\n        sell(left);\n        System.out.println(\"next person\");\n    } catch (SoldOutException e) {\n        System.out.println(\"booth closes\");\n        throw e;\n    }\n}",lang:"java"},prompt:"`sell` has thrown, the booth line is printed, and `throw e;` now runs. Where does control go?",choices:["Back to `next person`","To the caller of `queue`, looking for a handler","To the same `catch` block again"],key:1,why:["That line belongs to the abandoned `try` block.","The object leaves `queue` and the search continues in the callers.","A handler cannot catch what is thrown from inside itself."]},
   {t:"ex",level:"exam",title:"A second catch that never helps",problem:"What does this print?",code:SIBLING,lang:"java",asked:"The output.",idea:"The two handlers belong to one `try`. After the first is chosen, the second is out of the game.",steps:["The `try` throws an `IllegalArgumentException`.","The first handler fits and prints `first handler`.","`throw e;` leaves `ride`. The second handler is not consulted, even though its type fits.","`ride over` is skipped. `main` catches the object and prints `shop: flat tyre`."],answer:"`first handler`, then `shop: flat tyre`",mistake:"Printing `second handler` because `RuntimeException` also matches.",asserts:A(126)},
   {asserts:A(123),t:"contrast",title:"Swallow or pass on",lang:"java",left:{label:"The handler ends quietly",code:"catch (SoldOutException e) {\n    System.out.println(\"booth closes\");\n}"},right:{label:"The handler rethrows",code:"catch (SoldOutException e) {\n    System.out.println(\"booth closes\");\n    throw e;\n}"},diff:"The line `throw e;`.",rule:"Without it the method carries on normally; with it the method ends with the exception and callers must deal with it."},
   {t:"co",kind:"breaks",title:"When this breaks",text:"\"Two handlers, two lines\" needs an outer handler that fits. If no caller catches the rethrown object, you see the inner line and then an uncaught exception."}
  ],
  deep:[
   {t:"p",text:"**Catching wide, declaring narrow.** In the next program the handler names `Exception`, yet the method declares only `SoldOutException`. This compiles, because the compiler knows what the `try` block can really throw, as long as the code does not assign a new value to `e`."},
   {t:"ex",level:"tricky",title:"A wide catch that rethrows",problem:"Does `audit` compile, and what prints?",code:PRECISE,lang:"java",asked:"The output.",idea:"The compiler tracks the true possible types of an unchanged catch variable.",steps:["`sell` declares only `SoldOutException`.","So `e` in `audit` can be that type or an unchecked one, and `throws SoldOutException` is enough.","The handler prints `noted` and rethrows.","`main` catches it and prints the class name."],answer:"`noted`, then `handled SoldOutException`",mistake:"Expecting a demand for `throws Exception`.",asserts:A(127)},
   {asserts:A(127),t:"co",kind:"notice",text:"Declaring a wider type is also legal: a method may say `throws Exception` or `throws Throwable` and rethrow a narrower object. Its callers must then handle that wider type. `Throwable`, the root of the family, counts as checked too."}
  ],
  remember:["`throw e;` passes on the same object.","The nearer handler prints first.","Later `catch` blocks of the same `try` do not apply.","A rethrown checked exception must be declared.","Without the rethrow, callers never see the exception."],
  teachBack:{prompt:"A method catches an exception, prints a line and rethrows. In what order do the lines of the method and of its caller appear?",model:"The method's handler line appears first. The rethrow then ends the method, and the caller's handler line appears after it."},
  quiz:[
   T("SA","ex-re-q1","rethrow","medium",null,"Type the printed text.\n"+J(`public class Main {
    static void inner() {
        try {
            System.out.print("1 ");
            throw new RuntimeException();
        } catch (RuntimeException e) {
            System.out.print("2 ");
            throw e;
        }
    }
    static void outer() {
        try {
            inner();
            System.out.print("3 ");
        } catch (RuntimeException e) {
            System.out.print("4 ");
        }
        System.out.print("5");
    }
    public static void main(String[] args) {
        outer();
    }
}`),"1 2 4 5",["Is `3` reached?","Does `outer` rethrow?"],"`outer` handles the rethrown object and does not throw it again, so it finishes.",A(208)),
   M("ex-re-q2","rethrow","medium","FLIP","A method has `catch (RuntimeException e) { System.out.print(\"log \"); throw e; }`. The caller has **no** `try` at all, and neither does anything below it. The `try` block throws. What is seen?",[
    ["Only `log`, and the program then ends normally","The rethrown object still travels.","Thinking a rethrow is harmless"],
    ["`log`, then the program ends with the uncaught exception","The inner line appears, and nobody takes the object afterwards."],
    ["A compilation error, because the caller must catch it","The type is unchecked, so nothing is demanded.","Treating unchecked as checked"]],["Is the type checked?","Who is left to catch it?"],"An unchecked rethrow compiles; unhandled, it ends the run.",A(209)),
   M("ex-re-q3","rethrow","hard","REVERSE","`Late` extends `Exception`. `run()` throws `Late`. Which headers allow this body to compile?\n"+J(`static void step() /* HEADER */ {
    try {
        run();
    } catch (Late e) {
        System.out.println("noted");
        throw e;
    }
}`),[["`throws Late`","It names the rethrown type."],["no `throws` clause","The checked object escapes undeclared.","Thinking a caught exception stays caught"],["`throws Exception`","A parent type covers it."],["`throws RuntimeException`","`Late` is not an unchecked exception.","Declaring an unrelated type"]],["What leaves the method?","Is it checked?"],"The clause must name `Late` or one of its parents.",A(210)),
   T("NUM","ex-re-q4","rethrow","medium","BOUNDARY","`main` calls `a`, `a` calls `b`, and `b` calls `c`. Inside a `try`, `c` throws an unchecked exception. `a`, `b` and `c` each do their step inside a `try` whose handler prints one line and rethrows. `main` calls `a` inside a `try` whose handler prints one line and does not rethrow. How many lines are printed?",4,["Count the handlers on the way.","Each one prints once."],"Three rethrowing handlers and the last one in `main` give 4 lines.",A(211))
  ]
 },
 /* ---------------- 4 ---------------- */
 {id:"ex-chain",title:"Keeping the first reason",studying:"putting one exception inside another with `initCause` and reading it with `getCause`",why:"questions print the outer message and then the inner one",plain:"A new exception can carry the old one inside it.",concepts:["chaining"],
  invariant:"`getMessage()` reads only the object you call it on; `getCause()` returns the one object stored as its cause, or `null`.",
  levers:["Delete the `initCause` call","Swap which message is printed first","Pass the cause to a constructor instead","Call `initCause` a second time"],
  terms:[["cause","the exception stored inside another one to record why it happened"],["exception chaining","throwing a new exception that keeps the old one as its cause"],["wrapper","the new, outer exception"],["`initCause`","the method that stores the cause, allowed once"],["`getCause`","the method that returns the stored cause, or `null`"]],
  diagnostic:M("ex-ch-d","chaining","easy",null,"`Exception e = new Exception(\"top\");` Nothing else is done to `e`. What does `e.getCause()` return?",[
    ["`null`","No cause was ever stored."],
    ["`top`","That is the message, not the cause.","Mixing message and cause"],
    ["The object `e` itself","An exception does not start as its own cause.","Guessing a self reference"]],["Was a cause given to the constructor?","Was `initCause` called?"],"With no cause stored, `getCause()` returns `null`.",A(234)),
  core:[
   {t:"p",text:"A printer has an empty tray. Deep inside, the code that pulls a sheet reports `tray is empty`. The code that called it deals in **print jobs**, so it wants to report `job 7 failed`. If it throws only the new message, the real reason is lost. How can it send both?"},
   {t:"p",text:"Put the old report in an envelope and write the new headline on the front. Whoever receives it can read the headline, then open the envelope. The analogy stops here: nothing is copied. The envelope holds a **reference** to the very same old object."},
   {t:"p",text:"**Why not just rethrow?** Rethrowing keeps the low-level type, so every caller would need to know about trays. Throwing a new, higher-level exception hides that detail. Storing the old one as the **cause** keeps the detail available for whoever is debugging."},
   {t:"co",kind:"def",title:"Two methods",text:"`outer.initCause(inner)` stores `inner` as the cause of `outer`. `outer.getCause()` returns that reference, typed as `Throwable`. Every exception class inherits both from `Throwable`."},
   {t:"ex",level:"foundation",title:"Job and tray",problem:"What does the printer program print?",code:PRINTER,lang:"java",asked:"Three lines.",idea:"Follow the two objects: build, link, throw the outer one, then read each one.",steps:["`print(0)` calls `pull(0)`, which throws an `IllegalStateException`. `sheet pulled` never prints.","`print` catches it as `low`, builds `job`, and calls `job.initCause(low)`.","`throw job;` sends the wrapper to `main`.","`e.getMessage()` is the wrapper's text: `job 7 failed`.","`e.getCause()` is `low`: its message is `tray is empty` and its class name is `IllegalStateException`."],answer:"`job 7 failed`, `tray is empty`, `IllegalStateException`",mistake:"Printing the inner message first because it happened first.",asserts:A(131)},
   {t:"whatIf",base:"The printer program prints the job message, then the tray message, then the class name.",twists:[
    {change:"The line `job.initCause(low);` is deleted.",predict:"What happens at the second `println`?",answer:"It prints `job 7 failed`, then the run ends with a `NullPointerException`.",why:"`getCause()` returns `null`, and calling `getMessage()` on `null` fails.",asserts:A(132)},
    {change:"The second `println` becomes `System.out.println(e.getCause());` and the third is deleted.",predict:"What is the second line?",answer:"It prints `java.lang.IllegalStateException: tray is empty`.",why:"Printing an exception object shows its full class name and then its message.",asserts:A(133)},
    {change:"The first two lines of the `catch` body are removed and `throw job;` becomes `throw low;`.",predict:"Does the program still compile and reach the handler in `main`?",answer:"It compiles, but the handler for `PrintJobException` does not match, so the run ends with an uncaught `IllegalStateException`.",why:"The thrown type is the low-level one again.",asserts:A(134)}
   ]},
   P_CHAIN,
   {t:"ex",level:"exam",title:"The cause can be set once",problem:"What does this print?",code:ONCE,lang:"java",asked:"Three lines.",idea:"A cause given to the constructor counts as already set.",steps:["`alarm` is built with `root` as its cause.","`alarm.initCause(...)` is a second attempt, so it throws an `IllegalStateException`.","The handler prints `cause is already set`.","The stored cause is unchanged: `valve stuck`.","`root` was never given a cause, so the last line is `null`."],answer:"`cause is already set`, `valve stuck`, `null`",mistake:"Believing the later call replaces the cause.",asserts:A(135)},
   {asserts:A(165),t:"contrast",title:"Link later or link at birth",lang:"java",left:{label:"`initCause`",code:"JobError job = new JobError(\"failed\");\njob.initCause(low);\nthrow job;"},right:{label:"Constructor with a cause",code:"throw new RuntimeException(\"failed\", low);"},diff:"Where the cause is handed over.",rule:"Both give the same message and cause. Use `initCause` when the class has no constructor that accepts a cause."},
   {t:"co",kind:"breaks",title:"When this breaks",text:"\"`getCause().getMessage()` gives the inner text\" needs a cause to exist. With none stored, `getCause()` is `null` and the chain of calls throws a `NullPointerException`."}
  ],
  deep:[
   {t:"ex",level:"tricky",title:"A cause and no text",problem:"Only a cause is given to the constructor. What prints?",code:WRAPONLY,lang:"java",asked:"Two lines.",idea:"`new RuntimeException(cause)` takes its message from the cause's `toString()`.",steps:["No text is passed, so the wrapper's message becomes the text form of `root`.","That text form is the class name, a colon and the message: `java.lang.Exception: valve stuck`.","`getCause()` returns the same object as `root`, so `==` gives `true`."],answer:"`java.lang.Exception: valve stuck`, then `true`",mistake:"Expecting `null` or only `valve stuck` for the first line.",asserts:A(136)},
   {asserts:A(136),t:"table",title:"Ways to set a cause (inner exception `x`)",head:["Code","`getMessage()`","`getCause()`"],rows:[["`new RuntimeException(\"m\", x)`","`m`","`x`"],["`new RuntimeException(x)`","text form of `x`","`x`"],["`new RuntimeException(\"m\")` then `initCause(x)`","`m`","`x`"],["`new RuntimeException(\"m\")`","`m`","`null`"]]},
   {asserts:A(135),t:"co",kind:"warn",text:"`initCause` throws an `IllegalStateException` if a cause was already given (even `null` through a constructor), and an `IllegalArgumentException` if an exception is made its own cause."}
  ],
  remember:["`initCause` stores one exception inside another.","The wrapper's type is what `catch` matches.","`getMessage()` is the outer text; `getCause().getMessage()` is the inner text.","No cause means `getCause()` is `null`.","A cause is set at most once."],
  teachBack:{prompt:"Why throw a new exception with a cause instead of rethrowing the low-level one?",model:"Callers get a type that fits their level and can still open the cause to find the original problem."},
  quiz:[
   T("SA","ex-ch-q1","chaining","medium",null,"Type the printed line.\n"+J(`public class Main {
    public static void main(String[] args) {
        Exception disk = new Exception("disk");
        Exception save = new Exception("save");
        save.initCause(disk);
        System.out.println(save.getCause().getMessage() + "/" + save.getMessage());
    }
}`),"disk/save",["Which object is outer?","Read the line from left to right."],"The cause's text comes first here because the code asks for it first.",A(212)),
   M("ex-ch-q2","chaining","medium","BOUNDARY","`RuntimeException r = new RuntimeException(\"r\");` has no cause. What does `System.out.println(r.getCause());` do?",[
    ["It prints `null`","Printing a `null` reference is allowed."],
    ["It throws a `NullPointerException`","Nothing is called on the `null` value here.","Treating printing `null` as a call on it"],
    ["It prints an empty line","`println` writes the word for a `null` reference.","Guessing blank output"]],["What does `getCause()` return?","Is any method called on that result?"],"`println` of a `null` reference writes `null`.",A(213)),
   M("ex-ch-q3","chaining","hard","FLIP","A `catch` block holds a low-level exception `x`. Which of these throws an exception whose `getMessage()` is `sync` and whose cause is `x`?",[
    ["`RuntimeException r = new RuntimeException(\"sync\"); r.initCause(x); throw r;`","Message and cause are both set."],
    ["`throw new RuntimeException(\"sync\", x);`","The constructor sets both."],
    ["`throw new RuntimeException(x);`","The message would be the text form of `x`.","Ignoring the default message"],
    ["`RuntimeException r = new RuntimeException(\"sync\"); throw r;`","No cause is stored.","Assuming the cause is automatic"]],["Which choices give the text `sync`?","Which of those also store `x`?"],"Both the constructor form and the `initCause` form work.",A(214)),
   M("ex-ch-q4","chaining","hard","REVERSE","A program prints a line made of the wrapper's class name, then the cause's class name. It prints `IllegalStateException NumberFormatException`.\n"+J(`public class Main {
    public static void main(String[] args) {
        try {
            try {
                Integer.parseInt("ten");
            } catch (NumberFormatException low) {
                /* FILL */
            }
        } catch (RuntimeException e) {
            System.out.println(e.getClass().getSimpleName() + " " + e.getCause().getClass().getSimpleName());
        }
    }
}`)+"\nWhich statement fills the comment?",[["`throw new IllegalStateException(\"bad\", low);`","The wrapper is an `IllegalStateException` that stores `low`."],["`throw low;`","The first name would be `NumberFormatException`, and it has no cause.","Confusing rethrow with wrapping"],["`throw new IllegalStateException(\"bad\");`","No cause is stored, so reading it fails.","Assuming the cause is automatic"]],["Which class must the thrown object have?","What must it carry?"],"Only the wrapping statement gives both names.",A(215))
  ]
 },
 /* ---------------- 5 ---------------- */
 {id:"ex-assert",title:"Assertions run in order",studying:"what an `assert` statement does and which one fails first",why:"most assertion questions ask for the first check that fails",plain:"An `assert` states something that must be true at that line.",concepts:["assert-first-fail","assert-order-null"],needs:["r-run"],
  invariant:"With assertions on, a true `assert` lets the program walk on silently, and the first false one reached throws an `AssertionError` on the spot.",
  levers:["Reorder two assertions","Make a value `null` or empty","Move a check into the caller","Change `>` into `>=`"],
  terms:[["assertion","a statement `assert condition;` or `assert condition : detail;` that claims the condition is true"],["`AssertionError`","what is thrown when an enabled assertion finds its condition false"],["detail","the value after the colon, which becomes the error's message"],["`Error`","the branch of `Throwable` for serious faults; it is not part of `Exception`"],["`NullPointerException`","thrown when code calls a method or reads a field through a `null` reference"]],
  diagnostic:M("ex-as-d","assert-first-fail","easy",null,"Assertions are on. `int n = 4; assert n > 0; assert n % 2 == 1; assert n < 0;` Which check throws?",[
    ["The first","Its condition is true.","Reading a true check as failing"],
    ["The second","The first is true and the second is false, so it throws here."],
    ["The third","Control never reaches it.","Looking for the most extreme false check"]],["Test them one at a time.","Stop at the first false one."],"The second check is the first false one.",A(235)),
  core:[
   {t:"p",text:"An oven program computes heat from degrees and minutes. The author believes that both inputs are positive and that the heat stays under a limit. If one belief is wrong, the later results are nonsense. How can the program **test its own beliefs** while the author is developing it?"},
   {t:"p",text:"Think of checkpoints on a walking route: at each one a guard looks at one thing. If it is fine you walk on without noticing. If not, you are stopped **there**, and you never see the later checkpoints. The analogy stops at one point: the guards can all be sent home, which the next lesson shows."},
   {t:"p",text:"**Why stop immediately?** A false belief means the program is already in a state its author did not plan for. Continuing would only move the failure away from its source. So the first false check throws an `AssertionError`, and that object unwinds the stack like any other."},
   {t:"co",kind:"def",title:"Syntax",text:"`assert condition;` or `assert condition : detail;`. When enabled and the condition is `false`, Java throws an `AssertionError`. The detail, if present, is calculated only then and becomes the message. `javac` needs no special option."},
   {t:"ex",level:"foundation",title:"Two bakes",problem:"The program runs with `java -ea Main`, so assertions are on. What happens?",code:OVEN,lang:"java",asked:"The output and the failing check.",idea:"Walk through the calls in order and test each check when it is reached.",steps:["`bake(180, 20)`: checks 1 and 2 are true; `heat` is 3600 and check 3 is true. `3600` prints.","`bake(200, 60)`: checks 1 and 2 are true.","`heat` is 12000, so `heat < 10000` is false. Check 3 throws.","The detail builds the message `too much heat 12000`.","No handler exists, so nothing more prints."],answer:"`3600`, then an `AssertionError` from check 3",mistake:"Printing `12000` or `shelf clear` after the failed check.",asserts:A(141)},
   {t:"whatIf",base:"With `-ea`, the oven program prints `3600` and fails at check 3.",twists:[
    {change:"The second call becomes `bake(0, 60)`.",predict:"Which check fails?",answer:"Check 1 throws, after `3600` is printed.",why:"`0 > 0` is false and it is the first check reached.",asserts:A(142)},
    {change:"The second call becomes `bake(200, 50)`.",predict:"Is `10000` allowed?",answer:"No: check 3 throws, because `10000 < 10000` is false.",why:"The boundary value fails a strict `<`.",asserts:A(143)},
    {change:"The program is run without `-ea`.",predict:"What prints?",answer:"It prints `3600`, `12000`, `shelf clear`.",why:"All checks are skipped.",asserts:A(144)}
   ]},
   P_ASSERT,
   {t:"yourMove",title:"Next step of a check",id:"ex-ym-as",state:{code:"int degrees = 220, minutes = 0;\nassert degrees > 0 : \"degrees\";\n// control is here\nassert minutes > 0 : \"minutes\";\nint heat = degrees * minutes;",lang:"java"},prompt:"Assertions are on and the first check has passed. What happens next?",choices:["`heat` is set to 0, then the error is thrown","The second check is false and throws at once","The second check is skipped because the first passed"],key:1,why:["A statement after a failing check is never run.","`0 > 0` is false, so an `AssertionError` is thrown before `heat` exists.","Every check is tested when control reaches it."]},
   {t:"ex",level:"exam",title:"Check order and null",problem:"With `-ea`, what happens in the badge program?",code:BADGE,lang:"java",asked:"The output and the failure.",idea:"A condition must be calculated before it can be judged. Calculating it may itself fail.",steps:["`badge(\"AB12\")`: the length is 4 and the text is not `null`. `badge AB12` prints.","`badge(null)`: check 1 calls `code.length()` on `null`.","That call throws a `NullPointerException` while the condition is being calculated.","Check 2, written to catch exactly this, is never reached."],answer:"`badge AB12`, then a `NullPointerException`",mistake:"Answering `AssertionError` with the text `code missing`.",asserts:A(145)},
   {asserts:A(145),t:"contrast",title:"Two orders",lang:"java",left:{label:"Length first",code:"assert code.length() == 4;\nassert code != null;"},right:{label:"Null test first",code:"assert code != null;\nassert code.length() == 4;"},diff:"Which line comes first.",rule:"For a `null` argument the left order throws `NullPointerException`; the right order throws `AssertionError`."},
   {t:"co",kind:"breaks",title:"When this breaks",text:"\"The first false assertion is the answer\" breaks when a condition cannot be calculated at all: a method call on `null` or a division of an `int` by zero throws its own exception first. An empty string is **not** `null`."}
  ],
  deep:[
   {t:"ex",level:"tricky",title:"An error is not an Exception",problem:"With `-ea`, which handler runs?",code:ERR,lang:"java",asked:"The output.",idea:"`AssertionError` belongs to the `Error` branch.",steps:["`water(-4)` fails its check; the detail `ml` gives the message `-4`.","`catch (Exception e)` does not match an `Error`.","`catch (AssertionError e)` matches and prints `assertion handler: -4`.","`poured -4` was skipped; `plant done` prints afterwards."],answer:"`assertion handler: -4`, then `plant done`",mistake:"Choosing the `Exception` handler.",asserts:A(146)},
   {asserts:A(146),t:"table",title:"What a failed check carries",head:["Statement (with `n` equal to -4)","`getMessage()`"],rows:[["`assert n > 0;`","`null`"],["`assert n > 0 : n;`","`-4`"],["`assert n > 0 : \"n was \" + n;`","`n was -4`"]]},
   {asserts:A(146),t:"co",kind:"notice",text:"In `a() && b()`, the second call is made only when the first returns `true`. If `a()` throws, `b()` is never called, so a check inside `b` cannot fail."}
  ],
  remember:["`assert cond : detail;` throws `AssertionError` when enabled and false.","The first false check reached ends the normal flow.","A `null` call inside a condition throws `NullPointerException` instead.","An empty string passes a `null` test.","`AssertionError` is not caught by `catch (Exception e)`."],
  teachBack:{prompt:"Why can a later `null` check never protect an earlier call on the same variable?",model:"Statements run in order, so the earlier call has already thrown a `NullPointerException` before the check is reached."},
  quiz:[
   T("SA","ex-as-q1","assert-first-fail","medium",null,"Run with `java -ea Main`. Type the message of the error that ends the program.\n"+J(`public class Main {
    static int half(int n) {
        assert n % 2 == 0 : "odd " + n;
        return n / 2;
    }
    public static void main(String[] args) {
        int x = half(20);
        int y = half(x);
        int z = half(y);
    }
}`),"odd 5",["Work out each argument.","Which is the first odd one?"],"The arguments are 20, 10 and 5, so the third call fails.",A(216)),
   M("ex-as-q2","assert-order-null","medium","BOUNDARY","Run with `java -ea Main`. What happens?\n"+J(`public class Main {
    public static void main(String[] args) {
        String tag = "";
        assert tag != null : "missing";
        assert tag.length() > 0 : "empty";
        System.out.println("ok");
    }
}`),[["`AssertionError` with message `missing`","An empty string is not `null`.","Treating empty as `null`"],["`AssertionError` with message `empty`","The first check passes and the length is 0."],["`NullPointerException`","The variable points at a real object.","Treating empty as `null`"],["It prints `ok`","The second condition is false.","Skipping a check"]],["Is an empty string `null`?","What is its length?"],"Only the length check fails.",A(217)),
   M("ex-as-q3","assert-order-null","hard","REVERSE","`name` is `null` and assertions are on. Which snippet ends in an `AssertionError`?",[
    ["`assert name != null; assert name.length() > 1;`","The `null` test is first, so it reports the problem."],
    ["`assert name.length() > 1; assert name != null;`","The call on `null` fails first.","Ignoring the order"],
    ["`int n = name.length(); assert n > 1;`","The ordinary line throws a `NullPointerException`.","Thinking asserts guard earlier lines"],
    ["`assert name != null && name.length() > 1;`","`&&` stops after the false left side, so the condition is simply false."]],["Which snippets test `null` before using it?","Remember how `&&` stops early."],"The call must never be made on `null`.",A(218)),
   M("ex-as-q4","assert-first-fail","medium",null,"Assertions are on. `try { assert 2 > 3; System.out.print(\"A\"); } catch (Exception e) { System.out.print(\"B\"); }` What happens?",[
    ["It prints `A`","The check is false, so the next line is skipped.","Ignoring the failure"],
    ["It prints `B`","`AssertionError` is not an `Exception`.","Treating the error as an exception"],
    ["The `AssertionError` escapes this `try`","The handler does not match the `Error` branch."]],["Which branch of `Throwable` is `AssertionError`?","Does the handler cover it?"],"An `Exception` handler cannot take an `Error`.",A(219))
  ]
 },
 /* ---------------- 6 ---------------- */
 {id:"ex-ea",title:"Switching assertions on",studying:"how the `java` command decides which classes check their assertions",why:"one wrong reading of `-ea` changes which line fails, or whether anything fails",plain:"The same compiled program behaves differently under different run commands.",concepts:["assert-enable"],needs:["r-run"],
  invariant:"Without a switch no assertion runs, and in a class that is switched off the condition is not even calculated.",
  levers:["Drop `-ea` from the command","Name one class: `-ea:Name`","Add `-da:Name` after `-ea`","Put a side effect inside a condition"],
  terms:[["`-ea`","the `java` option that enables assertions in your classes (short for enable assertions)"],["`-ea:Name`","enables assertions in the class `Name` only"],["`-da:Name`","disables assertions in the class `Name`"],["side effect","a change made while a value is being calculated, such as increasing a counter"]],
  diagnostic:M("ex-ea-d","assert-enable","easy",null,"`class Main` has only `assert false;` and then prints `hi`. It is started with `java Main`. What happens?",[
    ["It prints `hi`","Assertions are off by default, so the line is skipped."],
    ["It throws an `AssertionError`","No switch turned assertions on.","Assuming assertions are on by default"],
    ["It does not compile","`assert false;` is legal code.","Mixing compile time and run time"]],["Is there any `-ea` in the command?","What is the default?"],"By default assertions are disabled.",A(236)),
  core:[
   {t:"p",text:"A park has two classes: `Gate` checks ages and `Ride` checks heights, both with `assert`. While testing the ride you want only the ride's checks to complain. How can you choose **without editing the code**?"},
   {t:"p",text:"Each class has its own light switch for assertions, and the `java` command flips the switches before the program starts. The analogy stops here: you cannot flip them while the lights are in use, only on the command line (or through rarely used loader calls)."},
   {t:"p",text:"**Why off by default?** Assertions are a development tool. A finished program should not pay for the checks, and should not depend on them. That is also why a check that is off does **nothing**: its condition is not calculated."},
   {asserts:A(164),t:"table",title:"What the command enables",head:["Command","Classes with checks on"],rows:[["`java Main`","none"],["`java -ea Main`","all your classes"],["`java -ea:Ride Main`","`Ride` only"],["`java -ea -da:Gate Main`","all your classes except `Gate`"]]},
   {t:"ex",level:"foundation",title:"Only the ride",problem:"What happens with `java -ea:Ride Main`?",code:PARK,lang:"java",asked:"Output and failure.",idea:"Mark each class on or off first, then trace.",steps:["Only `Ride` is on. `Gate` and `Main` are off.","`Ride.board(150)` runs its check, which is true, so it silently returns: `ride true` prints.","`Gate.admit(10)` skips its false check and returns `true`: `gate true` prints.","`Ride.board(100)` runs its check: `100 >= 120` is false.","An `AssertionError` with message `ride: too short` is thrown. `enjoy` never prints."],answer:"`ride true`, `gate true`, then an `AssertionError` from `Ride`",mistake:"Failing at the gate, as if one named class switched on all of them.",asserts:A(151)},
   {t:"whatIf",base:"With only `Ride` on, the park program prints `ride true` and `gate true`, then fails in `Ride`.",twists:[
    {change:"The command is plain `java Main`.",predict:"What prints?",answer:"It prints `ride true`, `gate true`, `ride true`, `enjoy`.",why:"No class has its checks on.",asserts:A(152)},
    {change:"The command is `java -ea Main`.",predict:"Where does it stop, and what was printed?",answer:"It prints `ride true`, then throws in `Gate`.",why:"Both classes check now: height 150 passes, and age 10 fails.",asserts:A(153)},
    {change:"The command is `java -ea:Main Main`.",predict:"What prints?",answer:"It prints `ride true`, `gate true`, `ride true`, `enjoy`.",why:"`Main` is switched on, but it contains no assertion.",asserts:A(154)}
   ]},
   {t:"ex",level:"exam",title:"A check with a side effect",problem:"How many reads are reported, with `java Main` and with `java -ea Main`?",code:METER,lang:"java",asked:"The line printed in each run.",idea:"A disabled assertion does not even call the method in its condition.",steps:["Without `-ea` the whole statement is skipped, so `sensorOk()` is never called: `reads 0`.","With `-ea` the condition is calculated: `sensorOk()` adds 1 and returns `true`.","The check passes silently, and the line is `reads 1`."],answer:"`reads 0` without the switch, `reads 1` with it",mistake:"Calling the method but only suppressing the error.",asserts:A(155)},
   {t:"yourMove",title:"Which switch is on?",id:"ex-ym-ea",state:{code:"// command: java -ea -da:Gate Main\nclass Gate { /* has an assert */ }\nclass Ride { /* has an assert */ }",lang:"java"},prompt:"Which class will check its assertion?",choices:["Both `Gate` and `Ride`","Only `Ride`","Only `Gate`"],key:1,why:["`-da:Gate` takes `Gate` out again.","`-ea` enables your classes, then `-da:Gate` disables that one.","`-da` means disable, so `Gate` is the one that is off."]},
   {asserts:A(164),t:"contrast",title:"All or one",lang:"java",left:{label:"Every class",code:"java -ea Main"},right:{label:"One class",code:"java -ea:Ride Main"},diff:"The text `:Ride`.",rule:"`-ea` alone enables all your classes; `-ea:Name` enables `Name` and leaves the others off."},
   {t:"co",kind:"breaks",title:"When this breaks",text:"\"The check protects the input\" is false in a normal run: with assertions off, bad values pass straight through. Real input checking uses `if` and `throw`."}
  ],
  deep:[
   {t:"p",text:"**Order of the options.** Options placed **before** the class name belong to the JVM. Anything after the class name is handed to your program in `args`, so a switch written there enables nothing."},
   {t:"code",lang:"java",title:"The same class, two switches",src:PARK,lines:[[3,"with `-ea` this is the first check to fail, after `ride true` is printed [assert:Texceptions-153]"],[16,"with `-ea:Ride` the gate check is skipped and this prints `gate true` [assert:Texceptions-151]"],[17,"the call that fails when `Ride` is on"]]},
   {t:"co",kind:"extra",title:"Extra, not asked in PYQs",text:"A package can be named with `-ea:shop...` (three dots included), and logging is a separate tool for recording messages in a finished program. Neither appears in the past questions."}
  ],
  remember:["Assertions are off unless the command enables them.","`-ea`: all your classes; `-ea:Name`: that class only.","`-da:Name` removes one class from `-ea`.","A disabled check does not calculate its condition.","The compile step is the same either way."],
  teachBack:{prompt:"A class has an assertion that would be false, yet the program ends normally with `java -ea:Other Main`. Explain.",model:"Only the class `Other` has assertions enabled, so the false check in the other class is never calculated."},
  quiz:[
   M("ex-ea-q1","assert-enable","medium",null,"`class A` and `class B` each contain a false assertion; `Main` calls `A` first, then `B`. With `java -ea:B Main`, which error appears?",[
    ["The one from `A`","`A` is not switched on.","Reading `-ea:B` as all classes"],
    ["The one from `B`","`A` is skipped and `B` checks its assertion."],
    ["None","`B` is enabled and its check is false.","Reading the named class as disabled"]],["Which class is named?","What happens to the others?"],"Only `B` runs its check.",A(220)),
   T("NUM","ex-ea-q2","assert-enable","medium","BOUNDARY","What number is printed by `java Main`, with no switch?\n"+J(`public class Main {
    public static void main(String[] args) {
        int n = 5;
        assert ++n > 100;
        assert n++ > 0;
        System.out.println(n);
    }
}`),5,["Are the conditions calculated?","What changes `n` then?"],"Both statements are skipped, so `n` stays 5.",A(221)),
   M("ex-ea-q3","assert-enable","hard","REVERSE","Classes `Tap` and `Pipe` contain assertions. Only `Pipe` must check its assertions. Which commands achieve that?",[
    ["`java -ea:Pipe Main`","It enables exactly that class."],
    ["`java -ea Main`","`Tap` would be checked as well.","Reading `-ea` as one class"],
    ["`java -ea -da:Tap Main`","All are enabled, then `Tap` is removed."],
    ["`java Main -ea:Pipe`","After the class name it is only a program argument.","Placing the switch after the class"]],["Which commands leave `Tap` off?","Is the switch seen by the JVM?"],"Name the class to enable, or remove the other one.",A(222)),
   T("TF","ex-ea-q4","assert-enable","easy",null,"`javac` needs the option `-ea` for assertions to be compiled into the class file.","False",["Which tool takes the switch?","Do the examples compile differently?"],"`-ea` is an option of `java`, the run step.",A(223))
  ]
 }
 ],
 practice:[
  /* Beginner */
  T("SA","ex-p1","custom-exception","easy",null,"Type the printed line.\n"+J(`class EmptyJarException extends Exception {
    EmptyJarException() {
        super("jar is empty");
    }
}
public class Main {
    public static void main(String[] args) {
        try {
            throw new EmptyJarException();
        } catch (EmptyJarException e) {
            System.out.println(e.getMessage());
        }
    }
}`),"jar is empty",["Which text goes to `super`?","`getMessage()` returns it."],"The constructor with no parameters still passes a fixed text up.",A(251)),
  M("ex-p2","checked-unchecked","easy",null,"Which of these classes are **checked** exceptions?",[
    ["`class Q extends Exception`","It does not pass through `RuntimeException`."],
    ["`class R extends RuntimeException`","This branch is unchecked.","Treating every exception as checked"],
    ["`class S extends IllegalStateException`","Its parent chain goes through `RuntimeException`.","Looking only at the direct parent"],
    ["`class U extends Q`, where `Q extends Exception`","It inherits the checked nature."]],["Walk up the parent chain.","Does it pass through `RuntimeException`?"],"Checked classes reach `Exception` without passing `RuntimeException`.",A(252)),
  M("ex-p3","assert-enable","easy",null,"`class Main` has a false assertion. Which command is **certain** to leave that check switched off?",[
    ["`java -ea Main`","This enables all your classes.","Reading `-ea` as off"],
    ["`java Main`","With no switch, assertions are off."],
    ["`java -ea:Main Main`","This switches on exactly that class.","Reading `-ea:Name` as disabling"]],["What is the default?","Which command adds no switch?"],"Without a switch no check runs.",A(253)),
  /* Intermediate */
  M("ex-p4","checked-unchecked","medium","FLIP","`Dry` extends `RuntimeException`. What happens?\n"+J(`class Dry extends RuntimeException { }
public class Main {
    static void pour() {
        throw new Dry();
    }
    public static void main(String[] args) {
        System.out.println("tap open");
        pour();
        System.out.println("tap closed");
    }
}`),[["A compilation error, because `pour` has no `throws`","The class is unchecked.","Treating unchecked as checked"],["`tap open`, then an uncaught `Dry`","It compiles; nobody catches the object at run time."],["`tap open`, `tap closed`","The second line is skipped by the throw.","Thinking unchecked means ignored"]],["Is `Dry` checked?","Who catches it?"],"No compile demand, but the throw still ends the run.",A(254)),
  M("ex-p5","assert-order-null","medium","FLIP","The two checks are written with the `null` test **first**. Assertions are on. What happens?\n"+J(`public class Main {
    static void tag(String s) {
        assert s != null : "no tag";
        assert s.length() == 3 : "three letters";
    }
    public static void main(String[] args) {
        tag("cat");
        tag(null);
    }
}`),[["`NullPointerException`","The call on `null` is never reached.","Ignoring the new order"],["`AssertionError` with message `three letters`","The first check already fails.","Skipping the first check"],["`AssertionError` with message `no tag`","The `null` test runs first and reports."],["The program ends normally","The second call breaks the first check.","Assuming `null` passes"]],["Which line runs first for `null`?","Does anything call a method before it?"],"The protecting check comes first, so it is the one that fails.",A(255)),
  T("SA","ex-p6","chaining","medium","BOUNDARY","Type the printed line.\n"+J(`public class Main {
    public static void main(String[] args) {
        RuntimeException a = new RuntimeException("a");
        RuntimeException b = new RuntimeException("b", a);
        RuntimeException c = new RuntimeException("c", b);
        System.out.println(c.getCause().getCause().getMessage() + " " + a.getCause());
    }
}`),"a null",["Open the envelopes one at a time.","The innermost one was given nothing."],"Two steps in from `c` is `a`, and `a` has no cause.",A(256)),
  /* Advanced twist */
  M("ex-p7","assert-order-null","hard","BOUNDARY","Run with `java -ea Main`. What ends the program?\n"+J(`public class Main {
    static boolean isShort(String s) {
        assert s.length() < 10 : "long";
        return true;
    }
    public static void main(String[] args) {
        String s = null;
        assert s != null && isShort(s) : "bad input";
    }
}`),[["`AssertionError` with message `long`","`isShort` is never called.","Ignoring how `&&` stops"],["`NullPointerException`","`s.length()` is never calculated.","Assuming both sides run"],["`AssertionError` with message `bad input`","The left side is false, so `&&` gives false without calling the method."]],["Is the right side evaluated?","Which message belongs to the outer check?"],"`&&` stops at the false left side.",A(257)),
  M("ex-p8","assert-enable","hard","REVERSE","The run must print `x` and then fail in class `Y`.\n"+J(`class X {
    static void go() {
        assert false : "X";
        System.out.println("x");
    }
}
class Y {
    static void go() {
        assert false : "Y";
    }
}
public class Main {
    public static void main(String[] args) {
        X.go();
        Y.go();
    }
}`)+"\nWhich commands do that?",[["`java -ea Main`","`X` would fail before printing.","Enabling more than asked"],["`java -ea:Y Main`","`X` prints normally and `Y` fails."],["`java -ea -da:X Main`","`X` is removed from the enabled set."],["`java -ea:X Main`","`X` fails and never prints.","Naming the wrong class"]],["`X` must be off.","`Y` must be on."],"Both ways leave only `Y` checking.",A(258)),
  M("ex-p9","checked-unchecked","hard","REVERSE","`class Low extends Exception` and `class Air extends Low`. A method body is `throw new Air();`. Which headers compile?",[
    ["`void f() throws Air`","The exact class is declared."],
    ["`void f() throws Low`","A parent class covers the child."],
    ["`void f() throws RuntimeException`","`Air` is not in that branch.","Declaring an unrelated type"],
    ["`void f()`","A checked exception escapes undeclared.","Treating the subclass as unchecked"]],["Is `Air` checked?","Which clauses cover it?"],"The class or any parent of it may be declared.",A(259)),
  T("SA","ex-p10","try-abort","medium","BOUNDARY","Type the printed text.\n"+J(`public class Main {
    public static void main(String[] args) {
        int[] parts = {2, 0, 5};
        try {
            for (int p : parts) {
                System.out.print(10 / p + " ");
            }
        } catch (ArithmeticException e) {
            System.out.print("zero ");
        }
        System.out.print("fin");
    }
}`),"5 zero fin",["Where is the `try` compared with the loop?","Is the last element visited?"],"The loop is abandoned at the zero.",A(260)),
  /* Exam-style transfer */
  T("SA","ex-p11","rethrow","hard","BOUNDARY","Type the printed text.\n"+J(`public class Main {
    static void check(int load) {
        try {
            if (load > 8) {
                throw new IllegalStateException("heavy");
            }
            System.out.print("ok" + load + " ");
        } catch (IllegalStateException e) {
            System.out.print("log ");
            throw e;
        }
    }
    public static void main(String[] args) {
        try {
            check(8);
            check(9);
            check(1);
        } catch (IllegalStateException e) {
            System.out.print(e.getMessage());
        }
    }
}`),"ok8 log heavy",["Is `8 > 8` true?","Is the third call made?"],"`8` passes, `9` is logged and rethrown, and the call with `1` is skipped.",A(261)),
  M("ex-p12","chaining","hard","REP-SHIFT","After a run, the objects are as follows. Variable `top` points to a `RideException` with message `ride` and cause pointing to object B. Object B is an `IllegalStateException` with message `chain` and no cause. Which expressions give `chain`?",[
    ["`top.getCause().getMessage()`","One step to B, then its message."],
    ["`top.getMessage()`","That is the outer message `ride`.","Mixing wrapper and cause"],
    ["`top.getCause().getCause().getMessage()`","B has no cause, so this throws.","Taking one step too many"]],["How many arrows lead from `top` to B?","Which method follows an arrow?"],"Follow one cause arrow, then read the message.",A(262)),
  T("SA","ex-p13","assert-first-fail","hard","REVERSE","Run with `java -ea Main`. Type the **smallest** `int` that, written in place of the comment, makes the program print `fine`.\n"+J(`public class Main {
    public static void main(String[] args) {
        int seats = /* FILL */;
        assert seats > 0 : "none";
        assert seats % 4 == 0 : "uneven";
        assert seats >= 10 : "few";
        System.out.println("fine");
    }
}`),"12",["List the multiples of 4.","Which is the first one that reaches 10?"],"The value must be positive, divisible by 4 and at least 10.",A(263)),
  M("ex-p14","custom-exception","medium","FLIP","The handler now prints the object instead of its message. What is printed?\n"+J(`class Flood extends RuntimeException {
    Flood(String m) {
        super(m);
    }
}
public class Main {
    public static void main(String[] args) {
        try {
            throw new Flood("cellar");
        } catch (Flood e) {
            System.out.println(e);
        }
    }
}`),[["`cellar`","That is what `getMessage()` would give.","Mixing object and message"],["`Flood`","The message is added after the class name.","Forgetting the message"],["`Flood: cellar`","The class name, a colon and the message."]],["Which method does `println` call on an object?","What does it add before the message?"],"`toString()` of an exception shows the class and the message.",A(264))
 ],
 remember:{
  facts:["A throwing statement never completes; the rest of its block is skipped.","The first `catch` whose type fits runs, and only that one.","`Exception` without `RuntimeException` in the chain is checked: catch or declare.","`super(text)` stores the message; `getMessage()` returns it.","`throw e;` passes the same object to the callers.","`initCause` stores a cause once; `getCause()` returns it or `null`.","With assertions on, the first false `assert` reached throws `AssertionError`.","`-ea` all your classes, `-ea:Name` one class, nothing: off."],
  traps:[
   {text:"Wrong: \"after the handler the `try` block continues\". Right: execution continues after the whole statement.",cause:"Resuming the abandoned block"},
   {text:"Wrong: \"every matching `catch` runs\". Right: only the first matching one.",cause:"Treating handlers like separate `if` tests"},
   {text:"Wrong: \"a rethrow is caught by the next `catch` of the same `try`\". Right: it goes to the callers or an outer `try`.",cause:"Reading sibling handlers as outer handlers"},
   {text:"Wrong: \"`getCause()` gives the outer message\". Right: it gives the stored inner object.",cause:"Mixing wrapper and cause"},
   {text:"Wrong: \"assertions are on by default\". Right: they need `-ea`.",cause:"Skipping the run command"},
   {text:"Wrong: \"`-ea:Name` enables everything\". Right: only that class.",cause:"Reading the class name as the program to run"},
   {text:"Wrong: \"an empty string fails a `null` test\". Right: it is a real object.",cause:"Treating empty as `null`"},
   {text:"Wrong: \"a failed assertion is a compilation error\". Right: it happens while running.",cause:"Mixing compile time and run time"}],
  formulas:[
   {tex:"`try { ... } catch (T e) { ... }`",means:"a thrown `T` (or subclass) moves control to the handler",when:"the throw happens in the block or in a call made from it",breaksWhen:"the object is not a `T`: it keeps travelling"},
   {tex:"specific `catch` before general `catch`",means:"the first fit wins",when:"several handlers",breaksWhen:"a parent type is written first: the child handler is a compilation error"},
   {tex:"checked: catch it or declare `throws`",means:"the compiler demands one of the two",when:"`Exception` subclasses outside `RuntimeException`",breaksWhen:"the class extends `RuntimeException` or `Error`: nothing is demanded"},
   {tex:"`super(message)`",means:"stores the text for `getMessage()`",when:"in a custom exception constructor",breaksWhen:"the constructor does not pass any text: `getMessage()` returns `null`"},
   {tex:"`throw e;`",means:"send the caught object onward",when:"inside a handler",breaksWhen:"`e` is checked and the method does not declare it: compilation error"},
   {tex:"`outer.initCause(inner)`",means:"store `inner` as the cause",when:"once per exception",breaksWhen:"a cause was already given: `IllegalStateException`"},
   {tex:"`e.getCause().getMessage()`",means:"read the inner text",when:"a cause was stored",breaksWhen:"the cause is `null`: `NullPointerException`"},
   {tex:"`assert c : d;`",means:"if enabled and `c` is false, throw `AssertionError` with message from `d`",when:"checking your own assumptions",breaksWhen:"assertions are off: neither `c` nor `d` is calculated",asserts:A(155)},
   {tex:"`java -ea` / `-ea:Name` / `-da:Name`",means:"all, one, or all except",when:"placed before the class to run",breaksWhen:"written after the class name: it is only a program argument",asserts:A(222)}],
  cues:[["\"what is the output\" with `try`","mark the throwing call, then cross out every skipped line"],["a handler ending in `throw e;`","find the next handler in the callers"],["`initCause` in the code","draw two boxes and one arrow from outer to inner"],["`java -ea` in the question","list which classes are on before tracing"],["\"first `assert` that throws\"","test the checks in execution order, not in line order"],["`extends RuntimeException`","unchecked: no compile demand"],["a constructor that throws","the variable is never assigned"]],
  selector:[["`throw`","`throws`","a statement sends an object; a header only announces"],["rethrow","wrap with a cause","keep the same type, or give callers a higher-level one"],["`getMessage()`","`println(e)`","text only, or class name and text"],["`assert`","`if` and `throw`","development check that can be off, or a rule that must always hold"],["`-ea`","`-ea:Name`","all your classes or one"]],
  examMoves:[["trace `try`-`catch`","walk down to the throw, then back up to the first fitting handler",90,"no skipped line is printed"],["rethrow output","write the inner handler line before the outer one",90,"each handler appears once"],["chained output","draw outer and inner, then evaluate each `println`",75,"outer message comes from the thrown object"],["first failing assert","list enabled classes, run in order, stop at the first false check",75,"every earlier check was true"],["compile or not","for each checked throw, look for `catch` or `throws`",60,"unchecked classes demand nothing"]],
  hooks:["Throw: leave now, never return.","Parent chain decides the compiler's mood.","Envelope outside, reason inside.","No switch, no check."]
 },
 methodCards:[
  {qType:"Output with try and catch",recipe:"Find the first call that throws; print what ran before it; jump to the first fitting handler; continue after that statement."},
  {qType:"Output with rethrow",recipe:"Print the inner handler's lines, then follow the same object to the next caller with a fitting handler."},
  {qType:"Custom exception message",recipe:"Follow the text from `new` through `super`, then add any text the handler puts in front."},
  {qType:"Chained exceptions",recipe:"Mark the thrown wrapper and its cause; read `getMessage()` from the wrapper and `getCause()` for the inner one."},
  {qType:"Which assertion fails",recipe:"Check the command, mark enabled classes, then test each check as control reaches it."},
  {qType:"Does it compile",recipe:"For every checked exception, find a handler or a `throws` clause in the same method."}
 ],
 flash:[
  {front:"After a handler finishes, where does execution continue?",back:"After the whole `try`-`catch` statement.",kind:"idea"},
  {front:"What is stack unwinding?",back:"Removing unfinished calls, newest first, until a handler fits.",kind:"idea"},
  {front:"How many `catch` blocks of one `try` can run?",back:"At most one.",kind:"idea"},
  {front:"What makes an exception checked?",back:"It extends `Exception` without passing through `RuntimeException`.",kind:"idea"},
  {front:"`throw` against `throws`?",back:"Statement that sends an object; header clause that announces it.",kind:"idea"},
  {front:"What does `super(m)` do in an exception?",back:"Stores `m` for `getMessage()`.",kind:"idea"},
  {front:"What does rethrowing keep?",back:"The same object, with its type and message.",kind:"idea"},
  {front:"What does `getCause()` return with no cause?",back:"`null`.",kind:"idea"},
  {front:"How often can a cause be set?",back:"Once, by a constructor or by `initCause`.",kind:"idea"},
  {front:"Default state of assertions?",back:"Off.",kind:"idea"},
  {front:"What does `-ea:Name` enable?",back:"Assertions of that class only.",kind:"idea"},
  {front:"First move for an output question with `try`?",back:"Find the first call that throws.",kind:"move"},
  {front:"First move for an assertion question?",back:"Read the `java` command and mark the enabled classes.",kind:"move"},
  {front:"First move for a chaining question?",back:"Draw the wrapper, the cause and the arrow.",kind:"move"},
  {front:"First move when code throws a custom class?",back:"Check its parent chain.",kind:"move"},
  {front:"When does \"the first false assert wins\" break?",back:"When calculating a condition itself throws, for example on `null`.",kind:"breaks"},
  {front:"When does \"my `catch` takes it\" break?",back:"When the thrown class is not the handler's type, such as an `Error` against `Exception`.",kind:"breaks"},
  {front:"When does `getCause().getMessage()` break?",back:"When no cause was stored.",kind:"breaks"}
 ],
 test:[
  T("SA","ex-t1","try-abort","medium","BOUNDARY","Type the printed text.\n"+J(`public class Main {
    static int half(int n) {
        if (n % 2 != 0) {
            throw new IllegalArgumentException();
        }
        return n / 2;
    }
    public static void main(String[] args) {
        int v = 12;
        try {
            while (true) {
                v = half(v);
                System.out.print(v + " ");
            }
        } catch (IllegalArgumentException e) {
            System.out.print("end " + v);
        }
    }
}`),"6 3 end 3",["When is `half` given an odd number?","Is `v` reassigned in the failing call?"],"The failing call returns nothing, so `v` keeps its last value.",A(271)),
  M("ex-t2","checked-unchecked","medium","FLIP","`Gap` extends `Exception`. The code does not compile. Which **single** change makes it compile?\n"+J(`class Gap extends Exception { }
public class Main {
    static void mind() {
        throw new Gap();
    }
    public static void main(String[] args) {
        try {
            mind();
        } catch (Exception e) {
            System.out.println("minded");
        }
    }
}`),[["Add `throws Gap` to the header of `main`","The error is inside `mind`.","Declaring in the wrong method"],["Change the parent of `Gap` to `RuntimeException`","Then `mind` needs no clause."],["Change the handler to `catch (RuntimeException e)`","`mind` still lets a checked object escape.","Fixing the caller instead of the thrower"]],["Which method lets the object escape?","What removes the demand there?"],"Making the class unchecked removes the demand in `mind`.",A(272)),
  T("SA","ex-t3","rethrow","hard","REVERSE","The output must be `A C D`. Type the statement that replaces the comment and passes the **same** exception object on.\n"+J(`public class Main {
    static void work() {
        try {
            throw new RuntimeException("D");
        } catch (RuntimeException e) {
            System.out.print("A ");
            /* FILL */
        }
    }
    public static void main(String[] args) {
        try {
            work();
            System.out.print("B ");
        } catch (RuntimeException e) {
            System.out.print("C " + e.getMessage());
        }
    }
}`),"throw e;",["`B` must be skipped.","The caller needs the same message."],"Rethrowing the object skips `B` and keeps the message `D`.",A(273)),
  M("ex-t4","chaining","medium","FLIP","The wrapper is thrown, but the handler names the **cause's** class. What happens?\n"+J(`public class Main {
    public static void main(String[] args) {
        try {
            RuntimeException outer = new IllegalStateException("outer");
            outer.initCause(new ArithmeticException("inner"));
            throw outer;
        } catch (ArithmeticException e) {
            System.out.println("caught " + e.getMessage());
        }
    }
}`),[["It prints `caught inner`","The cause is not thrown.","Matching on the cause"],["It prints `caught outer`","The handler's type does not fit the wrapper.","Ignoring the handler type"],["An uncaught `IllegalStateException`","Only the thrown object's class is matched."]],["Which object is thrown?","Is its class an `ArithmeticException`?"],"`catch` looks at the wrapper only.",A(274)),
  T("SA","ex-t5","assert-first-fail","medium","BOUNDARY","Run with `java -ea Main`. Type the printed text before the error.\n"+J(`public class Main {
    public static void main(String[] args) {
        for (int k = 3; k >= 0; k--) {
            assert k > 0 : "zero";
            System.out.print(k + " ");
        }
        System.out.print("done");
    }
}`),"3 2 1",["For which `k` is the check false?","Is `done` reached?"],"The check fails when `k` is 0.",A(275)),
  M("ex-t6","assert-enable","hard","REVERSE","The program must end normally and print `end`.\n"+J(`class Left {
    static void run() { assert false : "L"; }
}
class Right {
    static void run() { assert false : "R"; }
}
public class Main {
    public static void main(String[] args) {
        Left.run();
        Right.run();
        System.out.println("end");
    }
}`)+"\nWhich commands do that?",[["`java -ea:Main Main`","`Main` has no assertion, and the others stay off."],["`java -ea:Right Main`","`Right` would fail.","Enabling a failing class"],["`java Main`","Everything is off."],["`java -ea -da:Left Main`","`Right` is still on.","Disabling only one"]],["Both failing classes must stay off.","Which switches touch them?"],"Any command that leaves `Left` and `Right` off prints `end`.",A(276)),
  M("ex-t7","assert-order-null","hard","REP-SHIFT","Assertions are on. Each row runs its first check, then its second. Which row ends in a `NullPointerException`?\n\n| Row | First check | Second check | Argument |\n|---|---|---|---|\n| P | `s != null` | `s.isEmpty()` | `null` |\n| Q | `s.length() > 0` | `s != null` | `null` |\n| R | `s != null` | `s.length() > 0` | `\"\"` |",[["Row P","The `null` test fails first with an `AssertionError`.","Ignoring the order"],["Row Q","The method call on `null` happens before the `null` test."],["Row R","The empty string is not `null`; the second check gives an `AssertionError`.","Treating empty as `null`"]],["In which row is a method called on `null`?","Check the argument and the first check together."],"Only row Q calls a method on `null`.",A(277)),
  T("SA","ex-t8","custom-exception","medium",null,"Type the printed line.\n"+J(`class Tilt extends Exception {
    Tilt(int deg) {
        super("tilt " + (deg - 90));
    }
}
public class Main {
    static void level(int deg) throws Tilt {
        if (deg != 90) {
            throw new Tilt(deg);
        }
    }
    public static void main(String[] args) {
        try {
            level(90);
            level(97);
        } catch (Tilt t) {
            System.out.println("warn: " + t.getMessage());
        }
    }
}`),"warn: tilt 7",["Which call throws?","What does the constructor compute?"],"Only the second call throws, with the difference 7.",A(278))
 ],
 checklist:["I can list the lines that run and the lines that are skipped after a `throw`","I can say which `catch` matches, if any","I can tell checked from unchecked and fix a missing `throws`","I can write a custom exception and read its message","I can trace a rethrow through several calls","I can read a wrapper and its cause, including a missing cause","I can find the first failing assertion, including a `null` trap","I can say which classes `-ea`, `-ea:Name` and `-da:Name` switch on","I can tell a compilation error from an exception at run time"],
 cheat:{
  methods:["Trace down to the throw, then back up to the first fitting handler.","Checked: catch or declare. Unchecked: no demand.","Rethrow: same object, next handler in a caller.","Chain: wrapper is caught; cause is read with `getCause()`.","Assert: command first, then execution order."],
  traps:["The abandoned `try` never resumes.","Sibling handlers do not catch a rethrow.","`getCause()` may be `null`.","Assertions are off by default.","`-ea:Name` is one class.","`AssertionError` is not an `Exception`.","A method call on `null` inside a check throws `NullPointerException`."]
 }
});
})();
