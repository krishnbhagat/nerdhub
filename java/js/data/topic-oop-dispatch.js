/* Topic: oop-dispatch (Weeks 3 and 4). All teaching text is [ADDED]; every program is fresh (no past-question code).
 * Programs shown here are compiled and run by tests/assertions_oop_dispatch.py, which reads them from this file. */
(function(){
function A(){return [].slice.call(arguments).map(function(n){return "Toop_dispatch-"+n})}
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
/* stack-and-heap frame: stack [[frame,{var:value},{var:static type}]], heap [[id,runtime class,{field:value}]] */
function SH(stack,heap){return {kind:"stackHeap",stack:stack.map(function(f){return {frame:f[0],vars:f[1],types:f[2]||{}}}),heap:heap.map(function(o){return {id:o[0],cls:o[1],fields:o[2]}})}}
function MT(a,av,b,bv,c,cv){return [{label:a,value:av},{label:b,value:bv},{label:c,value:cv}]}
function PAIRS(title,rows){return {kind:"pairs",title:title,items:rows.map(function(r){return {id:r[0],key:r[1],value:r[2]}})}}
function QUEUE(title,rows){return {kind:"queue",title:title,items:rows.map(function(r){return {id:r[0],value:r[1]}})}}

/* ================= programs ================= */
var TICKET=`class Ticket {
    String seat;
    Ticket() {
        this("open");
        System.out.println("Ticket()");
    }
    Ticket(String s) {
        seat = s;
        System.out.println("Ticket(String) " + s);
    }
}
class VipTicket extends Ticket {
    int lounge;
    VipTicket(int n) {
        super();
        lounge = n;
        System.out.println("VipTicket(int) " + n);
    }
}
public class Main {
    public static void main(String[] args) {
        VipTicket t = new VipTicket(2);
        System.out.println(t.seat + " / " + t.lounge);
    }
}`;
var LAMP=`class Lamp {
    Lamp() { System.out.println("base ready"); }
}
class DeskLamp extends Lamp {
    DeskLamp() { System.out.println("arm ready"); }
}
public class Main {
    public static void main(String[] args) {
        new DeskLamp();
    }
}`;
var CRATE=`class Crate {
    private String label;
    Crate(String label) { this.label = label; }
    String label() { return label; }
}
class FruitCrate extends Crate {
    int kg;
    FruitCrate(String fruit, int kg) {
        super(fruit + "-box");
        this.kg = kg;
    }
}
public class Main {
    public static void main(String[] args) {
        FruitCrate f = new FruitCrate("mango", 12);
        System.out.println(f.label() + " " + f.kg);
    }
}`;
var EARLY=`class Frame {
    Frame() { System.out.println("size seen: " + size()); }
    int size() { return 1; }
}
class Poster extends Frame {
    private int width = 40;
    @Override
    int size() { return width; }
}
public class Main {
    public static void main(String[] args) {
        Poster p = new Poster();
        System.out.println("size now: " + p.size());
    }
}`;

var GREET=`class Horn {
    String blow(int times) { return "toot x" + times; }
    String blow(String tune) { return "toot " + tune; }
    String practice() { return blow(2); }
}
class Tuba extends Horn {
    @Override
    String blow(int times) { return "oompah x" + times; }
}
public class Main {
    public static void main(String[] args) {
        Horn h = new Tuba();
        System.out.println(h.practice());
        System.out.println(h.blow("march"));
    }
}`;
var SORT=`class Sorter {
    String take(Object o) { return "object bin"; }
    String take(String s) { return "text bin"; }
}
public class Main {
    public static void main(String[] args) {
        Sorter s = new Sorter();
        Object x = "pen";
        System.out.println(s.take(x));
        System.out.println(s.take("pen"));
    }
}`;
var BOTH=`class Scale {
    String read(long grams) { return "base long"; }
}
class KitchenScale extends Scale {
    @Override
    String read(long grams) { return "kitchen long"; }
    String read(int grams) { return "kitchen int"; }
}
public class Main {
    public static void main(String[] args) {
        Scale a = new KitchenScale();
        KitchenScale b = new KitchenScale();
        System.out.println(a.read(5));
        System.out.println(b.read(5));
    }
}`;

var DRINK=`class Drink {
    String kind = "plain";
    static String shelf() { return "drink shelf"; }
    String serve() { return "pour"; }
    String order() { return "order: " + serve(); }
}
class Latte extends Drink {
    String kind = "latte";
    static String shelf() { return "coffee shelf"; }
    @Override
    String serve() { return "steam, pour"; }
    String art() { return "heart"; }
}
public class Main {
    public static void main(String[] args) {
        Drink d = new Latte();
        System.out.println(d.serve());
        System.out.println(d.order());
    }
}`;
var DRINK2=DRINK.replace(`        System.out.println(d.serve());
        System.out.println(d.order());`,`        System.out.println(d.kind);
        System.out.println(d.shelf());
        System.out.println(((Latte) d).kind);`);

var VAULT=`class Account {
    private String code() { return "parent code"; }
    String audit() { return code(); }
    final String bank() { return "North Bank"; }
}
class Savings extends Account {
    String code() { return "child code"; }
}
public class Main {
    public static void main(String[] args) {
        Savings s = new Savings();
        System.out.println(s.audit());
        System.out.println(s.code());
        System.out.println(s.bank());
    }
}`;
var CLICK=`class Counter {
    private static int step = 5;
    int total;
    final int bump() {
        total = total + step;
        return total;
    }
}
class Clicker extends Counter {
    int twice() {
        bump();
        return bump();
    }
}
public class Main {
    public static void main(String[] args) {
        System.out.println(new Clicker().twice());
    }
}`;
var FREF=`public class Main {
    public static void main(String[] args) {
        final int[] jar = {3, 4};
        jar[0] = 30;
        System.out.println(jar[0] + jar[1]);
    }
}`;

var COIN=`class Coin {
    private final int value;
    Coin(int v) { value = v; }
    @Override
    public String toString() { return "Coin(" + value + ")"; }
}
public class Main {
    public static void main(String[] args) {
        Coin c = new Coin(5);
        System.out.println(c);
        System.out.println("kept " + c);
    }
}`;
var SEAT=`class Seat {
    private final String row;
    private final int num;
    Seat(String row, int num) { this.row = row; this.num = num; }
    @Override
    public boolean equals(Object o) {
        if (!(o instanceof Seat)) return false;
        Seat other = (Seat) o;
        return num == other.num && row.equals(other.row);
    }
}
public class Main {
    public static void main(String[] args) {
        Seat a = new Seat("C", 7);
        Seat b = new Seat(new String("C"), 7);
        System.out.println(a == b);
        System.out.println(a.equals(b));
        System.out.println(a.equals("C7"));
    }
}`;
var OVEQ=`class Tag {
    private final int id;
    Tag(int id) { this.id = id; }
    public boolean equals(Tag other) { return other != null && id == other.id; }
}
public class Main {
    public static void main(String[] args) {
        Tag a = new Tag(9);
        Tag b = new Tag(9);
        Object o = b;
        System.out.println(a.equals(b));
        System.out.println(a.equals(o));
    }
}`;

var SHELF=`interface Playable { String play(); }
class Flute implements Playable {
    public String play() { return "toot"; }
}
class Harp implements Playable {
    public String play() { return "pluck"; }
}
class Stand { }
public class Main {
    static String sound(Object item) {
        if (!(item instanceof Playable)) {
            return "silent";
        }
        return ((Playable) item).play();
    }
    public static void main(String[] args) {
        System.out.println(sound(new Flute()));
        System.out.println(sound(new Stand()));
        System.out.println(sound(new Harp()));
    }
}`;
var COUNT=`interface Playable { }
class Flute implements Playable { }
class Harp implements Playable { }
public class Main {
    public static void main(String[] args) {
        Object[] bag = {new Harp(), "reed", new Flute()};
        int found = 0;
        for (int i = 0; i < bag.length; i++) {
            if (bag[i] instanceof Playable) {
                found++;
            }
        }
        System.out.println(found + " of " + bag.length);
    }
}`;
var WRONG=`class Vehicle { }
class Bike extends Vehicle {
    String ring() { return "ding"; }
}
class Van extends Vehicle { }
public class Main {
    public static void main(String[] args) {
        Vehicle v = new Van();
        System.out.println("start");
        Bike b = (Bike) v;
        System.out.println(b.ring());
    }
}`;

var PLANT=`abstract class Plant {
    abstract String need();
    String care() { return "water; " + need(); }
}
class Cactus extends Plant {
    @Override
    String need() { return "sun"; }
    @Override
    String care() { return super.care() + "; rarely"; }
}
public class Main {
    public static void main(String[] args) {
        Plant p = new Cactus();
        System.out.println(p.care());
    }
}`;
var GADGET=`interface Camera {
    default String mode() { return "photo"; }
    static String maker() { return "LensCo"; }
}
interface Recorder {
    default String mode() { return "audio"; }
}
class Gadget implements Camera, Recorder {
    @Override
    public String mode() {
        return Camera.super.mode() + "+" + Recorder.super.mode();
    }
}
public class Main {
    public static void main(String[] args) {
        Camera c = new Gadget();
        System.out.println(c.mode());
        System.out.println(Camera.maker());
    }
}`;
var WINS=`interface Priced {
    default int price() { return 0; }
    default String label() { return "costs " + price(); }
}
class Stock {
    public int price() { return 25; }
}
class Mango extends Stock implements Priced { }
public class Main {
    public static void main(String[] args) {
        Priced p = new Mango();
        System.out.println(p.label());
    }
}`;
var OVEN=`interface Tick { void at(int minute); }
class Timer {
    static void run(int minutes, Tick listener) {
        for (int m = 1; m <= minutes; m++) {
            listener.at(m);
        }
        System.out.println("timer done");
    }
}
class Egg implements Tick {
    private int turns;
    public void at(int minute) {
        turns++;
        System.out.println("turn " + turns + " at minute " + minute);
    }
}
public class Main {
    public static void main(String[] args) {
        Timer.run(2, new Egg());
    }
}`;
var MINT=`public class Main {
    public static void main(String[] args) {
        String a = "mint";
        String b = "mint";
        String c = new String("mint");
        System.out.println(a == b);
        System.out.println(a == c);
        System.out.println(a.equals(c));
    }
}`;
var LIST=`interface Cursor {
    boolean more();
    String take();
}
class Playlist {
    private final String[] songs = {"dawn", "noon"};
    public Cursor cursor() { return new Walk(); }
    private class Walk implements Cursor {
        private int at;
        public boolean more() { return at < songs.length; }
        public String take() { return songs[at++]; }
        public int position() { return at; }
    }
}
public class Main {
    public static void main(String[] args) {
        Cursor c = new Playlist().cursor();
        while (c.more()) {
            System.out.println(c.take());
        }
    }
}`;

/* ================= players ================= */
var P_CTOR=(function(){
  function obj(seat,lounge){return [["o1","VipTicket",{seat:seat,lounge:lounge}]]}
  var m=["main",{}],v=["VipTicket(int)",{"this":"->o1",n:"2"}],t=["Ticket()",{"this":"->o1"}],s=["Ticket(String)",{"this":"->o1",s:'"open"'}];
  function strip(n){return QUEUE("Printed so far",["Ticket(String) open","Ticket()","VipTicket(int) 2"].slice(0,n).map(function(x,i){return ["log"+i,x]}))}
  return {t:"player",title:"One object, three constructors",frames:[
    {canvas:SH([m,v],obj("null","0")),active:["o1","VipTicket(int)"],actionEdge:{from:"VipTicket(int).this",to:"o1",label:"new builds the object"},metrics:MT("Objects",1,"Open calls",1,"Lines printed",0),caption:"`new` makes one object with default field values, then enters `VipTicket(int)`.",sync:strip(0)},
    {canvas:SH([m,v,t],obj("null","0")),active:["Ticket()"],actionEdge:{from:"VipTicket(int)",to:"Ticket()",label:"super()"},metrics:MT("Objects",1,"Open calls",2,"Lines printed",0),caption:"The first line, `super()`, pauses this body and enters the parent constructor.",sync:strip(0)},
    {canvas:SH([m,v,t,s],obj("null","0")),active:["Ticket(String)"],actionEdge:{from:"Ticket()",to:"Ticket(String)",label:"this(\"open\")"},metrics:MT("Objects",1,"Open calls",3,"Lines printed",0),caption:"`this(\"open\")` hands over to another constructor of the same class. Still one object.",sync:strip(0)},
    {canvas:SH([m,v,t,s],obj('"open"',"0")),active:["o1.seat","log0"],actionEdge:{from:"Ticket(String).s",to:"o1.seat",label:"seat = s"},metrics:MT("Objects",1,"Open calls",3,"Lines printed",1),caption:"The deepest constructor finishes first: it fills `seat` and prints.",sync:strip(1)},
    {canvas:SH([m,v,t],obj('"open"',"0")),active:["Ticket()","log1"],metrics:MT("Objects",1,"Open calls",2,"Lines printed",2),caption:"Control returns to `Ticket()`, which prints its own line.",sync:strip(2)},
    {canvas:SH([m,v],obj('"open"',"2")),active:["o1.lounge","log2"],actionEdge:{from:"VipTicket(int).n",to:"o1.lounge",label:"lounge = n"},metrics:MT("Objects",1,"Open calls",1,"Lines printed",3),caption:"Only now does the child body run: it sets `lounge` and prints last.",sync:strip(3),asserts:A(101)},
    {canvas:SH([["main",{t:"->o1"},{t:"VipTicket"}]],obj('"open"',"2")),active:["main.t","o1"],actionEdge:{from:"main.t",to:"o1",label:"reference returned"},metrics:MT("Objects",1,"Open calls",0,"Lines printed",3),caption:"`new` hands back one reference, and `main` stores it in `t`.",sync:strip(3),asserts:A(101)}
  ]};
})();
var P_DISPATCH=(function(){
  var heap=[["o1","Latte",{"Drink.kind":"plain","Latte.kind":"latte"}],["of Latte","method table",{serve:"Latte",order:"Drink",art:"Latte"}]];
  var main=["main",{d:"->o1"},{d:"Drink"}];
  function strip(){return PAIRS("Question and who answers it",[["q1","May I call it?","static type `Drink`"],["q2","Which body runs?","class of the object, `Latte`"]])}
  return {t:"player",title:"Upcast, then dispatch",frames:[
    {canvas:SH([main],heap),active:["main.d","o1"],actionEdge:{from:"main.d",to:"o1",label:"upcast: no cast needed"},metrics:MT("Static type","`Drink`","Runtime class","`Latte`","Body chosen","none yet"),caption:"A `Drink` variable points at a `Latte` object. The variable and the object keep different types.",sync:strip()},
    {canvas:SH([main],heap),active:["main.d","q1"],metrics:MT("Compiler looks in","`Drink`","`serve()` found","yes","Body chosen","not yet"),caption:"Compile time: for `d.serve()` the compiler checks that `Drink` declares `serve()`. It does.",sync:strip()},
    {canvas:SH([main],heap),active:["of Latte.serve","q2"],actionEdge:{from:"o1",to:"of Latte.serve",label:"run time: look up serve"},metrics:MT("Static type","`Drink`","Runtime class","`Latte`","Body chosen","`Latte.serve`"),caption:"Run time: Java asks the object. A `Latte` overrides `serve()`, so that body runs.",sync:strip(),asserts:A(121)},
    {canvas:SH([main,["order()",{"this":"->o1"},{"this":"Drink"}]],heap),active:["order()","of Latte.order"],actionEdge:{from:"o1",to:"of Latte.order",label:"look up order"},metrics:MT("Static type","`Drink`","Runtime class","`Latte`","Body chosen","`Drink.order`"),caption:"`Latte` does not override `order()`, so the inherited `Drink` body runs, with `this` still the `Latte`.",sync:strip(),asserts:A(121)},
    {canvas:SH([main,["order()",{"this":"->o1"},{"this":"Drink"}]],heap),active:["order()","of Latte.serve"],actionEdge:{from:"o1",to:"of Latte.serve",label:"this.serve()"},metrics:MT("Written in","`Drink`","`this` is a","`Latte`","Body chosen","`Latte.serve`"),caption:"Inside the parent's code, `serve()` means `this.serve()`. The object decides again.",sync:strip(),asserts:A(121)}
  ]};
})();
var P_STATIC=(function(){
  var heap=[["o1","Latte",{"Drink.kind":"plain","Latte.kind":"latte"}]];
  function main(type){return ["main",{d:"->o1"},{d:type}]}
  var view=["by class",{"Drink":"drink","Latte":"coffee"},{"Drink":"static shelf()","Latte":"static shelf()"}];
  function strip(n){return QUEUE("Printed so far",["plain","drink shelf","latte"].slice(0,n).map(function(x,i){return ["log"+i,x]}))}
  return {t:"player",title:"Fields and static methods ignore the object",frames:[
    {canvas:SH([main("Drink"),view],heap),active:["o1"],metrics:MT("Static type","`Drink`","`kind` fields in object",2,"Lines printed",0),caption:"The object carries two separate fields named `kind`: one from each class.",sync:strip(0)},
    {canvas:SH([main("Drink"),view],heap),active:["o1.Drink.kind","log0"],actionEdge:{from:"main.d",to:"o1.Drink.kind",label:"d.kind uses Drink"},metrics:MT("Chosen by","static type","Field read","`Drink.kind`","Lines printed",1),caption:"A field is picked at compile time from the static type. `d.kind` reads `plain`.",sync:strip(1),asserts:A(122)},
    {canvas:SH([main("Drink"),view],heap),active:["by class.Drink","log1"],actionEdge:{from:"main.d",to:"by class.Drink",label:"d.shelf() uses Drink"},metrics:MT("Chosen by","static type","Method run","`Drink.shelf`","Lines printed",2),caption:"A `static` method belongs to a class, not to the object. The variable's type picks it.",sync:strip(2),asserts:A(122)},
    {canvas:SH([main("Drink"),view,["cast view",{"(Latte) d":"->o1"},{"(Latte) d":"Latte"}]],heap),active:["o1.Latte.kind","log2"],actionEdge:{from:"cast view.(Latte) d",to:"o1.Latte.kind",label:"cast changes the static type"},metrics:MT("Chosen by","static type","Field read","`Latte.kind`","Lines printed",3),caption:"The cast gives a `Latte` view of the same object, so now the `Latte` field is read.",sync:strip(3),asserts:A(122)}
  ]};
})();
var P_DEFAULT=(function(){
  var heap=[["o1","Gadget",{}],["of Gadget","method table",{mode:"Gadget"}]];
  var main=["main",{c:"->o1"},{c:"Camera"}],defs=["defaults",{"Camera":"photo","Recorder":"audio"},{"Camera":"mode() body","Recorder":"mode() body"}],mode=["mode()",{"this":"->o1"},{"this":"Gadget"}];
  function strip(a,b){return PAIRS("Pieces of the returned text",[["p1","`Camera.super.mode()`",a],["p2","`Recorder.super.mode()`",b]])}
  return {t:"player",title:"Two defaults, one class must decide",frames:[
    {canvas:SH([main,defs],heap),active:["defaults.Camera","defaults.Recorder"],metrics:MT("Defaults named `mode`",2,"Class override","required","Text built","none"),caption:"Both interfaces offer a body for `mode()`. Java refuses to guess, so `Gadget` must write its own.",sync:strip("not run","not run"),asserts:A(172)},
    {canvas:SH([main,defs,mode],heap),active:["of Gadget.mode","mode()"],actionEdge:{from:"o1",to:"of Gadget.mode",label:"dispatch c.mode()"},metrics:MT("Static type","`Camera`","Runtime class","`Gadget`","Body chosen","`Gadget.mode`"),caption:"`c.mode()` dispatches on the object, so the class's own body runs.",sync:strip("not run","not run"),asserts:A(171)},
    {canvas:SH([main,defs,mode],heap),active:["defaults.Camera","p1"],actionEdge:{from:"mode()",to:"defaults.Camera",label:"Camera.super.mode()"},metrics:MT("Interface asked","`Camera`","Returned","`photo`","Text built","`photo+`"),caption:"`Camera.super.mode()` names exactly one default and runs it.",sync:strip("`photo`","not run"),asserts:A(171)},
    {canvas:SH([main,defs,mode],heap),active:["defaults.Recorder","p2"],actionEdge:{from:"mode()",to:"defaults.Recorder",label:"Recorder.super.mode()"},metrics:MT("Interface asked","`Recorder`","Returned","`audio`","Text built","`photo+audio`"),caption:"The second call picks the other default. The class joins the two results.",sync:strip("`photo`","`audio`"),asserts:A(171)}
  ]};
})();
var P_CALLBACK=(function(){
  var main=["main",{}];
  function run(m){var v={listener:"->o1"},k={listener:"Tick"};if(m){v.m=m;k.m="int"}return ["run()",v,k]}
  function at(m){return ["at()",{"this":"->o1",minute:m},{"this":"Egg"}]}
  function egg(n){return [["o1","Egg",{turns:n}]]}
  var lines=["turn 1 at minute 1","turn 2 at minute 2","timer done"];
  function strip(n){return QUEUE("Printed so far",lines.slice(0,n).map(function(x,i){return ["log"+i,x]}))}
  return {t:"player",title:"A callback goes out and comes back",frames:[
    {canvas:SH([main],egg("0")),active:["o1"],metrics:MT("Frames",1,"Running","`main`","Lines printed",0),caption:"`main` creates an `Egg`. Its `turns` field starts at 0. It is about to call `Timer.run`.",sync:strip(0)},
    {canvas:SH([main,run("1")],egg("0")),active:["run().listener","o1"],actionEdge:{from:"run().listener",to:"o1",label:"egg passed as a Tick"},metrics:MT("Frames",2,"Static type","`Tick`","Lines printed",0),caption:"`run` receives a reference to the egg. It only knows that the object is a `Tick`.",sync:strip(0)},
    {canvas:SH([main,run("1"),at("1")],egg("1")),active:["at()","o1.turns","log0"],actionEdge:{from:"run().listener",to:"at()",label:"listener.at(1)"},metrics:MT("Frames",3,"Running","`Egg.at`","Lines printed",1),caption:"`listener.at(m)` calls back into the egg. `run` is paused underneath.",sync:strip(1),asserts:A(181)},
    {canvas:SH([main,run("2"),at("2")],egg("2")),active:["at()","o1.turns","log1"],actionEdge:{from:"run().listener",to:"at()",label:"listener.at(2)"},metrics:MT("Frames",3,"Running","`Egg.at`","Lines printed",2),caption:"The loop calls the same object again, so its field keeps counting.",sync:strip(2),asserts:A(181)},
    {canvas:SH([main,run("")],egg("2")),active:["run()","log2"],metrics:MT("Frames",2,"Running","`run`","Lines printed",3),caption:"The last callback has returned. The loop ends and `run` prints its own line.",sync:strip(3),asserts:A(181)}
  ]};
})();

/* ================= topic ================= */
APP.registerTopic("oop-dispatch",{
 name:"OOP: Inheritance, Polymorphism, Interfaces and Inner Classes",
 tagline:"Two types are in play on every line: the one written and the one built.",
 story:"A variable has a **written** type. The object it points at has a **built** type, the class after `new`. The compiler reads the first. The running program asks the second. Almost every question in this topic is about which of the two decides.",
 mindmap:{center:"Which method runs?",branches:[
  {t:"Building",kids:["constructor order","super and this"]},
  {t:"Choosing",kids:["overload: compile time","override: run time"]},
  {t:"Limits",kids:["final","private","abstract"]},
  {t:"Viewing",kids:["static type","cast","instanceof"]},
  {t:"Contracts",kids:["interfaces","callbacks","inner classes"]}]},
 connect:[
  ["constructors","dispatch","an overridden method called from a parent constructor already runs the child's body"],
  ["overload","dispatch","overload picks the signature at compile time; dispatch then picks the body at run time"],
  ["static type","casts","a cast changes only what the compiler sees"],
  ["interfaces","callbacks","a callback is a call through an interface type"],
  ["inner classes","interfaces","a hidden class stays usable through a visible interface"]],
 roadmap:[["How an object gets built","od-ctor"],["Same name, two meanings","od-overload"],["Who answers the call","od-dispatch"],["What may not be replaced","od-final"],["Printing and comparing","od-object"],["What the compiler lets you do","od-casts"],["Half-built types","od-abstract"],["Hidden classes and calls back","od-inner"]],
 prereqs:["r-run","r-class","r-references"],
 prereqCheck:[
  M("od-pre-1","static-type","easy",null,"`javac` reports an error for one line of a program. What happens when you try to run that program?",[
    ["Nothing runs: no class file is produced for it","A compilation error stops the build, so there is nothing to start."],
    ["It runs until it reaches the bad line","The whole file is rejected before anything starts.","Mixing compile time and run time"],
    ["It runs and skips the bad line","Java never skips lines.","Mixing compile time and run time"]],
    ["Which tool runs first, `javac` or `java`?","Can `java` start a class that was never produced?"],"Compile first, run second. A compile error means no run.",A(188)),
  T("TF","od-pre-2","dispatch","easy",null,"A class declares `int size;` and no value is assigned. A new object of that class starts with `size` equal to `0`.","True",["Fields get default values.","The default for numbers is zero."],"Fields start at a default: `0`, `false` or `null`.",A(190)),
  T("NUM","od-pre-3","static-type","easy",null,"`int[] a = {1}; int[] b = a; b[0] = 6;` What is `a[0]`?",6,["Count the arrays.","`b` is a second arrow."],"Both variables reach one array.",A(191))
 ],
 concepts:{
  "ctor-chain":{name:"Constructor chaining",sub:"inheritance-overriding",ease:2,repair:"Think of building a house from the ground up. Every constructor first hands control to another one, either in the same class or in the parent. The bodies therefore finish from the top of the family down to the class you asked for."},
  "overload-override":{name:"Overload or override",sub:"inheritance-overriding",ease:2,repair:"Compare the parameter lists of the parent and child methods. Equal lists mean the child replaces the method, and the object decides at run time. Different lists mean two separate methods, and the compiler picks one from the written types."},
  "dispatch":{name:"Dynamic dispatch",sub:"inheritance-overriding",ease:2,repair:"Cover the left side of the declaration and look only at the class after `new`. Start the search for the method body in that class and walk upwards until you find one. Fields and `static` methods are the exception: for those, cover the right side instead."},
  "final-private":{name:"`final` and `private`",sub:"inheritance-overriding",ease:2,repair:"`final` is a lock against replacement: a method cannot be overridden, a variable cannot be reassigned. `private` is invisibility: the child cannot see the member, so a child method with the same name is simply a new method."},
  "tostring":{name:"Overriding `toString`",sub:"inheritance-overriding",ease:1,repair:"Printing an object asks it for text through one exact method. That method is public, returns a `String` and takes nothing. Change any of those three and you either get a compile error or a method that printing never calls."},
  "equals-cast":{name:"Writing `equals`",sub:"inheritance-overriding",ease:2,repair:"The inherited method receives any `Object` at all. So first ask whether the argument is the right kind, then cast it, then compare the fields. Skipping the cast leaves the compiler with an `Object`, which has none of your fields."},
  "static-type":{name:"What the static type allows",sub:"casting-instanceof",ease:2,repair:"Read the type written beside the variable and open only that type's list of members. If the method is not listed there or inherited into it, the line does not compile. The object's real class never rescues the line."},
  "downcast-iface":{name:"Casting before a call",sub:"casting-instanceof",ease:2,repair:"A cast tells the compiler to view the object as another type. At run time the object is checked against that type. When several different classes share a loop, only a type that all of them belong to survives every check."},
  "instanceof":{name:"`instanceof` guards",sub:"casting-instanceof",ease:1,repair:"`x instanceof T` asks the object a yes or no question: could you be viewed as `T`? It answers `false` for `null`. Putting the cast inside that test means the cast can no longer fail."},
  "abstract-class":{name:"Abstract classes",sub:"interfaces-abstract",ease:2,repair:"An abstract method is a promise without a body. A class that you can create with `new` must have a body for every promise it inherits. Otherwise the class itself has to be declared `abstract`."},
  "iface-static-default":{name:"`default` and `static` in interfaces",sub:"interfaces-abstract",ease:2,repair:"A `default` method travels down to every implementing class and can be called on an object. A `static` method stays with the interface and is called only through the interface name. Equal defaults from two unrelated interfaces force the class to write its own."},
  "class-wins":{name:"Class method against default",sub:"interfaces-abstract",ease:2,repair:"When a class inherits one method from a superclass and an equal default from an interface, the superclass method is used. No error is reported for that pair. The interface body is only a fallback for classes that have nothing."},
  "callback":{name:"Callbacks",sub:"interfaces-abstract",ease:2,repair:"One object keeps a reference to another through an interface. Later it calls a method on that reference, and the body in the original object runs. Trace it like any call: the caller pauses until the callback returns."},
  "private-inner":{name:"Private inner classes",sub:"inner-classes",ease:2,repair:"A private inner class has a name that only its outer class may write. Outsiders can still hold its objects through a public interface or superclass. They may call only the methods that the visible type declares."}
 },
 sections:[
 /* ---------------- 1 ---------------- */
 {id:"od-ctor",title:"Constructors and super",studying:"the order in which an object of a subclass is built",why:"output and fill-the-blank questions turn on which constructor runs first",plain:"One `new` can run several constructors on one object.",concepts:["ctor-chain"],needs:["r-class"],
  invariant:"One `new` makes exactly one object, and the child constructor's statements after `super(...)` run only when the parent constructor has finished.",
  levers:["Remove the explicit `super(...)` call","Take away the parent's no-argument constructor","Swap `super(...)` for `this(...)`","Make the parent's field `private`"],
  terms:[["override","a child method with the same name and parameter types as a parent method, used in its place"],["constructor","the block that runs when `new` builds an object; it has the class name and no return type"],["superclass","the parent class named after `extends`"],["subclass","the child class that extends it"],["chaining","one constructor calling another before doing its own work"]],
  diagnostic:M("od-ctor-d","ctor-chain","easy",null,"`class Cup { Cup() { System.out.print(\"cup \"); } }` `class Mug extends Cup { Mug() { System.out.print(\"mug\"); } }` What does `new Mug();` print?",[
    ["`mug`","The parent constructor also runs.","Ignoring the hidden call"],
    ["`cup mug`","The inserted `super();` runs the parent first."],
    ["`mug cup `","The child body runs after the parent.","Running the child first"]],["Does the child constructor call anything first?","The compiler may add a line you did not write."],"The compiler inserts `super();` as the first line of `Mug()`.",A(192)),
  core:[
   {t:"p",text:"A `VipTicket` is a kind of `Ticket`. It has the `seat` that every ticket has, plus a `lounge` number of its own. When you write `new VipTicket(2)`, someone has to fill **both** fields. Which code does which part, and in what order?"},
   {t:"p",text:"Think of a house: the ground floor is built before the first floor, because the upper floor rests on it. Here the ground floor is the parent class. The analogy stops at one point: you still get **one** house, so one object, never a separate parent object."},
   {t:"p",text:"**Why this order?** The child's code is allowed to use what the parent provides. That is only safe if the parent part is ready first. So Java makes the first line of every constructor hand control upwards: either `super(...)` (a constructor of the parent) or `this(...)` (another constructor of the same class, which in turn goes upwards)."},
   {t:"co",kind:"def",title:"The first-line rule",text:"On this JDK, `this(...)` or `super(...)` must be the **first** statement of a constructor. If you write neither, the compiler inserts `super();`, the parent's constructor with no arguments."},
   {t:"p",text:"Here is the whole program. Read it once, then step through the picture."},
   {t:"code",lang:"java",title:"Three constructors",src:TICKET,lines:[[4,"hands over to the other constructor of `Ticket`"],[15,"hands control to the parent"],[16,"runs only after the parent is finished"]]},
   P_CTOR,
   {t:"ex",level:"foundation",title:"The line you did not write",problem:"What does this program print?",code:LAMP,lang:"java",asked:"The printed lines, in order.",idea:"Add the hidden `super();` and then run from the top.",steps:["`new DeskLamp()` enters `DeskLamp()`.","`DeskLamp()` writes no first-line call, so the compiler has inserted `super();`.","`Lamp()` runs and prints `base ready`.","Control returns, and `DeskLamp()` prints `arm ready`."],answer:"`base ready`, then `arm ready`",mistake:"Thinking only the constructor named after `new` runs.",asserts:A(102)},
   {t:"whatIf",base:"The `Lamp` program prints `base ready` and then `arm ready`.",twists:[
    {change:"`Lamp` gets only a constructor with a parameter: `Lamp(int w) { }` replaces `Lamp()`.",predict:"What happens to `DeskLamp`?",answer:"It no longer compiles.",why:"The inserted `super();` looks for a parent constructor with no arguments, and there is none.",asserts:A(103)},
    {change:"`DeskLamp()` becomes `this(3);` followed by its print, and `DeskLamp(int h) { System.out.println(\"height \" + h); }` is added.",predict:"What prints?",answer:"It prints `base ready`, `height 3`, `arm ready`.",why:"`this(3)` goes sideways first; the sideways constructor still gets the inserted `super();`. The parent runs once.",asserts:A(104)},
    {change:"`Lamp()` is marked `private`.",predict:"Does the program compile?",answer:"It does not compile.",why:"The child must call a parent constructor, and a private one is invisible to it.",asserts:A(105)}
   ]},
   {t:"ex",level:"exam",title:"A private field in the parent",problem:"`FruitCrate` must label itself. The field `label` is private in `Crate`. What prints?",code:CRATE,lang:"java",asked:"The printed line.",idea:"A child sets a parent's private field only by passing a value to the parent's constructor.",steps:["`FruitCrate(\"mango\", 12)` first calls `super(\"mango-box\")`.","`Crate` stores that text in its private `label`.","Back in the child, `this.kg = kg;` stores 12.","`label()` is an inherited method, so it can read the private field for us."],answer:"`mango-box 12`",mistake:"Writing `label = fruit;` in the child. The child cannot see a private field, so that line is rejected.",asserts:A(106)},
   {t:"contrast",title:"Sideways or upwards",lang:"java",left:{label:"this(...)",body:"Calls another constructor of the **same** class.",code:"Box() { this(10); }\nBox(int s) { size = s; }"},right:{label:"super(...)",body:"Calls a constructor of the **parent** class.",code:"Box() { super(10); }"},diff:"The first word of the first line.",rule:"`this(...)` reuses your own class; `super(...)` builds the inherited part. A constructor can start with only one of them."},
   {t:"co",kind:"breaks",title:"When this breaks",text:"\"The parent is fully built first\" does **not** mean a parent constructor only runs parent code. If it calls a method that the child overrides, the child's body runs while the child's fields still hold their defaults."},
   {t:"code",lang:"java",title:"The early call",src:EARLY,lines:[[2,"runs during `Frame()`, but the object is already a `Poster`, so `Poster.size()` answers: it prints `size seen: 0` [assert:Toop_dispatch-107]"],[6,"this value is stored only after `Frame()` has returned"],[13,"by now the field is set, so this prints `size now: 40` [assert:Toop_dispatch-107]"]]}
  ],
  deep:[
   {t:"p",text:"**The full order for one `new`.** 1. Memory for the object is created and every field gets its default. 2. The constructor you named starts and immediately calls upwards or sideways, until the class `Object` is reached. 3. Returning downwards, each class first runs its **field initialisers** (the `= 40` written where a field such as `width` is declared) and then the rest of its constructor body."},
   {t:"trace",title:"The Poster object, moment by moment",cols:["Moment","width","Running"],rows:[["object created","0","nothing yet"],["inside Frame()","0","Poster.size()"],["Frame() returned","40","field initialiser"],["main calls size()","40","Poster.size()"]],notes:["every field has its default","the override reads the default","`width = 40` runs now","the stored value is returned"]}
  ],
  remember:["One `new`, one object, several constructors.","The first line is `this(...)` or `super(...)`; with neither, the compiler adds `super();`.","Bodies finish parent first, child last.","A child fills a parent's private field only through a parent constructor or method."],
  teachBack:{prompt:"Why can adding a one-argument constructor to a parent break a child that never mentions it?",model:"Writing any constructor removes the free no-argument one, so the child's inserted `super();` finds nothing to call."},
  quiz:[
   M("od-ctor-q1","ctor-chain","easy",null,"What does this print?\n"+J(`class Pot {
    Pot() { System.out.print("clay "); }
}
class Vase extends Pot {
    Vase() {
        super();
        System.out.print("glaze");
    }
}
public class Main {
    public static void main(String[] args) {
        new Vase();
    }
}`),[["`clay glaze`","The parent constructor runs first."],["`glaze clay `","The child cannot print before `super()` returns.","Running the child first"],["`glaze`","`super()` runs the parent constructor.","Ignoring `super`"]],["Which line of `Vase()` runs first?","Follow `super()` into `Pot`."],"`super()` finishes before the next statement.",A(108)),
   M("od-ctor-q2","ctor-chain","medium","REVERSE","`class Door { Door(String c) { } }` Which constructor body lets `class Gate extends Door` compile?",[
    ["`Gate() { super(\"red\"); }`","It passes the argument the parent needs."],
    ["`Gate() { }`","The inserted `super();` finds no matching constructor.","Forgetting the hidden call"],
    ["`Gate() { Door(\"red\"); }`","A constructor cannot be called by the class name.","Calling a constructor like a method"],
    ["`Gate() { this(\"red\"); }`","`Gate` has no constructor that takes a `String`.","Mixing `this` and `super`"]],["Which constructors does `Door` offer?","The parent is built with `super`."],"Only an explicit `super` call with a `String` matches.",A(109)),
   T("SA","od-ctor-q3","ctor-chain","medium","BOUNDARY","Type the one line printed.\n"+J(`class Base {
    Base() { show(); }
    void show() { System.out.println("base"); }
}
class Derived extends Base {
    String word = "ready";
    @Override
    void show() { System.out.println(word); }
}
public class Main {
    public static void main(String[] args) {
        new Derived();
    }
}`),"null",["Which `show()` body does the object have?","Has `word` been assigned yet?"],"The override runs during `Base()`, before `word` receives its value, so it prints the default `null`.",A(110))
  ]
 },
 /* ---------------- 2 ---------------- */
 {id:"od-overload",title:"Override or overload?",studying:"how Java chooses among methods that share a name",why:"a one-word change in a parameter list flips the answer",plain:"Two methods can share a name for two very different reasons.",concepts:["overload-override"],
  invariant:"The compiler fixes the parameter list of a call from written types; only after that can an override change which body runs.",
  levers:["Change the child's parameter type","Hold the argument in an `Object` variable","Call through a parent-typed variable","Pass `null`"],
  terms:[["`@Override`","a note above a method that makes `javac` reject it unless it really overrides"],["signature","a method's name together with its parameter types"],["overload","same name, different parameter list"],["override","a subclass method with the same signature as an inherited one"]],
  core:[
   {t:"p",text:"A `Tuba` is a `Horn`. The parent can blow a number of times, `blow(int)`, or blow a tune, `blow(String)`. The tuba wants its own sound for **one** of the two. What happens to the other one, and how does Java know which you meant? The parent also has `practice()`, which calls `blow(2)`. A call written like that inside a parent method is a call on the object itself, so a child's override answers it; the next lesson shows why."},
   {t:"p",text:"Think of a form with a name and a number of blanks. \"blow, one number blank\" and \"blow, one text blank\" are **different forms**, even with the same title. A child can rewrite the answer to one form and leave the other untouched. The analogy stops at types: two forms can differ only in what **kind** of thing goes into a blank."},
   {t:"p",text:"**Why two mechanisms?** The compiler must know, before the program runs, that some method accepts your arguments. So it chooses the **signature** from what is written. The object's class is unknown at that time, so the choice of **body** for that signature is left until the program runs."},
   {t:"table",title:"Two steps for every call",head:["Step","When","Uses"],rows:[["1. pick the signature","compile time","type of the variable and of each argument, as written"],["2. pick the body","run time","class of the object"]]},
   {t:"ex",level:"foundation",title:"One override, one untouched",problem:"What does this print?",code:GREET,lang:"java",asked:"Both lines.",idea:"For each call, fix the signature first, then ask the object.",steps:["`h.practice()` is not overridden, so the body in `Horn` runs and calls `blow(2)` on this object.","The argument `2` is an `int`, so the signature is `blow(int)`. `Tuba` overrides it and returns `oompah x2`.","`h.blow(\"march\")` fixes the signature `blow(String)`.","`Tuba` has no `blow(String)`, so the inherited body returns `toot march`."],answer:"`oompah x2`, then `toot march`",mistake:"Believing that overriding one `blow` replaces both.",asserts:A(111)},
   {t:"whatIf",base:"The `Horn` program prints `oompah x2` and `toot march`.",twists:[
    {change:"The tuba's method becomes `String blow(long times)` and `@Override` is removed.",predict:"What prints for the first call?",answer:"It prints `toot x2`.",why:"`blow(long)` is a new overload. The call `blow(2)` written in `Horn` fixes `blow(int)`, which nobody overrides now.",asserts:A(112)},
    {change:"Same change, but `@Override` stays.",predict:"Compile or not?",answer:"It does not compile.",why:"`@Override` asks the compiler to confirm that a parent method is really being replaced. It is not.",asserts:A(113)},
    {change:"The tuba's `blow(int)` returns `int` instead of `String`.",predict:"Compile or not?",answer:"It does not compile.",why:"The signature matches, so it is an override, and an override cannot swap the return type for an unrelated one.",asserts:A(114)}
   ]},
   {t:"ex",level:"exam",title:"The written type of an argument",problem:"The same text is passed twice. Does it land in the same bin?",code:SORT,lang:"java",asked:"Both lines.",idea:"Overloads are chosen from the argument's written type, never from the object.",steps:["`x` is written as `Object`, although it holds a `String`.","For `s.take(x)` only `take(Object)` accepts an `Object`.","The literal `\"pen\"` is written as a `String`, so both overloads accept it.","Of two that fit, Java takes the more specific one, `take(String)`."],answer:"`object bin`, then `text bin`",mistake:"Expecting Java to look inside `x` at run time.",asserts:A(115)},
   {t:"contrast",title:"One type in the parameter list",lang:"java",left:{label:"Override",code:"class Kid extends Dad {\n    void hum(String tune) { }\n}"},right:{label:"Overload",code:"class Kid extends Dad {\n    void hum(Object tune) { }\n}"},diff:"`String` against `Object`, with `Dad` declaring `hum(String)`.",rule:"Same signature replaces; a different parameter list adds a second method."},
   {t:"co",kind:"breaks",title:"When this breaks",text:"\"The child's version wins\" fails for a method the child only **adds**. Through a parent-typed variable the compiler never sees the added overload, even when it fits better."},
   {t:"ex",level:"tricky",title:"Same object, two answers",problem:"Both variables hold a `KitchenScale`. Do both calls print the same?",code:BOTH,lang:"java",asked:"Both lines.",idea:"The variable's type limits which signatures can be chosen.",steps:["For `a.read(5)` the compiler searches `Scale`, which has only `read(long)`. The `int` 5 is converted to the wider type `long`.","At run time `KitchenScale` overrides `read(long)`, so the first line is `kitchen long`.","For `b.read(5)` the compiler searches `KitchenScale` and finds `read(int)`, an exact fit.","That body prints `kitchen int`."],answer:"`kitchen long`, then `kitchen int`",mistake:"Assuming the object alone decides.",asserts:A(116)}
  ],
  deep:[
   {t:"p",text:"**What does not make an overload.** Return type, parameter names and the words `public` or `final` are not part of the signature. Two methods in one class that differ only in those are rejected as duplicates."},
   {t:"compare",cols:["","Override","Overload"],rows:[["Parameter list","identical","different"],["Where","parent and child","same class or parent and child"],["Chosen","at run time","at compile time"],["Chosen by","object's class","written types"]]}
  ],
  remember:["Signature means name plus parameter types.","Overload is decided by written types at compile time.","Override is decided by the object's class at run time.","`@Override` turns a silent overload into a compile error."],
  teachBack:{prompt:"How can one object give two different answers to `read(5)`?",model:"The variable's type limits the signatures the compiler can choose, so a parent-typed variable cannot pick the child's extra overload."},
  quiz:[
   M("od-ov-q1","overload-override","easy",null,"A parent declares `void log(int n)`. Which child method **overrides** it?",[
    ["`void log(int count)`","Parameter names do not matter; the types match."],
    ["`void log(long n)`","A different parameter type makes an overload.","Treating a near type as equal"],
    ["`void log(int n, int m)`","A longer list is a new method.","Matching on the name only"],
    ["`int log(int n)`","Same signature but a clashing return type, so it is rejected.","Thinking return type separates methods"]],["Compare parameter types only.","Then check the return type is compatible."],"Only identical parameter types with a compatible return type override.",A(117)),
   M("od-ov-q2","overload-override","medium",null,"What does this print?\n"+J(`class Printer {
    String run(double x) { return "double"; }
}
class Laser extends Printer {
    String run(int x) { return "int"; }
}
public class Main {
    public static void main(String[] args) {
        Printer p = new Laser();
        System.out.println(p.run(4));
    }
}`),[["`double`","`Printer` offers only `run(double)`, and `Laser` does not override it."],["`int`","`run(int)` is not visible through a `Printer` variable.","Letting the object choose the signature"],["Compilation error","An `int` is converted to the wider type `double`, so the call is legal.","Forgetting that a number can be converted"]],["Which signatures does `Printer` list?","Does `Laser` replace that signature?"],"The signature `run(double)` is fixed at compile time.",A(118)),
   T("SA","od-ov-q3","overload-override","medium","BOUNDARY","Type the printed line.\n"+J(`class Desk {
    String put(Object o) { return "any"; }
    String put(String s) { return "string"; }
}
public class Main {
    public static void main(String[] args) {
        System.out.println(new Desk().put(null));
    }
}`),"string",["Both parameter types accept `null`.","Which of the two is more specific?"],"`String` is more specific than `Object`, so `put(String)` is chosen and the program prints `string`.",A(119))
  ]
 },
 /* ---------------- 3 ---------------- */
 {id:"od-dispatch",title:"Dynamic dispatch",studying:"which body runs when a parent-typed variable holds a child object",why:"it is the single idea behind most output questions here",plain:"The object answers method calls, whatever the variable is called.",concepts:["dispatch"],needs:["r-references"],
  invariant:"For an overridden instance method, the body is chosen from the class of the object, even when the call is written inside the parent. The one exception is `super.m()`, which asks for the parent's body.",
  levers:["Delete the override in the child","Read a field instead of calling a method","Make the method `static`","Declare the variable with the child type"],
  terms:[["static type","the type written for a variable; the compiler uses it"],["runtime class","the class after `new`; the object keeps it for life"],["upcast","storing a child object in a parent-typed variable; no cast needed"],["dynamic dispatch","choosing the method body at run time from the object's class"],["method table","the list, kept per class, of which body each method name runs"]],
  diagnostic:M("od-dis-d","dispatch","medium",null,"`class P { String who() { return \"P\"; } }` `class C extends P { String who() { return \"C\"; } }` After `P x = new C();`, what does `x.who()` return?",[
    ["`P`","The variable's type does not pick the body.","Letting the variable choose"],
    ["`C`","The object is a `C`."],
    ["Compilation error","`P` declares `who()`, so the call is legal.","Confusing the two checks"]],["Which class was built?","The variable's type does not pick the body."],"The object is a `C`, so its body runs.",A(193)),
  core:[
   {t:"p",text:"A café menu lists \"drink: serve\". The barista behind the counter holds whatever was actually made, perhaps a latte. When you ask for \"serve\", you get the latte's way of serving, although the menu only said \"drink\"."},
   {t:"p",text:"In code: `Drink d = new Latte();`. The left side is the menu entry, the **static type**. The right side is the thing made, the **runtime class**. Storing a child in a parent variable is an **upcast**; it changes nothing inside the object. The café analogy stops at fields, as you will see."},
   {t:"p",text:"**Why ask the object?** Code written for `Drink` must keep working for drinks invented later. If the variable's type chose the body, a new subclass could never change how old code behaves. So Java checks the **name** early and chooses the **body** late."},
   {t:"ex",level:"foundation",title:"Call through the parent",problem:"What does this print?",code:DRINK,lang:"java",asked:"Both lines.",idea:"Search for each body starting at the class `Latte` and walking upwards.",steps:["`d.serve()`: `Latte` has `serve()`, so it returns `steam, pour`.","`d.order()`: `Latte` has no `order()`, so the search moves up to `Drink`.","`Drink.order()` calls `serve()` on `this`, which is still the `Latte`.","That inner call again finds `Latte.serve()`."],answer:"`steam, pour`, then `order: steam, pour`",mistake:"Thinking a call written inside `Drink` must use `Drink.serve()`.",asserts:A(121)},
   {t:"whatIf",base:"The program prints `steam, pour` and `order: steam, pour`.",twists:[
    {change:"`serve()` is deleted from `Latte`.",predict:"What prints?",answer:"It prints `pour` and `order: pour`.",why:"The search from `Latte` now ends in `Drink` for `serve()`.",asserts:A(123)},
    {change:"A third line prints `d.art()`.",predict:"Compile or not?",answer:"It does not compile.",why:"`Drink` declares no `art()`. Dispatch never gets a chance, because the name check comes first.",asserts:A(124)}
   ]},
   P_DISPATCH,
   {t:"p",text:"Now read **data** and a `static` method through the same variable. A field is a slot, not a behaviour: both classes declared `kind`, so the object holds two slots. A `static` method belongs to the class itself, so there is no object to ask. Read the example, then step through its picture."},
   {t:"ex",level:"exam",title:"Fields and static methods",problem:"`main` now prints a field, a static method and a field through a cast. What appears?",code:DRINK2,lang:"java",asked:"Three lines.",idea:"For fields and `static` methods, use the type written in front of the dot.",steps:["`d.kind`: the static type of `d` is `Drink`, so the `Drink` slot holds the answer, `plain`.","`d.shelf()`: `shelf` is `static`, so `Drink.shelf()` runs and returns `drink shelf`.","`((Latte) d).kind`: the cast makes the static type `Latte`, so the other slot is read, `latte`."],answer:"`plain`, `drink shelf`, `latte`",mistake:"Applying dispatch to everything after the dot.",asserts:A(122)},
   P_STATIC,
   {t:"contrast",title:"Method call or field read",lang:"java",left:{label:"Instance method",code:"Drink d = new Latte();\nString s = d.serve();"},right:{label:"Field",code:"Drink d = new Latte();\nString s = d.kind;"},diff:"Parentheses make it a method call.",rule:"Instance methods follow the object; fields and `static` methods follow the written type."},
   {t:"co",kind:"breaks",title:"When this breaks",text:"A child `static` method with the parent's signature does not override anything. It **hides** the parent's method, and `d.shelf()` through a `Drink` variable still runs the parent's body."}
  ],
  deep:[
   {t:"p",text:"**The search, as a recipe.** Write the object's class. Does it declare the signature? If yes, run that body. If not, move to the parent and ask again. The compiler has already guaranteed that the search ends somewhere."},
   {t:"trace",title:"Where each body comes from",cols:["Call","Search starts","Body found in"],rows:[["d.serve()","Latte","Latte"],["d.order()","Latte","Drink"],["serve() inside order()","Latte","Latte"]]}
  ],
  remember:["Name check: static type. Body choice: runtime class.","A call inside a parent method still dispatches on `this`.","Fields and `static` methods follow the static type.","A parent variable cannot call a child-only method."],
  teachBack:{prompt:"Why does `d.order()` print the latte's way of serving, when `order()` is written in `Drink`?",model:"The unqualified `serve()` inside it means `this.serve()`, and `this` is the `Latte` object."},
  quiz:[
   T("SA","od-dis-q1","dispatch","easy",null,"Type the printed line.\n"+J(`class Bird {
    String move() { return "fly"; }
}
class Penguin extends Bird {
    @Override
    String move() { return "swim"; }
}
public class Main {
    public static void main(String[] args) {
        Bird b = new Penguin();
        System.out.println(b.move());
    }
}`),"swim",["What was built by `new`?","Start the search there."],"The object is a `Penguin`, so its override prints `swim`.",A(125)),
   M("od-dis-q2","dispatch","medium","FLIP","What does this print?\n"+J(`class Zone {
    static String tag() { return "zone"; }
    int level = 1;
}
class Park extends Zone {
    static String tag() { return "park"; }
    int level = 2;
}
public class Main {
    public static void main(String[] args) {
        Zone z = new Park();
        System.out.println(z.tag() + " " + z.level);
    }
}`),[["`zone 1`","Both members are chosen from the static type `Zone`."],["`park 2`","That would be true only for overridden instance methods.","Dispatching static members and fields"],["`zone 2`","The field follows the static type too.","Treating fields as overridable"],["`park 1`","A static method is not dispatched on the object.","Dispatching a static method"]],["Is `tag` an instance method?","Which type is written beside `z`?"],"`static` methods and fields follow the written type.",A(126)),
   M("od-dis-q3","dispatch","medium","REVERSE","`class Fan { String spin() { return \"slow\"; } } class Turbo extends Fan { @Override String spin() { return \"fast\"; } }` Which declarations make `f.spin()` return `fast`?",[
    ["`Fan f = new Turbo();`","The object is a `Turbo`."],
    ["`Turbo f = new Turbo();`","The object is a `Turbo`."],
    ["`Fan f = new Fan();`","The object is a plain `Fan`.","Reading the variable type as the object"]],["Look only at the class after `new`.","The variable type does not matter for this call."],"Every declaration that builds a `Turbo` returns `fast`.",A(127))
  ]
 },
 /* ---------------- 4 ---------------- */
 {id:"od-final",title:"final and private",studying:"which members a subclass may not replace or even see",why:"\"which line fails to compile\" questions list these rules side by side",plain:"Some members are locked, and some are invisible to the child.",concepts:["final-private"],
  invariant:"Neither a `final` method nor a `private` method is ever overridden: a call to a private method, written inside its own class, always runs that class's version.",
  levers:["Remove `private` from the parent method","Add the same method to the child","Reassign the variable or change what it points at","Mark the whole class `final`"],
  terms:[["`final`","may be set or defined once: no override, no reassignment, no subclass"],["`private`","usable only inside the outermost class that contains the declaration, so a separate subclass cannot see it"],["hiding","a child member that covers a parent member without overriding it"]],
  core:[
   {t:"p",text:"A bank lets each account type describe itself, but nobody may change the bank's name, and the audit code must use the bank's **own** secret routine. How do you say \"do not replace this\" and \"this is mine alone\"?"},
   {t:"p",text:"`final` is a **seal**: the child can see and use the method, but cannot write a new one. `private` is a **closed drawer**: the child cannot even see inside, so it may own a drawer with the same label that has nothing to do with yours. The analogy stops at objects: a sealed variable can still point at a box whose contents change."},
   {t:"p",text:"**Why does this change dispatch?** Overriding means a child replaces a method it inherits. A private method is not inherited into the child's view, so there is nothing to replace. The parent's own calls to it are settled at compile time."},
   {t:"table",title:"Three different locks",head:["Written","Child may see it","Child may replace it"],rows:[["plain method","yes","yes, by overriding"],["`final` method","yes","no: compile error"],["`private` method","no","it can only add its own"],["`static` method","yes","no, it can only hide it"]]},
   {t:"ex",level:"foundation",title:"Whose secret?",problem:"What does this print?",code:VAULT,lang:"java",asked:"Three lines.",idea:"Check whether the method being called is private in the class where the call is written.",steps:["`s.audit()` runs the inherited `Account.audit()`.","Inside it, `code()` is private in `Account`, so it means `Account.code()`: `parent code`.","`s.code()` is a call on a `Savings`, which declares its own `code()`: `child code`.","`bank()` is inherited and sealed: `North Bank`."],answer:"`parent code`, `child code`, `North Bank`",mistake:"Dispatching `code()` to the child from inside `audit()`.",asserts:A(131)},
   {t:"whatIf",base:"The `Account` program prints `parent code`, `child code`, `North Bank`.",twists:[
    {change:"The word `private` is removed from `Account.code()`.",predict:"What is the first line now?",answer:"It prints `child code`.",why:"The child now overrides the method, so the call inside `audit()` dispatches on the `Savings` object.",asserts:A(132)},
    {change:"`Savings` adds `String bank() { return \"mine\"; }`.",predict:"Compile or not?",answer:"It does not compile.",why:"A `final` method cannot be overridden.",asserts:A(133)},
    {change:"`main` declares `Account s = new Savings();` and keeps the same three calls.",predict:"Compile or not?",answer:"It does not compile.",why:"`s.code()` now asks `Account` for `code()`, which is private there.",asserts:A(134)}
   ]},
   {t:"ex",level:"exam",title:"Using a private value without touching it",problem:"`Clicker` calls `bump()` twice. The step size is private and static. What prints?",code:CLICK,lang:"java",asked:"The number.",idea:"An inherited method may use private members of its own class on the child's behalf.",steps:["`new Clicker()` starts with `total` equal to 0.","`bump()` is `final` but inherited, so the child may call it.","The first call makes `total` 5 and the second makes it 10.","`twice()` returns the result of the second call."],answer:"`10`",mistake:"Saying the program fails because `Clicker` cannot see `step`. It never names `step`.",asserts:A(135)},
   {t:"contrast",title:"A sealed arrow, an open box",lang:"java",left:{label:"Change the contents",code:"final int[] jar = {3, 4};\njar[0] = 30;"},right:{label:"Change the arrow",code:"final int[] jar = {3, 4};\njar = new int[2];"},diff:"An index on the left side of the assignment.",rule:"`final` freezes the variable, not the object it points at."},
   {t:"co",kind:"breaks",title:"When this breaks",text:"\"`final` means nothing can change\" is false. The `final` array below accepts a new first element, and the program prints the sum with the new value."},
   {t:"code",lang:"java",title:"A final array that changes",src:FREF,lines:[[4,"allowed: writes into the array"],[5,"prints `34` [assert:Toop_dispatch-136]"]]}
  ],
  deep:[
   {t:"p",text:"**Four places `final` appears.** On a class: nobody may extend it. On a method: no subclass may override it. On a field: it is assigned once, in the declaration or in every constructor. On a local variable or parameter: it is assigned once."},
   {t:"co",kind:"notice",text:"A `private static` field can still be read by every method of the same class, including inherited methods that a child calls."}
  ],
  remember:["`final` method: visible, not replaceable.","`private` member: invisible to the child.","A same-named child method beside a private parent method is a new method.","`final` reference: the arrow is fixed, the object is not."],
  teachBack:{prompt:"Why does removing the word `private` change what `audit()` prints?",model:"The child method now overrides the parent's, so the call inside `audit()` dispatches to the child."},
  quiz:[
   M("od-fin-q1","final-private","easy",null,"`class Kite { final void fly() { } private void tie() { } }` Which methods may `class Box extends Kite` declare without a compile error?",[
    ["`void tie() { }`","The parent's method is invisible, so this is a new one."],
    ["`void fly() { }`","It tries to override a `final` method.","Treating `final` as a suggestion"],
    ["`void fly(int speed) { }`","A different parameter list is an overload, which `final` does not forbid."]],["Which methods count as overrides?","`final` blocks only the same signature."],"Only the same signature as the `final` method is blocked.",A(137)),
   T("SA","od-fin-q2","final-private","medium","FLIP","Type the printed line.\n"+J(`class Shop {
    private String price() { return "10"; }
    String tag() { return "cost " + price(); }
}
class Sale extends Shop {
    String price() { return "5"; }
}
public class Main {
    public static void main(String[] args) {
        Shop s = new Sale();
        System.out.println(s.tag());
    }
}`),"cost 10",["Where is the call to `price()` written?","Is that `price()` private there?"],"The private method of `Shop` is used, so it prints `cost 10`.",A(138)),
   T("TF","od-fin-q3","final-private","medium","BOUNDARY","`final StringBuilder b = new StringBuilder(\"a\"); b.append(\"b\");` compiles.","True",["Does the line assign to `b`?","Calling a method changes the object, not the variable."],"Only reassigning `b` is forbidden.",A(139))
  ]
 },
 /* ---------------- 5 ---------------- */
 {id:"od-object",title:"toString and equals",studying:"the two methods every object inherits from `Object`",why:"questions ask for the exact header and the cast inside `equals`",plain:"Printing and comparing an object call methods you can replace.",concepts:["tostring","equals-cast"],
  invariant:"`println(x)` and `x.equals(y)` dispatch to your class only if your header matches the one in `Object`.",
  levers:["Change the access word or return type","Change the parameter type of `equals`","Skip the `instanceof` test","Compare text with `==`"],
  terms:[["`Object`","the root class that every class extends"],["identity","being the very same object, which `==` tests"],["equality","having matching contents, which your `equals` decides"],["interning","storing equal string literals once, so they are one shared object"]],
  core:[
   {t:"p",text:"You print a coin and want to read `Coin(5)`. You compare two cinema seats with the same row and number and want `true`. Out of the box Java gives you neither, because it cannot know which fields matter to you."},
   {t:"p",text:"Every class inherits from `Object`. Its `toString()` returns the class name, an `@` sign and a hexadecimal number. Its `equals(Object)` answers `true` only for the very same object. These are ordinary methods, so you replace them by **overriding**, and the rules of overriding apply in full."},
   {t:"p",text:"**Why must the header match exactly?** `println` and the library's lists only know `Object`. They call `toString()` and `equals(Object)`. A method with another header is invisible to them. Also, an override may not be **less** visible than the method it replaces, and both of these are `public`."},
   {t:"ex",level:"foundation",title:"Print a coin",problem:"What does this print?",code:COIN,lang:"java",asked:"Two lines.",idea:"Both `println(c)` and `\"kept \" + c` turn the object into text by calling `toString()`.",steps:["`println(c)` calls `c.toString()`, which returns `Coin(5)`.","`\"kept \" + c` also calls `toString()` before joining the texts."],answer:"`Coin(5)`, then `kept Coin(5)`",mistake:"Writing a `void` method that prints. `toString` must **return** the text.",asserts:A(141)},
   {t:"whatIf",base:"The `Coin` program prints `Coin(5)` and `kept Coin(5)`.",twists:[
    {change:"The word `public` is removed from `toString`.",predict:"Compile or not?",answer:"It does not compile.",why:"Package access is weaker than `public`, and an override cannot reduce access.",asserts:A(142)},
    {change:"The method is renamed `tostring` and `@Override` is removed.",predict:"What kind of text prints first?",answer:"It prints `Coin@` followed by hexadecimal digits.",why:"Java names are case-sensitive. The inherited `toString()` is still in charge.",asserts:A(143)},
    {change:"The return type becomes `void`, with a print inside.",predict:"Compile or not?",answer:"It does not compile.",why:"The signature equals `toString()` in `Object`, but `void` cannot replace `String`.",asserts:A(144)}
   ]},
   {t:"p",text:"Now equality. Because the parameter is an `Object`, the body does three things in order: **test** that the argument is a seat, **cast** it so the compiler lets you reach the fields, then **compare** field by field. Text fields need `equals`, because `==` compares arrows, and equal text may sit in two different objects."},
   {t:"ex",level:"exam",title:"Two seats, one place",problem:"`b` is built from a fresh copy of the text `C`. What are the three lines?",code:SEAT,lang:"java",asked:"Three boolean lines.",idea:"`==` compares the arrows; this `equals` compares the contents.",steps:["`a` and `b` are two objects, so `a == b` is `false`.","In `a.equals(b)` the test passes, the cast gives `other`, the numbers match and `row.equals` compares the letters: `true`.","The argument `\"C7\"` is a `String`, so the test fails and the method returns `false`."],answer:"`false`, `true`, `false`",mistake:"Comparing `row == other.row`. The two row texts are different objects here.",asserts:A(145)},
   {t:"yourMove",title:"Next line of equals",id:"od-ym-eq",state:{code:"public boolean equals(Object o) {\n    if (!(o instanceof Seat)) return false;\n    // next line\n}",lang:"java"},prompt:"The test has passed. What must the next line do before `other.num` can be read?",choices:["`Seat other = o;`","`Seat other = (Seat) o;`","`Object other = (Seat) o;`"],key:1,why:["The compiler still sees an `Object` and will not store it in a `Seat` variable without a cast.","The cast gives a `Seat` view, so `num` and `row` become reachable.","The cast happens and is then thrown away: an `Object` variable has no `num`."]},
   {t:"p",text:"One surprise to settle before the past questions. Two equal **literals** (text written directly in the code, in quotes) are stored once and shared. This sharing is called **interning**, so `==` happens to be `true` for them. `new String(...)` always makes a separate object."},
   {t:"ex",level:"exam",title:"One literal or a new object",problem:"What are the three lines?",code:MINT,lang:"java",asked:"Three boolean lines.",idea:"Count the string objects, then ask which operator looks at the letters.",steps:["`a` and `b` come from the same literal, so both reach one object: `a == b` is `true`.","`c` was made with `new`, a second object: `a == c` is `false`.","`equals` compares the letters: `true`."],answer:"`true`, `false`, `true`",mistake:"Saying `==` is always `false` for two string variables, or always safe because it worked with literals.",asserts:A(195)},
   {t:"contrast",title:"Identity or contents",lang:"java",left:{label:"==",code:"Seat a = new Seat(\"C\", 7);\nSeat b = new Seat(\"C\", 7);\nboolean same = a == b;"},right:{label:"equals",code:"Seat a = new Seat(\"C\", 7);\nSeat b = new Seat(\"C\", 7);\nboolean same = a.equals(b);"},diff:"The operator against the method call.",rule:"`==` asks \"one object?\"; an overridden `equals` asks \"same contents?\"."},
   {t:"co",kind:"breaks",title:"When this breaks",text:"`boolean equals(Tag other)` looks right but is an **overload**. As soon as the argument's written type is `Object`, the inherited identity test runs instead."},
   {t:"code",lang:"java",title:"The overloaded equals",src:OVEQ,lines:[[4,"parameter type `Tag`, so `Object.equals(Object)` is still inherited"],[11,"prints `true`: the compiler picks `equals(Tag)` [assert:Toop_dispatch-146]"],[12,"prints `false`: the written type `Object` picks the inherited method [assert:Toop_dispatch-146]"]]}
  ],
  deep:[
   {t:"compare",cols:["Header","What it is","Called by `println` or a list?"],rows:[["`public String toString()`","override","yes"],["`public String toString(Object o)`","overload","no"],["`public boolean equals(Object o)`","override","yes"],["`public boolean equals(Seat s)`","overload","no"]]},
   {t:"co",kind:"extra",text:"A class that overrides `equals` should also override `hashCode`, so that hash-based collections agree with it. The past questions of this topic do not ask for it."}
  ],
  remember:["Header: `public String toString()`, and it returns the text.","Header: `public boolean equals(Object o)`.","Inside `equals`: test, cast, compare.","`==` compares objects' identity; `equals` is whatever you wrote."],
  teachBack:{prompt:"Why is the cast needed after a successful `instanceof` test?",model:"The test is a run-time answer; the variable's written type is still `Object`, so the compiler needs the cast to reach the fields."},
  quiz:[
   M("od-obj-q1","tostring","easy",null,"Which header makes `System.out.println(item)` use your text?",[
    ["`public String toString()`","It matches the inherited method."],
    ["`String toString()`","Weaker access than `public` is a compile error.","Forgetting the access rule"],
    ["`public void toString()`","The return type clashes with `String`.","Printing instead of returning"],
    ["`public String toText()`","`println` never calls that name.","Inventing a name"]],["What does `Object` declare?","Name, return type and access all matter."],"Only the exact public header that returns a `String` works.",A(147)),
   M("od-obj-q2","equals-cast","medium",null,"Inside `equals(Object o)` of class `Pin`, which line compiles?",[
    ["`Pin p = (Pin) o;`","A cast from `Object` is allowed."],
    ["`Pin p = o;`","An `Object` cannot be stored in a `Pin` variable without a cast.","Skipping the cast"],
    ["`int n = o.code;`","`Object` has no field `code`.","Looking at the object, not the type"]],["What is the written type of `o`?","How do you change the view?"],"Only the cast changes the written type.",A(148)),
   T("TF","od-obj-q3","equals-cast","medium","BOUNDARY","With `if (!(o instanceof Seat)) return false;` first, `a.equals(null)` returns `false` without an exception.","True",["What does `instanceof` answer for `null`?","The method returns at once."],"`null instanceof Seat` is `false`.",A(149))
  ]
 },
 /* ---------------- 6 ---------------- */
 {id:"od-casts",title:"Static type, casts and instanceof",studying:"what a line may call, and when a cast is safe",why:"fill-the-line questions offer casts that fail in two different ways",plain:"The compiler checks the written type; the running program checks the object.",concepts:["static-type","downcast-iface","instanceof"],needs:["r-run"],
  invariant:"A cast never changes the object: it changes the type the compiler sees, and the object is checked when the line runs.",
  levers:["Cast to one concrete class instead of the shared interface","Add an element that does not share the interface","Remove the `instanceof` guard","Cast between two unrelated classes"],
  terms:[["downcast","viewing an object through a narrower type, written `(Type) value`"],["`instanceof`","a test that answers whether an object fits a type"],["`ClassCastException`","the run-time failure of a cast that does not fit the object"]],
  diagnostic:M("od-cast-d","static-type","medium",null,"What happens with `Object o = \"hi\"; o.length();`?",[
    ["It does not compile","`Object` declares no `length()`."],
    ["It runs and gives 2","The compiler never looks inside the variable.","Looking at the object"],
    ["It compiles and throws","The error is found before running.","Mixing compile time and run time"]],["What is written beside `o`?","Does `Object` declare `length()`?"],"`Object` has no `length()`, so the line does not compile.",A(194)),
  core:[
   {t:"p",text:"You are handed a flute, a metal stand and a harp, one at a time. One method must accept all three, so its parameter is written `Object`. Now you want every **instrument** to play. The compiler only knows each item is \"some object\". What may you ask of it?"},
   {t:"p",text:"Think of parcels labelled only \"item\". The warehouse rules let you do only what **every** item allows, until you relabel a parcel. Relabelling does not change what is inside; if the label turns out wrong when you open it, you have a problem. The analogy stops here: Java checks the label at the moment you relabel it: the cast itself fails, even if you never use the result."},
   {t:"p",text:"**Why two checks?** The compiler cannot know what an `Object` variable will hold, so it allows only `Object` methods. A **cast** is your claim that the object is more specific. The compiler accepts a claim that could be true, and the running program verifies it."},
   {t:"table",title:"Three outcomes, never mixed",head:["Line","Result"],rows:[["`item.play()` on an `Object`","compilation error"],["`((Harp) item).play()` on a `Flute` object","compiles, then throws `ClassCastException`"],["`((Playable) item).play()` on a `Flute` object","runs"]]},
   {t:"ex",level:"foundation",title:"Guarded cast",problem:"What does the shelf program print?",code:SHELF,lang:"java",asked:"Three lines.",idea:"Test the object, then cast to the type that has the method.",steps:["`sound` receives a `Flute`: the test passes, so the cast runs and returns `toot`.","A `Stand` does not fit, so the method returns `silent` before any cast.","A `Harp` fits: `pluck`."],answer:"`toot`, `silent`, `pluck`",mistake:"Casting to `Flute`, which only the first item fits.",asserts:A(151)},
   {t:"whatIf",base:"The shelf program prints `toot`, `silent`, `pluck`.",twists:[
    {change:"Both the test and the cast say `Harp` instead of `Playable`.",predict:"What prints?",answer:"It prints `silent`, `silent`, `pluck`.",why:"Only the third object fits `Harp`.",asserts:A(152)},
    {change:"The whole `if` block is removed, leaving only the cast and call.",predict:"What happens?",answer:"It prints `toot` and then throws `ClassCastException`.",why:"The second cast meets a `Stand`. Output printed before the failure stays printed.",asserts:A(153)},
    {change:"The second call becomes `sound(null)`.",predict:"What is the second line?",answer:"It prints `silent`.",why:"`null instanceof` anything is `false`.",asserts:A(154)}
   ]},
   {t:"player",title:"One parameter, three objects",frames:[
    {canvas:SH([["sound()",{item:"->o1"},{item:"Object"}]],[["o1","Flute",{}]]),active:["sound().item","o1","r1"],actionEdge:{from:"sound().item",to:"o1",label:"instanceof Playable: true"},metrics:MT("Static type","`Object`","Runtime class","`Flute`","Printed","`toot`"),caption:"The `Flute` passes the test, so the cast is safe and `play()` runs.",sync:PAIRS("Item and outcome",[["r1","`Flute`","`toot`"],["r2","`Stand`","not yet"],["r3","`Harp`","not yet"]]),asserts:A(151)},
    {canvas:SH([["sound()",{item:"->o2"},{item:"Object"}]],[["o1","Flute",{}],["o2","Stand",{}]]),active:["sound().item","o2","r2"],actionEdge:{from:"sound().item",to:"o2",label:"instanceof Playable: false"},metrics:MT("Static type","`Object`","Runtime class","`Stand`","Printed","`silent`"),caption:"A `Stand` is not `Playable`. The cast is never attempted.",sync:PAIRS("Item and outcome",[["r1","`Flute`","`toot`"],["r2","`Stand`","`silent`"],["r3","`Harp`","not yet"]]),asserts:A(151)},
    {canvas:SH([["sound()",{item:"->o3"},{item:"Object"}]],[["o1","Flute",{}],["o2","Stand",{}],["o3","Harp",{}]]),active:["sound().item","o3","r3"],actionEdge:{from:"sound().item",to:"o3",label:"instanceof Playable: true"},metrics:MT("Static type","`Object`","Runtime class","`Harp`","Printed","`pluck`"),caption:"The `Harp` passes the same test, and its own `play()` body runs.",sync:PAIRS("Item and outcome",[["r1","`Flute`","`toot`"],["r2","`Stand`","`silent`"],["r3","`Harp`","`pluck`"]]),asserts:A(151)}
   ]},
   {t:"p",text:"The same test works on the elements of an `Object[]` array, because each element is also written as `Object`. This loop counts the instruments without calling them."},
   {t:"code",lang:"java",title:"Counting instruments in a mixed array",src:COUNT,lines:[[6,"each element of this array has the static type `Object`"],[9,"`true` for the harp and the flute, `false` for the text"],[13,"prints `2 of 3` [assert:Toop_dispatch-197]"]]},
   {t:"ex",level:"exam",title:"The compiler believes you",problem:"A `Van` is cast to a `Bike`. Compile error, or something else?",code:WRONG,lang:"java",asked:"The output and the ending.",idea:"A downcast along the family tree compiles; the object is checked at run time.",steps:["`v` is written as `Vehicle`. A `Vehicle` might be a `Bike`, so the compiler accepts `(Bike) v`.","`start` is printed.","At run time the object is a `Van`, which is not a `Bike`.","The cast throws `ClassCastException`; the last line never runs."],answer:"`start`, then `ClassCastException`",mistake:"Calling this a compilation error.",asserts:A(155)},
   {t:"contrast",title:"One class or the shared interface",lang:"java",left:{label:"Cast to a class",code:"((Flute) item).play();"},right:{label:"Cast to the interface",code:"((Playable) item).play();"},diff:"The type inside the parentheses.",rule:"In a loop over mixed objects, cast to a type that **all** of them belong to."},
   {t:"co",kind:"breaks",title:"When this breaks",text:"\"Any cast compiles\" is false. If two classes are unrelated, such as `String` and `Integer`, no object can be both, so the compiler rejects the cast."},
   {t:"handTrace",title:"Sort each line",prompt:"Given `Object o = new Harp();`, type `CE`, `throws` or `runs` for each line.",cols:["Line","Outcome"],given:[["o.play();","CE"],["((Flute) o).play();","throws"],["((Playable) o).play();","runs"],["o.hashCode();","runs"]],blanks:[[0,1],[1,1],[2,1],[3,1]],key:["CE","throws","runs","runs"]}
  ],
  deep:[
   {t:"p",text:"**Interfaces and the static type.** If a variable is written with an interface type, only that interface's methods (plus those of `Object`) can be called, even when the object's class implements more interfaces."},
   {t:"code",lang:"java",title:"Pattern form of instanceof",src:"Object item = \"reed\";\nif (item instanceof String s) {\n    System.out.println(s.length());\n}",lines:[[2,"tests and declares `s` with the narrower type in one step"],[3,"prints `4` [assert:Toop_dispatch-156]"]]},
   {t:"co",kind:"notice",text:"A `static` call such as `Harp.tune()` needs a `static` method. Writing a class name in front of an instance method is a compilation error."}
  ],
  remember:["The static type decides what may be called.","A cast to a related type compiles and is checked at run time.","A failed check throws `ClassCastException`.","`instanceof` is `false` for `null` and `true` for subclasses and implementers."],
  teachBack:{prompt:"Why does casting to the shared interface work for every instrument in a mixed array?",model:"Every object in it really implements that interface, so each run-time check succeeds, and the compiler now sees the method."},
  quiz:[
   M("od-cast-q1","static-type","easy",null,"`interface Swim { void swim(); } interface Fly { void fly(); } class Duck implements Swim, Fly { public void swim() { } public void fly() { } }` With `Swim s = new Duck();`, which lines compile?",[
    ["`s.swim();`","`Swim` declares it."],
    ["`((Fly) s).fly();`","The cast gives a `Fly` view, and the object really is one."],
    ["`s.fly();`","`Swim` has no `fly()`.","Looking at the object's class"]],["Which type is written beside `s`?","A cast changes that view."],"Only members of the written type, or of a cast type, can be named.",A(157)),
   M("od-cast-q2","downcast-iface","medium","REVERSE","`interface Playable { String play(); }` is implemented by `Flute` but not by `class Stand { }`. A method is `static String go(Object x) { return ((Playable) x).play(); }`. Which call compiles but throws `ClassCastException`?",[
    ["`go(new Stand())`","A `Stand` is not `Playable`, so the cast fails while running."],
    ["`go(new Flute())`","The object is `Playable`, so the cast and the call succeed.","Missing the failure asked for"],
    ["`go(null)`","The cast lets `null` through; the call on it then throws `NullPointerException`.","Expecting the cast to reject `null`"]],["Which argument fails the cast itself?","What does a cast do with `null`?"],"Only an object whose class is not `Playable` fails the cast.",A(158)),
   T("NUM","od-cast-q3","instanceof","medium",null,"How many times is `yes` printed?\n"+J(`class Tool { }
class Saw extends Tool { }
public class Main {
    public static void main(String[] args) {
        Object[] box = {new Tool(), new Saw(), "Saw", null};
        for (Object x : box) {
            if (x instanceof Tool) {
                System.out.println("yes");
            }
        }
    }
}`),2,["A subclass object also fits the parent type.","A string and `null` do not fit."],"The `Tool` and the `Saw` fit, so `yes` prints twice.",A(159))
  ]
 },
 /* ---------------- 7 ---------------- */
 {id:"od-abstract",title:"Abstract classes and interfaces",studying:"types that promise methods, and what happens when two promises meet",why:"questions ask whether a program compiles before asking what it prints",plain:"Some types describe work that another class must finish.",concepts:["abstract-class","iface-static-default","class-wins"],
  invariant:"A class you can create must end up with exactly one body for every method it inherits.",
  levers:["Delete one implementation","Give two interfaces the same default","Add a superclass method with the default's signature","Call a `static` interface method through an object"],
  terms:[["abstract method","a method header with no body"],["concrete class","a class that is not `abstract`, so `new` works on it"],["abstract class","a class that cannot be created with `new` and may hold abstract methods"],["interface","a type listing methods that implementing classes provide"],["`default` method","an interface method with a body that classes inherit"]],
  core:[
   {t:"p",text:"Every plant needs care, and care always starts with water. What else a plant needs depends on the plant. A parent class can write the shared part and leave one blank for each child to fill."},
   {t:"p",text:"An **abstract class** is a recipe with a missing step. You cannot cook from it, so `new` is refused. A child that fills every blank is a complete recipe. An **interface** is a list of promised steps that any class can sign, and a class can sign several. The recipe analogy stops at state: abstract classes can have fields and constructors; interfaces cannot hold per-object fields."},
   {t:"p",text:"**Why the strictness?** If an object existed with a blank step, a call to that step would have no body to run. The compiler prevents this at the moment the class is declared, not when the call is made."},
   {t:"ex",level:"foundation",title:"Parent calls the blank",problem:"What does this print?",code:PLANT,lang:"java",asked:"The line.",idea:"`super.care()` runs the parent body, and the call to `need()` inside it still dispatches.",steps:["`p.care()` dispatches to `Cactus.care()`.","It calls `super.care()`, the body in `Plant`.","That body calls `need()`, which dispatches to `Cactus.need()`: `sun`.","`Plant.care()` returns `water; sun`, and the child appends `; rarely`."],answer:"`water; sun; rarely`",mistake:"Stopping after the parent text, or expecting `super.care()` to use a parent `need()`.",asserts:A(161)},
   {t:"whatIf",base:"The plant program prints `water; sun; rarely`.",twists:[
    {change:"`need()` is deleted from `Cactus`.",predict:"Compile or not?",answer:"It does not compile.",why:"`Cactus` would be a creatable class with a method that has no body.",asserts:A(162)},
    {change:"`main` says `new Plant()`.",predict:"Compile or not?",answer:"It does not compile.",why:"An abstract class cannot be created.",asserts:A(163)},
    {change:"`care()` is deleted from `Cactus`.",predict:"What prints?",answer:"It prints `water; sun`.",why:"The inherited body runs, and it still calls the child's `need()`.",asserts:A(164)}
   ]},
   {t:"p",text:"Interfaces may give a body too. A `default` method is inherited by implementing classes. A `static` method is **not**: it is called only through the interface's own name. What if two interfaces offer the same default?"},
   {t:"ex",level:"exam",title:"Two defaults, one answer",problem:"What does this print?",code:GADGET,lang:"java",asked:"Two lines.",idea:"The class settles the conflict; `Interface.super.method()` picks a particular default.",steps:["`Gadget` overrides `mode()`, so the clash is resolved and the class compiles.","`c.mode()` runs the class body, which returns `photo+audio`.","`Camera.maker()` is a static call through the interface name: `LensCo`."],answer:"`photo+audio`, then `LensCo`",mistake:"Expecting the first interface listed to win.",asserts:A(171)},
   P_DEFAULT,
   {t:"ex",level:"tricky",title:"A class against a default",problem:"`Mango` inherits `price()` twice, and a default calls it. Which price is printed?",code:WINS,lang:"java",asked:"The output.",idea:"A method inherited from a class beats an equal default from an interface, even for calls made inside the interface.",steps:["`Stock` gives `Mango` a public `price()` with a body.","`Priced` offers a default with the same signature, so the class method wins and there is no error.","`p.label()` has no class version, so the default `label()` runs.","Its call `price()` dispatches on the `Mango` and finds the class method, 25."],answer:"`costs 25`",mistake:"Reporting a conflict, or thinking a default calls its own interface's `price()`.",asserts:A(173)},
   {t:"contrast",title:"Default against default, class against default",lang:"java",left:{label:"Two interfaces",code:"class Mango implements Priced, Taxed { }"},right:{label:"Class and interface",code:"class Mango extends Stock implements Priced { }"},diff:"One of the two sources is a class.",rule:"Equal defaults from unrelated interfaces need your override; a class method wins by itself."},
   {t:"co",kind:"breaks",title:"When this breaks",text:"\"A class method wins\" still demands a legal method. If the superclass method is not `public`, it cannot stand in for an interface method, and the subclass does not compile."}
  ],
  deep:[
   {t:"compare",cols:["","Abstract class","Interface"],rows:[["Create with `new`","no","no"],["Instance fields","yes","no"],["Constructors","yes","no"],["How many per class","one (`extends`)","many (`implements`)"],["Methods with bodies","yes","`default` and `static`, also `private`"]]},
   {t:"co",kind:"warn",text:"An interface method without a body is `public`. The implementing method must say `public`, or the class does not compile."},
   {t:"co",kind:"extra",text:"If one of the two interfaces **extends** the other, there is no clash: the default in the child interface is used."}
  ],
  remember:["A creatable class has a body for every inherited method.","`default` is inherited; `static` is called as `Interface.name()`.","Equal defaults from two unrelated interfaces: the class must override.","Class method beats default, with no error."],
  teachBack:{prompt:"Why is a clash between defaults of two unrelated interfaces an error while class against default is not?",model:"Java has a fixed priority for a class method, but no priority between two interfaces, so you must choose."},
  quiz:[
   M("od-abs-q1","abstract-class","easy",null,"`abstract class Toy { abstract void play(); }` Which declarations compile?",[
    ["`abstract class Kit extends Toy { }`","An abstract subclass may leave the method open."],
    ["`class Ball extends Toy { void play() { } }`","Every abstract method has a body."],
    ["`class Yo extends Toy { }`","A creatable class lacks a body for `play()`.","Forgetting the obligation"]],["Which classes can be created?","Those must implement everything."],"Only a concrete class without the body is rejected.",A(165)),
   M("od-abs-q2","iface-static-default","medium",null,"`interface Lid { static int size() { return 4; } default int rim() { return 1; } } class Jar implements Lid { }` Which expression does **not** compile?",[
    ["`new Jar().size()`","A static interface method is not inherited."],
    ["`Lid.size()`","This is the correct way to call it.","Thinking static calls are always illegal"],
    ["`new Jar().rim()`","Defaults are inherited.","Thinking defaults need an override"]],["Which method is `static`?","How is such a method reached?"],"Only the call through an object fails.",A(174)),
   T("SA","od-abs-q3","class-wins","medium","FLIP","Type the printed line.\n"+J(`class Root {
    public int rank() { return 7; }
}
interface Judge {
    default int rank() { return 2; }
}
class Leaf implements Judge { }
public class Main {
    public static void main(String[] args) {
        System.out.println(new Leaf().rank());
    }
}`),"2",["Does `Leaf` extend `Root` here?","How many bodies reach it?"],"`Leaf` has no superclass method, so the default is used and it prints `2`.",A(175))
  ]
 },
 /* ---------------- 8 ---------------- */
 {id:"od-inner",title:"Callbacks and private inner classes",studying:"passing yourself to another object, and hiding a class behind a public type",why:"callback, factory and iterator questions are built from these two moves",plain:"An object can be called back later, and a hidden class can still be used.",concepts:["callback","private-inner"],needs:["r-references"],
  invariant:"Outside code may hold an object of a hidden class, but may name and call only what a visible type declares.",
  levers:["Skip or move the callback line","Write the private class name outside","Call a method that the interface does not declare","Replace the implementing object"],
  terms:[["callback","a method you hand over so that another object calls it later"],["lambda","a short unnamed method body written with an arrow, `x -> x`, usable where an interface has one abstract method"],["inner class","a non-static class declared inside another class"],["factory method","a method that creates and returns an object"],["iterator","an object that hands out items one at a time"]],
  core:[
   {t:"p",text:"A kitchen timer should tell an egg every time a minute passes, so the egg can be turned. The timer was built to work with anything, not only eggs. How can it call back without knowing what an `Egg` is?"},
   {t:"p",text:"The egg leaves a **phone number**: a reference to itself, typed as the interface `Tick`. The timer rings `at(minute)` on it. The analogy stops at timing: here the call is an ordinary method call, so the timer's loop pauses until the callback returns."},
   {t:"p",text:"**Why an interface?** The timer should depend only on what it needs, one method named `at`. Any class that provides it can be passed in. So can a **lambda**, a short unnamed method body such as `m -> System.out.println(m)`, which Java turns into an object for an interface with exactly one abstract method."},
   {t:"ex",level:"foundation",title:"Order of a callback",problem:"What does the timer program print?",code:OVEN,lang:"java",asked:"Three lines, in order.",idea:"Trace nested calls: the inner method finishes before the loop continues.",steps:["`main` passes a new `Egg` to `Timer.run` with 2 minutes.","At `m = 1`, `listener.at(1)` runs `Egg.at`: `turns` becomes 1 and the first line prints.","At `m = 2` the same object is called again: `turns` becomes 2.","The loop ends and `run` prints `timer done`."],answer:"`turn 1 at minute 1`, `turn 2 at minute 2`, `timer done`",mistake:"Printing the callbacks after the whole method has finished, or restarting `turns` for each call.",asserts:A(181)},
   {t:"whatIf",base:"The program prints two turn lines and then `timer done`.",twists:[
    {change:"The line `listener.at(m);` is deleted.",predict:"What prints?",answer:"It prints only `timer done`.",why:"Passing a reference does nothing by itself; only a call runs the callback.",asserts:A(182)},
    {change:"`main` instead says `Timer.run(2, m -> System.out.println(\"beep \" + m));`",predict:"What prints?",answer:"It prints `beep 1`, `beep 2`, `timer done`.",why:"The lambda supplies the single method of `Tick`.",asserts:A(183)}
   ]},
   P_CALLBACK,
   {t:"p",text:"Now the second move. A playlist wants to hand out its songs one by one without showing its array. It declares a **private inner class** that walks the array, and returns it as a `Cursor`. Being inner, the walker can read the playlist's private `songs`."},
   {t:"ex",level:"exam",title:"A hidden walker",problem:"`Walk` is private. Can `main` still use it, and what prints?",code:LIST,lang:"java",asked:"The output.",idea:"`main` never writes the name `Walk`; it works through `Cursor`.",steps:["`cursor()` is a factory method inside `Playlist`, so it may write `new Walk()`.","It returns the object typed as `Cursor`, which `main` can see.","`more()` and `take()` are declared in `Cursor`, so `main` may call them.","The loop prints `dawn`, then `noon`, and stops when `at` reaches 2."],answer:"`dawn`, then `noon`",mistake:"Saying the program cannot compile because the class is private.",asserts:A(184)},
   {t:"contrast",title:"Hold it or name it",lang:"java",left:{label:"Through the interface",code:"Cursor c = new Playlist().cursor();"},right:{label:"By the private name",code:"Playlist.Walk c =\n    (Playlist.Walk) new Playlist().cursor();"},diff:"The type written on the left (and in the cast).",rule:"A private class may be **used** through a visible type, never **named** from outside."},
   {t:"co",kind:"breaks",title:"When this breaks",text:"Hiding is by visible type. `position()` is public inside `Walk`, yet `c.position()` does not compile in `main`, because `Cursor` does not declare it."}
  ],
  deep:[
   {t:"p",text:"**Two cursors, two positions.** Each call to `cursor()` builds a new `Walk` with its own `at`, while both read the same outer `songs`. An inner object keeps a hidden reference to the outer object that made it."},
   {t:"trace",title:"One walker",cols:["Step","at","Output"],rows:[["more()","0","true"],["take()","1","dawn"],["take()","2","noon"],["more()","2","false"]]},
   {t:"co",kind:"extra",text:"Java's library has an `Iterator` interface with `hasNext` and `next`. The past questions here define their own small interface instead."}
  ],
  remember:["A callback is a call through a stored interface reference.","The caller pauses until the callback returns.","A private inner class is usable outside only through a visible type.","An inner class can read the outer object's private fields."],
  teachBack:{prompt:"How can `main` call `take()` on an object whose class it may not name?",model:"The variable is typed as `Cursor`, which declares `take()`, and dispatch runs the hidden class's body."},
  quiz:[
   T("SA","od-in-q1","callback","medium",null,"Type the printed text.\n"+J(`interface Alarm { void ring(); }
public class Main {
    static void run(Alarm a) {
        System.out.print("A");
        a.ring();
        System.out.print("C");
    }
    public static void main(String[] args) {
        run(() -> System.out.print("B"));
    }
}`),"ABC",["The lambda runs only when `ring()` is called.","The method continues afterwards."],"It prints `A`, runs the callback for `B`, then prints `C`.",A(185)),
   M("od-in-q2","private-inner","medium",null,"A program declares this.\n"+J(LIST.split("public class Main")[0].trim())+"\nWhich line compiles inside `main` of another top-level class?",[
    ["`Cursor c = new Playlist().cursor();`","The returned type `Cursor` is visible."],
    ["`Playlist.Walk w = null;`","The class is private to `Playlist`.","Naming a hidden class"],
    ["`int n = new Playlist().cursor().position();`","`Cursor` does not declare `position()`.","Looking at the object's class"],
    ["`String s = new Playlist().songs[0];`","The field is private to `Playlist`.","Treating private as visible"]],["Which names are private?","Which type does `cursor()` return?"],"Only the line that uses visible names compiles.",A(186)),
   T("NUM","od-in-q3","private-inner","hard","BOUNDARY","A playlist holds two songs. `cursor()` returns a **new** object of a private inner class that keeps its own position, starting at 0. `a` and `b` are two such cursors from the same playlist. After `a.take();`, how many times can `b.take()` run while `b.more()` is true?",2,["Does `a` share `at` with `b`?","Each walker has its own position."],"Each walker counts for itself, so `b` still has both songs.",A(187))
  ]
 }
 ],
 practice:[
  M("od-p1","ctor-chain","hard","REVERSE","The output must be `C2 B A`.\n"+J(`class Hull {
    Hull() { System.out.print("C2 "); }
}
class Boat extends Hull {
    Boat() {
        /* FILL */
        System.out.println("A");
    }
    Boat(int sails) { System.out.print("B "); }
}
public class Main {
    public static void main(String[] args) {
        new Boat();
    }
}`)+"\nWhich line replaces the comment?",[["`this(1);`","It runs the one-argument constructor, which first runs the parent."],["`super();`","`B` would never be printed.","Mixing `this` and `super`"],["`Boat(1);`","A constructor cannot be called by name.","Calling a constructor like a method"]],["Which constructor prints `B`?","Reach it from the first line."],"`this(1)` runs `Boat(int)`, whose hidden `super()` prints first.",A(111+90)),
  M("od-p2","overload-override","hard","REVERSE","A parent has `String pay(long x) { return \"L\"; }`. A child class `Till` is stored in a parent variable `p`, and `p.pay(3)` must return `T`. Which method in `Till` achieves this?",[
    ["`String pay(long x) { return \"T\"; }`","It overrides the signature the compiler picks."],
    ["`String pay(int x) { return \"T\"; }`","The parent variable cannot choose this overload.","Letting the object choose the signature"],
    ["`String pay(Long x) { return \"T\"; }`","`Long` is a different parameter type from `long`.","Treating the wrapper as equal"]],["Which signature does the parent offer?","Only an override changes the body."],"Only the identical parameter type overrides.",A(202)),
  T("SA","od-p3","dispatch","medium",null,"Type the printed line.\n"+J(`class Clock {
    String unit() { return "hours"; }
    String show() { return "in " + unit(); }
}
class Stopwatch extends Clock {
    @Override
    String unit() { return "seconds"; }
}
public class Main {
    public static void main(String[] args) {
        Clock c = new Stopwatch();
        System.out.println(c.show());
    }
}`),"in seconds",["Where is `show()` declared?","Who answers `unit()`?"],"The inherited `show()` calls the object's `unit()`.",A(203)),
  M("od-p4","dispatch","hard","REP-SHIFT","Read the stack-and-heap table.\n\n| Stack variable | Static type | Points to | Methods declared in that class |\n|---|---|---|---|\n| `m` | `Mammal` | object of class `Whale` | `Mammal`: `move()` |\n| (heap) | | `Whale extends Mammal` | `Whale`: `move()` override, `spout()` |\n\nWhich statements are true?",[
    ["`m.move()` runs the body in `Whale`","The object's class picks the body."],
    ["`m.spout()` does not compile","`Mammal` has no such method."],
    ["`m.spout()` runs because the object is a `Whale`","The compiler rejects it before the program runs.","Looking at the object at compile time"],
    ["`m.move()` runs the body in `Mammal`","The override replaces it.","Letting the variable choose the body"]],["Which arrow does the compiler read?","Which box does the running program ask?"],"Names come from the variable's type; bodies from the object.",A(204)),
  M("od-p5","final-private","medium","FLIP","`class Gear { private int teeth() { return 8; } int count() { return teeth(); } }` `class Sprocket extends Gear { public int teeth() { return 12; } }` With `Gear g = new Sprocket();`, what is `g.count()`?",[
    ["`12`","The parent method is private, so the child's method does not override it.","Dispatching a private method"],
    ["`8`","The call inside `Gear` stays with the private method of `Gear`."],
    ["Compilation error","A child may declare its own method with that name.","Treating it as a clash"]],["Is `teeth()` private in `Gear`?","Where is the call written?"],"A private method is not overridden.",A(205)),
  M("od-p6","final-private","hard","REVERSE","`class Lock { private int pin = 4; final void open() { } }` Which lines inside `class Safe extends Lock` cause a compilation error?",[
    ["`void open() { }`","It overrides a `final` method."],
    ["`int peek() { return pin; }`","`pin` is private to `Lock`."],
    ["`int pin = 9;`","A new field with the same name is allowed.","Treating a new field as a clash"],
    ["`void open(String key) { }`","This is an overload, which is allowed.","Treating overloads as overrides"]],["Which member is invisible?","Which method is sealed?"],"Overriding a sealed method and reading a private field both fail.",A(206)),
  T("SA","od-p7","tostring","medium","BOUNDARY","Type the printed line.\n"+J(`class Pair {
    public String toString() { return "(" + null + ")"; }
}
public class Main {
    public static void main(String[] args) {
        String s = "v=" + new Pair();
        System.out.println(s);
    }
}`),"v=(null)",["Joining text calls `toString()`.","`null` joined to text becomes the word."],"The object is turned into `(null)` and joined.",A(207)),
  M("od-p8","tostring","medium","FLIP","A class declares `public String toString(int width)` only. What does printing an object of it use?",[
    ["The inherited `toString()` from `Object`","Your method has a parameter, so it is an overload."],
    ["Your method, with `width` equal to 0","Java never invents arguments.","Expecting a default argument"],
    ["Nothing: it is a compilation error","Overloading `toString` is legal.","Treating the overload as illegal"]],["Compare the parameter lists.","Which signature does `println` call?"],"Printing calls the no-argument signature.",A(208)),
  M("od-p9","equals-cast","hard","REVERSE","`class Key { int n; Key(int n) { this.n = n; } public boolean equals(Object o) { /* BODY */ } }` Which body compiles and returns `false`, with no exception, for `new Key(1).equals(\"1\")`?",[
    ["`return o instanceof Key && ((Key) o).n == n;`","The test guards the cast."],
    ["`return ((Key) o).n == n;`","The cast throws for a `String`.","Casting without a test"],
    ["`return o.n == n;`","`Object` has no field `n`, so it does not compile.","Skipping the cast"]],["What happens for a wrong type?","The test must come before the cast."],"`&&` stops before the cast when the test fails.",A(209)),
  T("SA","od-p10","equals-cast","hard","BOUNDARY","Trace and type the two printed words separated by a space.\n"+J(`class Id {
    int n;
    Id(int n) { this.n = n; }
}
public class Main {
    public static void main(String[] args) {
        Id a = new Id(2);
        Id b = new Id(2);
        Id c = a;
        System.out.println(a.equals(b) + " " + a.equals(c));
    }
}`),"false true",["`Id` does not override `equals`.","The inherited method compares identity."],"Without an override, only the same object is equal.",A(210)),
  M("od-p11","static-type","medium",null,"`class Pet { } class Dog extends Pet { void bark() { } }` With `Pet p = new Dog();`, which line compiles?",[
    ["`((Dog) p).bark();`","The cast changes the static type."],
    ["`p.bark();`","`Pet` has no `bark()`.","Looking at the object's class"],
    ["`Dog d = p;`","Narrowing needs a cast.","Assuming narrowing is automatic"]],["What does `Pet` declare?","Narrowing is never automatic."],"Only the cast gives the compiler a `Dog`.",A(211)),
  M("od-p12","static-type","hard","REVERSE","A line `x.length();` compiles. Which declaration of `x` can precede it?",[
    ["`CharSequence x = \"ab\";`","The interface declares `length()`."],
    ["`Object x = \"ab\";`","`Object` has no `length()`.","Looking at the object"],
    ["`Comparable<String> x = \"ab\";`","That interface declares only `compareTo`.","Assuming every interface of `String` has it"]],["Which type declares `length()`?","The object is the same in all three."],"The written type must declare the method.",A(212)),
  M("od-p13","iface-static-default","medium","BOUNDARY","Two unrelated interfaces both declare `default void ping() { }`. A class implements both and writes nothing. What happens?",[
    ["Compilation error","The class must override the clashing method."],
    ["The first interface listed wins","There is no order rule between interfaces.","Inventing a priority"],
    ["It compiles and fails when `ping()` is called","The problem is found at compile time.","Mixing compile time and run time"]],["Is there a priority between two interfaces?","When is the class checked?"],"An unresolved pair of defaults is rejected.",A(172)),
  M("od-p14","iface-static-default","hard","REVERSE","`interface Seal { static String mark() { return \"S\"; } }` `class Letter implements Seal { }` A line must print `S`. Which one works?",[
    ["`System.out.println(Seal.mark());`","Static interface methods use the interface name."],
    ["`System.out.println(Letter.mark());`","The method is not inherited by the class.","Treating it like a class static"],
    ["`System.out.println(new Letter().mark());`","It cannot be reached through an object.","Treating it like a default"]],["Who owns the method?","Name the owner."],"Only the interface name reaches it.",A(213)),
  M("od-p15","instanceof","medium","FLIP","`Object o = Integer.valueOf(3);` Which test is `true`?",[
    ["`o instanceof Number`","`Integer` is a subclass of `Number`."],
    ["`o instanceof String`","The object is not a string.","Guessing from the printed form"],
    ["`null instanceof Integer`","`null` fits no type in this test.","Treating `null` as every type"]],["What class was built?","Parents count."],"A subclass object passes the test for its parent.",A(214)),
  M("od-p16","abstract-class","medium","FLIP","`abstract class Art { Art() { System.out.println(\"frame\"); } }` `class Oil extends Art { }` What does `new Oil();` do?",[
    ["Prints `frame`","An abstract class constructor runs for its subclass objects."],
    ["Compilation error: abstract classes cannot have constructors","They can; only `new Art()` is refused.","Overstating what abstract forbids"],
    ["Prints nothing","The hidden `super()` runs the constructor.","Ignoring the hidden call"]],["Which constructor does `Oil()` call?","Abstract forbids only direct creation."],"The inserted `super()` runs `Art()`.",A(215)),
  M("od-p17","abstract-class","hard","REVERSE","`abstract class Job { abstract int cost(); int bill() { return cost() * 2; } }` Which subclass makes `new X().bill()` equal 10?",[
    ["`class X extends Job { int cost() { return 5; } }`","`bill` doubles what `cost` returns."],
    ["`class X extends Job { int cost() { return 10; } }`","That gives 20.","Skipping the parent's work"],
    ["`class X extends Job { int bill() { return 10; } }`","`cost()` is missing, so it does not compile.","Forgetting the abstract method"]],["What does `bill()` do with `cost()`?","Every abstract method needs a body."],"Only a `cost()` of 5 compiles and gives 10.",A(216)),
  T("SA","od-p18","class-wins","medium",null,"Type the printed line.\n"+J(`abstract class Pad {
    public String tap() { return "pad"; }
}
interface Pen {
    default String tap() { return "pen"; }
}
class Tablet extends Pad implements Pen { }
public class Main {
    public static void main(String[] args) {
        Pen p = new Tablet();
        System.out.println(p.tap());
    }
}`),"pad",["One source is a class.","The variable's type does not change the winner."],"The class method wins, even from an abstract class.",A(217)),
  M("od-p19","class-wins","hard","FLIP","`abstract class Pad { }` `interface Pen { default String tap() { return \"pen\"; } }` `class Tablet extends Pad implements Pen { }` What does `new Tablet().tap()` return?",[
    ["`pen`","With no class method, the default is used."],
    ["`pad`","Nothing declares a body that returns `pad`.","Guessing from the class name"],
    ["Compilation error","One default and no clash is fine.","Seeing a conflict with one source"]],["How many bodies remain?","A default is a fallback."],"The only remaining body is the default.",A(218)),
  M("od-p20","callback","medium","BOUNDARY","An object stores a `Listener` field that was never assigned and then calls `listener.done()`. What happens?",[
    ["`NullPointerException` at run time","The field holds `null`, so there is no object to call."],
    ["Compilation error","The compiler does not check for this.","Mixing compile time and run time"],
    ["Nothing happens","Calling through `null` fails loudly.","Assuming a silent skip"]],["What is the default value of such a field?","What can a call on that value do?"],"A call through `null` throws.",A(219)),
  M("od-p21","callback","hard","REP-SHIFT","On the stack, from bottom to top, the frames are `main`, `send()`, `onSent()`. `send()` was given a callback object. Which frame finishes **first**?",[
    ["`onSent()`","The top frame always returns first."],
    ["`send()`","It is paused until the callback returns.","Treating the callback as separate"],
    ["`main`","The bottom frame returns last.","Reading the stack upside down"]],["Which call was made last?","A caller resumes only after its callee returns."],"The callback is the newest frame.",A(220))
 ],
 remember:{
  facts:["One `new` builds one object; constructors finish from parent to child.","The static type decides what compiles and which overload; the runtime class decides which override runs.","Fields and `static` methods follow the static type.","A `final` method cannot be overridden; a `private` method is invisible to subclasses.","`toString` and `equals(Object)` must match their `Object` headers.","A class method beats an interface default; equal defaults from unrelated interfaces must be resolved by the class.","A private inner class is used outside only through a visible type."],
  traps:[{text:"Wrong: \"the variable's type decides which override runs\". Right: the object's class decides.",cause:"Reading only the left side of the declaration"},
   {text:"Wrong: \"overloads are picked from the object at run time\". Right: from written types at compile time.",cause:"Applying dispatch to argument types"},
   {text:"Wrong: \"a cast changes the object\". Right: it changes only the view.",cause:"Reading a cast as a conversion"},
   {text:"Wrong: \"a bad downcast is a compilation error\". Right: related types compile and throw when run.",cause:"Mixing compile time and run time"},
   {text:"Wrong: \"static interface methods are inherited\". Right: call them through the interface name.",cause:"Treating them like class statics"},
   {text:"Wrong: \"private methods are overridden\". Right: the child only adds a new method.",cause:"Matching on the name only"}],
  formulas:[
   {tex:"`first line = this(...) | super(...) | implicit super()`",means:"every constructor hands control on before its own work",when:"any constructor",breaksWhen:"the parent has no no-argument constructor and you wrote no call: compile error"},
   {tex:"`signature: static types` then `body: runtime class`",means:"two-step method choice",when:"a non-static, non-private method call",breaksWhen:"the method is `static` or `private`: both steps use the written type"},
   {tex:"`(T) x` compiles if `x` could be a `T`",means:"the check on the object happens at run time",when:"related types, or an interface and a non-final class",breaksWhen:"the two classes are unrelated: compile error"},
   {tex:"`x instanceof T`",means:"`true` when the object fits `T`",when:"the written type of `x` could be a `T`",breaksWhen:"`x` is `null` gives `false`; unrelated types such as a `String` tested for `Integer` are a compile error",asserts:A(196)},
   {tex:"parent constructor first",means:"child statements after `super(...)` run after the parent",when:"every `new`",breaksWhen:"the parent constructor calls an overridden method: the child body runs while child fields still hold defaults"},
   {tex:"child `static` with the parent's signature",means:"it hides, it does not override",when:"`static` methods",breaksWhen:"you expect dispatch: the written type picks the method"},
   {tex:"`equals(Object o)`: test, cast, compare",means:"replaces the identity test",when:"the parameter type is `Object`",breaksWhen:"the parameter is your own class: that is an overload, so an `Object`-typed argument skips it"},
   {tex:"hidden class through a visible type",means:"outsiders call only what that type declares",when:"private inner classes",breaksWhen:"the method exists only in the hidden class: the call does not compile"},
   {tex:"`A.super.m()`",means:"run the default of interface `A`",when:"inside a class that implements `A`",breaksWhen:"`A` is not a direct interface of the class: compile error"},
   {tex:"class method beats default",means:"no error, the class body is used",when:"same signature from a class and an interface",breaksWhen:"the class method is not `public`: the subclass does not compile"}],
  cues:[["which line fails to compile","write the static type beside every variable"],["what is the output","circle the class after `new` for each object"],["fill in `LINE` so the loop prints both","find the type both objects share"],["constructor blank","list the parent's constructors"],["two interfaces, same method name","check for a class method, then for an override"]],
  selector:[["override","overload","same parameter list means override"],["`this(...)`","`super(...)`","same class or parent class"],["`==`","`equals`","one object or equal contents"],["abstract class","interface","shared fields and constructors, or many contracts"]],
  examMoves:[["fill the cast","reject lines with no method on the static type, then test each cast against every element",60,"the printed lines match element by element"],["output with inheritance","signature first, body second",90,"fields and statics checked separately"],["true or false statements about lines","judge each marked line alone",90,"a compile error on one line does not excuse another"],["equals or toString body","check the header, then the cast",45,"returns a value"]],
  hooks:["Written type opens the door; built class answers it.","Parent first, child last.","Class beats default."]
 },
 methodCards:[
  {qType:"Which line fills the blank",recipe:"Static type of the target, then: does the member exist there? Then cast checks against every object."},
  {qType:"What is the output",recipe:"List each object with its runtime class; for each call fix the signature, then find the body from that class upwards."},
  {qType:"Which statement is false",recipe:"Test each marked line on its own against `final`, `private` and assignment direction."},
  {qType:"Does it compile",recipe:"Check abstract methods implemented, interface methods `public`, defaults not clashing, member visible through the static type."},
  {qType:"Constructor blank",recipe:"Write the parent's constructor list and choose the `super` call that matches it."},
  {qType:"Callback output",recipe:"Trace each call in order; the caller's next line waits until the callback returns."},
  {qType:"Private inner class",recipe:"List the names visible outside; keep only choices that use those names and methods the visible type declares."}
 ],
 flash:[
  {front:"What does the compiler insert into a constructor with no first-line call?",back:"`super();`",kind:"idea"},
  {front:"What decides an overload?",back:"The static types, at compile time.",kind:"idea"},
  {front:"What decides an override?",back:"The object's class, at run time.",kind:"idea"},
  {front:"Field read through a parent variable?",back:"The static type picks the field.",kind:"idea"},
  {front:"First move for a fill-the-cast loop?",back:"Find the type shared by every element.",kind:"move"},
  {front:"First move for a constructor blank?",back:"List the parent's constructors.",kind:"move"},
  {front:"`println(obj)` calls what?",back:"`public String toString()`.",kind:"idea"},
  {front:"Order inside `equals`?",back:"Test, cast, compare.",kind:"move"},
  {front:"Class method and default with one signature?",back:"The class method wins.",kind:"idea"},
  {front:"When does \"the object decides\" break?",back:"For fields, `static` methods and `private` methods.",kind:"breaks"},
  {front:"When does \"`final` means unchanged\" break?",back:"The object behind a `final` reference can still change.",kind:"breaks"},
  {front:"When does a cast fail to compile?",back:"When the two classes are unrelated.",kind:"breaks"}
 ],
 test:[
  T("SA","od-t1","dispatch","medium","BOUNDARY","Type the printed text.\n"+J(`class Step {
    Step() { hop(); }
    void hop() { System.out.print("s "); }
}
class Leap extends Step {
    int n = 3;
    Leap() { hop(); }
    @Override
    void hop() { System.out.print(n + " "); }
}
public class Main {
    public static void main(String[] args) {
        Step s = new Leap();
    }
}`),"0 3",["Which `hop()` runs inside `Step()`?","When does `n` get its value?"],"The override runs twice: before and after `n` is set.",A(221)),
  M("od-t2","overload-override","medium","FLIP","What does this print?\n"+J(`class Map1 {
    String find(Object k) { return "parent"; }
}
class Map2 extends Map1 {
    @Override
    String find(Object k) { return "child"; }
    String find(String k) { return "extra"; }
}
public class Main {
    public static void main(String[] args) {
        Map1 m = new Map2();
        System.out.println(m.find("a"));
    }
}`),[["`child`","The signature `find(Object)` is chosen, and `Map2` overrides it."],["`extra`","`find(String)` is not visible through `Map1`.","Letting the object choose the signature"],["`parent`","The override replaces the parent body.","Ignoring dispatch"]],["Which signatures does `Map1` list?","Who overrides the chosen one?"],"Choose the signature from `Map1`, then dispatch.",A(222)),
  M("od-t3","downcast-iface","medium","REP-SHIFT","`Rolls` is an interface with the one method `void roll();`. Read the class table.\n\n| Class | Header | Declares |\n|---|---|---|\n| `Toy` | `class Toy` | nothing |\n| `Drone` | `class Drone extends Toy implements Rolls` | `public void roll()` |\n| `Top` | `class Top extends Drone` | nothing |\n| `Kite` | `class Kite extends Toy` | nothing |\n\nAfter `Toy t = new Top();`, which statements are true?",[
    ["`((Rolls) t).roll();` compiles and runs","`Top` inherits the interface from `Drone`."],
    ["`t instanceof Drone` is `true`","A `Top` object is also a `Drone`."],
    ["`t.roll();` compiles","`Toy` declares no `roll()`.","Looking at the object's class"],
    ["`Kite k = (Kite) t;` runs without an exception","The cast compiles, because a `Toy` might be a `Kite`, but this object is not one.","Checking only that the cast compiles"]],["Walk up from `Top` to collect its types.","What is written beside `t`?"],"The object is a `Top`, so also a `Drone`, a `Toy` and a `Rolls`; the variable shows only `Toy`.",A(223)),
  T("SA","od-t4","equals-cast","hard","FLIP","Type the one line printed.\n"+J(`class Code {
    final int n;
    Code(int n) { this.n = n; }
    @Override
    public boolean equals(Object o) {
        return o instanceof Code && ((Code) o).n % 10 == n % 10;
    }
    @Override
    public String toString() { return "#" + n; }
}
public class Main {
    public static void main(String[] args) {
        Object a = new Code(3);
        Object b = new Code(13);
        System.out.println(a + " " + (a == b) + " " + a.equals(b));
    }
}`),"#3 false true",["How many objects exist?","Which methods run through an `Object` variable?"],"The overrides run through `Object` variables: the line is `#3 false true`.",A(224)),
  M("od-t5","iface-static-default","hard","REVERSE","`interface A1 { default String id() { return \"i\"; } static String kind() { return \"k\"; } }` `class Base { public String id() { return \"c\"; } }` `class Both extends Base implements A1 { }` Which statements are true?",[
    ["`new Both().id()` returns `c`","The class method beats the default."],
    ["`A1.kind()` returns `k`","A static interface method is called through the interface name."],
    ["`new Both().kind()` returns `k`","Static interface methods are not inherited, so it does not compile.","Treating a static like a default"],
    ["`new Both().id()` returns `i`","The default is only a fallback.","Preferring the interface"]],["Which body has priority?","Who owns a static method?"],"Class method first; static methods stay with the interface.",A(225)),
  T("SA","od-t6","final-private","hard","FLIP","Type the printed line.\n"+J(`abstract class Log {
    private static String head() { return "old"; }
    String line() { return head() + "-" + body(); }
    abstract String body();
}
class NewLog extends Log {
    static String head() { return "new"; }
    @Override
    String body() { return "two"; }
}
public class Main {
    public static void main(String[] args) {
        System.out.println(new NewLog().line());
    }
}`),"old-two",["One of the two calls is to a private method.","The other one dispatches."],"`head()` stays with `Log`; `body()` follows the object.",A(226)),
  T("SA","od-t7","callback","medium","BOUNDARY","Type the printed text.\n"+J(`interface Step { void on(int i); }
public class Main {
    static void count(int times, Step s) {
        System.out.print("[");
        for (int i = 0; i < times; i++) {
            s.on(i);
        }
        System.out.print("]");
    }
    public static void main(String[] args) {
        count(0, i -> System.out.print(i));
        count(2, i -> System.out.print(i));
    }
}`),"[][01]",["How often is the callback called when `times` is 0?","What prints before and after the loop?"],"With 0 turns the callback never runs, so the text is `[][01]`.",A(228)),
  M("od-t8","private-inner","hard","REP-SHIFT","Class `Box` has a private inner class `Chip implements Mark`, and a method `public Mark make()`. One row of this access table is wrong for code **outside** `Box`.\n\n| Row | Outside code may | Table says |\n|---|---|---|\n| 1 | write `Box.Chip c;` | yes |\n| 2 | write `Mark m = new Box().make();` | yes |\n| 3 | call methods of `Mark` on `m` | yes |\n\nWhich row is wrong?",[
    ["Row 1: `Box.Chip c;`","That row is wrong: the class name is private."],
    ["Row 2: `Mark m = new Box().make();`","This is allowed.","Thinking the object is private too"],
    ["Row 3: calls through `Mark`","This is allowed.","Thinking calls are blocked"]],["Which of these writes the hidden name?","Visibility applies to names."],"Outsiders may hold the object but not name its class.",A(227))
 ],
 checklist:["I can list the constructor calls of one `new` in order","I can say whether a method overrides or overloads","I can predict which body runs, and when the variable type decides instead","I can say which line a `final` or `private` rule rejects","I can write a correct `toString` and `equals`","I can tell a compilation error from a `ClassCastException`","I can resolve defaults, statics and class methods","I can trace a callback and a private inner iterator"],
 cheat:{
  methods:["Signature from written types, body from the built class.","Constructors: climb to the top, then run downwards.","Casting loop: choose the shared type or guard with `instanceof`.","Interfaces: class method, else the single most specific default, else you must override."],
  traps:["Fields and statics do not dispatch.","`private` is not overridden.","`equals(MyType)` is an overload.","A bad cast compiles and throws.","Static interface methods need the interface name."]
 }
});
})();
