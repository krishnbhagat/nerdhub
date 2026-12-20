/* Topic: generics (Week 5). All teaching text is [ADDED]; every program is fresh (no past-question code).
 * Programs shown here are compiled and run by tests/assertions_generics.py, which reads them from this file. */
(function(){
function A(){return [].slice.call(arguments).map(function(n){return "Tgenerics-"+n})}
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
/* erasure canvas: rows [id, source line, erased line, descriptor note] */
function ER(rows){return {kind:"erasure",rows:rows.map(function(r){var o={id:r[0],source:r[1],erased:r[2]};if(r[3])o.sub=r[3];return o})}}
function TABLE(title,head,rows){return {kind:"table",title:title,head:head,items:rows.map(function(r){return {id:r[0],cells:r.slice(1)}})}}

/* ================= programs ================= */
var OLDPARCEL=`class OldParcel {
    private Object item;
    void put(Object x) { item = x; }
    Object take() { return item; }
}
public class Main {
    public static void main(String[] args) {
        OldParcel p = new OldParcel();
        p.put("socks");
        p.put(42);
        System.out.println("packed");
        String s = (String) p.take();
        System.out.println(s);
    }
}`;
var PARCEL=`class Parcel<T> {
    private T item;
    void put(T x) { item = x; }
    T take() { return item; }
}
public class Main {
    public static void main(String[] args) {
        Parcel<String> p = new Parcel<>();
        p.put("socks");
        String s = p.take();
        System.out.println(s.toUpperCase());
    }
}`;
var LASTOF=`public class Main {
    static <T> T lastOf(T[] row) {
        return row[row.length - 1];
    }
    public static void main(String[] args) {
        String[] pets = {"cat", "eel"};
        Integer[] rolls = {4, 9, 6};
        System.out.println(lastOf(pets).length());
        System.out.println(lastOf(rolls) + 1);
    }
}`;
var SHELF=`class Shelf<T> {
    T top;
    <U> String label(U tag) {
        return tag + ":" + top;
    }
    static <V> V same(V v) {
        return v;
    }
}
public class Main {
    public static void main(String[] args) {
        Shelf<Integer> s = new Shelf<>();
        s.top = 5;
        System.out.println(s.label("row"));
        System.out.println(Shelf.same("ok"));
    }
}`;
var LOAF=`interface Weighable {
    int grams();
}
class Loaf implements Weighable {
    public int grams() { return 400; }
}
public class Main {
    static <T extends Weighable> int total(T a, T b) {
        return a.grams() + b.grams();
    }
    public static void main(String[] args) {
        System.out.println(total(new Loaf(), new Loaf()));
    }
}`;

var CLASSES=`import java.util.*;
public class Main {
    public static void main(String[] args) {
        List<String> words = new ArrayList<>();
        List<Integer> counts = new ArrayList<>();
        System.out.println(words.getClass() == counts.getClass());
        System.out.println(words.getClass().getSimpleName());
    }
}`;
var JAR=`import java.util.*;
class Jar<T extends Number> {
    private T value;
    T get() { return value; }
    void set(T v) { value = v; }
    static <E> E first(List<E> items) { return items.get(0); }
    static <C extends Comparable<C>> C larger(C a, C b) {
        return a.compareTo(b) >= 0 ? a : b;
    }
}`;
var TRAY=`class Tray<T> {
    private T cup;
    T peek() { return cup; }
    <E extends CharSequence> int width(E text) {
        return text.length();
    }
    void fill(T[] cups) { cup = cups[0]; }
}`;
var LEDGER=`import java.util.*;
class Ledger {
    <T extends Number & Comparable<T>> T peak(List<T> xs) {
        return xs.get(0);
    }
    <T extends Comparable<T>> void order(T[] xs) { }
    <K, V extends Number> V lookup(Map<K, V> m, K key) {
        return m.get(key);
    }
}`;
var POLLUTE=`import java.util.*;
public class Main {
    public static void main(String[] args) {
        List<String> names = new ArrayList<>();
        List raw = names;
        raw.add(7);
        System.out.println(names.size());
        String first = names.get(0);
        System.out.println(first);
    }
}`;

var BELL=`class Bell {
    <T extends CharSequence> void ring(T x) {
        System.out.println("chars " + x.length());
    }
    <T> void ring(T x) {
        System.out.println("any " + x);
    }
}
public class Main {
    public static void main(String[] args) {
        Bell b = new Bell();
        b.ring("dong");
        b.ring(8);
    }
}`;
var DESK=`import java.util.*;
class Desk {
    void file(List<String> a) { }              // LINE 1
    void file(List<Integer> b) { }             // LINE 2
    int stamp(Set<String> s) { return 0; }     // LINE 3
    <T> void stamp(T[] t) { }                  // LINE 4
}
public class Main {
    public static void main(String[] args) {
        System.out.println("desk ready");
    }
}`;
var ALARM=`class Alarm<T> {
    void arm(T code) {
        System.out.println("alarm " + code);
    }
}
class DoorAlarm extends Alarm<String> {
    @Override
    void arm(String code) {
        System.out.println("door " + code);
    }
}
public class Main {
    public static void main(String[] args) {
        Alarm<String> a = new DoorAlarm();
        a.arm("k7");
    }
}`;

var SLOTS=`public class Main {
    public static void main(String[] args) {
        Number[] slots = new Integer[2];
        slots[0] = 4;
        System.out.println(slots[0]);
        slots[1] = 2.5;
        System.out.println(slots[1]);
    }
}`;
var LISTNO=`import java.util.*;
public class Main {
    public static void main(String[] args) {
        List<Integer> whole = new ArrayList<>();
        List<Number> any = whole;
        any.add(2.5);
    }
}`;
var CHORUS=`class Bird {
    String call() { return "chirp"; }
}
class Owl extends Bird {
    @Override
    String call() { return "hoot"; }
}
public class Main {
    static void chorus(Bird[] flock) {
        for (Bird b : flock) {
            System.out.println(b.call());
        }
    }
    public static void main(String[] args) {
        Owl[] owls = {new Owl(), new Owl()};
        chorus(owls);
    }
}`;
var FIRSTBIRD=`class Bird { }
class Owl extends Bird { }
public class Main {
    static <T extends Bird> T first(T[] a) {
        return a[0];
    }
    public static void main(String[] args) {
        Bird[] mixed = {new Owl(), new Owl()};
        Owl found = first(mixed);
    }
}`;
var ROLL=`import java.util.*;
class Bird {
    public String toString() { return "Bird"; }
}
class Owl extends Bird {
    public String toString() { return "Owl"; }
}
public class Main {
    static <T extends Bird> void roll(List<T> flock) {
        for (T b : flock) {
            System.out.print(b + ";");
        }
        System.out.println();
    }
    public static void main(String[] args) {
        List<Owl> owls = new ArrayList<>();
        owls.add(new Owl());
        List<Bird> birds = new ArrayList<>();
        birds.add(new Bird());
        birds.add(new Owl());
        roll(owls);
        roll(birds);
    }
}`;

var SUMW=`import java.util.*;
public class Main {
    static double sum(List<? extends Number> xs) {
        double total = 0;
        for (Number n : xs) {
            total += n.doubleValue();
        }
        return total;
    }
    public static void main(String[] args) {
        List<Integer> a = List.of(1, 2, 3);
        List<Double> b = List.of(1.5, 2.5);
        System.out.println(sum(a));
        System.out.println(sum(b));
    }
}`;
var LABEL=`class Label<S extends CharSequence> {
    private S text;
    Label(S start) { text = start; }
    S text() { return text; }
    void rename(S next) { text = next; }
    boolean longerThan(Label<?> other) {
        return text.length() > other.text().length();
    }
}
public class Main {
    public static void main(String[] args) {
        Label<String> door = new Label<>("pantry");
        Label<StringBuilder> jar = new Label<>(new StringBuilder("rye"));
        System.out.println(door.longerThan(jar));
    }
}`;
var FLIP=`import java.util.*;
public class Main {
    static <T> void swapEnds(List<T> xs) {
        T head = xs.get(0);
        xs.set(0, xs.get(xs.size() - 1));
        xs.set(xs.size() - 1, head);
    }
    public static void main(String[] args) {
        List<String> days = new ArrayList<>(List.of("mon", "tue", "wed"));
        swapEnds(days);
        System.out.println(days);
    }
}`;
var SINK=`import java.util.*;
public class Main {
    static void fill(List<? super Integer> box) {
        box.add(5);
        Object seen = box.get(0);
        System.out.println(seen);
    }
    public static void main(String[] args) {
        List<Number> numbers = new ArrayList<>();
        fill(numbers);
        List<Object> things = new ArrayList<>();
        things.add("lid");
        fill(things);
    }
}`;

var NOTEBOOK=`import java.util.*;
class WordBook<K extends CharSequence> {
    private final Map<K, Integer> seen = new LinkedHashMap<>();
    void note(K word) {
        if (!seen.containsKey(word)) {
            seen.put(word, seen.size() + 1);
        }
    }
    int position(K word) {
        return seen.getOrDefault(word, 0);
    }
    int letters() {
        int total = 0;
        for (K word : seen.keySet()) {
            total += word.length();
        }
        return total;
    }
}
public class Main {
    public static void main(String[] args) {
        WordBook<String> book = new WordBook<>();
        book.note("oak");
        book.note("cedar");
        book.note("oak");
        System.out.println(book.position("oak"));
        System.out.println(book.letters());
    }
}`;
var REGISTRY=`import java.util.*;
class Registry<K, V> {
    private final Map<K, V> data = new LinkedHashMap<>();
    void add(K k, V v) { data.put(k, v); }
    V find(K k) { return data.get(k); }
    boolean has(K k) { return data.containsKey(k); }
    int size() { return data.size(); }
}
public class Main {
    public static void main(String[] args) {
        Registry<Integer, String> lockers = new Registry<>();
        lockers.add(12, "Asha");
        lockers.add(15, "Ben");
        lockers.add(12, "Chen");
        System.out.println(lockers.size());
        System.out.println(lockers.find(12));
        System.out.println(lockers.find(99));
        System.out.println(lockers.has(99));
    }
}`;
var TALLY=`class Ticket<T> {
    static int made;
    Ticket() { made++; }
}
public class Main {
    public static void main(String[] args) {
        new Ticket<String>();
        new Ticket<Integer>();
        System.out.println(Ticket.made);
    }
}`;
var STASH=`class Stash<T> {
    private final T[] cells;
    @SuppressWarnings("unchecked")
    Stash(int n) {
        cells = (T[]) new Object[n];
    }
    void set(int i, T v) { cells[i] = v; }
    T get(int i) { return cells[i]; }
    T[] all() { return cells; }
}
public class Main {
    public static void main(String[] args) {
        Stash<String> s = new Stash<>(2);
        s.set(0, "map");
        System.out.println(s.get(0));
        String[] out = s.all();
        System.out.println(out.length);
    }
}`;

var COPY=`import java.util.*;
public class Main {
    static void copy(List<? extends Integer> from, List<? super Integer> to) {
        Integer first = from.get(0);
        to.add(first);
        System.out.println(first + " " + to);
    }
    public static void main(String[] args) {
        List<Integer> src = new ArrayList<>(List.of(3, 8));
        List<Number> dst = new ArrayList<>();
        copy(src, dst);
    }
}`;

/* ================= players ================= */
var P_ERASE=(function(){
  var r1=["r1","class Jar<T extends Number>","class Jar",""];
  var r2=["r2","T value;   T get()","Number value;   Number get()","()Ljava/lang/Number;"];
  var r3=["r3","static <E> E first(List<E> items)","static Object first(List items)","(Ljava/util/List;)Ljava/lang/Object;"];
  var r4=["r4","static <C extends Comparable<C>> C larger(C a, C b)","static Comparable larger(Comparable a, Comparable b)","(Comparable, Comparable) returns Comparable"];
  var head=["Type written","Replaced by","Reason"];
  var t=[["r1","`T`","`Number`","first bound of `T`"],["r2","`T`","`Number`","same `T`"],["r3","`E`, `List<E>`","`Object`, `List`","no bound; brackets dropped"],["r4","`C`","`Comparable`","bound without its `<C>`"]];
  function st(n){return TABLE("Replacement table",head,t.slice(0,n))}
  return {t:"player",title:"Erase one class, line by line",frames:[
    {canvas:ER([r1]),active:["r1.src","r1"],metrics:MT("Type variable","`T`","Bound","`Number`","Lines erased",1),caption:"The class header loses `<T extends Number>`. Remember the bound: every `T` inside will become it.",sync:st(1),asserts:A(122)},
    {canvas:ER([r1,r2]),active:["r2","r2.out"],actionEdge:{from:"r2.src",to:"r2.out",label:"T becomes Number"},metrics:MT("Type variable","`T`","Becomes","`Number`","Lines erased",2),caption:"Field and method use the class's `T`, so both now say `Number`, not `Object`.",sync:st(2),asserts:A(122)},
    {canvas:ER([r2,r3]),active:["r3","r3.out"],actionEdge:{from:"r3.src",to:"r3.out",label:"E has no bound"},metrics:MT("Type variable","`E`","Becomes","`Object`","Lines erased",3),caption:"`E` is the method's own variable with no bound: `E` becomes `Object`. `List<E>` becomes plain `List`.",sync:st(3),asserts:A(122)},
    {canvas:ER([r3,r4]),active:["r4","r4.out"],actionEdge:{from:"r4.src",to:"r4.out",label:"C becomes Comparable"},metrics:MT("Type variable","`C`","Becomes","`Comparable`","Lines erased",4),caption:"A bound that is itself generic, `Comparable<C>`, also loses its brackets.",sync:st(4),asserts:A(122)}
  ]};
})();
var P_CLASH=(function(){
  var head=["Declaration","Erased parameters","Accepted?"];
  var a=["a","<T extends CharSequence> void ring(T x)","void ring(CharSequence x)","(Ljava/lang/CharSequence;)V"];
  var b=["b","<T> void ring(T x)","void ring(Object x)","(Ljava/lang/Object;)V"];
  var c=["c","<U> void ring(U y)","void ring(Object y)","(Ljava/lang/Object;)V"];
  var ta=["a","`ring(T)`, bound `CharSequence`","`CharSequence`","yes"],tb=["b","`ring(T)`, no bound","`Object`","yes"],tc=["c","`ring(U)`, no bound","`Object`","no: taken"];
  function st(rows){return TABLE("Erased signatures so far",head,rows)}
  return {t:"player",title:"Two names, one erased signature",frames:[
    {canvas:ER([a]),active:["a"],metrics:MT("Declarations",1,"Different erasures",1,"Clashes",0),caption:"The first `ring` erases to `ring(CharSequence)`.",sync:st([ta]),asserts:A(141)},
    {canvas:ER([a,b]),active:["b","b.out"],actionEdge:{from:"b.src",to:"b.out",label:"erase"},metrics:MT("Declarations",2,"Different erasures",2,"Clashes",0),caption:"The second erases to `ring(Object)`. The parameter types differ, so the two can live together.",sync:st([ta,tb]),asserts:A(141)},
    {canvas:ER([b,c]),active:["c","c.out"],actionEdge:{from:"c.src",to:"c.out",label:"erase"},metrics:MT("Declarations",3,"Different erasures",2,"Clashes",1),caption:"A third one with `U` erases to `ring(Object)` too. A new letter is not a new signature.",sync:st([ta,tb,tc]),asserts:A(143)},
    {canvas:ER([b,c]),active:["b.out","c.out"],metrics:MT("Error on","the later line","Program output","none","Clashes",1),caption:"`javac` rejects the later declaration. No class is built, so nothing at all is printed.",sync:st([ta,tb,tc]),asserts:A(143)}
  ]};
})();
var P_ARRAY=(function(){
  function main(extra){var v={slots:"->a1"},t={slots:"Number[]"};return ["main",v,t]}
  function arr(x,y){return [["a1","Integer[]",{"[0]":x,"[1]":y}]]}
  function st(n){return QUEUE("What happened",[["e1","compiled"],["e2","stored 4"],["e3","printed 4"],["e4","ArrayStoreException"]].slice(0,n))}
  return {t:"player",title:"The array remembers what it was built as",frames:[
    {canvas:SH([main()],arr("null","null")),active:["main.slots","a1"],actionEdge:{from:"main.slots",to:"a1",label:"Integer[] seen as Number[]"},metrics:MT("Static type","`Number[]`","Runtime class","`Integer[]`","Check made by","compiler: passes"),caption:"`javac` allows this: an `Integer[]` counts as a `Number[]`. The object keeps its own class.",sync:st(1),asserts:A(161)},
    {canvas:SH([main()],arr("4","null")),active:["a1.[0]","e2"],actionEdge:{from:"main.slots",to:"a1.[0]",label:"slots[0] = 4"},metrics:MT("Value offered","`Integer`","Array accepts","`Integer`","Result","stored"),caption:"Storing 4 works: the boxed value is an `Integer`, which this array accepts.",sync:st(2),asserts:A(161)},
    {canvas:SH([main()],arr("4","null")),active:["a1.[0]","e3"],metrics:MT("Value read","4","Printed","`4`","Exceptions",0),caption:"The first line of output appears. Output made before a failure stays on the screen.",sync:st(3),asserts:A(161)},
    {canvas:SH([main()],arr("4","null")),active:["a1.[1]","a1","e4"],actionEdge:{from:"main.slots",to:"a1.[1]",label:"slots[1] = 2.5 refused"},metrics:MT("Value offered","`Double`","Array accepts","`Integer`","Result","throws"),caption:"The compiler saw a `Number` going into a `Number[]`. The array object refuses it while running.",sync:st(4),asserts:A(161)}
  ]};
})();
var P_PECS=(function(){
  var heap=[["ints","ArrayList",{"0":"3","1":"8"}],["nums","ArrayList",{}]];
  function f(a,b){return ["copy()",{from:"->ints",to:"->nums"},{from:"? extends Integer",to:"? super Integer"}]}
  var heap2=[["ints","ArrayList",{"0":"3","1":"8"}],["nums","ArrayList",{"0":"3"}]];
  function st(r,w){return PAIRS("What each view allows",[["p1","`from` (extends)",r],["p2","`to` (super)",w]])}
  return {t:"player",title:"Extra: one view reads, the other writes",frames:[
    {canvas:SH([f()],heap),active:["copy().from","ints"],actionEdge:{from:"copy().from",to:"ints",label:"read side"},metrics:MT("Read type","`Integer`","May add","only `null`","Direction","source"),caption:"Through `? extends Integer` you can read an `Integer`. The exact element type is unknown, so adding is refused.",sync:st("read `Integer`","not used yet"),asserts:A(189)},
    {canvas:SH([f()],heap),active:["copy().to","nums"],actionEdge:{from:"copy().to",to:"nums",label:"List that can hold Integer"},metrics:MT("Read type","`Object`","May add","`Integer`","Direction","sink"),caption:"Through `? super Integer` you can add an `Integer`. Anything you read back is only an `Object`.",sync:st("read `Integer`","add `Integer`"),asserts:A(188)},
    {canvas:SH([f()],heap2),active:["ints.0","nums.0"],actionEdge:{from:"ints.0",to:"nums.0",label:"to.add(from.get(0))"},metrics:MT("Items copied",1,"Casts written",0,"Direction","source to sink"),caption:"Each value flows from the `extends` list into the `super` list. No cast is needed.",sync:st("read `Integer`","add `Integer`"),asserts:A(188)}
  ]};
})();

/* ================= topic ================= */
APP.registerTopic("generics",{
 name:"Generics and Type Erasure",
 tagline:"The compiler checks the type argument, then removes it.",
 story:"You want one class that works for text today and numbers tomorrow, and you still want mistakes caught early. **Generics** give you that. You write a placeholder such as `T`, and the compiler checks every use. When it has finished checking, it removes the placeholder from the instructions that run. Most questions in this topic ask what the compiler allows, or what is left afterwards.",
 mindmap:{center:"What is T?",branches:[
  {t:"Declaring",kids:["class or method","bounds with extends"]},
  {t:"Erasing",kids:["first bound or Object","brackets removed"]},
  {t:"Clashing",kids:["same erased signature"]},
  {t:"Subtyping",kids:["arrays covariant","lists invariant"]},
  {t:"Accepting",kids:["bounded T","wildcard ?"]},
  {t:"Limits",kids:["no new T","no instanceof T"]}]},
 connect:[
  ["bounds","erasure","the bound written after `extends` is what `T` turns into"],
  ["erasure","name clashes","two methods clash when their erased parameter lists match"],
  ["erasure","limits","what is removed cannot be asked about while the program runs"],
  ["arrays","lists","arrays check each store while running; lists must be checked in advance"],
  ["invariance","wildcards","a wildcard is how one method accepts many list types safely"]],
 roadmap:[["A type you choose later","gn-params"],["What is left at run time","gn-erasure"],["Two methods, one signature","gn-clash"],["Arrays bend, lists do not","gn-variance"],["Saying some unknown type","gn-wild"],["Containers and their limits","gn-containers"]],
 prereqs:["r-run","r-class","r-references"],
 prereqCheck:[
  M("gn-pre-1","type-param-scope","easy",null,"`class Cat extends Pet { }` Which statement stores a new object correctly?",[
    ["`Pet p = new Cat();`","A child object may be viewed through a parent type."],
    ["`Cat c = new Pet();`","A parent object is not automatically a child.","Reversing parent and child"],
    ["`Cat c = (Pet) new Cat();`","A `Pet` view cannot be stored in a `Cat` variable without a cast back.","Casting in the wrong direction"]],
    ["Which class is the parent?","Every cat is a pet."],"A child is usable wherever its parent is expected.",A(231)),
  T("TF","gn-pre-2","erase-bound","easy",null,"A compilation error in one method stops the whole program from running.","True",["Does `javac` produce a class file?","Compile first, run second."],"No class file is produced, so nothing runs.",A(232)),
  T("SA","gn-pre-3","name-clash","easy",null,"`void go(int n)` and `void go(String s)` are in one class. What is this feature called? One word.","overloading",["Same name, different parameter lists.","It starts with `over`."],"Same name with different parameter types is overloading.",null)
 ],
 concepts:{
  "type-param-scope":{name:"Declaring a type variable",sub:"bounds-wildcards",ease:1,repair:"A letter such as `T` means nothing until somebody declares it. Look for angle brackets after the class name, or just before the method's return type. If neither place declares it, the compiler treats it as the name of a class and cannot find one."},
  "erase-bound":{name:"Erasing a type variable",sub:"erasure-conflicts",ease:2,repair:"Find the angle brackets that declare the letter. If a type follows `extends`, write that first type wherever the letter stood. If nothing follows, write `Object`."},
  "erase-nested":{name:"Erasing `List<T>` and friends",sub:"erasure-conflicts",ease:2,repair:"A generic class used with brackets, such as `List<T>`, loses the brackets and everything inside. A lone `T` is replaced by its bound. So the same method can show both rules at once."},
  "name-clash":{name:"Name clashes after erasure",sub:"erasure-conflicts",ease:2,repair:"Erase every method first, then compare names and parameter types only. Two equal lines in one class are rejected, whatever the letters or return types were. Different erased parameter types are an ordinary overload."},
  "invariance":{name:"Lists are invariant",sub:"bounds-wildcards",ease:2,repair:"Knowing that `Owl` is a `Bird` tells you nothing about lists of them. A `List<Owl>` is accepted only where exactly that, or a wildcard or type variable that covers `Owl`, is written. The reason is that writing into the list could break it."},
  "array-covariance":{name:"Arrays are covariant",sub:"bounds-wildcards",ease:2,repair:"An `Owl[]` may be used as a `Bird[]`. The array object still remembers that it holds owls and refuses other birds while the program runs. The reverse direction is not allowed at compile time."},
  "wildcard-extends":{name:"Upper-bounded wildcards",sub:"bounds-wildcards",ease:2,repair:"Read `? extends Number` as \"some one kind of number, I do not know which\". Reading an element is safe because every kind is a `Number`. Adding is refused because the unknown kind might not match your value."},
  "wildcard-arg":{name:"Wildcard type arguments",sub:"bounds-wildcards",ease:3,repair:"A method of a generic class that writes `Box<T>` demands the same type argument as the current object. Writing `Box<?>` accepts a box of any allowed type. You can still read from it through the bound that the class declared."},
  "generic-container":{name:"Generic classes with maps",sub:"generic-containers",ease:1,repair:"Replace the type variable by the type argument written at `new`, and read the class again. A bound lets the class call the bound's methods on stored items. A missing key makes `containsKey` false and `get` return `null`."},
  "erasure-limits":{name:"What erasure forbids",sub:"generic-containers",ease:3,repair:"While the program runs, the letter `T` is gone. So Java refuses code that would need it then, such as `new T()` or a test with `instanceof T`. Static members belong to the one shared class and cannot use the class's `T`."}
 },
 sections:[
 /* ---------------- 1 ---------------- */
 {id:"gn-params",title:"A type you choose later",studying:"how a letter such as `T` is declared, where it can be used, and how to limit it",why:"a method header is wrong the moment it uses a letter nobody declared",plain:"A placeholder for a type, filled in by whoever uses the code.",concepts:["type-param-scope"],needs:["r-class"],
  invariant:"A type variable can be used only inside the class or method whose angle brackets declare it.",
  levers:["Where the brackets stand: after the class name or before the return type","Whether the member is `static`","Whether the letter has a bound after `extends`"],
  terms:[["`CharSequence`","an interface for readable text with `length()`; `String` and `StringBuilder` implement it"],["generic type","a class or interface declared with a placeholder for a type"],["type variable","the placeholder, such as `T` (also called a type parameter)"],["type argument","the real type that fills the placeholder, such as `String`"],["bound","the type after `extends` that limits what the placeholder may be"]],
  diagnostic:M("gn-par-d","type-param-scope","easy",null,"Which method header declares its own type variable `E` and takes one value of it?",[
    ["`static void show(E item)`","Nothing declares `E`, so the compiler looks for a class with that name.","Using a letter without declaring it"],
    ["`static <E> void show(E item)`","The brackets before the return type declare `E`."],
    ["`static void <E> show(E item)`","The brackets must come before the return type.","Putting the brackets in the wrong place"]],
    ["Where do the angle brackets go?","They stand just before the return type."],"A generic method declares its letters between the modifiers and the return type.",A(101)),
  core:[
   {t:"p",text:"You need a parcel that can carry any one thing. A first idea is a field of type `Object`, because every object fits in it. Read this program and decide where it fails."},
   {t:"code",lang:"java",title:"The Object parcel",src:OLDPARCEL,lines:[[10,"compiles: an `Integer` is an `Object`, so the socks are silently replaced"],[11,"prints `packed` [assert:Tgenerics-102]"],[12,"the cast is checked only now and throws `ClassCastException` [assert:Tgenerics-102]"]]},
   {t:"p",text:"The mistake was made on one line and noticed on another, and only while the program ran. Think of a box with a label on the lid. If the label says \"socks\", whoever fills it is stopped at the door. The analogy stops here: the Java label is read by the compiler, not by the running program."},
   {t:"p",text:"**Why a placeholder works.** The class cannot know today what you will store tomorrow. So it writes a name, `T`, for \"the type you will pick\". When you pick `String`, the compiler checks every `put` and every `take` against `String`."},
   {t:"co",kind:"def",title:"Declaring a type variable",text:"`class Parcel<T>` declares `T` for the whole class. `static <E> E pick(E x)` declares `E` for that one method. The brackets after the class name, or before the return type, are the declaration."},
   {t:"ex",level:"foundation",title:"A parcel with a label",problem:"What does this program print?",code:PARCEL,lang:"java",asked:"The printed line.",idea:"Replace `T` by `String` in your head and read the class again.",steps:["`new Parcel<>()` takes its type argument from the left side, so `T` is `String` here.","`put(\"socks\")` accepts a `String`.","`take()` returns a `String`, so no cast is written and `toUpperCase()` is allowed."],answer:"`SOCKS`",mistake:"Writing a cast before `toUpperCase()`. The compiler already knows the type.",asserts:A(103)},
   {t:"whatIf",base:"`Parcel<String>` stores `socks` and prints `SOCKS`.",twists:[
    {change:"Add `p.put(42);` after the first `put`.",predict:"Does it compile?",answer:"It does not compile.",why:"`put` now expects a `String`, so the wrong value is caught on its own line.",asserts:A(104)},
    {change:"Use `Parcel<Integer>`, call `put(42)` and print `p.take() + 1`.",predict:"What prints?",answer:"It prints `43`.",why:"`take()` returns an `Integer`, which unboxes for the addition.",asserts:A(105)},
    {change:"Write `Parcel<int>` instead of `Parcel<Integer>`.",predict:"Does it compile?",answer:"It does not compile.",why:"A type argument must be a reference type. Primitive types such as `int` are not allowed.",asserts:A(106)}
   ]},
   {t:"ex",level:"exam",title:"A method with its own letter",problem:"`lastOf` works on two different arrays. What are the two lines?",code:LASTOF,lang:"java",asked:"Both printed lines.",idea:"The compiler chooses `T` freshly for each call, from the argument.",steps:["For `lastOf(pets)` the argument is a `String[]`, so `T` is `String` and the result has `length()`.","The last pet is `eel`, whose length is 3.","For `lastOf(rolls)` the argument is an `Integer[]`, so `T` is `Integer`.","The last roll is 6, and adding 1 gives 7."],answer:"`3`, then `7`",mistake:"Thinking `T` stays `String` after the first call.",asserts:A(107)},
   {t:"p",text:"Choosing `T` from the arguments is called **type inference**. You do not write the type argument at the call."},
   {t:"p",text:"**Who can see which letter?** A class's letter belongs to each object, because each object was built with its own type argument. A `static` member belongs to the class itself and is shared by all of them, so it has no single `T` to use."},
   {t:"table",title:"Where a letter is visible",head:["Declared","Visible in","Not visible in"],rows:[["`class Shelf<T>`","instance fields, constructors, instance methods","`static` fields and `static` methods"],["`<U> String label(U tag)`","that method only","every other method"],["`static <V> V same(V v)`","that method only","every other method"]]},
   {t:"code",lang:"java",title:"Three letters, three scopes",src:SHELF,lines:[[3,"`U` is new here; `T` from the class is also visible"],[6,"a `static` method must declare its own letter"],[14,"prints `row:5` [assert:Tgenerics-108]"],[15,"prints `ok` [assert:Tgenerics-108]"]]},
   {t:"whatIf",base:"`Shelf` has the class letter `T`, a method letter `U` and a static method with its own `V`.",twists:[
    {change:"Add the field `static T spare;` to `Shelf`.",predict:"Compile or not?",answer:"It does not compile.",why:"A `static` field is shared by every kind of shelf, so it cannot have the object's `T`.",asserts:A(109)},
    {change:"Add `static void drop(T x) { }` to `Shelf`.",predict:"Compile or not?",answer:"It does not compile.",why:"A `static` method cannot use the class's letter.",asserts:A(110)},
    {change:"Add `static <T> void drop(T x) { }` to `Shelf`.",predict:"Compile or not?",answer:"It compiles.",why:"The method declares a new `T` of its own. It only shares the spelling with the class's letter.",asserts:A(111)}
   ]},
   {t:"p",text:"Now a new need. `total` should add the weights of two things. With a plain `T`, the compiler knows nothing about the value except that it is an `Object`. You may call only the methods of `Object`. A **bound** buys you more: `<T extends Weighable>` promises that every `T` is `Weighable`."},
   {t:"ex",level:"exam",title:"A bound unlocks a method",problem:"What prints, and why may `total` call `grams()`?",code:LOAF,lang:"java",asked:"The printed line and the reason.",idea:"The bound tells the compiler which methods every `T` has.",steps:["The header says `<T extends Weighable>`, so `a` and `b` are at least `Weighable`.","`Weighable` declares `grams()`, so both calls are legal.","Each loaf returns 400, and the sum is 800."],answer:"`800`",mistake:"Writing `implements` in the bound. A bound always uses `extends`, also for an interface.",asserts:A(112)},
   {t:"contrast",title:"Bound or no bound",lang:"java",left:{label:"Bounded",body:"`grams()` is allowed.",code:"static <T extends Weighable> int one(T a) {\n    return a.grams();\n}"},right:{label:"Unbounded",body:"`grams()` is rejected.",code:"static <T> int one(T a) {\n    return a.grams();\n}"},diff:"The words `extends Weighable`.",rule:"Without a bound, a type variable offers only the methods of `Object`.",asserts:A(113)},
   {t:"co",kind:"breaks",title:"When this breaks",text:"\"The brackets declare a letter\" fails when you write the letter only in the parameter list, as in `static void f(T x)`. Nothing declares `T`, so the compiler searches for a class called `T` and reports that it cannot find the symbol. [assert:Tgenerics-114]"}
  ],
  deep:[
   {t:"p",text:"**One letter, two arguments.** In `static <T> T pick(T a, T b)` the call `pick(1, \"a\")` still compiles: the compiler picks a common parent of both types for `T`. You cannot then store the result in a `String`. [assert:Tgenerics-115]"},
   {t:"code",lang:"java",title:"Naming the type argument",src:"public class Main {\n    static <T> T echo(T x) { return x; }\n    public static void main(String[] args) {\n        String a = echo(\"hi\");\n        String b = Main.<String>echo(\"yo\");\n        System.out.println(a + b);\n    }\n}",lines:[[4,"the compiler infers `T`"],[5,"you name `T` yourself, in brackets before the method name"],[6,"prints `hiyo` [assert:Tgenerics-116]"]]}
  ],
  remember:["`<T>` after a class name declares a letter for the whole object.","`<E>` before a return type declares a letter for that method.","`static` members cannot use the class's letter.","A bound uses `extends` and unlocks the bound's methods."],
  teachBack:{prompt:"Why can a `static` method not use the letter of its class?",model:"The letter is chosen separately for each object. A static method belongs to the class and runs without any object, so there is no chosen type for it."},
  quiz:[
   M("gn-par-q1","type-param-scope","easy",null,"`class Vault<K> { K key; }` Which member can be added to `Vault`?",[
    ["`static K master;`","A `static` field cannot use the class's letter.","Using the class letter in a static member"],
    ["`static K first() { return null; }`","A `static` method cannot use the class's letter either.","Using the class letter in a static member"],
    ["`K peek() { return key; }`","An instance method sees the class's letter."],
    ["`V other;`","Nothing declares `V`.","Using a letter without declaring it"]],["Which members belong to one object?","Is `V` declared anywhere?"],"Only instance members may use `K`.",A(117)),
   M("gn-par-q2","type-param-scope","medium","REVERSE","The method must compile and return the longer of two values that both have `length()`. Which header fits `return a.length() >= b.length() ? a : b;`?",[
    ["`static <S extends CharSequence> S longer(S a, S b)`","The bound gives `length()` and the result keeps the caller's type."],
    ["`static <S> S longer(S a, S b)`","An unbounded `S` has no `length()`.","Forgetting the bound"],
    ["`static S longer(S a, S b)`","`S` is never declared.","Using a letter without declaring it"],
    ["`static <S implements CharSequence> S longer(S a, S b)`","A bound is written with `extends`.","Writing `implements` in a bound"]],["Which method does the body call?","A bound uses one keyword only."],"`CharSequence` declares `length()`, and `extends` introduces the bound.",A(118)),
   T("TF","gn-par-q3","type-param-scope","medium","FLIP","`class A<T> { static <T> T keep(T v) { return v; } }` compiles, even though the method is `static`.","True",["Which `T` does the method use?","Look at the brackets before the return type."],"The method declares its own `T`, which has nothing to do with the class's letter.",A(119))
  ]
 },
 /* ---------------- 2 ---------------- */
 {id:"gn-erasure",title:"What is left at run time",studying:"how the compiler rewrites generic code into ordinary code",why:"several exam questions ask for the exact rewritten class",plain:"After checking, the compiler removes the type placeholders.",concepts:["erase-bound","erase-nested"],
  invariant:"Compiled descriptors contain no type variables: each becomes its first bound, or `Object` when it has none, and brackets after a type name disappear.",
  levers:["The bound after `extends`: none, one, or several","A lone `T` against `List<T>` or `T[]`","Which declaration the letter comes from: the class or the method","The order of two bounds"],
  terms:[["erasure","the compiler step that removes type variables and type arguments"],["raw type","a generic type used with no brackets at all, such as `List`"],["bytecode","the instructions in a `.class` file that the JVM runs"],["`List` and `ArrayList`","`List` is a type for an ordered collection of items; `ArrayList` is one class that implements it"],["descriptor","the compiled form of a method's parameter and return types"],["`Map`","an object that stores a value under a key; lesson 6 uses it"]],
  diagnostic:M("gn-era-d","erase-bound","medium",null,"`<T extends CharSequence> void log(T msg)` What does the parameter type become after erasure?",[
    ["`Object`","`Object` is used only when there is no bound.","Ignoring the bound"],
    ["`T`","No type variable survives erasure.","Thinking the letter survives"],
    ["`CharSequence`","The first bound replaces the letter."]],
    ["Is there a bound?","The letter must be replaced by something."],"The letter becomes its bound.",A(121)),
  core:[
   {t:"p",text:"You make a list of words and a list of counts. The compiler treats them as different types and stops you from mixing them. Does the running program also see two different classes?"},
   {t:"code",lang:"java",title:"Two lists, one class",src:CLASSES,lines:[[6,"`getClass()` gives an object's class; this prints `true`, because both objects have the very same class [assert:Tgenerics-120]"],[7,"prints `ArrayList`, with no brackets [assert:Tgenerics-120]"]]},
   {t:"p",text:"Think of stage directions in a play script. The director reads them to check every move, but the audience hears only the lines. The compiler reads your type arguments, checks every move, and leaves them out of what runs. The analogy stops at one point: Java keeps the **bound** as a real type in the result."},
   {t:"p",text:"**Why remove them?** Java added generics after a large amount of code already existed. Removing the extra information lets new and old code share the same classes. The price is that the running program cannot ask what `T` was. This removal is called **erasure**."},
   {t:"table",title:"The replacement rules",head:["You wrote","Erased form","Reason"],rows:[["`T` with no bound","`Object`","anything may be stored"],["`T extends B`","`B`","every `T` is at least a `B`"],["`T extends B & C`","`B`","the first bound is used"],["`List<T>`","`List`","brackets and their content go"],["`T[]`","the erased type of `T`, then `[]`","an array stays an array"],["`int`, `String`","unchanged","nothing generic in them"]]},
   {t:"code",lang:"java",title:"Jar before erasure",src:JAR,lines:[[2,"every `T` in this class has the bound `Number`"],[6,"`E` has no bound; `List<E>` is a list of it"],[7,"`Comparable` is the standard interface that provides `compareTo`; here the bound is itself generic"]]},
   P_ERASE,
   {t:"ex",level:"foundation",title:"Erase a tray",problem:"Write the field and the three methods of `Tray` as they look after erasure.",code:TRAY,lang:"java",asked:"Four erased declarations.",idea:"Take each letter, find its bound, and substitute.",steps:["`T` belongs to the class and has no bound, so `cup` and `peek()` use `Object`.","`E` belongs to `width` and has the bound `CharSequence`, so the parameter becomes `CharSequence`.","The return type `int` is not generic and stays.","`T[] cups` is an array of `T`, so it becomes `Object[]`."],answer:"`Object cup;` `Object peek()` `int width(CharSequence text)` `void fill(Object[] cups)`",mistake:"Writing `Object width(...)`. A return type that was never a letter does not change.",asserts:A(123)},
   {t:"whatIf",base:"`Tray<T>` erases to `Object cup`, `Object peek()`, `int width(CharSequence)` and `void fill(Object[])`.",twists:[
    {change:"The class header becomes `class Tray<T extends Number>`.",predict:"Which declarations change?",answer:"The field `cup` becomes `Number`, `peek()` returns `Number` and `fill` takes `Number[]`; `width` is unchanged.",why:"Only the class's `T` got a bound. `E` has its own.",asserts:A(124)},
    {change:"A parameter `T[][] grid` is added to `fill`.",predict:"What is its erased type with the original header?",answer:"It becomes `Object[][]`.",why:"Each pair of brackets stays; only the letter is replaced.",asserts:A(125)}
   ]},
   {t:"ex",level:"exam",title:"Two bounds and a map",problem:"Erase `peak`, `order` and `lookup`.",code:LEDGER,lang:"java",asked:"Three erased headers.",idea:"Replace letters by first bounds, then drop every pair of angle brackets that follows a type name.",steps:["In `peak`, the first bound of `T` is `Number`, so it returns `Number`, and `List<T>` becomes `List`.","In `order`, the bound is `Comparable<T>`; its brackets go too, so the parameter is `Comparable[]`.","In `lookup`, `K` has no bound and becomes `Object`.","`V` becomes `Number`, and `Map<K, V>` becomes `Map`."],answer:"`Number peak(List xs)` `void order(Comparable[] xs)` `Number lookup(Map m, Object key)`",mistake:"Writing `List<Number> xs`. Nothing is left between angle brackets.",asserts:A(126)},
   {t:"p",text:"**Checking the result.** The JDK tool `javap -s` prints the **descriptor** of each compiled method: the parameter types inside round brackets, then the return type. For `Number peak(List xs)` it prints `(Ljava/util/List;)Ljava/lang/Number;`. Read it as: takes a `List`, returns a `Number`. [assert:Tgenerics-126]"},
   {t:"table",title:"Reading a descriptor",head:["Symbol","Meaning"],rows:[["`Ljava/lang/Object;`","the class between `L` and `;`"],["`[`","an array of what follows"],["`I`","`int`"],["`D`","`double`"],["`Z`","`boolean`"],["`V`","`void`, no result"]]},
   {t:"co",kind:"notice",text:"For `Tray`, the method `fill` is listed as `([Ljava/lang/Object;)V` and `width` as `(Ljava/lang/CharSequence;)I`. [assert:Tgenerics-123]"},
   {t:"contrast",title:"A lone letter or a letter in brackets",lang:"java",left:{label:"Lone letter",body:"The parameter turns into the bound.",code:"<T extends Number> void put(T x)\n// erased: void put(Number x)"},right:{label:"Letter in brackets",body:"The brackets vanish and the bound is not written there.",code:"<T extends Number> void put(List<T> x)\n// erased: void put(List x)"},diff:"`T` against `List<T>`.",rule:"A lone letter is replaced; a letter inside brackets disappears with the brackets.",asserts:A(127)},
   {t:"co",kind:"notice",text:"Some exam choices write `List<Number>` or `List<Object>` for an erased parameter. The compiled signature is the plain `List`. When no choice says so, pick the one whose other types are all right and whose bracket content matches the bound, and know that it is only the closest."},
   {t:"co",kind:"breaks",title:"When this breaks",text:"\"The compiler checked it, so it is safe\" fails when a raw type is used. A **raw type** switches the check off, a wrong value slips in, and the failure appears later at an innocent-looking line."},
   {t:"code",lang:"java",title:"A raw list lets the wrong thing in",src:POLLUTE,lines:[[5,"`raw` is the same list, now with no type argument"],[6,"compiles with only a warning and stores an `Integer`"],[7,"prints `1` [assert:Tgenerics-128]"],[8,"the compiler added a hidden cast to `String` here, which throws `ClassCastException` [assert:Tgenerics-128]"]]},
   {t:"handTrace",title:"Erase these headers",prompt:"Type the erased parameter type only, exactly as Java writes it, without any angle brackets.",cols:["Declared parameter","Declared letters","Erased parameter"],given:[["T x","<T>","Object"],["T x","<T extends Thread>","Thread"],["T[] xs","<T extends Number>","Number[]"],["Set<T> s","<T extends Number>","Set"]],blanks:[[0,2],[1,2],[2,2],[3,2]],key:["Object","Thread","Number[]","Set"],asserts:A(129)}
  ],
  deep:[
   {t:"p",text:"**Where the type comes back.** After erasure `get()` returns the bound. If you wrote `Parcel<String>`, the compiler inserts a **cast** to `String` at each place where it uses the result. That inserted cast is the line that fails in the raw-list program."},
   {t:"ex",level:"tricky",title:"The order of two bounds",problem:"`<T extends java.io.Serializable & Comparable<T>> void keep(T x)` What is the erased parameter type?",lang:"java",code:"class Keeper {\n    <T extends java.io.Serializable & Comparable<T>> void keep(T x) { }\n}",asked:"One type.",idea:"Only the first bound is used, in the order written.",steps:["Two bounds are joined by `&`.","The first one written is `java.io.Serializable`.","So the erased method is `void keep(java.io.Serializable x)`."],answer:"`Serializable`",mistake:"Picking the more useful second bound.",asserts:A(130)}
  ],
  remember:["No bound: `Object`. Bound: the first bound.","`List<T>` becomes `List`; `T[]` becomes the erased type with `[]`.","Non-generic types and method bodies keep their meaning.","The compiler inserts casts where a specific type is needed."],
  teachBack:{prompt:"Why does `new ArrayList<String>().getClass() == new ArrayList<Integer>().getClass()` give `true`?",model:"The type arguments are removed by the compiler, so both objects are built from the single class `ArrayList`."},
  quiz:[
   M("gn-era-q1","erase-bound","easy",null,"`class Pile<E> { E top; <F extends Long> F count(E x) { return null; } }` Which is the erased method?",[
    ["`Object count(Object x)`","`F` has a bound, so it does not become `Object`.","Ignoring the bound"],
    ["`Long count(Long x)`","`E` has no bound, so the parameter is `Object`.","Using one letter's bound for another"],
    ["`Long count(Object x)`","`F` becomes `Long` and `E` becomes `Object`."],
    ["`F count(E x)`","No letter survives.","Thinking the letter survives"]],["Treat each letter separately.","Which letter has a bound?"],"Each letter is replaced by its own bound.",A(131)),
   M("gn-era-q2","erase-nested","medium","REP-SHIFT","Which descriptor does `javap -s` print for `<T extends Number> T head(List<T> xs)`?",[
    ["`(Ljava/util/List;)Ljava/lang/Number;`","A plain `List` goes in and a `Number` comes out."],
    ["`(Ljava/util/List;)Ljava/lang/Object;`","The return type `T` becomes its bound.","Ignoring the bound"],
    ["`(Ljava/lang/Number;)Ljava/lang/Number;`","The parameter is the list itself, not one element.","Replacing the whole `List<T>` by the bound"]],["What is the parameter's outer type?","What does a lone `T` become?"],"Parameter `List`, result `Number`.",A(132)),
   M("gn-era-q3","erase-nested","medium","REVERSE","A method erases to `void sort(Comparable[] items)`. Which declaration produces exactly that?",[
    ["`<T> void sort(T[] items)`","With no bound this erases to `Object[]`.","Ignoring the bound"],
    ["`<T extends Comparable<T>> void sort(List<T> items)`","This erases to a `List` parameter.","Mixing a list with an array"],
    ["`<T extends Comparable<T>> void sort(T items)`","This erases to a single `Comparable`, not an array.","Dropping the array brackets"],
    ["`<T extends Comparable<T>> void sort(T[] items)`","The bound replaces `T` and the array brackets stay."]],["Where do the square brackets come from?","What must the bound be?"],"An array of a letter bounded by `Comparable<T>`.",A(133))
  ]
 },
 /* ---------------- 3 ---------------- */
 {id:"gn-clash",title:"Two methods, one signature",studying:"when two generic declarations are rejected as the same method",why:"headers that look different can become identical after the letters are removed",plain:"Erase first, then ask whether the class has the same method twice.",concepts:["name-clash"],
  invariant:"One class cannot declare two methods with the same name and the same erased parameter types.",
  levers:["The bounds of the letters","The spelling of the letters","The return type","The type arguments inside `List` or `Set`"],
  terms:[["signature","a method's name together with its parameter types"],["erased signature","the signature after letters and brackets are removed"],["name clash","the error for two declarations whose erased signatures collide"],["bridge method","an extra method the compiler adds so that overriding still works after erasure"]],
  diagnostic:M("gn-cla-d","name-clash","medium",null,"Two methods in one class: `<A> void put(A x)` and `<B> void put(B y)`. What does `javac` say?",[
    ["Both are accepted as overloads","They erase to the same parameter type.","Counting letter names as differences"],
    ["The second is rejected","Both erase to `put(Object)`."],
    ["It fails only if `put` is called","The declarations alone are the problem.","Thinking the check waits for a call"]],
    ["What does each letter become?","Compare the results."],"Both erase to `put(Object)`.",A(140)),
  core:[
   {t:"p",text:"A `Bell` wants one `ring` for text-like things and another for everything else. Both take \"some letter\". Will Java accept two methods that both look like `ring(T x)`?"},
   {t:"p",text:"Think of two forms in an office that have different headings, but the clerk files them by the boxes to be filled. If the boxes are the same, the clerk cannot keep both. The analogy stops here: the clerk is the compiler, and it files by the **erased** types."},
   {t:"p",text:"**Why judge after erasure?** Java tells the methods of one class apart by name and parameter types. After erasure, only the erased parameter types are left in the method's signature. Two methods that match there cannot be kept apart, so the compiler refuses them."},
   {t:"co",kind:"def",title:"The clash test",text:"1. Erase each parameter type. 2. Compare method names and erased parameter lists. 3. If both are equal within one class, the declaration is rejected. Return types and letter names are not compared."},
   {t:"ex",level:"foundation",title:"Different bounds, two methods",problem:"What does this print?",code:BELL,lang:"java",asked:"Two lines.",idea:"Erase both methods, then pick the most specific one that accepts the argument.",steps:["The first erases to `ring(CharSequence)`, the second to `ring(Object)`. No clash.","`ring(\"dong\")`: a `String` fits both, and `CharSequence` is the more specific, so it prints `chars 4`.","`ring(8)`: an `Integer` is not a `CharSequence`, so only the second fits and prints `any 8`."],answer:"`chars 4`, then `any 8`",mistake:"Calling it a duplicate because both are written `ring(T x)`.",asserts:A(141)},
   {t:"whatIf",base:"`Bell` has `<T extends CharSequence> ring(T)` and `<T> ring(T)` and compiles.",twists:[
    {change:"The first header becomes `<T extends Object> void ring(T x)` and its body prints `x` only.",predict:"Compile or not?",answer:"It does not compile.",why:"`T extends Object` erases to `Object`, the same as the second method.",asserts:A(142)},
    {change:"Add `<U> void ring(U y) { }`.",predict:"Compile or not?",answer:"It does not compile.",why:"`U` with no bound erases to `Object`, which is already taken.",asserts:A(143)},
    {change:"Add `void ring(String s) { }`.",predict:"Compile or not?",answer:"It compiles.",why:"Its erased parameter is `String`, which no other `ring` has.",asserts:A(144)}
   ]},
   P_CLASH,
   {t:"ex",level:"exam",title:"Brackets do not count",problem:"Exactly one marked line is rejected. Which one?",code:DESK,lang:"java",asked:"The line number of the clash.",idea:"Drop every pair of brackets, then look for equal pairs.",steps:["`file(List<String>)` and `file(List<Integer>)` both erase to `file(List)`.","`stamp(Set<String>)` erases to `stamp(Set)`; `stamp(T[])` erases to `stamp(Object[])`. These differ, even though the return types differ too.","The compiler accepts the first `file` and rejects the second, on `LINE 2`."],answer:"`LINE 2`",mistake:"Saying `List<String>` and `List<Integer>` are different enough. They are different at compile time but identical after erasure.",asserts:A(145)},
   {t:"yourMove",title:"Predict the verdict",id:"gn-ym-clash",state:{code:"void tag(List<String> a) { }\nint tag(List<Long> b) { return 0; }",lang:"java"},prompt:"These two methods are in one class. What is the verdict?",choices:["Accepted, because the return types differ","Rejected, because both erase to `tag(List)`","Accepted, because `String` and `Long` differ"],key:1,why:["The return type is not part of what the compiler compares for a clash.","Both parameter lists become the single type `List`.","The type arguments are removed before the comparison."],asserts:A(146)},
   {t:"co",kind:"breaks",title:"When this breaks",text:"\"Different erased parameters, so two separate methods\" is not the rule between a parent and a child. A child method may **override** a generic parent method even though the raw erasures differ. Java then adds a hidden method to connect them."},
   {t:"code",lang:"java",title:"Overriding a generic parent",src:ALARM,lines:[[1,"in this class `arm` erases to `arm(Object)`"],[8,"`T` is `String` here, so this really overrides"],[15,"prints `door k7` [assert:Tgenerics-147]"]]}
  ],
  deep:[
   {t:"p",text:"**The hidden method.** After erasure the parent has `arm(Object)` and the child has `arm(String)`. The compiler gives `DoorAlarm` an extra **bridge method** `arm(Object)` that casts and forwards. `javap -s` lists both. [assert:Tgenerics-148]"},
   {t:"ex",level:"tricky",title:"The child that misses",problem:"Replace the child's method in `DoorAlarm` by `void arm(Object code)`, keeping `extends Alarm<String>` and removing `@Override`. What happens?",lang:"java",code:"class DoorAlarm extends Alarm<String> {\n    void arm(Object code) { }\n}",asked:"Compile result and reason.",idea:"Compare what the child writes with what it inherits, then compare the erasures.",steps:["With `T` equal to `String`, the inherited method is `arm(String)`. The child's `arm(Object)` has other parameter types, so it does not override.","The parent's erased method is `arm(Object)`, the same erasure as the child's.","Two methods that collide after erasure without overriding are rejected."],answer:"A compilation error, a name clash.",mistake:"Believing `arm(Object)` is a harmless overload.",asserts:A(149)},
   {t:"co",kind:"notice",text:"Each pair in the next table is compiled as a class of its own. [assert:Tgenerics-153]"},
   {t:"table",title:"Which pairs can live in one class",head:["Pair","Erased","Verdict"],rows:[["`f(T)` bound `Number`, `f(T)` no bound","`Number`, `Object`","both kept"],["`f(T)` and `f(U)`, same bound","same","clash"],["`f(List<String>)`, `f(List<Integer>)`","`List`, `List`","clash"],["`f(List<String>)`, `f(Set<String>)`","`List`, `Set`","both kept"],["`f(T)` no bound, `f(Object)`","`Object`, `Object`","clash"]]}
  ],
  remember:["Erase first, compare second.","Letter names and return types do not separate methods.","Different bounds give different erasures.","The error is a compilation error, so nothing runs."],
  teachBack:{prompt:"Why can two methods that differ only in `List<String>` and `List<Integer>` not both exist?",model:"After erasure both take a plain `List`, so the compiled class would contain the same method twice."},
  quiz:[
   M("gn-cla-q1","name-clash","easy",null,"A class already has `<T extends Number> void log(T x)`. Which method can be added?",[
    ["`<U extends Number> void log(U y)`","Erases to `log(Number)` again.","Counting letter names as differences"],
    ["`int log(Number n)`","Erases to `log(Number)` again; the return type does not help.","Counting the return type"],
    ["`<T extends Integer> void log(T x)`","Erases to `log(Integer)`, a new signature."],
    ["`void log(Number x)`","The same erased signature.","Counting the generic marker as a difference"]],["Erase each candidate.","Which one lands on a new type?"],"Only the one with a different erased parameter.",A(150)),
   T("SA","gn-cla-q2","name-clash","medium","REP-SHIFT","Both lines below are in one class. Type the erased parameter type of the pair that makes them clash: `<K> void add(K k)` and `void add(Object o)`.","Object",["What does `K` become?","Compare with the second method."],"Both take `Object`, so the second declaration is rejected.",A(151)),
   M("gn-cla-q3","name-clash","medium","BOUNDARY","`class P<T> { void use(T t) { } }` `class C extends P<Integer> { /* method */ }` Which method in `C` is accepted as an override of `use`?",[
    ["`@Override void use(Integer t) { }`","With `T` equal to `Integer`, this is the inherited signature."],
    ["`@Override void use(Object t) { }`","It does not match `use(Integer)`, and it collides with the erased parent.","Matching the erased form by hand"],
    ["`@Override void use(Number t) { }`","`use(Number)` is not the inherited signature.","Using a parent of the type argument"]],["What is `T` in this subclass?","The override uses that type."],"The child writes the parent's method with `T` replaced.",A(152))
  ]
 },
 /* ---------------- 4 ---------------- */
 {id:"gn-variance",title:"Arrays bend, lists do not",studying:"when an array or list of a child type may stand where the parent type is written",why:"it decides which method headers accept your argument",plain:"Is a box of owls also a box of birds? It depends on the kind of box.",concepts:["invariance","array-covariance"],needs:["r-references"],
  invariant:"If `Owl` extends `Bird`, then `Owl[]` is a subtype of `Bird[]`, but `List<Owl>` is not a subtype of `List<Bird>`.",
  levers:["Array or `List` in the parameter","A fixed type, or a type variable with a bound","The static type of the argument, not what it holds","Reading from the container or writing into it"],
  terms:[["subtype","a type whose values may be used where the other type is expected"],["covariant","keeps the subtype order: `Owl[]` fits `Bird[]`"],["invariant type","no order at all: `List<Owl>` and `List<Bird>` are unrelated"],["ArrayStoreException","thrown when an array refuses an object of the wrong class"]],
  diagnostic:M("gn-var-d","invariance","medium",null,"`List<Integer> a = new ArrayList<>();` Which line is rejected by `javac`?",[
    ["`List<Integer> b = a;`","Same type, so it is fine.","Rejecting an identical type"],
    ["`List<Number> b = a;`","A `List<Integer>` is not a `List<Number>`."],
    ["`Object b = a;`","Every object is an `Object`.","Forgetting that everything is an `Object`"]],
    ["Is a list of integers a list of numbers?","Think of adding 2.5 through `b`."],"Lists with different type arguments are unrelated.",A(160)),
  core:[
   {t:"p",text:"`Integer` is a child of `Number`. So you may store an `Integer` in a `Number` variable. Does it follow that an array of integers may be used as an array of numbers? Run this in your head."},
   {t:"code",lang:"java",title:"An array seen as its parent",src:SLOTS,lines:[[3,"accepted: an `Integer[]` may be viewed as a `Number[]`"],[5,"prints `4` [assert:Tgenerics-161]"],[6,"compiles, but the array object throws `ArrayStoreException` [assert:Tgenerics-161]"]]},
   P_ARRAY,
   {t:"p",text:"Think of a shelf built for mugs only, with a card on it saying \"for crockery\". Someone who reads the card may try to put a plate there, and the shelf itself refuses. The analogy stops at the check: only **arrays** carry this knowledge while the program runs."},
   {t:"p",text:"**Why arrays are allowed to bend.** Reading is safe: whatever comes out of an `Owl[]` really is a `Bird`. Writing is the danger, so each array remembers its element class and checks every store."},
   {t:"p",text:"**Why lists may not.** After erasure a list has no memory of its type argument, so nothing could check a store while running. The compiler therefore forbids the risky view completely."},
   {t:"code",lang:"java",title:"The list is refused",src:LISTNO,lines:[[5,"compilation error: `List<Integer>` cannot be used as `List<Number>` [assert:Tgenerics-162]"],[6,"this would put 2.5 into a list of integers, which is why the line before is refused"]]},
   {t:"ex",level:"foundation",title:"Owls in a bird array",problem:"What does this print?",code:CHORUS,lang:"java",asked:"The printed lines.",idea:"The parameter type decides what is accepted; the object decides which method runs.",steps:["The parameter is `Bird[]` and the argument is an `Owl[]`. Arrays are covariant, so it is accepted.","Each element is an `Owl` object, so `call()` runs the owl's body.","Two elements print two lines."],answer:"`hoot` and `hoot`",mistake:"Expecting `chirp` because the variable type is `Bird`.",asserts:A(163)},
   {t:"whatIf",base:"`chorus(Bird[] flock)` accepts an `Owl[]` and prints `hoot` twice.",twists:[
    {change:"The parameter becomes `List<Bird>` and `main` passes a `List<Owl>`.",predict:"Compile or not?",answer:"It does not compile.",why:"A list of owls is not a list of birds.",asserts:A(164)},
    {change:"Inside `chorus` the first statement is `flock[0] = new Bird();`.",predict:"What happens?",answer:"It compiles and throws `ArrayStoreException`.",why:"The object is an `Owl[]`, which refuses a plain `Bird`.",asserts:A(165)},
    {change:"`main` writes `Owl[] x = new Bird[]{new Owl()};`.",predict:"Compile or not?",answer:"It does not compile.",why:"A `Bird[]` may hold other birds, so it cannot be treated as an `Owl[]`.",asserts:A(166)}
   ]},
   {t:"ex",level:"exam",title:"The written type travels back",problem:"Both array elements are owls. Does `Owl found = first(mixed);` compile?",code:FIRSTBIRD,lang:"java",asked:"Compile or not, with the reason.",idea:"The letter is filled from the written type of the argument, not from the objects inside.",steps:["The header takes a `T[]` and returns a `T`.","`mixed` is written as `Bird[]`, so `T` must be `Bird`.","The result is therefore a `Bird` to the compiler, and a `Bird` cannot be stored in an `Owl` variable without a cast."],answer:"It does not compile.",mistake:"Looking at the objects. The compiler never looks inside the array.",asserts:A(167)},
   {t:"contrast",title:"Array parameter or list parameter",lang:"java",left:{label:"Array",body:"Accepts `Bird[]`, `Owl[]` and any other bird array.",code:"static void count(Bird[] flock) {\n    System.out.println(flock.length);\n}"},right:{label:"List",body:"Accepts `List<Bird>` only.",code:"static void count(List<Bird> flock) {\n    System.out.println(flock.size());\n}"},diff:"`Bird[]` against `List<Bird>`.",rule:"Arrays accept child arrays; a list parameter demands exactly its type argument.",asserts:A(168)},
   {t:"ex",level:"exam",title:"One header for both lists",problem:"What does this print?",code:ROLL,lang:"java",asked:"Two lines.",idea:"A bounded letter lets each call pick its own list type.",steps:["For `roll(owls)`, `T` is `Owl`, which satisfies the bound `Bird`.","The one owl prints `Owl;`.","For `roll(birds)`, `T` is `Bird`.","The bird and the owl print their own text: `Bird;Owl;`."],answer:"`Owl;`, then `Bird;Owl;`",mistake:"Thinking a bounded letter has the same limit as `List<Bird>`.",asserts:A(169)},
   {t:"co",kind:"breaks",title:"When this breaks",text:"\"Arrays accept a child type\" does not make the store safe. A header like `Bird[]` accepts an `Owl[]`, and writing any other bird into it compiles but fails while running. [assert:Tgenerics-165]"}
  ],
  deep:[
   {t:"table",title:"Who accepts what",head:["Parameter","`Bird[]`","`Owl[]`","`List<Bird>`","`List<Owl>`"],rows:[["`Bird[]`","yes","yes","no","no"],["`<T extends Owl> T[]`","no","yes","no","no"],["`List<Bird>`","no","no","yes","no"],["`<T extends Bird> List<T>`","no","no","yes","yes"]]},
   {t:"p",text:"Every row of this table is compiled and checked. [assert:Tgenerics-170]"},
   {t:"handTrace",title:"Accept or refuse",prompt:"Given `class Owl extends Bird`, type `yes` or `no`: does the call compile?",cols:["Parameter","Argument type","Compiles?"],given:[["Bird[]","Owl[]","yes"],["List<Bird>","List<Owl>","no"],["Owl[]","Bird[]","no"],["<T extends Bird> T[]","Owl[]","yes"]],blanks:[[0,2],[1,2],[2,2],[3,2]],key:["yes","no","no","yes"],asserts:A(170)}
  ],
  remember:["Child array fits parent array.","Child list does not fit parent list.","Arrays check each store while running.","The compiler checks the written type of the argument, never the contents."],
  teachBack:{prompt:"Why would it be unsafe to let a `List<Integer>` be used as a `List<Number>`?",model:"Through the number view someone could add a `Double`. The list has no run-time check, so a reader expecting integers would later fail."},
  quiz:[
   M("gn-var-q1","array-covariance","easy",null,"`Object[] things = new String[]{\"a\"}; things[0] = Integer.valueOf(1);` What happens?",[
    ["It does not compile","Both lines are legal for the compiler.","Expecting the compiler to catch it"],
    ["It compiles and throws `ArrayStoreException`","The array is a `String[]` and refuses an `Integer`."],
    ["It runs and stores the `Integer`","A `String[]` cannot hold an `Integer`.","Forgetting the run-time check"]],["What class is the array object?","Who checks the store?"],"The object remembers that it is a `String[]`.",A(171)),
   M("gn-var-q2","invariance","medium","REVERSE","The call `report(new ArrayList<Long>())` must compile. Which header works?",[
    ["`static void report(List<Number> x)`","A `List<Long>` is not a `List<Number>`.","Expecting lists to follow their elements"],
    ["`static void report(List<Object> x)`","Also unrelated to `List<Long>`.","Treating `Object` as matching all lists"],
    ["`static <N extends Number> void report(List<N> x)`","`N` becomes `Long`, which satisfies the bound."],
    ["`static void report(Number[] x)`","A list is not an array.","Mixing lists and arrays"]],["Which header can change its type argument?","A letter can stand for `Long`."],"Only a bounded letter adapts to the argument.",A(172)),
   T("TF","gn-var-q3","array-covariance","medium","FLIP","`Integer[] i = new Number[3];` compiles.","False",["Which direction is allowed?","A `Number[]` may hold a `Double`."],"A parent array cannot be used as a child array.",A(173))
  ]
 },
 /* ---------------- 5 ---------------- */
 {id:"gn-wild",title:"Saying \"some type\"",studying:"the question mark in a type argument, with and without a bound",why:"one header must often accept several different lists",plain:"A wildcard stands for one type that you choose not to name.",concepts:["wildcard-extends","wildcard-arg"],
  invariant:"A wildcard hides exactly one unknown type, so the compiler allows only the operations that are safe for every type it could be.",
  levers:["No bound, an `extends` bound, or a `super` bound","Reading an element against adding one","A wildcard against a named type variable","The bound declared by the generic class itself"],
  terms:[["wildcard","the `?` written as a type argument"],["`List.of`","builds a ready-filled list from the values you write"],["upper bound","`? extends B`: the unknown type is `B` or a child of it"],["lower bound","`? super B`: the unknown type is `B` or a parent of it"],["capture","the compiler's temporary name for one wildcard's unknown type, shown as `CAP#1`"]],
  diagnostic:M("gn-wil-d","wildcard-extends","medium",null,"Which header lets one method read from a `List<Integer>` and a `List<Double>`?",[
    ["`void m(List<Number> x)`","Neither list is a `List<Number>`.","Expecting lists to follow their elements"],
    ["`void m(List<? extends Number> x)`","Both unknown types fit under `Number`."],
    ["`void m(List<Object> x)`","Neither list is a `List<Object>`.","Treating `Object` as matching all lists"]],
    ["Which header names one fixed type argument?","The question mark can stand for either."],"An upper-bounded wildcard accepts both.",A(180)),
  core:[
   {t:"p",text:"You want one `sum` method for a list of integers and for a list of decimals. `List<Number>` accepts neither, as the last lesson showed. What can the header say instead?"},
   {t:"p",text:"Think of a sealed envelope marked \"some kind of number inside\". You may take the contents out and treat them as a number. You may not push your own paper in, because you do not know what kind the envelope is for. The analogy stops at `null`, which fits any kind."},
   {t:"p",text:"**Why reading works and adding does not.** The method receives some list, perhaps of `Double`. Every element is surely a `Number`, so reading is safe. An `Integer` you add might not belong in a list of `Double`, and the compiler cannot know which list arrived."},
   {t:"co",kind:"def",title:"Upper-bounded wildcard",text:"`List<? extends Number>` means a list of one unknown type that is `Number` or a child of it."},
   {t:"ex",level:"foundation",title:"One sum for two lists",problem:"What are the two lines?",code:SUMW,lang:"java",asked:"Two printed numbers.",idea:"Each call picks its own unknown type; the body only reads `Number`s.",steps:["`sum(a)` accepts a `List<Integer>`, since `Integer` is a `Number`.","It adds 1.0, 2.0 and 3.0 to get 6.0.","`sum(b)` accepts a `List<Double>` and adds 1.5 and 2.5 to get 4.0."],answer:"`6.0`, then `4.0`",mistake:"Writing `6` for the first line. The variable `total` is a `double`.",asserts:A(181)},
   {t:"whatIf",base:"`sum(List<? extends Number> xs)` prints `6.0` and `4.0`.",twists:[
    {change:"Inside `sum`, add the statement `xs.add(1);`.",predict:"Compile or not?",answer:"It does not compile.",why:"The unknown type may be `Double`, so an `Integer` cannot be added.",asserts:A(182)},
    {change:"Inside `sum`, add `xs.add(null);` and pass `new ArrayList<Integer>()` from `main`.",predict:"Compile or not?",answer:"It compiles.",why:"`null` is a value of every reference type.",asserts:A(183)},
    {change:"The parameter becomes `List<Number>`.",predict:"What happens to `sum(a)`?",answer:"The program no longer compiles.",why:"A `List<Integer>` is not a `List<Number>`.",asserts:A(184)}
   ]},
   {t:"p",text:"A wildcard also helps a generic class look at another object of its own kind. Here a label compares its length with a second label, which may hold a different type of text. A parameter `Label<S>` would accept only a label with the same type argument as this one; `Label<?>` accepts a label with any allowed one. [assert:Tgenerics-199]"},
   {t:"ex",level:"exam",title:"Comparing two labels",problem:"`door` holds a `String` and `jar` holds a `StringBuilder`. What prints?",code:LABEL,lang:"java",asked:"One line.",idea:"`Label<?>` accepts any label, and the class bound still gives `CharSequence`.",steps:["`door.longerThan(jar)` passes a `Label<StringBuilder>` to a `Label<?>` parameter, which is allowed.","`other.text()` has some unknown type, but the class says every `S` is a `CharSequence`, so `length()` exists.","`pantry` has 6 letters and `rye` has 3.","6 is greater than 3."],answer:"`true`",mistake:"Thinking nothing can be called on a value of unknown type. The class bound still applies.",asserts:A(185)},
   {t:"whatIf",base:"`boolean longerThan(Label<?> other)` compiles and `door.longerThan(jar)` prints `true`.",twists:[
    {change:"The body first calls `other.rename(text);`.",predict:"Compile or not?",answer:"It does not compile.",why:"`rename` needs the unknown type of `other`, and nothing is known to be of that type.",asserts:A(186)},
    {change:"`jar` is declared as `Label<Integer>` and built from `7`.",predict:"Compile or not?",answer:"It does not compile.",why:"`Integer` is outside the bound `CharSequence`, so no such label type exists.",asserts:A(187)},
    {change:"The call becomes `door.longerThan(door)`.",predict:"What prints?",answer:"It prints `false`.",why:"A length is never greater than itself.",asserts:A(190)}
   ]},
   {t:"contrast",title:"Unknown type or named type",lang:"java",left:{label:"Wildcard",body:"The element read cannot be written back.",code:"static void rotate(List<?> xs) {\n    xs.set(0, xs.get(1));\n}"},right:{label:"Type variable",body:"The same name ties the two operations together.",code:"static <T> void rotate(List<T> xs) {\n    xs.set(0, xs.get(1));\n}"},diff:"`?` against `<T>` and `T`.",rule:"Use a letter when two places must share one type; a wildcard when you only need to accept it.",asserts:A(191)},
   {t:"ex",level:"exam",title:"A swap needs a name",problem:"What does this print?",code:FLIP,lang:"java",asked:"The printed list.",idea:"`T` is `String`, so the element taken out may be put back.",steps:["`head` receives the first element, `mon`.","Position 0 is overwritten by the last element, `wed`.","The last position receives `head`.","Printing a list shows square brackets and commas."],answer:"`[wed, tue, mon]`",mistake:"Forgetting the saved `head` and writing `wed` twice.",asserts:A(192)},
   {t:"co",kind:"breaks",title:"When this breaks",text:"\"`?` accepts anything\" fails where a **type** must be created or declared. `new ArrayList<?>()` is rejected, and so is a method header such as `static void f(<?> x)`. A wildcard lives only inside the brackets of a type. [assert:Tgenerics-193]"}
  ],
  deep:[
   {t:"co",kind:"extra",title:"Extra, not asked in PYQs",text:"`? super Integer` is the mirror image. It means a list of `Integer` or of one of its parents. You may add an `Integer`. What you read back is only an `Object`."},
   {t:"code",lang:"java",title:"Writing into a lower-bounded list",src:SINK,lines:[[4,"adding an `Integer` is safe for a list of `Integer` or of any parent"],[5,"the only type you can rely on when reading is `Object`"],[6,"prints `5` for the first call and `lid` for the second [assert:Tgenerics-188]"]]},
   {t:"code",lang:"java",title:"Extra: source and sink together",src:COPY,lines:[[4,"read from the `extends` side as an `Integer`"],[5,"add that value to the `super` side"],[6,"prints `3 [3]` [assert:Tgenerics-189]"]]},
   P_PECS,
   {t:"yourMove",title:"What may you write?",id:"gn-ym-wild",state:{code:"static void touch(List<? extends Number> xs) {\n    // next line\n}",lang:"java"},prompt:"Which statement is accepted inside `touch`?",choices:["`xs.add(2.0);`","`Integer a = xs.get(0);`","`Number n = xs.get(0);`"],key:2,why:["The list may be a list of `Integer`, so a `Double` is refused.","The element is only known to be a `Number`, not an `Integer`.","Every possible element type is a `Number`."],asserts:A(194)},
   {t:"co",kind:"notice",text:"The accept, read and add behaviour of the four headers in the next table is compiled case by case. [assert:Tgenerics-198]"},
   {t:"table",title:"Four headers side by side",head:["Parameter","Accepts","Read gives","Add allows"],rows:[["`List<Number>`","`List<Number>` only","`Number`","any `Number`"],["`List<?>`","every list","`Object`","`null` only"],["`List<? extends Number>`","lists of `Number` or a child","`Number`","`null` only"],["`List<? super Integer>`","lists of `Integer` or a parent","`Object`","`Integer`"]]}
  ],
  remember:["`?` is one unknown type.","`? extends B`: read as `B`, add nothing except `null`.","`Box<?>` accepts a box of any allowed type.","Use a named letter when two places must match."],
  teachBack:{prompt:"Why can you read a `Number` from `List<? extends Number>` but not add one?",model:"All possible element types are numbers, so reading is safe. The actual list may be of one particular child type, and your value might be a different one."},
  quiz:[
   M("gn-wil-q1","wildcard-extends","medium","REVERSE","The call `total(new HashSet<Float>())` must compile and the body reads each element as a `Number`. Which header works?",[
    ["`static void total(Set<Number> s)`","A `Set<Float>` is not a `Set<Number>`.","Expecting sets to follow their elements"],
    ["`static void total(Set<? extends Number> s)`","`Float` is a child of `Number`."],
    ["`static void total(Set<?> s)`","It compiles for the call, but an element is only an `Object`, so reading it as a `Number` fails.","Losing the bound"],
    ["`static void total(Set<Double> s)`","`Float` is not `Double`.","Naming one fixed type"]],["The header must accept a `Float` set.","It must also give `Number` back."],"Only the upper-bounded wildcard does both.",A(195)),
   T("TF","gn-wil-q2","wildcard-extends","medium","BOUNDARY","`List<?> xs = new ArrayList<String>(); xs.add(null);` compiles.","True",["Which value belongs to every reference type?","Try it with a `String` instead."],"`null` is the one value every unknown type accepts.",A(196)),
   M("gn-wil-q3","wildcard-arg","medium","FLIP","`class Pouch<T> { T item; }` Inside a method with parameter `Pouch<?> p`, which line compiles?",[
    ["`p.item = \"x\";`","The unknown type may not be `String`.","Writing into an unknown type"],
    ["`String s = p.item;`","The item is only known to be an `Object`.","Assuming the unknown type"],
    ["`Object o = p.item;`","Every unknown type is an `Object`."],
    ["`p.item = new Object();`","An `Object` may not fit the unknown type.","Writing into an unknown type"]],["What is known about the item's type?","Which statements only read it?"],"Reading as `Object` is the safe direction.",A(197))
  ]
 },
 /* ---------------- 6 ---------------- */
 {id:"gn-containers",title:"Containers and their limits",studying:"generic classes that hold a map, and what erasure forbids inside them",why:"exam programs wrap a map in a generic class and ask whether it compiles and what it prints",plain:"A generic class stores items; some things it can never do with its letter.",concepts:["generic-container","erasure-limits"],
  invariant:"Inside a generic class the compiler knows about a type variable only what its bound says, and the running program knows nothing about it.",
  levers:["The type argument chosen at `new`","A key that was never stored, or stored twice","The bound on the stored type","A line that needs the type while running"],
  terms:[["generic class","a class declared with one or more type variables"],["`CharSequence`","an interface for readable text with `length()`; `String` implements it"],["map","an object that stores a value under a key"],["`HashMap`, `TreeMap`, `LinkedHashMap`","three classes that implement `Map`; their ordering belongs to a later topic"],["static field","one variable shared by the whole class"],["unchecked","a cast or call that the compiler cannot verify; it only warns"]],
  diagnostic:M("gn-con-d","generic-container","easy",null,"A map has no entry for `\"zed\"`. What does `get(\"zed\")` return?",[
    ["An empty `String`","Nothing is invented for a missing key.","Inventing a default value"],
    ["`null`","A missing key gives `null`."],
    ["It throws","`get` does not throw for a missing key.","Expecting an exception"]],
    ["Is there a stored value?","Think of what a reference can hold when there is nothing."],"`get` returns `null` when the key is absent.",A(201)),
  core:[
   {t:"p",text:"A word book remembers in which position each new word was first noted, and adds up the letters of the different words. How can one generic class do that for any kind of text?"},
   {t:"p",text:"Think of a coat check with numbered tickets: you hand over a ticket and get the coat, or the attendant says there is none. A **map** works like that, from a key to a value. The analogy stops at one point: storing a second coat under a used ticket simply replaces the first."},
   {t:"p",text:"**Why a bound belongs here.** The book calls `length()` on what it stored. That call is only legal if every key type surely has it. So the class declares `<K extends CharSequence>`."},
   {t:"table",title:"Four map calls",head:["Call","Present key","Missing key"],rows:[["`get(k)`","the value","`null`"],["`getOrDefault(k, d)`","the value","`d`"],["`containsKey(k)`","`true`","`false`"],["`put(k, v)`","replaces the value","adds an entry"]]},
   {t:"co",kind:"notice",text:"A short program confirms every cell of that table. [assert:Tgenerics-216]"},
   {t:"ex",level:"foundation",title:"The word book",problem:"What does this print?",code:NOTEBOOK,lang:"java",asked:"Two lines.",idea:"Fill `K` with `String`, then follow each call through the map.",steps:["`new WordBook<>()` makes `K` equal to `String`.","The first `oak` stores position 1 and `cedar` stores position 2. The second `oak` is already a key, so nothing changes and `position(\"oak\")` is 1.","`letters()` visits each key once: `oak` has 3 letters and `cedar` has 5, so the sum is 8."],answer:"`1`, then `8`",mistake:"Counting `oak` twice in `letters()`. A map holds each key once.",asserts:A(202)},
   {t:"whatIf",base:"The word book prints `1` and `8`.",twists:[
    {change:"`main` declares `WordBook<Integer>`.",predict:"Compile or not?",answer:"It does not compile.",why:"`Integer` does not satisfy the bound `CharSequence`.",asserts:A(203)},
    {change:"The class header becomes `class WordBook<K>`.",predict:"Compile or not?",answer:"It does not compile.",why:"`word.length()` needs the bound. An unbounded `K` offers only the methods of `Object`.",asserts:A(204)},
    {change:"`main` also calls `book.position(\"elm\")` and prints it.",predict:"What prints for it?",answer:"It prints `0`.",why:"The key was never stored, so `getOrDefault` returns the second argument.",asserts:A(205)}
   ]},
   {t:"ex",level:"exam",title:"Replaced and missing",problem:"What are the four lines?",code:REGISTRY,lang:"java",asked:"Four lines.",idea:"Update the map in order, then answer each question from its state.",steps:["`add(12, \"Asha\")` and `add(15, \"Ben\")` create two entries.","`add(12, \"Chen\")` reuses key 12, so the size stays 2.","`find(12)` gives `Chen`.","`find(99)` gives `null`, and `has(99)` gives `false`."],answer:"`2`, `Chen`, `null`, `false`",mistake:"Counting three entries.",asserts:A(206)},
   {t:"p",text:"Now the other side of erasure. Inside a class `Box<T>`, the code cannot create a `new T()` or ask whether an object is a `T`. While the program runs, `T` has been removed, so there is nothing to create or test."},
   {t:"table",title:"What survives without the letter",head:["You write","Verdict","What to do instead"],rows:[["`new T()`","compilation error","pass the object in"],["`new T[3]`","compilation error","use a list"],["`o instanceof T`","compilation error","keep a `Class` object"],["`T.class`","compilation error","pass a `Class` object in"],["`static T shared;`","compilation error","use an instance field"],["`List<int>`","compilation error","`List<Integer>`"],["`o instanceof List<?>`","accepted","only the raw class is tested"]]},
   {t:"co",kind:"notice",text:"Every row of that table is compiled by itself. [assert:Tgenerics-207]"},
   {t:"ex",level:"exam",title:"One counter for every kind",problem:"What does this print?",code:TALLY,lang:"java",asked:"One line.",idea:"There is one class `Ticket` at run time, so one static field.",steps:["`new Ticket<String>()` increases `made` to 1.","`new Ticket<Integer>()` uses the same class, so `made` becomes 2.","The static field is read through the plain class name."],answer:"`2`",mistake:"Believing each type argument gets its own counter.",asserts:A(208)},
   {t:"contrast",title:"A list or an array of T",lang:"java",left:{label:"List",body:"Allowed.",code:"class Rack<T> {\n    java.util.List<T> make() {\n        return new java.util.ArrayList<T>();\n    }\n}"},right:{label:"Array",body:"Refused.",code:"class Rack<T> {\n    T[] make() {\n        return new T[3];\n    }\n}"},diff:"`ArrayList<T>` against `T[3]`.",rule:"An array needs its element class while running; a list does not.",asserts:A(209)},
   {t:"co",kind:"breaks",title:"When this breaks",text:"Casting an `Object[]` to `T[]` compiles with a warning, so it looks like a way round the rule. The array is still an `Object[]`, and handing it out as a `String[]` fails while running. [assert:Tgenerics-210]"},
   {t:"code",lang:"java",title:"The unchecked array",src:STASH,lines:[[5,"an unchecked cast, its warning hidden by the annotation: the object built is an `Object[]`"],[15,"prints `map` [assert:Tgenerics-210]"],[16,"the hidden cast to `String[]` throws `ClassCastException` [assert:Tgenerics-210]"]]}
  ],
  deep:[
   {t:"co",kind:"extra",title:"Extra, not asked in PYQs",text:"A generic class may not extend `Throwable`, and a `catch` clause may not name a type variable. Both would need the type while the program runs. [assert:Tgenerics-211]"},
   {t:"ex",level:"tricky",title:"Passing the class in",problem:"How can a generic method still check the type of an object?",code:"public class Main {\n    static <T> boolean isOne(Object o, Class<T> kind) {\n        return kind.isInstance(o);\n    }\n    public static void main(String[] args) {\n        System.out.println(isOne(\"pin\", String.class));\n        System.out.println(isOne(\"pin\", Integer.class));\n    }\n}",lang:"java",asked:"The two lines.",idea:"A `Class` object is an ordinary value, so it survives erasure.",steps:["`String.class` is handed in, and `isInstance` asks the object whether it is a `String`.","The text `pin` is a `String`, so the first answer is `true`.","It is not an `Integer`, so the second is `false`."],answer:"`true`, then `false`",mistake:"Writing `o instanceof T`, which is refused.",asserts:A(212)}
  ],
  remember:["A generic class reads like ordinary code once `T` is filled in.","A missing key: `containsKey` is `false`, `get` is `null`.","No `new T()`, `new T[]`, `instanceof T` or static `T`.","All type arguments share one class and its static fields."],
  teachBack:{prompt:"Why is `new T()` refused?",model:"The running program no longer knows what `T` was, so it would not know which class to create."},
  quiz:[
   T("NUM","gn-con-q1","generic-container","medium","BOUNDARY","`Map<String, Integer> m = new HashMap<>(); m.put(\"a\", 1); m.put(\"a\", 2); m.put(\"b\", 3);` What is `m.size()`?",2,["How many different keys are there?","A repeated key replaces its value."],"Two distinct keys give size 2.",A(213)),
   M("gn-con-q2","erasure-limits","medium",null,"Inside `class Kit<T>`, which line compiles?",[
    ["`T one = new T();`","The class to create is unknown while running.","Creating an erased type"],
    ["`boolean b = x instanceof T;`","There is no `T` to test against.","Testing an erased type"],
    ["`java.util.List<T> items = new java.util.ArrayList<>();`","A list of `T` needs no run-time type."],
    ["`T[] a = new T[2];`","Array creation needs the element class.","Creating an erased array"]],["Which lines need `T` while running?","A list stores references only."],"Only the list is allowed.",A(214)),
   T("TF","gn-con-q3","erasure-limits","medium","FLIP","`o instanceof java.util.List<?>` compiles for a variable `Object o`.","True",["Which part of the type is tested?","An unbounded wildcard asks nothing about the argument."],"The unbounded wildcard form tests only the raw class.",A(215))
  ]
 }
 ],
 practice:[
  M("gn-p1","type-param-scope","easy",null,"Which class compiles?",[
    ["`class C<T> { static T last; }`","A `static` field cannot use the class's letter.","Using the class letter in a static member"],
    ["`class A { <T> T same(T x) { return x; } }`","The method declares `T` itself."],
    ["`class B { T same(T x) { return x; } }`","Nothing declares `T`.","Using a letter without declaring it"]],
    ["Find the angle brackets in each class.","A `static` member cannot use a class letter."],"Only one class declares its letter where it is used.",A(241)),
  M("gn-p2","type-param-scope","medium","REVERSE","A method body is `return a.compareTo(b) >= 0 ? a : b;`. Which header makes it compile?",[
    ["`static <C> C top(C a, C b)`","An unbounded `C` has no `compareTo`.","Forgetting the bound"],
    ["`static C top(C a, C b)`","`C` is never declared.","Using a letter without declaring it"],
    ["`static <C extends Comparable<C>> C top(C a, C b)`","The bound supplies `compareTo`."]],
    ["Which method is called on `a`?","Which interface declares it?"],"The letter needs the bound that declares `compareTo`.",A(242)),
  M("gn-p3","erase-bound","easy","REP-SHIFT","What is the erased form of `<T extends Exception> T wrap(T cause, int code)`?",[
    ["`Exception wrap(Exception cause, int code)`","`T` becomes its bound and `int` stays."],
    ["`Object wrap(Object cause, int code)`","The bound is ignored here.","Ignoring the bound"],
    ["`Exception wrap(Exception cause, Exception code)`","`int` was never a letter.","Replacing a non-generic type"],
    ["`T wrap(T cause, int code)`","No letter survives.","Thinking the letter survives"]],
    ["Replace the letter only.","Which types contain no letter?"],"Only `T` changes, and it changes to `Exception`.",A(243)),
  M("gn-p4","erase-nested","medium","BOUNDARY","What is the erased form of `<T extends Number> void all(java.util.Map<String, java.util.List<T>> m)`?",[
    ["`void all(java.util.Map m)`","Everything between the outer brackets disappears."],
    ["`void all(java.util.Map<String, java.util.List> m)`","No brackets survive at any depth.","Keeping outer brackets"],
    ["`void all(java.util.Map<String, Number> m)`","The bound is never written inside brackets after erasure.","Pushing the bound inside brackets"],
    ["`void all(Number m)`","The parameter is a map, not a number.","Replacing the whole type by the bound"]],
    ["What is the outermost type name?","What happens to everything inside its brackets?"],"A parameterised type becomes its raw type, however deep the nesting.",A(244)),
  M("gn-p5","wildcard-extends","medium","FLIP","Inside `static void use(java.util.List<? extends Number> x)`, which statement is rejected?",[
    ["`Number n = x.get(0);`","Reading as the bound is safe.","Refusing a safe read"],
    ["`int s = x.size();`","`size` does not involve the element type.","Refusing every call"],
    ["`x.add(Integer.valueOf(1));`","The unknown type may not be `Integer`."],
    ["`x.add(null);`","`null` fits every reference type.","Refusing even `null`"]],
    ["Which statement puts a value in?","Is that value `null`?"],"Adding a real value to an `extends` list is refused.",A(245)),
  M("gn-p6","wildcard-extends","hard","REVERSE","`static void show(java.util.List<? extends CharSequence> x)` Which argument types are accepted?",[
    ["`java.util.List<String>`","`String` is a `CharSequence`."],
    ["`java.util.List<StringBuilder>`","`StringBuilder` is a `CharSequence`."],
    ["`java.util.List<Object>`","`Object` is a parent of the bound, not a child.","Reading `extends` backwards"],
    ["`java.util.List<Integer>`","An `Integer` is not a `CharSequence`.","Ignoring the bound"]],
    ["Check each element type against the bound.","`extends` means the bound itself or a child."],"Accepted element types are `CharSequence` and its children.",A(246)),
  M("gn-p7","name-clash","hard","FLIP","A class has `void f(java.util.List<String> a)`. Which second method can be added without a clash?",[
    ["`int f(java.util.List<Integer> b)`","Erases to `f(List)`; the return type is not compared.","Counting the return type"],
    ["`<T> void f(java.util.List<T> b)`","Erases to `f(List)` as well.","Counting the generic marker as a difference"],
    ["`void f(java.util.Set<Integer> b)`","Erases to `f(Set)`, a different signature."],
    ["`void f(java.util.List<? extends Number> b)`","A wildcard is removed too.","Thinking a wildcard survives"]],
    ["Erase every candidate.","The outer type name is what remains."],"Only a different raw type avoids the clash.",A(247)),
  M("gn-p8","wildcard-arg","hard","REVERSE","`class Tank<T extends Number> { boolean bigger(/* TYPE */ other) { return true; } }` The call `a.bigger(b)` has `Tank<Integer> a` and `Tank<Long> b`. Which parameter types work?",[
    ["`Tank<?>`","Any tank is accepted."],
    ["`Tank<? extends Number>`","`Long` is under `Number`."],
    ["`Tank<T>`","For `a`, `T` is `Integer`, and `b` holds `Long`.","Demanding the same type argument"],
    ["`Tank<Number>`","A `Tank<Long>` is not a `Tank<Number>`.","Expecting generics to follow the elements"]],
    ["Which type argument does `b` have?","Which choices allow a different one?"],"Both wildcard forms accept a tank of any allowed type.",A(248)),
  T("SA","gn-p9","generic-container","medium","BOUNDARY","Type the printed text.\n"+J(`import java.util.*;
class Pantry<T> {
    private final Map<String, T> items = new HashMap<>();
    void put(String k, T v) { items.put(k, v); }
    String probe(String k) {
        return items.get(k) + " " + items.containsKey(k);
    }
}
public class Main {
    public static void main(String[] args) {
        Pantry<Integer> p = new Pantry<>();
        p.put("rice", 2);
        System.out.println(p.probe("salt"));
    }
}`),"null false",["Was `salt` ever stored?","What do the two calls return for a missing key?"],"A missing key gives `null` from `get` and `false` from `containsKey`.",A(249)),
  M("gn-p10","erasure-limits","medium",null,"Inside `static <T> void f(Object o)`, which line compiles?",[
    ["`boolean b = o instanceof T;`","There is no `T` to test while running.","Testing an erased type"],
    ["`T t = new T();`","The class to create is unknown.","Creating an erased type"],
    ["`T t = (T) o;`","The cast is accepted with an unchecked warning."],
    ["`Class<?> c = T.class;`","A type variable has no `.class`.","Asking a letter for its class"]],
    ["Which line needs the type while running?","One line compiles but is not checked."],"A cast to a type variable compiles; the compiler cannot verify it.",A(250)),
  T("NUM","gn-p11","erasure-limits","hard","BOUNDARY","What number is printed?\n"+J(`class Badge<T> {
    static int issued;
    int own;
    Badge() {
        issued++;
        own++;
    }
}
public class Main {
    public static void main(String[] args) {
        new Badge<String>();
        new Badge<Long>();
        Badge<Double> b = new Badge<>();
        System.out.println(Badge.issued * 10 + b.own);
    }
}`),31,["Which variable is shared by all objects?","Each object has its own `own`."],"The static field is shared by every type argument and reaches 3; the instance field is 1, so the output is 31.",A(251)),
  T("TF","gn-p12","erasure-limits","medium","FLIP","`new java.util.ArrayList<Number>().getClass() == new java.util.LinkedList<Number>().getClass()` is `true`.","False",["Erasure removes type arguments only.","Are these two the same class?"],"The type arguments match, but `ArrayList` and `LinkedList` are different classes.",A(252)),
  M("gn-p13","invariance","medium","FLIP","`static void drain(java.util.List<Object> x)` Which call compiles?",[
    ["`drain(new java.util.ArrayList<String>());`","A `List<String>` is not a `List<Object>`.","Treating `Object` as matching all lists"],
    ["`drain(new java.util.ArrayList<Object>());`","The type argument matches exactly."],
    ["`drain(new String[0]);`","An array is not a list.","Mixing lists and arrays"]],
    ["Which argument is exactly the declared type?","Lists do not follow their element types."],"Only the exact type argument is accepted.",A(253)),
  M("gn-p14","array-covariance","hard","REP-SHIFT","A stack variable of type `Object[]` points at a heap object of class `Long[]`. What happens when `\"x\"` is stored in element 0?",[
    ["Compilation error","The compiler sees a `String` entering an `Object[]`, which is legal.","Expecting the compiler to catch it"],
    ["`ArrayStoreException`","The heap object accepts only `Long` values."],
    ["The element becomes `\"x\"`","The array class forbids it.","Forgetting the run-time check"]],
    ["Which type does the compiler see?","Which class does the object have?"],"The compiler checks the static type; the array object checks the store.",A(254))
 ],
 remember:{
  facts:["A letter is declared by angle brackets after a class name or before a return type.","Erasure: no bound gives `Object`; a bound gives the first bound; brackets after a type name disappear.","Two methods in one class clash when their erased parameter lists match.","Arrays are covariant and check stores while running; lists are invariant and are checked by the compiler.","A wildcard accepts an unknown type: read through the bound, add nothing but `null` to `?` and `? extends`."],
  traps:[
   {text:"Wrong: \"erasure always gives `Object`\". Right: a bounded letter becomes its first bound.",cause:"Ignoring the bound"},
   {text:"Wrong: \"the erased parameter is `List<Number>`\". Right: it is the plain `List`.",cause:"Pushing the bound inside brackets"},
   {text:"Wrong: \"a `List<Owl>` is a `List<Bird>`\". Right: the two are unrelated.",cause:"Expecting lists to follow their elements"},
   {text:"Wrong: \"different return types avoid a clash\". Right: only the erased parameters count.",cause:"Counting the return type"},
   {text:"Wrong: \"an `Owl[]` check depends on what is inside\". Right: only the written type of the argument is checked.",cause:"Looking at the contents"},
   {text:"Wrong: \"`<?>` can declare a type parameter\". Right: `?` appears only inside a type's brackets.",cause:"Using a wildcard as a declaration"}],
  formulas:[
   {tex:"`<T> ... T` erases to `Object`",means:"an unbounded letter holds anything",when:"no `extends` after the letter",breaksWhen:"the letter has a bound: use the bound",asserts:A(123)},
   {tex:"`<T extends B & C>` erases to `B`",means:"the first bound wins",when:"one or more bounds",breaksWhen:"you swap the order of the bounds: the erasure changes",asserts:A(130)},
   {tex:"`G<anything>` erases to `G`",means:"type arguments are removed",when:"any parameterised type in a signature",breaksWhen:"a lone letter is not in brackets: it is replaced, not removed",asserts:A(127)},
   {tex:"same name + same erased parameters = clash",means:"compilation error",when:"two methods of one class",breaksWhen:"a child method overrides a generic parent method: a bridge method joins them",asserts:A(147)},
   {tex:"`Sub[]` fits `Super[]`",means:"arrays are covariant",when:"reference element types",breaksWhen:"a different `Super` object is stored: `ArrayStoreException`",asserts:A(165)},
   {tex:"`G<Sub>` does not fit `G<Super>`",means:"generic types are invariant",when:"exact type arguments",breaksWhen:"the parameter is `G<? extends Super>` or uses a bounded letter",asserts:A(181)},
   {tex:"`? extends B`: get as `B`, add `null` only",means:"a safe source",when:"reading from an unknown list",breaksWhen:"you need to write an element back: name the type `<T>`",asserts:A(182)},
   {tex:"missing key: `get` gives `null`",means:"nothing is thrown",when:"any `Map`",breaksWhen:"you call a method on the result without testing for `null`",asserts:A(249)}],
  cues:[["class after type erasure","write the bound beside each letter, then strip brackets"],["method is already defined","erase every parameter list and compare"],["choose the function header","write the static type of every argument at the call"],["`Interface[]` argument","find a header whose element type is the interface"],["list of a child type","look for `? extends` or a bounded letter"],["generic class with a map","substitute the type argument and trace the map"]],
  selector:[["`<T extends B>`","`<? extends B>` in a parameter","name the type when two places must share it, otherwise a wildcard is enough"],["array parameter","list parameter","arrays accept child arrays; lists need a wildcard or letter"],["`containsKey`","`get`","use `containsKey` to tell absent from stored `null`"]],
  examMoves:[["erased class","bound for each letter, drop brackets, then compare every method",60,"no `T` and ideally no `<` remain"],["name clash","erase each header and look for equal pairs",60,"the later line is the one rejected"],["header choice","test each header against every call",90,"each letter must be declared"],["generic class output","replace the letter and trace",60,"check the missing-key line"]],
  hooks:["Declare, then use.","Erase to the first bound.","Arrays bend, lists do not.","`extends` is for reading."]
 },
 methodCards:[
  {qType:"Class after type erasure",recipe:"Declared letters and their bounds, substitute, strip brackets, compare each method with each choice."},
  {qType:"Which line does not compile",recipe:"Erase every header; equal name and parameters in one class is the clash, reported on the later one."},
  {qType:"Which header fits",recipe:"Write each argument's static type; reject a header with an undeclared letter or an unmet bound; the body must also compile."},
  {qType:"Wildcard parameter of a generic class",recipe:"Check that the argument's type fits the parameter and that the type argument respects the class bound."},
  {qType:"Output of a generic container",recipe:"Substitute the type argument, run each map call in order, watch for repeated and missing keys."},
  {qType:"Array stored through a parent type",recipe:"Compile check uses the variable's type; the store check uses the array object's class."}
 ],
 flash:[
  {front:"What does an unbounded `T` erase to?",back:"`Object`.",kind:"idea"},
  {front:"What does `<T extends Number>` `T` erase to?",back:"`Number`.",kind:"idea"},
  {front:"What does `List<T>` erase to?",back:"The raw `List`.",kind:"idea"},
  {front:"Two bounds `B & C`: which is used?",back:"The first one, `B`.",kind:"idea"},
  {front:"First move for an erased-class question?",back:"Write the bound beside every declared letter.",kind:"move"},
  {front:"Do return types separate two methods with equal erased parameters?",back:"No, it is still a clash.",kind:"idea"},
  {front:"Is `Integer[]` a `Number[]`?",back:"Yes. A wrong store throws `ArrayStoreException`.",kind:"idea"},
  {front:"Is `List<Integer>` a `List<Number>`?",back:"No, lists are invariant.",kind:"idea"},
  {front:"A header uses `T` with no declaration. What happens?",back:"Compilation error: the symbol `T` is not found.",kind:"breaks"},
  {front:"What may you add to a `List<? extends B>`?",back:"Only `null`.",kind:"idea"},
  {front:"Wording: \"takes a list of a class and of its child\". First move?",back:"Look for `? extends` or a bounded letter.",kind:"move"},
  {front:"With `class Label<S extends CharSequence>` and a parameter `Label<?> other`, what may you do with `other.text()`?",back:"Read it as a `CharSequence`. The class bound still applies to the unknown type.",kind:"idea"},
  {front:"When does `static` conflict with a class letter?",back:"A static member can never use it.",kind:"idea"},
  {front:"`new T()` inside a generic class?",back:"Refused: `T` is erased.",kind:"breaks"},
  {front:"How many copies of a static field for `Box<String>` and `Box<Long>`?",back:"One.",kind:"idea"}
 ],
 test:[
  M("gn-t1","erase-bound","medium","REVERSE","A method erases to `Number pick(Number a, Number b)`. Which declaration produces it?",[
    ["`<T> T pick(T a, T b)`","Without a bound this erases to `Object`.","Ignoring the bound"],
    ["`<T extends Number> T pick(T a, T b)`","Each `T` becomes `Number`."],
    ["`<T extends Integer> T pick(T a, T b)`","This erases to `Integer`.","Using a child of the bound"]],
    ["Which bound gives `Number`?","Every `T` is replaced by the same type."],"The bound must be `Number` itself.",A(261)),
  M("gn-t2","erase-nested","medium","REP-SHIFT","`javap -s` shows `([Ljava/lang/Object;Ljava/util/Set;)V`. Which declaration fits?",[
    ["`<E> void m(E[] a, java.util.Set<E> s)`","An object array and a plain set, returning nothing."],
    ["`<E> void m(E a, java.util.Set<E> s)`","The first parameter would be a single `Object`, without `[`.","Missing the array marker"],
    ["`<E extends Number> void m(E[] a, java.util.Set<E> s)`","The array would be `Number[]`.","Ignoring the bound"]],
    ["`[` marks an array.","`V` means no return value."],"The descriptor lists `Object[]`, `Set`, and `void`.",A(262)),
  M("gn-t3","name-clash","medium",null,"Which pair of methods can **not** be declared in one class?",[
    ["`<T extends Number> void a(T x)` and `void a(String s)`","`Number` and `String` differ.","Seeing a clash between different erasures"],
    ["`void b(int n)` and `<T> void b(T x)`","`int` and `Object` differ.","Treating a primitive as erased"],
    ["`<T> void c(T[] x)` and `void c(Object[] y)`","Both erase to `c(Object[])`."],
    ["`<T> void d(T x)` and `void d(Object x, int n)`","The parameter counts differ.","Ignoring the number of parameters"]],
    ["Erase each pair.","Look for identical parameter lists."],"Equal erased parameter lists are rejected.",A(263)),
  T("SA","gn-t4","array-covariance","medium","BOUNDARY","Type the simple name of the exception thrown.\n"+J(`public class Main {
    public static void main(String[] args) {
        CharSequence[] parts = new String[1];
        parts[0] = new StringBuilder("up");
        System.out.println(parts[0]);
    }
}`),"ArrayStoreException",["What class is the array object?","Is a `StringBuilder` a `String`?"],"The object is a `String[]`, so a `StringBuilder` is refused while running.",A(264)),
  M("gn-t5","invariance","medium","REVERSE","Which header accepts **both** a `List<Thread>` and a `List<Runnable>`?",[
    ["`static void run(java.util.List<Runnable> x)`","A `List<Thread>` is not a `List<Runnable>`.","Expecting lists to follow their elements"],
    ["`static <T extends Runnable> void run(java.util.List<T> x)`","`T` can be `Thread` or `Runnable`."],
    ["`static void run(java.util.List<Object> x)`","Neither list is a `List<Object>`.","Treating `Object` as matching all lists"],
    ["`static void run(java.util.List<Thread> x)`","The second list is rejected.","Naming one fixed type"]],
    ["`Thread` implements `Runnable`.","Which header lets the element type vary?"],"A bounded letter adapts to each call.",A(265)),
  M("gn-t6","wildcard-extends","hard","FLIP","A parameter changes from `java.util.List<Number> x` to `java.util.List<? extends Number> x`. Which statement stops compiling?",[
    ["`x.add(3);`","The unknown type may not accept an `Integer`."],
    ["`Number n = x.get(0);`","Reading as `Number` still works.","Refusing a safe read"],
    ["`x.remove(0);`","Removing by position needs no element type.","Refusing every change"],
    ["`int s = x.size();`","The size does not depend on the element type.","Refusing every call"]],
    ["Which statement supplies a new element?","Think of a `List<Double>` argument."],"Only adding a value becomes illegal.",A(266)),
  M("gn-t7","wildcard-arg","hard",null,"`class Slot<K extends CharSequence> { K key; int len(Slot<?> o) { return o.key.length(); } }` Which is true?",[
    ["It compiles: `o.key` can be used as a `CharSequence`","The class bound applies to the unknown type."],
    ["It fails: an unknown type has no `length()`","The declared bound is still known.","Losing the class bound"],
    ["It fails: `?` is not allowed on a bounded class","A wildcard is allowed.","Thinking bounds forbid wildcards"]],
    ["What does the class promise about every `K`?","Does the wildcard remove that promise?"],"The compiler keeps the bound for the captured type.",A(267)),
  M("gn-t8","erasure-limits","medium","FLIP","`class Rack<T>` needs a field. Which declaration is rejected?",[
    ["`T single;`","An instance field of the letter is fine.","Refusing every use of the letter"],
    ["`java.util.List<T> many;`","A list of `T` is fine.","Refusing every use of the letter"],
    ["`static T shared;`","A static field cannot use the class's letter."],
    ["`static int count;`","A static field with an ordinary type is fine.","Refusing every static field"]],
    ["Which field is shared by all racks?","Does it use the letter?"],"Only the static field that uses `T` is refused.",A(268))
 ],
 checklist:["I can find where each type variable is declared","I can erase a class, including bounds, lists and arrays","I can spot a name clash without compiling","I can say whether an array or list argument is accepted","I can use `?` and `? extends` and say what may be read or added","I can trace a generic class that wraps a map","I can name what erasure forbids"],
 cheat:{
  methods:["Erasure: first bound or `Object`; strip every pair of brackets.","Clash: equal name and erased parameters.","Header choice: declared letter, bound met, body legal.","Containers: substitute `T`, trace the map."],
  traps:["`List<T>` erases to raw `List`.","Return types do not stop a clash.","A `List<Child>` is not a `List<Parent>`.","The compiler never looks inside an array argument.","`<?>` cannot declare a method's type."]
 }
});
})();
