/* Topic: streams-lambdas (Week 8). All teaching text is [ADDED]; every program is fresh (no past-question code).
 * Programs shown here are compiled and run by tests/assertions_streams_lambdas.py, which reads them from this file. */
(function(){
function A(){return [].slice.call(arguments).map(function(n){return "Tstreams_lambdas-"+n})}
function J(src){return "```java\n"+src+"\n```"}
/* choice question: rows are [choice, why, cause]; a row without a cause is correct */
function M(id,concept,diff,twist,stem,rows,hints,explain,asserts){
  var key=[],notes={},o={id:id,concept:concept,diff:diff,stem:stem,hints:hints,explain:explain,tag:"[ADDED]"};
  /* the choices are stored in an order that depends on the id, so the stored keys are spread over the letters */
  var turn=id.split("").reduce(function(a,c){return a+c.charCodeAt(0)},0)%rows.length;rows=rows.slice(turn).concat(rows.slice(0,turn));
  rows.forEach(function(r,i){var L="ABCDE"[i];notes[L]={why:r[1]};if(r[2])notes[L].cause=r[2];else key.push(L)});
  o.type=key.length>1?"MSQ":"MCQ";o.key=key.length>1?key:key[0];o.options=rows.map(function(r){return r[0]});o.optionNotes=notes;
  if(twist)o.twist=twist;if(asserts)o.asserts=asserts;return o;
}
function T(type,id,concept,diff,twist,stem,key,hints,explain,asserts){
  var o={id:id,concept:concept,type:type,diff:diff,stem:stem,key:key,hints:hints,explain:explain,tag:"[ADDED]"};
  if(twist)o.twist=twist;if(asserts)o.asserts=asserts;return o;
}
/* Pipeline player. stages [[id,operation]], source [[item id,value]]; a step is
 * [moves,[from,to,label]|null,third metric [label,value],caption,line printed in this step|null].
 * A move is [item id,lane,value shown,dropped]. The first two metrics are counted from the picture. */
function PIPE(title,srcLabel,stages,source,outLabel,steps,asserts){
  var items=source.map(function(s){return {id:s[0],value:String(s[1]),at:"source"}}),lines=[];
  var frames=steps.map(function(st){
    var active=[];
    st[0].forEach(function(m){
      items=items.map(function(it){
        if(it.id!==m[0])return it;
        var n={id:it.id,value:m[2]!=null?String(m[2]):it.value,at:m[1]};if(m[3])n.dropped=true;return n;
      });
      active.push(m[0],m[1]);
    });
    if(st[4]!=null){lines=lines.concat([String(st[4])]);active.push("line"+(lines.length-1))}
    var pulled=items.filter(function(it){return it.at!=="source"}).length;
    var f={canvas:{kind:"pipeline",source:srcLabel,stages:stages.map(function(s){return {id:s[0],op:s[1]}}),output:outLabel,items:items.slice()},
      active:active,metrics:[{label:"Pulled",value:pulled},{label:"Lines printed",value:lines.length},{label:st[2][0],value:st[2][1]}],caption:st[3],
      sync:{kind:"queue",title:"Printed so far",items:lines.map(function(l,i){return {id:"line"+i,value:l}})}};
    if(st[1])f.actionEdge={from:st[1][0],to:st[1][1],label:st[1][2]};
    return f;
  });
  if(asserts)frames[frames.length-1].asserts=asserts;
  return {t:"player",title:title,frames:frames};
}

/* ================= programs ================= */
var RULES=`interface Check {
    boolean accept(int grams);
}
public class Main {
    static int tally(int[] load, Check rule) {
        int hits = 0;
        for (int g : load) {
            if (rule.accept(g)) hits++;
        }
        return hits;
    }
    public static void main(String[] args) {
        int[] load = {250, 900, 40, 610};
        System.out.println(tally(load, g -> g > 500));
        System.out.println(tally(load, g -> g < 100));
    }
}`;
var LATER=`interface Greeter {
    String greet(String name);
}
public class Main {
    public static void main(String[] args) {
        Greeter g = name -> {
            System.out.println("building");
            return "hi " + name;
        };
        System.out.println("ready");
        System.out.println(g.greet("Ira"));
    }
}`;
var SHAPES=`import java.util.function.*;
public class Main {
    public static void main(String[] args) {
        Supplier<String> pick = () -> "mint";
        Predicate<String> isLong = s -> s.length() > 4;
        Function<String, Integer> size = String::length;
        Consumer<String> shout = s -> System.out.println(s + "!");
        String herb = pick.get();
        System.out.println(isLong.test(herb));
        System.out.println(size.apply(herb) * 10);
        shout.accept(herb);
    }
}`;
var FIRST=`interface Wanted<T> {
    boolean matches(T item);
}
public class Main {
    static <T> T firstOf(T[] items, Wanted<T> rule) {
        for (T item : items) {
            if (rule.matches(item)) return item;
        }
        return null;
    }
    public static void main(String[] args) {
        String[] fruit = {"fig", "kiwi", "banana"};
        Integer[] sizes = {3, 18, 7};
        System.out.println(firstOf(fruit, f -> f.length() == 4));
        System.out.println(firstOf(sizes, n -> n > 5) + 1);
        System.out.println(firstOf(sizes, n -> n > 50));
    }
}`;

var BELT=`import java.util.*;
public class Main {
    public static void main(String[] args) {
        List<Integer> bags = List.of(7, 4, 9, 6, 2, 8);
        bags.stream()
            .filter(n -> {
                System.out.println("test " + n);
                return n % 2 == 0;
            })
            .map(n -> n * 10)
            .limit(2)
            .forEach(n -> System.out.println("packed " + n));
        System.out.println("done");
    }
}`;
var IDLE=`import java.util.stream.*;
public class Main {
    public static void main(String[] args) {
        Stream<String> plan = Stream.of("oat", "rye")
            .map(g -> {
                System.out.println("milling " + g);
                return g + " flour";
            });
        System.out.println("plan made");
        plan.forEach(System.out::println);
    }
}`;
var LAPS=`import java.util.*;
public class Main {
    public static void main(String[] args) {
        List<Integer> laps = List.of(52, 71, 48, 66, 59, 80);
        laps.stream()
            .filter(t -> t < 70)
            .skip(2)
            .map(t -> "lap " + t)
            .forEach(System.out::println);
    }
}`;
var READINGS=`import java.util.*;
public class Main {
    public static void main(String[] args) {
        List<Integer> readings = List.of(12, 30, 45);
        readings.stream()
                .filter(n -> n > 20)
                .map(n -> n + "C")
                .forEach(System.out::println);
    }
}`;
var WINDOW=`import java.util.stream.*;
public class Main {
    public static void main(String[] args) {
        Stream.of("p", "q", "r", "s", "t")
              .skip(1)
              .limit(2)
              .forEach(System.out::print);
        System.out.println();
        Stream.of("p", "q", "r", "s", "t")
              .limit(2)
              .skip(1)
              .forEach(System.out::print);
        System.out.println();
    }
}`;
var TWICE=`import java.util.stream.*;
public class Main {
    public static void main(String[] args) {
        Stream<String> keys = Stream.of("do", "re", "mi");
        long total = keys.count();
        System.out.println(total);
        keys.forEach(System.out::println);
    }
}`;
var SKIPPED=`import java.util.*;
public class Main {
    public static void main(String[] args) {
        long n = List.of("x", "y", "z").stream()
            .peek(s -> System.out.println("saw " + s))
            .count();
        System.out.println(n);
    }
}`;

var VAN=`import java.util.*;
class Parcel {
    String city;
    int kg;
    Parcel(String city, int kg) {
        this.city = city;
        this.kg = kg;
    }
}
public class Main {
    public static void main(String[] args) {
        List<Parcel> van = List.of(new Parcel("Pune", 4), new Parcel("Agra", 11),
                new Parcel("Surat", 7), new Parcel("Kochi", 15));
        van.stream()
           .filter(p -> p.kg > 5)
           .map(p -> p.city)
           .filter(c -> c.length() > 4)
           .forEach(System.out::println);
    }
}`;
var FLAGS=`import java.util.*;
public class Main {
    public static void main(String[] args) {
        List<Integer> temps = List.of(18, 31, 25);
        temps.stream()
             .map(t -> t > 24)
             .forEach(System.out::println);
    }
}`;
var DOUBLED=`import java.util.*;
public class Main {
    public static void main(String[] args) {
        List<Integer> stock = List.of(6, 14, 3, 21);
        stock.stream()
             .map(n -> n * 2)
             .filter(n -> n > 20)
             .forEach(n -> System.out.print("[" + n + "]"));
        System.out.println();
        stock.stream()
             .filter(n -> n > 20)
             .map(n -> n * 2)
             .forEach(n -> System.out.print("[" + n + "]"));
        System.out.println();
    }
}`;

var STEPS=`import java.util.stream.*;
public class Main {
    public static void main(String[] args) {
        Stream.iterate(2, n -> n + 5)
              .filter(n -> n % 2 == 0)
              .limit(3)
              .forEach(System.out::println);
    }
}`;
var BOUNDED=`import java.util.stream.*;
public class Main {
    public static void main(String[] args) {
        Stream.iterate(1, n -> n < 40, n -> n * 3)
              .forEach(n -> System.out.print(n + ";"));
        System.out.println();
        System.out.println(Stream.iterate(10, n -> n > 0, n -> n - 4).count());
    }
}`;
var NEG=`import java.util.stream.*;
public class Main {
    public static void main(String[] args) {
        Stream.iterate(7, n -> n - 3)
              .limit(5)
              .filter(n -> n % 2 == 1)
              .forEach(n -> System.out.print(n + "|"));
        System.out.println();
        Stream.iterate(7, n -> n - 3)
              .limit(5)
              .filter(n -> n % 2 != 0)
              .forEach(n -> System.out.print(n + "|"));
        System.out.println();
    }
}`;
var WRAPS=`import java.util.stream.*;
public class Main {
    public static void main(String[] args) {
        Stream.iterate(1, n -> n + 1_000_000)
              .filter(n -> n < 2_000_002)
              .limit(4)
              .forEach(System.out::println);
    }
}`;

var GATES=`import java.util.*;
public class Main {
    public static void main(String[] args) {
        List<Integer> row = List.of(4, 6, 9, 2, 11, 8);
        System.out.print("filter:");
        row.stream().filter(n -> n % 2 == 0).forEach(n -> System.out.print(" " + n));
        System.out.println();
        System.out.print("takeWhile:");
        row.stream().takeWhile(n -> n % 2 == 0).forEach(n -> System.out.print(" " + n));
        System.out.println();
        System.out.print("dropWhile:");
        row.stream().dropWhile(n -> n % 2 == 0).forEach(n -> System.out.print(" " + n));
        System.out.println();
    }
}`;
var POWERS=`import java.util.stream.*;
public class Main {
    public static void main(String[] args) {
        long small = Stream.iterate(1, n -> n * 2)
                           .takeWhile(n -> n < 50)
                           .count();
        System.out.println(small);
        Stream.iterate(1, n -> n * 2)
              .dropWhile(n -> n < 50)
              .limit(3)
              .forEach(System.out::println);
    }
}`;
var HEAT=`import java.util.stream.*;
public class Main {
    public static void main(String[] args) {
        Stream.of(41, 38, 29, 44, 27)
              .dropWhile(t -> t > 35)
              .takeWhile(t -> t < 45)
              .forEach(t -> System.out.print(t + "C "));
        System.out.println();
    }
}`;

var HERBS=`import java.util.*;
import java.util.stream.*;
public class Main {
    public static void main(String[] args) {
        String[] herbs = {"basil", "dill", "sage"};
        Arrays.stream(herbs)
              .map(String::toUpperCase)
              .forEach(System.out::println);
        Stream.of(herbs)
              .map(h -> h.toUpperCase())
              .forEach(h -> System.out.println(h));
        List.of("basil", "dill", "sage").stream()
              .map(h -> h.toUpperCase())
              .forEach(System.out::println);
    }
}`;
var RANKS=`import java.util.stream.*;
public class Main {
    static void show(Stream<Integer> s) {
        s.forEach(n -> System.out.print(n + " "));
        System.out.println();
    }
    public static void main(String[] args) {
        show(Stream.of(3, 6, 9, 12));
        show(Stream.iterate(3, n -> n + 3).limit(4));
        show(Stream.iterate(3, n -> n <= 12, n -> n + 3));
        show(Stream.iterate(1, n -> n + 1).map(n -> n * 3).takeWhile(n -> n <= 12));
    }
}`;
var LUCKY=`import java.util.stream.*;
public class Main {
    static void show(Stream<Integer> s) {
        s.forEach(n -> System.out.print(n + " "));
        System.out.println();
    }
    public static void main(String[] args) {
        show(Stream.of(2, 4, 7, 9).filter(n -> n < 5));
        show(Stream.of(2, 4, 7, 9).takeWhile(n -> n < 5));
        show(Stream.of(7, 2, 9, 4).filter(n -> n < 5));
        show(Stream.of(7, 2, 9, 4).takeWhile(n -> n < 5));
    }
}`;

/* ================= players ================= */
var P_BELT=PIPE("One element at a time","bags.stream()",[["f","filter: even"],["m","map: times 10"],["l","limit(2)"]],
  [["a",7],["b",4],["c",9],["d",6],["e",2],["g",8]],"forEach: print",[
  [[],null,["Limit slots left",2],"The pipeline is built. Only `forEach`, the last step, makes elements start to move.",null],
  [[["a","f"]],["source","f","pull 7"],["Limit slots left",2],"`filter` asks about `7` and prints its test line first.","test 7"],
  [[["a","f",null,true]],null,["Limit slots left",2],"`7` is odd, so it is dropped here. `map` never sees it.",null],
  [[["b","f"]],["source","f","pull 4"],["Limit slots left",2],"The next element is pulled only now. `filter` tests `4`.","test 4"],
  [[["b","m"]],["f","m","passes"],["Limit slots left",2],"`4` is even, so it travels on to `map`.",null],
  [[["b","l",40]],["m","l","now 40"],["Limit slots left",1],"`map` replaced `4` with `40`. `limit` lets it through and has one place left.",null],
  [[["b","out",40]],["l","out","print"],["Limit slots left",1],"`40` reaches `forEach` before `9` has even been looked at.","packed 40"],
  [[["c","f"]],["source","f","pull 9"],["Limit slots left",1],"`filter` tests `9`.","test 9"],
  [[["c","f",null,true]],null,["Limit slots left",1],"`9` is odd and is dropped.",null],
  [[["d","f"]],["source","f","pull 6"],["Limit slots left",1],"`filter` tests `6`.","test 6"],
  [[["d","m"]],["f","m","passes"],["Limit slots left",1],"`6` passes to `map`.",null],
  [[["d","l",60]],["m","l","now 60"],["Limit slots left",0],"`limit` lets `60` through. Its two places are now used.",null],
  [[["d","out",60]],["l","out","print"],["Limit slots left",0],"`60` is printed.","packed 60"],
  [[],null,["Limit slots left",0],"`limit` is full, so nothing more is pulled. `2` and `8` are never tested. Then `main` prints `done`.","done"]
],A(101));
var P_MAP=PIPE("filter keeps, map replaces","readings",[["f","filter: over 20"],["m","map: add C"]],
  [["a",12],["b",30],["c",45]],"forEach: print",[
  [[],null,["Items dropped",0],"Three readings are queued. `filter` can only keep or drop; `map` can only replace.",null],
  [[["a","f"]],["source","f","pull 12"],["Items dropped",0],"`filter` asks: is `12` over 20?",null],
  [[["a","f",null,true]],null,["Items dropped",1],"No. The element is gone, and its value was never changed.",null],
  [[["b","f"]],["source","f","pull 30"],["Items dropped",1],"`filter` asks about `30`.",null],
  [[["b","m"]],["f","m","same value"],["Items dropped",1],"Yes. The same `30` goes on, unchanged.",null],
  [[["b","out","30C"]],["m","out","new value"],["Items dropped",1],"`map` hands on a new value, the text `30C`, which is printed.","30C"],
  [[["c","f"]],["source","f","pull 45"],["Items dropped",1],"`filter` asks about `45`.",null],
  [[["c","m"]],["f","m","same value"],["Items dropped",1],"`45` passes, still a number.",null],
  [[["c","out","45C"]],["m","out","new value"],["Items dropped",1],"The number became text at `map`. Two lines come out of three elements.","45C"]
],A(130));
var P_ITER=PIPE("An endless source, a finite answer","iterate(2, add 5)",[["f","filter: even"],["l","limit(3)"]],
  [["a",2],["b",7],["c",12],["d",17],["e",22],["g","27, 32, 37 and on"]],"forEach: print",[
  [[],null,["Limit slots left",3],"`iterate` can make values for ever. It makes one only when the pipeline asks.",null],
  [[["a","f"]],["source","f","make 2"],["Limit slots left",3],"The seed `2` is the first element.",null],
  [[["a","out"]],["f","out","even"],["Limit slots left",2],"`2` passes, uses one place and is printed.","2"],
  [[["b","f",null,true]],["source","f","make 7"],["Limit slots left",2],"`7` is odd. It is dropped and does **not** use a place.",null],
  [[["c","f"]],["source","f","make 12"],["Limit slots left",2],"`12` is next.",null],
  [[["c","out"]],["f","out","even"],["Limit slots left",1],"`12` is printed.","12"],
  [[["d","f",null,true]],["source","f","make 17"],["Limit slots left",1],"`17` is odd and dropped.",null],
  [[["e","f"]],["source","f","make 22"],["Limit slots left",1],"`22` is next.",null],
  [[["e","out"]],["f","out","even"],["Limit slots left",0],"The third survivor is printed. `limit` is full, so the endless source is asked for nothing more.","22"]
],A(150));
var P_TAKE=PIPE("takeWhile: a gate that closes once","row.stream()",[["t","takeWhile: even"]],
  [["a",4],["b",6],["c",9],["d",2],["e",11],["g",8]],"forEach: print",[
  [[],null,["Gate","open"],"`takeWhile` starts with its gate open.",null],
  [[["a","t"]],["source","t","pull 4"],["Gate","open"],"`4` is tested: even.",null],
  [[["a","out"]],["t","out","passes"],["Gate","open"],"`4` is printed.","4"],
  [[["b","t"]],["source","t","pull 6"],["Gate","open"],"`6` is tested: even.",null],
  [[["b","out"]],["t","out","passes"],["Gate","open"],"`6` is printed.","6"],
  [[["c","t",null,true]],["source","t","pull 9"],["Gate","closed"],"`9` is the first failure. It is dropped and the gate closes for good. `2` and `8` are even, but are never pulled.",null]
],A(170));
var P_DROP=PIPE("dropWhile: a gate that opens once","row.stream()",[["d","dropWhile: even"]],
  [["a",4],["b",6],["c",9],["d",2],["e",11],["g",8]],"forEach: print",[
  [[],null,["Still testing","yes"],"`dropWhile` starts by throwing elements away.",null],
  [[["a","d",null,true]],["source","d","pull 4"],["Still testing","yes"],"`4` is even, so it is dropped.",null],
  [[["b","d",null,true]],["source","d","pull 6"],["Still testing","yes"],"`6` is even, so it is dropped.",null],
  [[["c","d"]],["source","d","pull 9"],["Still testing","no"],"`9` is the first failure. The dropping stops for good.",null],
  [[["c","out"]],["d","out","passes"],["Still testing","no"],"`9` itself is kept and printed.","9"],
  [[["d","out"]],["source","out","no test"],["Still testing","no"],"`2` is even, but nothing tests it any more.","2"],
  [[["e","out"]],["source","out","no test"],["Still testing","no"],"`11` goes straight through.","11"],
  [[["g","out"]],["source","out","no test"],["Still testing","no"],"`8` goes straight through too.","8"]
],A(171));

APP.registerTopic("streams-lambdas",{
 name:"Streams and Functional Interfaces",
 tagline:"Behaviour is handed over as a lambda; a stream feeds it one element at a time.",
 story:"A **stream** is a conveyor belt. You describe the stations first: keep some items, change others, stop after a few. Nothing moves until the last station asks for an item. Each station is a **lambda**, a small function you hand over. Most questions here ask you to follow items along the belt, one at a time.",
 mindmap:{center:"What reaches the end?",branches:[
  {t:"Functions",kids:["lambda","functional interface","method reference"]},
  {t:"Flow",kids:["lazy","one element at a time","single use"]},
  {t:"Change",kids:["filter keeps","map replaces","skip and limit"]},
  {t:"Sources",kids:["iterate","endless streams","overflow"]},
  {t:"Gates",kids:["takeWhile","dropWhile"]},
  {t:"Compare",kids:["same output?","values, order, count"]}]},
 connect:[
  ["lambdas","filter and map","each stream step receives a lambda that fits one functional interface"],
  ["laziness","iterate","an endless source is usable only because elements are made on demand"],
  ["limit","takeWhile","both can stop an endless stream, one by counting and one by testing"],
  ["filter","takeWhile","the same test gives different results because one of them stops for good"],
  ["all steps","equivalent pipelines","two pipelines are equal only if the same text comes out"]],
 roadmap:[["Hand over behaviour","sl-lambda"],["When a pipeline moves","sl-lazy"],["Keep or replace","sl-filtermap"],["Endless sources","sl-iterate"],["Gates that flip once","sl-while"],["Same output, other code","sl-equiv"]],
 prereqs:["r-run","r-class"],
 prereqCheck:[
  M("sl-pre-1","functional-iface","easy",null,"`interface Bell { void ring(); }` What must a class that says `implements Bell` do (if it is not `abstract`)?",[
    ["Give a `public` body for `ring()`","An interface method is a promise that the class must keep."],
    ["Nothing, `ring()` is inherited ready to use","`ring()` has no body to inherit.","Treating an abstract method as a default"],
    ["Declare a field called `ring`","Interfaces ask for methods here, not fields.","Confusing fields and methods"]],
    ["Does `ring()` have a body in the interface?","Who must supply the missing body?"],"A class that implements an interface supplies its method bodies.",A(180)),
  T("NUM","sl-pre-2","foreach-count","easy",null,"`int[] a = {3, 8, 1}; int s = 0; for (int x : a) { if (x > 2) s += x; }` What is `s`?",11,["Which elements are greater than 2?","Add only those."],"Only 3 and 8 are added, giving 11.",A(181)),
  T("NUM","sl-pre-3","pipeline-order","easy",null,"`List<String> l = new ArrayList<>(); l.add(\"a\"); l.add(\"b\"); l.add(\"a\");` What is `l.size()`?",3,["Does a list remove repeats?","Count the calls of `add`."],"A list keeps every added element, repeats included.",A(182))
 ],
 concepts:{
  "lambda-syntax":{name:"Writing a lambda",sub:"functional-interfaces",ease:1,repair:"A lambda is a method with its name and types left out. Put the parameters left of the arrow and the work right of it. A single expression is returned by itself, while a block in braces needs its own `return`."},
  "functional-iface":{name:"Functional interfaces",sub:"functional-interfaces",ease:2,repair:"The compiler must know which method the lambda fills. That works only when the target is an interface with exactly one abstract method. A class, even an abstract one, or an interface with two open methods leaves no single answer."},
  "pipeline-order":{name:"Order of steps",sub:"stream-pipelines",ease:2,repair:"Each step receives what the step before it hands on, not the original data. Write the values after every step in a new row. Changing the order of two steps can change which values a test sees."},
  "filter-vs-map":{name:"`filter` or `map`",sub:"stream-pipelines",ease:2,repair:"Ask what should come out of the step. If it should be the same element or nothing, that is `filter`. If it should be a different value, possibly of a different type, that is `map`, and every later step sees only the new value."},
  "foreach-count":{name:"Ending a pipeline",sub:"stream-pipelines",ease:1,repair:"A pipeline needs one last step that produces something real. `forEach` does an action for each element and returns nothing. `count` returns how many elements reached the end, as a `long`."},
  "iterate-limit":{name:"`iterate` and size control",sub:"stream-pipelines",ease:2,repair:"`iterate` makes the first value, then applies the function again and again. With two arguments it never stops on its own. Write the values in a row and strike out those the later steps reject, stopping when `limit` is full."},
  "equivalent":{name:"Equivalent pipelines",sub:"stream-pipelines",ease:2,repair:"Two pieces of code are equivalent here only if they print the same text and both finish. Work out the output of the given code first. Then compare each candidate on values, order, number of lines and whether it ends."},
  "lazy-once":{name:"Laziness and single use",sub:"stream-pipelines",ease:2,repair:"Middle steps only write down a plan. Elements start to flow when a final step is called, and each element goes as far as it can before the next one starts (except at `sorted()`, which must collect every element first). Once a final step has run, that stream object is used up."},
  "take-vs-filter":{name:"`takeWhile` against `filter`",sub:"takewhile-dropwhile",ease:2,repair:"`filter` judges every element on its own. `takeWhile` stops at the first element that fails and never looks further. On an endless stream that stop is what lets the program finish."},
  "take-drop":{name:"`dropWhile`",sub:"takewhile-dropwhile",ease:2,repair:"`dropWhile` throws elements away only from the front. The first element that fails the test is kept, and so is everything behind it. No later element is tested."}
 },
 sections:[
 /* ---------------- 1 ---------------- */
 {id:"sl-lambda",title:"Lambdas and functional interfaces",studying:"how to hand a piece of behaviour to a method",why:"every stream step takes a lambda, and one question type asks which declaration a lambda can fill",plain:"Sometimes the thing you want to pass in is not a value but a rule.",concepts:["lambda-syntax","functional-iface"],needs:["r-class"],
  invariant:"A lambda has no type of its own: it takes the type of the place it is written into, and that type must be an interface with exactly one abstract method.",
  levers:["Add a second abstract method to the interface","Turn the interface into an abstract class","Switch between an expression body and a block body","Change which functional interface receives the lambda"],
  terms:[["lambda","a short unnamed method body, written with an arrow: parameters on the left, work on the right"],["abstract method","a method declared without a body"],["functional interface","an interface with exactly one abstract method"],["target type","the type of the variable or parameter that receives the lambda"]],
  diagnostic:M("sl-lam-d","lambda-syntax","easy",null,"`interface Op { int run(int n); }` and `Op twice = n -> n + n;` What does `twice.run(6)` return?",[
    ["`12`","The parameter `n` is 6 and the expression after the arrow is returned."],
    ["`6`","The body adds `n` to itself.","Ignoring the body"],
    ["Nothing, because there is no `return`","An expression body returns its value by itself.","Demanding `return` everywhere"]],["What is `n` in this call?","What happens to the value after the arrow?"],"An expression body is the returned value.",A(104)),
  core:[
   {t:"p",text:"A courier has a list of parcel weights. Today the question is \"how many are heavy?\". Tomorrow it is \"how many are tiny?\". The loop is the same each time. Only the **rule** inside the `if` changes. Can we write the loop once and hand the rule in?"},
   {t:"p",text:"Think of a coffee grinder with a blade you can swap. The machine does the turning; you choose the blade. The analogy stops here: in Java the blade must fit an exact **shape**, which is one method with fixed parameter types and a fixed result type."},
   {t:"p",text:"**Why an interface?** The loop must call the rule, so the compiler needs to know the method's name, parameters and result. An interface states exactly that. Because the interface has only one method without a body, a short piece of code with an arrow can only mean \"the body of that method\"."},
   {t:"code",lang:"java",title:"One loop, two rules",src:RULES,lines:[[1,"`Check` describes the shape of a rule: an `int` goes in, a `boolean` comes out"],[8,"the loop calls the rule it was given"],[14,"the first rule; the program prints `2` [assert:Tstreams_lambdas-102]"],[15,"a different rule with the same loop; it prints `1` [assert:Tstreams_lambdas-102]"]]},
   {t:"co",kind:"def",title:"Functional interface",text:"A **functional interface** has exactly **one abstract method**. It may also have `default` and `static` methods, because those already have bodies. A lambda can be used wherever such an interface is expected."},
   {t:"table",title:"Ways to write a lambda for an interface method",head:["Form","When it is allowed"],rows:[["`g -> g > 500`","one parameter, one expression; its value is returned"],["`(a, b) -> a + b`","two or more parameters need brackets"],["`() -> 7`","no parameters need empty brackets"],["`g -> { int h = g * 2; return h > 9; }`","a block body; a value is returned only by `return`"],["`String::length`","a **method reference**: an existing method used as the body"]]},
   {t:"ex",level:"foundation",title:"When the body runs",problem:"What does this program print, and in which order?",code:LATER,lang:"java",asked:"The three printed lines.",idea:"Writing a lambda stores it. Only a call of the interface method runs it.",steps:["The assignment to `g` creates the function and runs none of its body.","The next statement prints `ready`.","`g.greet(\"Ira\")` now runs the body, which prints `building`.","The body returns `hi Ira`, and the outer `println` prints it."],answer:"`ready`, `building`, `hi Ira`",mistake:"Printing `building` first because the lambda is written first.",asserts:A(103)},
   {t:"whatIf",base:"The `Check` program prints `2` and then `1`.",twists:[
    {change:"`Check` gets a second method without a body: `boolean reject(int grams);`",predict:"What happens to the program?",answer:"It no longer compiles.",why:"With two abstract methods the interface is not functional, so neither arrow expression has a single method to fill.",asserts:A(105)},
    {change:"The second method is a `default` one: `default int limit() { return 0; }`",predict:"Does anything change?",answer:"It still compiles and prints `2` then `1`.",why:"A `default` method already has a body, so there is still exactly one abstract method.",asserts:A(106)},
    {change:"`Check` becomes `abstract class Check { abstract boolean accept(int grams); }`",predict:"Can the lambdas still be passed in?",answer:"No, it does not compile.",why:"A lambda can only fill an interface. A class is never a target, even with one abstract method.",asserts:A(107)}
   ]},
   {t:"p",text:"You rarely need to declare the interface yourself. The package `java.util.function` already has the common shapes. Streams use them, so learn what goes in and what comes out."},
   {t:"table",title:"Library shapes you will meet",head:["Interface","Its one method","In, then out","Used by"],rows:[["`Predicate<T>`","`test`","a `T`, then `boolean`","`filter`, `takeWhile`, `dropWhile`"],["`Function<T,R>`","`apply`","a `T`, then an `R`","`map`"],["`Consumer<T>`","`accept`","a `T`, then nothing","`forEach`"],["`Supplier<T>`","`get`","nothing, then a `T`","code that makes values"],["`UnaryOperator<T>`","`apply`","a `T`, then a `T`","`iterate`"]]},
   {t:"ex",level:"exam",title:"Four shapes in one program",problem:"What are the three lines?",code:SHAPES,lang:"java",asked:"The printed lines.",idea:"For each variable ask what goes in and what comes out, then follow the calls.",steps:["`pick.get()` takes nothing and gives `mint`, so `herb` is `mint`.","`isLong.test(herb)` asks whether 4 is greater than 4: `false`.","`size.apply(herb)` calls `herb.length()` and gets 4; times 10 is `40`.","`shout.accept(herb)` returns nothing; it prints `mint!` itself."],answer:"`false`, `40`, `mint!`",mistake:"Writing `System.out.println(shout.accept(herb))`. A `Consumer` returns nothing, so that line does not compile.",asserts:A(108)},
   {t:"contrast",title:"Expression body or block body",lang:"java",left:{label:"Expression",body:"The value is returned automatically. No braces, no `return`.",code:"n -> n * n"},right:{label:"Block",body:"Statements inside braces. A value needs `return` and a semicolon.",code:"n -> { return n * n; }"},diff:"The braces.",rule:"Braces switch off the automatic return: `n -> { n * n; }` does not compile.",asserts:A(109)},
   {t:"co",kind:"breaks",title:"When this breaks",text:"\"A lambda gets its type from its place\" fails when the place gives no type. `var f = n -> n + 1;` does not compile, because `var` asks the right side for a type and the lambda has none. `Object o = n -> n + 1;` fails too: `Object` is not a functional interface. [assert:Tstreams_lambdas-110]"}
  ],
  deep:[
   {t:"p",text:"**Where the parameter types come from.** In `g -> g > 500` you wrote no type for `g`. The compiler copies it from the one abstract method of the target: `accept(int grams)`, so `g` is an `int`. With a generic interface such as `Wanted<T>`, the compiler first works out `T` from the other arguments."},
   {t:"ex",level:"tricky",title:"A generic method with your own interface",problem:"`firstOf` returns the first element that matches its rule. What are the three lines?",code:FIRST,lang:"java",asked:"Three printed lines.",idea:"Fix `T` from the array argument, then test the elements from left to right.",steps:["First call: the array is a `String[]`, so `T` is `String` and `f.length()` is allowed. `fig` has length 3, `kiwi` has 4: the result is `kiwi`.","Second call: `T` is `Integer`. `18` is the first number over 5, and `+ 1` unboxes it, giving `19`.","Third call: nothing is over 50, so the method returns `null`, and `println` prints the word `null`."],answer:"`kiwi`, `19`, `null`",mistake:"Expecting the largest match. The method stops at the **first** one.",asserts:A(111)},
   {t:"co",kind:"notice",text:"A lambda may read a local variable of the surrounding method only if that variable is never reassigned (it is **effectively final**). Reassigning it anywhere makes the lambda a compilation error. [assert:Tstreams_lambdas-112]"},
   {t:"table",title:"Method reference forms",head:["Reference","Same as"],rows:[["`Integer::parseInt`","`s -> Integer.parseInt(s)` (a static method)"],["`String::length`","`s -> s.length()` (the element is the receiver)"],["`System.out::println`","`x -> System.out.println(x)` (one fixed receiver)"]]}
  ],
  remember:["A lambda needs a functional interface as its target.","Exactly one abstract method; `default` and `static` methods do not count.","An expression body returns its value; a block body needs `return`.","Writing a lambda runs nothing."],
  teachBack:{prompt:"Why can a lambda not stand in for an abstract class with one abstract method?",model:"The language lets a lambda fill only an interface. A class may carry fields and constructors, so the compiler does not build one from an arrow expression."},
  quiz:[
   M("sl-lam-q1","lambda-syntax","easy",null,"`interface Joins { String join(String a, String b); }` Which declarations compile?",[
    ["`Joins j = (a, b) -> a + b;`","Two names in brackets, and the expression is a `String`."],
    ["`Joins j = (a, b) -> { return b + a; };`","A block body with `return` is fine."],
    ["`Joins j = a, b -> a + b;`","Two parameters need brackets.","Dropping the brackets"],
    ["`Joins j = (a, b) -> { a + b; };`","In a block, `a + b;` is not a statement and nothing is returned.","Expecting a block to return by itself"]],["Count the parameters.","What do braces change?"],"Two parameters need brackets, and a block needs `return`.",A(113)),
   M("sl-lam-q2","functional-iface","medium",null,"Which of these can be the target of a lambda?",[
    ["`interface P { void go(); default void stop() { } }`","Exactly one method lacks a body."],
    ["`interface Q { int a(); int b(); }`","Two abstract methods: there is no single one to fill.","Counting no methods"],
    ["`abstract class R { abstract void go(); }`","A class is never a lambda target.","Treating an abstract class like an interface"],
    ["`interface S { static void go() { } }`","It has no abstract method at all.","Counting a static method"]],["Count the methods without a body.","Is it an interface?"],"The target is an interface with exactly one abstract method.",A(114)),
   T("SA","sl-lam-q3","lambda-syntax","medium","BOUNDARY","Type the printed line.\n"+J(`interface Action { void act(); }
public class Main {
    static void thrice(Action a, int times) {
        for (int k = 0; k < times; k++) a.act();
        System.out.println("end");
    }
    public static void main(String[] args) {
        thrice(() -> System.out.print("tick "), 0);
    }
}`),"end",["How often does the loop run?","When does a lambda body run?"],"With zero turns the body is never called, so only `end` is printed.",A(115)),
   M("sl-lam-q4","functional-iface","medium","REVERSE","The line `x = s -> s.isEmpty();` must compile. Which declaration of `x` allows it?",[
    ["`Predicate<String> x;`","A `String` goes in and a `boolean` comes out."],
    ["`Consumer<Boolean> x;`","The parameter would be a `Boolean`, which has no `isEmpty`.","Matching on the result type"],
    ["`Supplier<Boolean> x;`","A supplier takes no parameter.","Ignoring the parameter list"],
    ["`Function<Integer, Boolean> x;`","An `Integer` has no `isEmpty`.","Ignoring the input type"]],["What goes into the lambda?","What comes out?"],"The shape is `String` in, `boolean` out.",A(116))
  ]
 },
 /* ---------------- 2 ---------------- */
 {id:"sl-lazy",title:"Pipelines and laziness",studying:"when the steps of a stream run and in what order",why:"output questions are wrong most often because the steps are imagined as running one whole list at a time",plain:"A pipeline is described first and runs later, element by element (except at `sorted()`, which waits for all of them).",concepts:["pipeline-order","foreach-count","lazy-once"],
  invariant:"Nothing flows until a terminal operation is called; then elements travel one at a time through all steps, except that `sorted()` first collects every element that reaches it, and a stream is used only once.",
  levers:["Remove the terminal operation","Move `limit` or `skip` to another place","Replace `forEach` with `count`","Use the same stream variable twice"],
  terms:[["stream","a one-time flow of elements that you process step by step; it stores nothing itself"],["pipeline","a source, then zero or more middle steps, then one final step"],["intermediate operation","a middle step such as `filter` or `map`; it returns a new stream"],["terminal operation","the final step such as `forEach` or `count`; it makes the work happen"],["lazy","doing work only when a result is asked for"],["short-circuit","finishing without looking at all the elements"]],
  diagnostic:M("sl-lazy-d","lazy-once","medium",null,"`Stream.of(1, 2, 3).filter(n -> { System.out.print(n); return true; });` is the whole statement. What does it print?",[
    ["Nothing","There is no terminal operation, so no element moves."],
    ["`123`","`filter` alone never runs its lambda.","Treating `filter` as immediate"],
    ["It does not compile","The statement is legal; it only builds a stream.","Thinking a terminal step is required to compile"]],["Which step is last here?","Is `filter` a middle step or a final step?"],"Without a terminal operation the lambda is never called.",A(117)),
  core:[
   {t:"p",text:"A shop packs bags. Rule: pick only even-numbered bags, relabel each one, and stop after **two** parcels. With loops you would take one bag, check it, relabel it, ship it, and only then pick up the next. How many bags would you touch?"},
   {t:"p",text:"A stream works like that worker, not like three separate workers who each finish the whole pile. The analogy stops in one place: the stream worker does not move at all until someone at the end asks for a parcel."},
   {t:"p",text:"**Why lazy?** If every step processed the whole list first, then \"stop after two\" would come too late, and an endless source could never be used. So middle steps only record what to do. The final step pulls one element through the whole chain, then asks for the next. The one common exception is `sorted()`: it cannot pass anything on until it has seen every element, so all the elements reach it first, and only then do they continue one at a time."},
   {t:"table",title:"Two kinds of step",head:["Kind","Examples","Returns","Runs the pipeline?"],rows:[["intermediate","`filter`, `map`, `skip`, `limit`, `takeWhile`, `dropWhile`","a new stream","no"],["terminal","`forEach`, `count`","a value, or nothing (`void`)","yes"]]},
   {t:"code",lang:"java",title:"The packing line",src:BELT,lines:[[5,"`stream()` opens a stream over the list; the list itself is never changed"],[6,"a middle step with a block body, so that we can watch each test"],[11,"stop after two elements have come through"],[12,"the final step: only now do elements start to move"]]},
   P_BELT,
   {t:"ex",level:"foundation",title:"A plan with no order given",problem:"What does this print, line by line?",code:IDLE,lang:"java",asked:"All printed lines in order.",idea:"Find the line that holds the terminal operation. Nothing in the pipeline prints before it.",steps:["The `map` call stores the lambda and returns a new stream. Nothing is milled.","`plan made` is printed.","`forEach` pulls `oat`: `map` prints `milling oat`, then `forEach` prints `oat flour`.","Only then is `rye` pulled: `milling rye`, then `rye flour`."],answer:"`plan made`, `milling oat`, `oat flour`, `milling rye`, `rye flour`",mistake:"Printing both milling lines together. Each element finishes its whole journey first.",asserts:A(118)},
   {t:"whatIf",base:"The packing line prints test lines for 7, 4, 9 and 6, two packed lines (40 and 60) and `done`.",twists:[
    {change:"The line `.limit(2)` is removed.",predict:"How many test lines and packed lines appear now?",answer:"It prints six test lines and four packed lines: 40, 60, 20 and 80.",why:"Nothing stops the flow early, so every bag is tested and each even one is packed as soon as it passes.",asserts:A(119)},
    {change:"`.limit(2)` moves above `filter`.",predict:"What is packed?",answer:"It prints `test 7`, `test 4`, `packed 40` and `done`.",why:"Only the first two source elements are ever allowed into `filter`, and one of them is odd.",asserts:A(120)},
    {change:"The `forEach` step is deleted, so the statement ends after `limit(2)`.",predict:"What is printed?",answer:"It prints only `done`.",why:"With no terminal operation, the test lambda is never called.",asserts:A(121)}
   ]},
   {t:"yourMove",title:"Follow the belt",id:"sl-ym-belt",state:{code:".filter(n -> n % 2 == 0)\n.map(n -> n * 10)\n.limit(2)\n.forEach(...)\n// source: 7, 4, 9, 6, 2, 8\n// printed so far: test 7, test 4, packed 40",lang:"java"},prompt:"`packed 40` has just been printed. What is the very next thing that happens?",choices:["`filter` tests `9`","`map` turns `6` into `60`","`filter` tests all four remaining bags"],key:0,why:["The next element is pulled from the source and enters `filter`.","`map` receives only elements that `filter` has already passed, and `9` has not even been tested.","The stream never processes a whole stage at once; it takes one element."]},
   {t:"p",text:"Two more middle steps control **how many** elements pass. `skip(k)` throws away the first `k` elements that reach it. `limit(k)` lets at most `k` through and then stops the flow. Both count what **reaches them**, so their place in the chain matters."},
   {t:"ex",level:"exam",title:"skip after a filter",problem:"What are the printed lines?",code:LAPS,lang:"java",asked:"The output.",idea:"Write one row per step; `skip` counts the elements arriving from `filter`, not from the list.",steps:["`filter` keeps the times under 70: 52, 48, 66, 59.","`skip(2)` removes the first two **that reach it**, 52 and 48.","`map` turns the other two into `lap 66` and `lap 59`.","`forEach` prints them."],answer:"`lap 66`, `lap 59`",mistake:"Skipping 52 and 71, the first two in the list. `filter` had already removed 71, so 48 is the second to arrive.",asserts:A(122)},
   {t:"contrast",title:"The order of skip and limit",lang:"java",left:{label:"skip then limit",body:"On `p q r s t`: drop one, then keep two. Prints `qr`.",code:".skip(1)\n.limit(2)"},right:{label:"limit then skip",body:"On `p q r s t`: keep two, then drop one. Prints `q`.",code:".limit(2)\n.skip(1)"},diff:"Which of the two comes first.",rule:"Each step works only on what the previous step hands over.",asserts:A(123)},
   {t:"code",lang:"java",title:"Both orders, run",src:WINDOW,lines:[[4,"the first pipeline prints `qr` [assert:Tstreams_lambdas-123]"],[9,"the second prints `q` [assert:Tstreams_lambdas-123]"]]},
   {t:"ex",level:"tricky",title:"Asking twice",problem:"What happens when this program runs?",code:TWICE,lang:"java",asked:"The output, and how the program ends.",idea:"`count` is a terminal operation, so it uses the stream up.",steps:["`count()` runs the stream and returns 3 as a `long`, so `3` is printed.","`keys` still names the same stream object, which has been used.","`keys.forEach(...)` compiles, because the type is right, but throws `IllegalStateException` when it runs."],answer:"`3`, then an `IllegalStateException`",mistake:"Calling it a compilation error. The compiler cannot tell that the stream was used.",asserts:A(124)},
   {t:"co",kind:"breaks",title:"When this breaks",text:"\"The terminal step pushes every element through every middle step\" is not promised for `count`. If the number of elements is already known from the source, the API lets `count` skip the middle steps. Never rely on printing inside a pipeline that ends in `count`."},
   {t:"code",lang:"java",title:"A silent count",src:SKIPPED,lines:[[5,"`peek` is a middle step that runs an action on each passing element"],[6,"on JDK 23 no `saw` line appears here, because the size of the list is already known [assert:Tstreams_lambdas-125]"],[7,"prints `3` [assert:Tstreams_lambdas-125]"]]}
  ],
  deep:[
   {t:"trace",title:"The packing line as a table",cols:["Pulled","filter","map","limit places left","printed"],rows:[["7","drop","-","2","test 7"],["4","pass","40","1","test 4, packed 40"],["9","drop","-","1","test 9"],["6","pass","60","0","test 6, packed 60"],["2 and 8","never pulled","-","0","nothing"]]},
   {t:"p",text:"**Cost.** A short-circuit step can make a pipeline cheap even on a long list: the work stops as soon as the answer is complete. `forEach` and `count` themselves never stop early; they need the flow to end, either because the source runs out or because a step such as `limit` ends it."},
   {t:"co",kind:"extra",title:"Extra, not asked in PYQs",text:"Streams can also gather results, for example with `collect` or `toList`, and some operations return an `Optional`, a box that may be empty. The past questions use `forEach` and `count` only."}
  ],
  remember:["Middle steps record a plan; the terminal operation runs it.","Elements travel one at a time through the whole chain, except past `sorted()`, which waits for all of them.","`skip` and `limit` count what reaches them.","A stream can be consumed only once.","`count` returns a `long`."],
  teachBack:{prompt:"Why does a pipeline with `limit(2)` leave later elements untested?",model:"Elements are pulled one at a time by the terminal operation. Once `limit` has passed two of them, no more are asked for, so the earlier steps are never called on the rest."},
  quiz:[
   T("SA","sl-lazy-q1","pipeline-order","medium",null,"Type the printed text.\n"+J(`import java.util.stream.*;
public class Main {
    public static void main(String[] args) {
        Stream.of(5, 1, 8, 3, 9)
              .filter(n -> n > 2)
              .skip(1)
              .limit(2)
              .forEach(n -> System.out.print(n + ";"));
    }
}`),"8;3;",["Which values pass `filter`?","`skip` counts the survivors."],"Survivors are 5, 8, 3, 9; skipping one and keeping two leaves 8 and 3.",A(126)),
   M("sl-lazy-q2","foreach-count","medium","REVERSE","A pipeline `words.stream().filter(w -> w.isEmpty())` must end so that the line `long k = ...;` compiles. Which ending works?",[
    ["`.count()`","`count` returns a `long`."],
    ["`.forEach(w -> w.length())`","`forEach` returns nothing, so nothing can be stored.","Expecting `forEach` to return a number"],
    ["`.limit(1)`","`limit` returns a stream, not a number.","Using a middle step as the end"]],["What type must the whole expression have?","Which terminal operation gives a number?"],"Only `count` produces a `long`.",A(127)),
   T("NUM","sl-lazy-q3","lazy-once","hard","BOUNDARY","How many times is the lambda inside `map` called?\n"+J(`import java.util.stream.*;
public class Main {
    static int calls = 0;
    public static void main(String[] args) {
        Stream.of(2, 4, 6, 8, 10)
              .map(n -> { calls++; return n / 2; })
              .limit(3)
              .forEach(n -> { });
        System.out.println(calls);
    }
}`),3,["Are elements pushed through all at once?","What does `limit` do after three?"],"Only three elements are ever pulled, so `map` runs three times.",A(128)),
   M("sl-lazy-q4","lazy-once","medium","FLIP","`Stream<Integer> s = Stream.of(1, 2);` Which pair of statements runs without an exception?",[
    ["`s = s.filter(n -> n > 1); s.forEach(n -> { });`","The variable is given the new stream, and each stream object is used once."],
    ["`s.filter(n -> n > 1); s.forEach(n -> { });`","The first call already used the original stream, so the second throws.","Thinking a middle step leaves the stream untouched"],
    ["`s.count(); s.count();`","The second terminal call finds a used stream.","Thinking a stream can be restarted"]],["Which stream object does the second statement touch?","Was that object already used?"],"A stream object accepts one operation; keep the stream that the step returns.",A(129))
  ]
 },
 /* ---------------- 3 ---------------- */
 {id:"sl-filtermap",title:"filter versus map",studying:"which step keeps elements and which step replaces them",why:"the most repeated question offers `filter` and `map` as near-identical choices",plain:"Two steps look alike and do completely different jobs.",concepts:["filter-vs-map"],
  invariant:"`filter` never changes an element and `map` never removes one; after `map`, every later step sees only the new value and its new type.",
  levers:["Swap a `filter` for a `map`","Move a `map` in front of a `filter`","Join two tests with `&&` or `||`","Use a field after a `map` has changed the type"],
  terms:[["predicate","a rule that answers `true` or `false`; the lambda given to `filter`"],["element type","the type of the values flowing at one point of the pipeline"]],
  diagnostic:M("sl-fm-d","filter-vs-map","easy",null,"A stream of 4, 7, 10 goes through `.map(n -> n > 5)`. What flows out of this step?",[
    ["`false`, `true`, `true`","`map` replaces each number with the value of the lambda."],
    ["`7`, `10`","That is what `filter` would let through.","Reading `map` as `filter`"],
    ["`4`, `7`, `10`","`map` hands on the lambda's result, not the original.","Thinking the original values survive"]],["Does this step remove elements?","What value does the lambda produce?"],"`map` gives one new value per element: here a boolean.",A(131)),
  core:[
   {t:"p",text:"A van carries parcels. Among the parcels over 5 kg, you want the city names longer than four letters. One step must decide **which parcels stay**. Another must turn a parcel into something else, its city name. These are two different jobs."},
   {t:"p",text:"`filter` is a guard at a door: each visitor either enters unchanged or is turned away. `map` is a currency counter: every note handed in comes back as something else, and nobody is turned away. The analogy stops here: neither one touches the original list."},
   {t:"p",text:"**Why the type matters.** The compiler checks each lambda against the values arriving at that step. `filter` hands on the type it received. `map` hands on the type its lambda returns. So one wrong `map` turns parcels into booleans, and a later `p.city` has nothing to look at."},
   {t:"compare",cols:["","`filter`","`map`"],rows:[["Lambda shape","`Predicate`: element in, `boolean` out","`Function`: element in, any value out"],["Number of elements","same or fewer","exactly the same"],["Values","unchanged","replaced"],["Type after the step","unchanged","the lambda's result type"]]},
   {t:"code",lang:"java",title:"Guard, change, guard",src:VAN,lines:[[15,"first guard: over 5 kg; a survivor is still a `Parcel`"],[16,"each parcel is replaced by its city, a `String`"],[17,"the second guard sees only text, so its test uses `length()`"],[18,"prints `Surat`, `Kochi` [assert:Tstreams_lambdas-132]"]]},
   {t:"code",lang:"java",title:"Three readings, ready to step through",src:READINGS,lines:[[6,"keeps a reading only if it is over 20"],[7,"replaces each survivor with a text ending in `C`"],[8,"prints `30C`, `45C` [assert:Tstreams_lambdas-145]"]]},
   P_MAP,
   {t:"ex",level:"foundation",title:"A map that asks a question",problem:"What does this print?",code:FLAGS,lang:"java",asked:"The three lines.",idea:"`map` replaces each element with the answer to the question.",steps:["`18 > 24` is `false`, so `18` is replaced by `false`.","`31 > 24` is `true`, and `25 > 24` is `true`.","All three booleans reach `forEach`; nothing was removed."],answer:"`false`, `true`, `true`",mistake:"Printing `31` and `25`. That would need `filter`.",asserts:A(133)},
   {t:"whatIf",base:"The van program keeps parcels over 5 kg, maps them to cities, keeps names longer than four letters, and prints `Surat` and `Kochi`.",twists:[
    {change:"The `map` line moves above the first `filter`.",predict:"Does it still compile?",answer:"It does not compile.",why:"The weight test now receives a `String`, and a `String` has no field `kg`.",asserts:A(134)},
    {change:"The first guard becomes `p.kg > 5 || p.city.length() > 4`, and the second `filter` is removed.",predict:"What prints?",answer:"It prints `Agra`, `Surat`, `Kochi`.",why:"With \"or\" one true side is enough, so `Agra` now gets through. The chain of two guards had meant that both rules must hold.",asserts:A(135)},
    {change:"The second `filter` becomes `map` with the same lambda.",predict:"What prints?",answer:"It prints `false`, `true`, `true`.",why:"The program still compiles, because nothing later needs a `String`. Each city is replaced by the answer to the question.",asserts:A(136)}
   ]},
   {t:"ex",level:"exam",title:"The same two steps, two orders",problem:"What are the two lines?",code:DOUBLED,lang:"java",asked:"Both printed lines.",idea:"In the first pipeline the test sees doubled numbers; in the second it sees the originals.",steps:["Pipeline 1: `map` gives 12, 28, 6, 42. The test over 20 keeps 28 and 42.","Pipeline 2: the test over 20 sees 6, 14, 3, 21 and keeps only 21.","`map` then doubles it to 42."],answer:"`[28][42]` and then `[42]`",mistake:"Testing the original numbers in the first pipeline. `map` has already replaced them.",asserts:A(137)},
   {t:"contrast",title:"One word, another meaning",lang:"java",left:{label:"filter",body:"Keeps the elements for which the lambda is `true`.",code:".filter(t -> t > 24)\n// on 18, 31, 25: 31, 25"},right:{label:"map",body:"Replaces each element with the lambda's result.",code:".map(t -> t > 24)\n// on 18, 31, 25: false, true, true"},diff:"The name of the step.",rule:"A boolean lambda fits both, so read the step name first.",asserts:A(133,138)},
   {t:"co",kind:"breaks",title:"When this breaks",text:"\"Swapping a `filter` for a `map` is a compilation error\" is false. `map` with a boolean lambda compiles on its own. The error appears only if a later step uses something that a `Boolean` does not have. If the later step just prints the element, the program runs and prints `true` and `false`. [assert:Tstreams_lambdas-133]"}
  ],
  deep:[
   {t:"handTrace",title:"What type flows after each step?",prompt:"The source is a `Stream<Parcel>`, with fields `String city` and `int kg`. Type the element type that leaves each step, as `Parcel`, `String`, `Integer` or `Boolean`.",cols:["Step","Element type after it"],given:[[".filter(p -> p.kg > 5)","Parcel"],[".map(p -> p.city)","String"],[".map(c -> c.length())","Integer"],[".filter(n -> n > 4)","Integer"],[".map(n -> n % 2 == 0)","Boolean"]],blanks:[[0,1],[1,1],[2,1],[3,1],[4,1]],key:["Parcel","String","Integer","Integer","Boolean"],asserts:A(144)},
   {t:"ex",level:"tricky",title:"Where the compiler stops you",problem:"Starting from the van list, a student writes `van.stream().map(p -> p.city).forEach(c -> System.out.println(c.kg));`. What happens?",asked:"Compile error, exception or output.",idea:"Write the element type after each step, then check the member used.",steps:["The source gives `Parcel` elements.","`map(p -> p.city)` turns each into a `String`.","So `c` is a `String`, which has no field `kg`.","The compiler rejects the program; nothing runs."],answer:"A compilation error",mistake:"Expecting the original parcel to be remembered behind the city name. It is gone from the flow.",asserts:A(139)},
   {t:"table",title:"Finding names that pass a test",head:["Written as","Result"],rows:[["`filter` then `forEach(p -> print p.city)`","the cities of the passing parcels"],["`filter` then `map(p -> p.city)` then `forEach(print)`","the same cities"],["`map(p -> test)` then `forEach(p -> print p.city)`","compilation error: `p` is a `Boolean`"],["`map(p -> test)` then `forEach(print)`","`true` and `false` lines, no city"]]}
  ],
  remember:["`filter` keeps or drops; the element stays the same.","`map` replaces; the count stays the same.","Two filters in a row mean both tests (`&&`).","After `map`, only the new value exists in the flow."],
  teachBack:{prompt:"Why does `map` followed by a field access often fail to compile, while `filter` followed by the same access works?",model:"`filter` passes on the object itself, so its fields are still there. `map` passes on the lambda's result, such as a `Boolean`, and that type has no such field."},
  quiz:[
   M("sl-fm-q1","filter-vs-map","easy",null,"A stream holds `\"ox\"`, `\"yak\"`, `\"goat\"`. Which step lets through exactly `\"yak\"` and `\"goat\"`?",[
    ["`.filter(a -> a.length() > 2)`","The test is true for those two, which pass unchanged."],
    ["`.map(a -> a.length() > 2)`","That gives three booleans.","Reading `map` as `filter`"],
    ["`.skip(2)`","That passes only `goat`.","Miscounting `skip`"]],["Which step removes elements by a test?","Check the length of each."],"A guard with the length test keeps the two longer names.",A(140)),
   T("SA","sl-fm-q2","filter-vs-map","medium",null,"Type the printed text.\n"+J(`import java.util.stream.*;
public class Main {
    public static void main(String[] args) {
        Stream.of("ox", "yak", "goat")
              .map(a -> a.length())
              .map(n -> n > 2)
              .forEach(b -> System.out.print(b + " "));
    }
}`),"false true true",["What leaves the first `map`?","The second `map` asks a question."],"Lengths 2, 3, 4 become `false`, `true`, `true`; no element is removed.",A(141)),
   M("sl-fm-q3","filter-vs-map","hard","REVERSE","The elements are `Integer` values 3, 8, 12. The pipeline must print `16` and `24`. Which does it?",[
    ["`.filter(n -> n > 5).map(n -> n * 2)`","8 and 12 pass, then double."],
    ["`.map(n -> n * 2).filter(n -> n > 5)`","The doubled values 6, 16, 24 all pass.","Testing before mapping in your head"],
    ["`.map(n -> n > 5).filter(n -> n * 2)`","After the `map` the elements are booleans, so this does not compile.","Swapping the two shapes"]],["On which values should the test run?","Where must the doubling happen?"],"Test the originals first, then double the survivors.",A(142)),
   M("sl-fm-q4","filter-vs-map","medium","FLIP","`.filter(n -> n > 0).filter(n -> n % 5 == 0)` is replaced by a single step. Which one keeps the same elements?",[
    ["`.filter(n -> n > 0 && n % 5 == 0)`","Both tests must hold."],
    ["`.filter(n -> n > 0 || n % 5 == 0)`","\"Or\" lets through elements that fail one test.","Reading two filters as \"or\""],
    ["`.map(n -> n > 0 && n % 5 == 0)`","That replaces numbers with booleans.","Reading `map` as `filter`"]],["Must an element pass both guards?","Which operator means both?"],"Two guards in a row mean \"and\".",A(143))
  ]
 },
 /* ---------------- 4 ---------------- */
 {id:"sl-iterate",title:"iterate and size control",studying:"sources that can run for ever, and the steps that cut them short",why:"several questions ask for the first few survivors of an endless stream, or whether a statement ever ends",plain:"A stream can be built from a starting value and a rule for the next one.",concepts:["iterate-limit"],
  invariant:"A two-argument `iterate` never ends by itself, so a pipeline over it finishes only if some step stops pulling.",
  levers:["Place `limit` before or after `filter`","Use the three-argument `iterate`","Pick a test that never succeeds","Let the numbers pass the largest `int`"],
  terms:[["seed","the first value given to `iterate`"],["infinite stream","a stream whose source can always produce another element"],["overflow","an `int` result beyond the largest value wraps round to the negative end"]],
  diagnostic:T("NUM","sl-it-d","iterate-limit","easy",null,"What is the third element of `Stream.iterate(4, n -> n * 2)`?",16,["The first element is the seed.","Apply the rule twice."],"The elements are 4, 8, 16, so the third is 16.",A(151)),
  core:[
   {t:"p",text:"You want the first three even numbers in the series 2, 7, 12, 17, and so on, adding 5 each time. The series has no end. How can a program work with it and still finish?"},
   {t:"p",text:"Think of a ticket machine. It does not print all tickets in advance; it prints the next one when someone pulls. `iterate` is such a machine. The analogy stops at one point: this machine never runs out of paper, so **you** must decide when to stop pulling."},
   {t:"p",text:"**Why it can finish.** Because streams are lazy, a value is made only when the pipeline asks for it. A step such as `limit(3)` stops asking after three elements have passed it, so the endless part is simply never made."},
   {t:"co",kind:"def",title:"Two forms of iterate",text:"`Stream.iterate(seed, f)` gives `seed`, `f(seed)`, `f(f(seed))` and so on without end. `Stream.iterate(seed, hasNext, f)` gives the same values **while** `hasNext` is `true`, like the header of a `for` loop, and then ends."},
   {t:"code",lang:"java",title:"First three even values",src:STEPS,lines:[[4,"the seed is `2`; each next value adds 5"],[5,"only even values pass"],[6,"three survivors, then stop"],[7,"prints `2`, `12`, `22` [assert:Tstreams_lambdas-150]"]]},
   P_ITER,
   {t:"ex",level:"foundation",title:"A source that ends itself",problem:"What are the two printed lines?",code:BOUNDED,lang:"java",asked:"Both lines.",idea:"Read the three arguments like a `for` loop: start, keep going while, next.",steps:["First stream: 1, 3, 9, 27 satisfy `n < 40`. The next value, 81, fails, so the stream ends.","Second stream: 10, 6, 2 satisfy `n > 0`. The next value, -2, fails.","`count` returns 3."],answer:"`1;3;9;27;` and then `3`",mistake:"Including 81, the first value that fails the condition.",asserts:A(152)},
   {t:"whatIf",base:"`iterate(2, n -> n + 5)`, then the even test, then `limit(3)`, prints `2`, `12`, `22`.",twists:[
    {change:"`limit(3)` moves above `filter`.",predict:"What prints now?",answer:"It prints `2` and `12`.",why:"`limit` now counts source values: 2, 7, 12. Only two of those are even.",asserts:A(153)},
    {change:"The rule becomes `n -> n + 4`.",predict:"Which three values print?",answer:"It prints `2`, `6`, `10`.",why:"Every value is now even, so the first three source values are also the first three survivors.",asserts:A(154)},
    {change:"The rule becomes `n -> n + 2` and the test becomes `n % 2 != 0`.",predict:"What happens?",answer:"It prints nothing and never ends.",why:"Adding 2 to an even number gives an even number, even after overflow, so the test never succeeds and `limit(3)` never fills.",asserts:A(155)}
   ]},
   {t:"ex",level:"exam",title:"The odd test and negative numbers",problem:"What are the two lines?",code:NEG,lang:"java",asked:"Both lines.",idea:"`limit(5)` fixes the five candidates first. Then compare the remainders, which are negative for negative odd numbers.",steps:["The five candidates are 7, 4, 1, -2, -5.","`%` keeps the sign of the left number: `7 % 2` is 1, `1 % 2` is 1, `-5 % 2` is -1.","The test `== 1` therefore keeps only 7 and 1.","The test `!= 0` keeps 7, 1 and -5."],answer:"`7|1|` and then `7|1|-5|`",mistake:"Assuming `n % 2 == 1` means \"odd\". It misses negative odd numbers.",asserts:A(156)},
   {t:"contrast",title:"Where limit stands",lang:"java",left:{label:"limit, then filter",body:"At most three **candidates** are looked at.",code:".limit(3)\n.filter(n -> n % 2 == 0)"},right:{label:"filter, then limit",body:"Candidates are looked at until three have **survived**.",code:".filter(n -> n % 2 == 0)\n.limit(3)"},diff:"The order of the two lines.",rule:"`limit` before the test bounds the work; after it, `limit` bounds the results, and can run for ever if too few survive.",asserts:A(150,153)},
   {t:"co",kind:"breaks",title:"When this breaks",text:"\"The values keep growing, so after a while none of them can pass `n < 2_000_002`\" is false. An `int` that goes past 2147483647 wraps round to a large negative number, and negative numbers pass the test again. A `filter` never ends the stream; it only says no to single values."},
   {t:"code",lang:"java",title:"Overflow brings values back",src:WRAPS,lines:[[4,"the series climbs by a million from 1: the next values are 1000001 and 2000001"],[5,"after the third value everything fails the test, until the sum overflows"],[7,"prints `1`, `1000001`, `2000001`, `-2146967295` [assert:Tstreams_lambdas-157]"]]}
  ],
  deep:[
   {t:"trace",title:"Candidates and survivors",cols:["Candidate","Even?","Survivors so far","limit(3) full?"],rows:[["2","yes","1","no"],["7","no","1","no"],["12","yes","2","no"],["17","no","2","no"],["22","yes","3","yes: stop"]]},
   {t:"p",text:"**Counting an endless stream.** `count()` can answer only after the last element. On a two-argument `iterate` with no `limit` or `takeWhile` before it, there is no last element: `filter` only removes values, it does not tell the source to stop. The program runs until you kill it."},
   {t:"ex",level:"tricky",title:"Will it end?",problem:"Which of these statements ends: `Stream.iterate(0, n -> n + 1).limit(8).filter(n -> n > 5).count()` or `Stream.iterate(0, n -> n + 1).filter(n -> n < 5).count()`?",asked:"Which one ends, and its result.",idea:"Look for a step that stops pulling before `count`.",steps:["The first has `limit(8)` right after the source: eight candidates, 0 to 7. Two are greater than 5, so it gives 2.","The second has only a `filter`. After 4 every value fails for a long time, but the source keeps being asked.","The second never returns a number."],answer:"Only the first ends, with 2",mistake:"Thinking the second returns 5 because only five small values pass at the start.",asserts:A(158)},
   {t:"handTrace",title:"Fill the source row",prompt:"For `Stream.iterate(20, n -> n - 6)` type the values and say whether `n > 0` holds (`true` or `false`).",cols:["Position","Value","n > 0"],given:[["1","20","true"],["2","14","true"],["3","8","true"],["4","2","true"],["5","-4","false"]],blanks:[[1,1],[2,1],[3,1],[3,2],[4,1],[4,2]],key:["14","8","2","true","-4","false"],asserts:A(159)}
  ],
  remember:["Two-argument `iterate` has no end.","Three-argument `iterate` stops at the first value that fails its condition.","`limit` before `filter` bounds candidates; after, it bounds results.","`filter` never stops a stream.","`int` overflow wraps to negative values."],
  teachBack:{prompt:"Why can `filter` followed by `count` hang on `iterate`, when the filter lets only a few values through?",model:"`count` needs the stream to end. `filter` only rejects values one by one and the source can always make another, so the end never comes."},
  quiz:[
   T("SA","sl-it-q1","iterate-limit","medium",null,"Type the printed text.\n"+J(`import java.util.stream.*;
public class Main {
    public static void main(String[] args) {
        Stream.iterate(1, n -> n * 3)
              .filter(n -> n > 2)
              .limit(3)
              .forEach(n -> System.out.print(n + " "));
    }
}`),"3 9 27",["Write the source values first.","`limit` counts survivors."],"1 fails the test; 3, 9 and 27 are the first three survivors.",A(160)),
   M("sl-it-q2","iterate-limit","hard","REVERSE","Which pipelines print exactly 5, 10, 15 on three lines **and end**?",[
    ["`Stream.iterate(5, n -> n + 5).limit(3).forEach(System.out::println);`","The first three source values."],
    ["`Stream.iterate(5, n -> n <= 15, n -> n + 5).forEach(System.out::println);`","The condition fails at 20, which ends the stream."],
    ["`Stream.iterate(5, n -> n + 5).filter(n -> n <= 15).forEach(System.out::println);`","It prints the three lines and keeps running; much later, overflow even lets negative values through.","Thinking `filter` ends a stream"],
    ["`Stream.iterate(5, n -> n < 15, n -> n + 5).forEach(System.out::println);`","15 fails the strict test, so only two lines appear.","Off by one at the boundary"]],["Which step can stop the source?","Check the value 15 against each condition."],"A `limit` or a source condition stops the stream; a `filter` does not.",A(161)),
   T("NUM","sl-it-q3","iterate-limit","hard","BOUNDARY","What number does this print?\n"+J(`import java.util.stream.*;
public class Main {
    public static void main(String[] args) {
        long k = Stream.iterate(10, n -> n < 10, n -> n - 1).count();
        System.out.println(k);
    }
}`),0,["Test the seed first.","Does the seed pass the condition?"],"The seed itself fails the condition, so the stream is empty.",A(162)),
   M("sl-it-q4","iterate-limit","medium","FLIP","`Stream.iterate(1, n -> n + 1).limit(6).filter(n -> n % 3 == 0)` is changed so that `filter` comes **before** `limit(6)`. What is printed by `forEach` now?",[
    ["3, 6, 9, 12, 15, 18","Now six survivors are collected."],
    ["3, 6","That is the original order, with six candidates.","Keeping the old meaning of `limit`"],
    ["1, 2, 3, 4, 5, 6","The filter still removes non-multiples of 3.","Ignoring the filter"]],["What does `limit` count now?","List the multiples of 3."],"After the move, `limit` counts survivors.",A(163))
  ]
 },
 /* ---------------- 5 ---------------- */
 {id:"sl-while",title:"takeWhile, dropWhile and filter",studying:"three steps that use a true-or-false test in different ways",why:"questions swap these three and ask for the output, or for the one that ends",plain:"The same test can mean three things, depending on the step that holds it.",concepts:["take-vs-filter","take-drop"],
  invariant:"`takeWhile` and `dropWhile` change their behaviour exactly once, at the first element that fails the test; `filter` judges every element separately.",
  levers:["Reorder the data","Make the very first element fail the test","Make every element pass","Use an endless source"],
  terms:[["prefix","the unbroken run of elements at the front of a stream"]],
  diagnostic:M("sl-wh-d","take-vs-filter","medium",null,"A stream holds 1, 2, 5, 3. What passes `.takeWhile(n -> n < 4)`?",[
    ["1, 2","The test fails at 5, and nothing after it passes."],
    ["1, 2, 3","That is the answer for `filter`.","Reading `takeWhile` as `filter`"],
    ["5, 3","That is what `dropWhile` would pass.","Swapping take and drop"]],["Where does the test first fail?","Is anything after that point considered?"],"`takeWhile` stops for good at the first failure.",A(172)),
  core:[
   {t:"p",text:"A row of numbered boxes arrives: 4, 6, 9, 2, 11, 8. The test is \"even\". You could keep every even box. You could keep boxes only **until** the first odd one. Or you could throw boxes away until the first odd one, then keep the rest. Three jobs, one test."},
   {t:"p",text:"`takeWhile` is a doorman who shuts the door at the first wrong guest and goes home. `dropWhile` is a doorman who turns guests away until the first one who breaks the pattern, then leaves the door open for everybody. The analogy stops here: neither doorman reorders anyone."},
   {t:"p",text:"**Why only once?** These steps speak about the **front** of the stream. After the front has ended, there is nothing left to ask: `takeWhile` is finished, and `dropWhile` has nothing more to remove."},
   {t:"compare",cols:["","`filter`","`takeWhile`","`dropWhile`"],rows:[["Elements tested","all","up to the first failure","up to the first failure"],["The first failing element","dropped","dropped, and the flow stops","kept"],["Later passing elements","kept","lost","kept"],["On 4, 6, 9, 2, 11, 8 (even)","4, 6, 2, 8","4, 6","9, 2, 11, 8"]]},
   {t:"code",lang:"java",title:"One test, three steps",src:GATES,lines:[[6,"prints `filter: 4 6 2 8` [assert:Tstreams_lambdas-173]"],[9,"prints `takeWhile: 4 6` [assert:Tstreams_lambdas-173]"],[12,"prints `dropWhile: 9 2 11 8` [assert:Tstreams_lambdas-173]"]]},
   P_TAKE,
   P_DROP,
   {t:"ex",level:"foundation",title:"Two gates in a chain",problem:"What does this print?",code:HEAT,lang:"java",asked:"The printed line.",idea:"Run the front gate first; the second step sees only what leaves the first.",steps:["`dropWhile` over 35: 41 and 38 are dropped. 29 fails, so 29 and everything after it pass: 29, 44, 27.","`takeWhile` under 45 sees 29, 44, 27. All three pass, so the gate never closes.","The numbers are printed with `C`."],answer:"`29C 44C 27C `",mistake:"Dropping 44 because it is over 35. `dropWhile` had already stopped testing.",asserts:A(174)},
   {t:"whatIf",base:"On 4, 6, 9, 2, 11, 8 with the test \"even\", `takeWhile` gives 4 6 and `dropWhile` gives 9 2 11 8.",twists:[
    {change:"The data starts with 9: the row is 9, 4, 6.",predict:"What do the two steps give?",answer:"`takeWhile` prints nothing; `dropWhile` prints all of 9 4 6.",why:"The very first element fails, so the taking ends at once and the dropping never starts.",asserts:A(175)},
    {change:"The row is 4, 6, 2: every element is even.",predict:"What do the two steps give?",answer:"`takeWhile` prints 4 6 2; `dropWhile` prints nothing.",why:"No element ever fails, so everything is taken, or everything is dropped.",asserts:A(176)},
    {change:"The row is sorted so that all even numbers come first: 2, 4, 6, 8, 9, 11.",predict:"How does `takeWhile` compare with `filter` now?",answer:"Both print 2 4 6 8.",why:"When no passing element comes after a failing one, stopping early loses nothing.",asserts:A(177)}
   ]},
   {t:"yourMove",title:"After the gate opens",id:"sl-ym-drop",state:{code:"Stream.of(1, 3, 8, 5, 10)\n    .dropWhile(n -> n % 2 == 1)\n// 1 and 3 have been dropped\n// 8 has just been tested and passed on",lang:"java"},prompt:"The next element is 5, which is odd. What happens to it?",choices:["It passes without being tested","It is dropped because it is odd","It ends the stream"],key:0,why:["The dropping stopped for good at 8, so 5 goes straight through.","Only the elements at the front are dropped; the test is not asked again.","Ending the stream is what `takeWhile` does at its first failure."],asserts:A(178)},
   {t:"ex",level:"exam",title:"An endless source with a gate",problem:"What does this program print?",code:POWERS,lang:"java",asked:"A count, then the later lines.",idea:"On a growing series, `takeWhile` gives a finite front part. `dropWhile` removes that part and leaves an endless rest, so a `limit` is needed.",steps:["The source is 1, 2, 4, 8, 16, 32, 64, 128 and so on.","`takeWhile(n < 50)` passes 1 to 32 and stops at 64: six elements, so `6`.","`dropWhile(n < 50)` removes the same six and passes 64 onwards.","`limit(3)` stops after 64, 128 and 256."],answer:"`6`, `64`, `128`, `256`",mistake:"Counting 64 in the first answer.",asserts:A(179)},
   {t:"contrast",title:"Stop or skip",lang:"java",left:{label:"takeWhile on an endless stream",body:"Ends at the first failure, so `count` returns.",code:".takeWhile(n -> n < 50)\n.count()"},right:{label:"filter on an endless stream",body:"Only rejects single values. The source is never told to stop, so `count` never returns.",code:".filter(n -> n < 50)\n.count()"},diff:"The name of the step.",rule:"Only `takeWhile` tells the source to stop.",asserts:A(179,183)},
   {t:"co",kind:"breaks",title:"When this breaks",text:"\"`dropWhile` makes an endless stream finite, like `takeWhile`\" is false. It removes only the front. What remains of an endless stream is still endless, so `count` after it never returns. [assert:Tstreams_lambdas-184]"}
  ],
  deep:[
   {t:"handTrace",title:"Mark each element",prompt:"The row is 5, 10, 7, 20 and the test is `n % 5 == 0`. Type `yes` if the element comes out of that step and `no` if it does not.",cols:["Element","filter","takeWhile","dropWhile"],given:[["5","yes","yes","no"],["10","yes","yes","no"],["7","no","no","yes"],["20","yes","no","yes"]],blanks:[[0,3],[1,2],[2,2],[2,3],[3,1],[3,2],[3,3]],key:["no","yes","no","yes","yes","no","yes"],asserts:A(185)},
   {t:"p",text:"**The two halves fit together.** On the same ordered data with the same test, the output of `takeWhile` followed by the output of `dropWhile` is the whole stream, in order. Use this as a sanity check: every element must appear in exactly one of the two lists."},
   {t:"co",kind:"notice",text:"The stream library has no method called `skipWhile`. A line that calls it does not compile. The step that skips a front part is `dropWhile`. [assert:Tstreams_lambdas-186]"},
   {t:"ex",level:"tricky",title:"A falling series",problem:"What is `Stream.iterate(10, n -> n - 1).map(n -> n * n).takeWhile(s -> s > 50).count()`?",asked:"One number.",idea:"The gate tests the squared values, which fall from 100.",steps:["The squares are 100, 81, 64, 49 and so on.","100, 81 and 64 are over 50.","49 fails, so the gate closes and `count` returns 3."],answer:"`3`",mistake:"Testing the unsquared numbers against 50.",asserts:A(187)}
  ],
  remember:["`filter` tests every element.","`takeWhile` stops at the first failure and drops it.","`dropWhile` starts keeping at the first failure and never tests again.","If the first element fails, `takeWhile` gives nothing and `dropWhile` gives everything."],
  teachBack:{prompt:"Why can `filter` and `takeWhile` give the same output on one list and different output on another?",model:"They agree only when no passing element comes after the first failing one. Reorder the data so that a passing element comes later, and `filter` keeps it while `takeWhile` has already stopped."},
  quiz:[
   T("SA","sl-wh-q1","take-drop","medium",null,"Type the printed text.\n"+J(`import java.util.stream.*;
public class Main {
    public static void main(String[] args) {
        Stream.of("ab", "cd", "e", "fg")
              .dropWhile(s -> s.length() == 2)
              .forEach(s -> System.out.print(s + " "));
    }
}`),"e fg",["Where does the test first fail?","What happens to everything after that?"],"`e` is the first failure; it and `fg` pass.",A(188)),
   M("sl-wh-q2","take-vs-filter","hard","REVERSE","The output must be 3, 6 only. The source is `Stream.of(3, 6, 8, 9)`. Which step does it?",[
    ["`.takeWhile(n -> n % 3 == 0)`","It stops at 8, so 9 is never reached."],
    ["`.filter(n -> n % 3 == 0)`","That also keeps 9.","Reading `filter` as `takeWhile`"],
    ["`.dropWhile(n -> n % 3 == 0)`","That gives 8 and 9.","Swapping take and drop"]],["Is 9 a multiple of 3?","Which step never reaches it?"],"Only the gate that closes at 8 leaves 9 out.",A(189)),
   T("NUM","sl-wh-q3","take-drop","hard","BOUNDARY","How many elements come out of `Stream.of(2, 4, 6, 8).dropWhile(n -> n % 2 == 0)`?",0,["Does any element fail the test?","What is dropped while the test holds?"],"Every element passes the test, so all are dropped.",A(190)),
   M("sl-wh-q4","take-vs-filter","medium","FLIP","`src` is `Stream.iterate(1, n -> n + 1)`. Which statements end and give 4?",[
    ["`src.takeWhile(n -> n < 5).count()`","1 to 4 are taken and the stream stops."],
    ["`src.limit(4).count()`","Four elements, then stop."],
    ["`src.filter(n -> n < 5).count()`","It never ends.","Thinking `filter` stops the source"],
    ["`src.dropWhile(n -> n < 5).count()`","It never ends: the rest of the stream is endless.","Thinking `dropWhile` stops the source"]],["Which steps can stop the source?","Count the survivors of those."],"`takeWhile` and `limit` stop pulling; `filter` and `dropWhile` do not.",A(191))
  ]
 },
 /* ---------------- 6 ---------------- */
 {id:"sl-equiv",title:"Equivalent pipelines",studying:"how to decide whether two pieces of stream code do the same thing",why:"a whole question type shows one pipeline and asks which others give the same output",plain:"Different code can print identical text, and similar code can print different text.",concepts:["equivalent"],
  invariant:"Two pipelines are equivalent for a question only when both end and print the same text, line for line.",
  levers:["Change the source (`Stream.of`, a list, an array, `iterate`)","Use a method reference instead of a lambda","Replace `limit` with `takeWhile` or a source condition","Switch `println` and `print`"],
  terms:[["source","where the elements come from: a list, an array, listed values or a rule such as `iterate`"]],
  diagnostic:M("sl-eq-d","equivalent","easy",null,"Which expression gives the same elements as `Stream.of(1, 2, 3)`?",[
    ["`Stream.iterate(1, n -> n + 1).limit(3)`","The first three values of the series."],
    ["`Stream.iterate(1, n -> n + 1)`","It never stops after 3.","Forgetting the endless source"],
    ["`Stream.iterate(1, n -> n < 3, n -> n + 1)`","The condition shuts out 3.","Off by one at the boundary"]],["How many elements must come out?","Check the last one."],"A `limit` of three gives exactly 1, 2, 3.",A(192)),
  core:[
   {t:"p",text:"Two teammates print the same three herb names in capitals. One starts from an array, the other from listed values, and one writes `String::toUpperCase`. Do they print the same thing? You must be able to answer without running them."},
   {t:"p",text:"Think of two recipes for the same dish. The ingredients may come from different shops and the steps may be worded differently. What counts is the plate. The analogy stops here: for code, \"nearly the same plate\" is a different answer."},
   {t:"p",text:"**Why a checklist works.** Output depends on four things only: which values leave the last middle step, their order, how the final step writes them, and whether the program gets to the end. Compare those four and nothing else."},
   {t:"table",title:"Sources that can stand for each other",head:["Written as","Elements"],rows:[["`Stream.of(a, b, c)`","the listed values, in order"],["`Stream.of(arr)` or `Arrays.stream(arr)`","the array's values (an array of objects)"],["`list.stream()`","the list's values, in list order"],["`Stream.iterate(s, f).limit(k)`","the first `k` values of the series"],["`Stream.iterate(s, test, f)`","values of the series while the test holds"]]},
   {t:"code",lang:"java",title:"Three ways, one output",src:HERBS,lines:[[6,"an array as the source, with a method reference"],[9,"the same array through `Stream.of`, with lambdas"],[12,"a list with the same values: all three print `BASIL`, `DILL`, `SAGE` [assert:Tstreams_lambdas-193]"]]},
   {t:"ex",level:"foundation",title:"Four spellings of one series",problem:"What do the four lines show?",code:RANKS,lang:"java",asked:"Each printed line.",idea:"List the elements that reach `show` for every call.",steps:["Listed values: 3, 6, 9, 12.","`iterate` then `limit(4)`: the first four values, 3, 6, 9, 12.","The three-argument form keeps values up to and including 12.","Counting from 1, multiplied by 3, taken while at most 12: again 3, 6, 9, 12."],answer:"The same line four times: `3 6 9 12`",mistake:"Putting `limit` or `takeWhile` before `map` without changing the number in the test.",asserts:A(194)},
   {t:"whatIf",base:"`iterate(1, n -> n + 1).map(n -> n * 3).takeWhile(n -> n <= 12)` gives 3, 6, 9, 12.",twists:[
    {change:"`takeWhile` moves **above** `map`, with the same lambda.",predict:"What comes out?",answer:"It gives 3, 6, 9, 12, 15, 18, 21, 24, 27, 30, 33, 36.",why:"The test now sees the unmultiplied values 1 to 12, so twelve elements pass.",asserts:A(195)},
    {change:"`takeWhile` becomes `filter`.",predict:"Is the output still the same, and does it end?",answer:"It prints the same four values first but never ends.",why:"`filter` cannot stop the source, so the program is not equivalent.",asserts:A(196)},
    {change:"The test becomes `n < 12`.",predict:"What comes out?",answer:"It gives 3, 6, 9.",why:"12 now fails, so the gate closes before it.",asserts:A(197)}
   ]},
   {t:"ex",level:"exam",title:"Equal by luck",problem:"The test is `n < 5`. Compare `filter` with `takeWhile` on two orders of the same numbers.",code:LUCKY,lang:"java",asked:"The four printed lines.",idea:"On the first order all passing values stand at the front; on the second they do not.",steps:["On 2, 4, 7, 9 both steps give 2, 4.","On 7, 2, 9, 4, `filter` gives 2, 4.","`takeWhile` fails on the first value 7 and gives an empty line."],answer:"`2 4`, `2 4`, `2 4`, and an empty line",mistake:"Declaring two steps equivalent after checking friendly data only.",asserts:A(198)},
   {t:"contrast",title:"print or println",lang:"java",left:{label:"println",body:"Each element ends its own line.",code:".forEach(n -> System.out.println(n))"},right:{label:"print with a space",body:"All elements stay on one line.",code:".forEach(n -> System.out.print(n + \" \"))"},diff:"The method that writes each element.",rule:"Equal values are not enough: the layout of the text must match too.",asserts:A(199)},
   {t:"co",kind:"breaks",title:"When this breaks",text:"\"`System.out::println` can replace any printing lambda\" is false. The method reference prints exactly the element. A lambda such as `n -> System.out.println(n + 1)` prints something computed from it, so the reference would give different text unless a `map` does that computation first. [assert:Tstreams_lambdas-200]"}
  ],
  deep:[
   {t:"trace",title:"Elimination drill: target output 4, 5, 6 on three lines",cols:["Candidate","Values","Ends?","Verdict"],rows:[["`Stream.of(4, 5, 6)`","4 5 6","yes","same"],["`iterate(4, n -> n + 1).limit(3)`","4 5 6","yes","same"],["`iterate(4, n -> n + 1).filter(n -> n < 7)`","4 5 6, then overflow values much later","no","different"],["`iterate(1, n -> n + 1).skip(3).limit(3)`","4 5 6","yes","same"],["`Stream.of(6, 5, 4)`","6 5 4","yes","different order"]],asserts:A(201)},
   {t:"ex",level:"tricky",title:"Transformed before printing",problem:"Is `Stream.of(6, 7).forEach(n -> System.out.println(n * n));` equivalent to `Stream.of(6, 7).map(n -> n * n).forEach(System.out::println);`?",asked:"Yes or no, with the output.",idea:"Moving the computation from `forEach` into `map` changes where it happens, not what is printed.",steps:["The first prints the square of each number: 36, then 49.","In the second, `map` replaces each number with its square.","`println` then prints those values: 36, then 49."],answer:"Yes: both print `36` and `49`",mistake:"Thinking a `map` step is needed in both or neither.",asserts:A(202)},
   {t:"p",text:"**A fast method.** 1. Write the target output. 2. Strike every candidate that calls a method that does not exist or does not fit the element type. 3. Strike every candidate that cannot end. 4. Compare values, order and layout of the rest."}
  ],
  remember:["Compare values, order, layout and whether the code ends.","`limit`, a source condition and `takeWhile` can all cut an endless series.","A method reference behaves like the lambda that calls the same method.","Check boundaries: `<` against `<=`."],
  teachBack:{prompt:"Why is a pipeline that prints the right lines and then keeps running not equivalent?",model:"The given code ends after its last line. A program that never ends behaves differently, even if its first lines match."},
  quiz:[
   M("sl-eq-q1","equivalent","medium","REVERSE","The target prints `go` and `stop` on two lines. Which candidates match?",[
    ["`Stream.of(\"go\", \"stop\").forEach(System.out::println);`","Both words, one per line."],
    ["`List.of(\"go\", \"stop\").stream().forEach(w -> System.out.println(w));`","A list source and a lambda give the same text."],
    ["`Stream.of(\"go\", \"stop\").forEach(System.out::print);`","Both words land on one line.","Ignoring the layout"],
    ["`Stream.of(\"go\", \"stop\").limit(1).forEach(System.out::println);`","Only the first word appears.","Ignoring the count"]],["How many lines must appear?","Which candidates write a line break?"],"Same values and one line each.",A(203)),
   T("SA","sl-eq-q2","equivalent","medium",null,"Type the printed text.\n"+J(`import java.util.stream.*;
public class Main {
    public static void main(String[] args) {
        Stream.iterate(1, n -> n + 1)
              .skip(2)
              .limit(3)
              .forEach(n -> System.out.print(n + " "));
    }
}`),"3 4 5",["Which values are skipped?","How many pass after that?"],"Skip 1 and 2, then take 3, 4, 5.",A(204)),
   M("sl-eq-q3","equivalent","hard","BOUNDARY","`a` is `Stream.of(1, 2, 3).filter(n -> n > 9)`. Each stream is followed by `.forEach(System.out::println)`. Which candidates also print nothing and end?",[
    ["`Stream.of(1, 2, 3).limit(0)`","No element passes."],
    ["`Stream.of(1, 2, 3).skip(5)`","Skipping more than there are is allowed and leaves nothing."],
    ["`Stream.of(1, 2, 3).dropWhile(n -> n > 9)`","The first element fails the test, so nothing is dropped.","Reading `dropWhile` as `filter`"],
    ["`Stream.iterate(1, n -> n + 1).filter(n -> n < 0)`","Positive values are rejected without end; after overflow negative ones would even appear.","Thinking `filter` ends a stream"]],["Which candidates emit no element?","Which of those finish?"],"`limit(0)` and a large `skip` give an empty, finished stream.",A(205)),
   M("sl-eq-q4","equivalent","hard","FLIP","A list holds 10, 20, 30 in this order. Which change to `list.stream().filter(n -> n < 25)` keeps the output for **this** list but may change it for another order?",[
    ["Use `takeWhile` instead of `filter`","The passing values are at the front here only."],
    ["Use `map` instead of `filter`","That changes the output for this list too.","Reading `map` as `filter`"],
    ["Use `dropWhile` instead of `filter`","That gives 30 for this list.","Swapping take and drop"]],["Which candidate agrees on 10, 20, 30?","Would it still agree on 30, 10?"],"The gate agrees only while passing values come first.",A(206))
  ]
 }
 ],
 practice:[
  /* Beginner */
  T("SA","sl-p1","lambda-syntax","easy",null,"Type the printed text.\n"+J(`interface Calc { int of(int a, int b); }
public class Main {
    public static void main(String[] args) {
        Calc gap = (a, b) -> a - b;
        System.out.println(gap.of(4, 11));
    }
}`),"-7",["Which parameter receives 4?","Subtract in the order written."],"`4 - 11` is -7.",A(210)),
  M("sl-p2","functional-iface","easy",null,"Which library interface fits `x -> System.out.println(x)` for a `String` `x`?",[
    ["`Consumer<String>`","One value goes in and nothing comes out."],
    ["`Predicate<String>`","A predicate must return a `boolean`.","Ignoring the result type"],
    ["`Supplier<String>`","A supplier takes no argument.","Ignoring the parameter"]],["What goes in?","What comes out?"],"A printing lambda consumes a value.",A(211)),
  T("NUM","sl-p3","foreach-count","easy","BOUNDARY","What does this print?\n"+J(`import java.util.stream.*;
public class Main {
    public static void main(String[] args) {
        long k = Stream.of(7, 7, 7, 7)
                       .filter(n -> n > 7)
                       .count();
        System.out.println(k);
    }
}`),0,["Is 7 greater than 7?","What does `count` give for an empty flow?"],"Nothing passes the strict test, so the count is 0.",A(212)),
  M("sl-p4","lazy-once","easy",null,"Which of these are **intermediate** operations, so that calling them alone moves no element?",[
    ["`map`","It returns a new stream."],
    ["`skip`","It returns a new stream."],
    ["`forEach`","It is terminal and runs the pipeline.","Mixing the two kinds"],
    ["`count`","It is terminal and returns a number.","Mixing the two kinds"]],["Which ones return a stream?","Which ones produce a final result?"],"Steps that return a stream are intermediate.",A(213)),
  /* Intermediate */
  M("sl-p5","lambda-syntax","medium","REVERSE","`interface Maker { int make(); }` Which declarations compile **and** make `m.make()` return 9?",[
    ["`Maker m = () -> 9;`","No parameters, and the expression is returned."],
    ["`Maker m = () -> { return 3 * 3; };`","The block returns 9."],
    ["`Maker m = -> 9;`","Empty brackets are required.","Dropping the empty brackets"],
    ["`Maker m = () -> { 9; };`","A bare number is not a statement and nothing is returned.","Expecting a block to return by itself"]],["How many parameters does `make` have?","How does a block give a value back?"],"Empty brackets, then an expression or a `return`.",A(214)),
  T("SA","sl-p6","lambda-syntax","medium","BOUNDARY","Type the output as printed.\n"+J(`import java.util.function.*;
public class Main {
    public static void main(String[] args) {
        Supplier<Integer> s = () -> {
            System.out.print("[made]");
            return 2;
        };
        System.out.print("[start]");
        System.out.print(s.get() + s.get());
    }
}`),"[start][made][made]4",["How often is `get` called?","Both calls finish before the sum is printed."],"Each call runs the body; the sum 4 is printed after both.",A(215)),
  M("sl-p7","functional-iface","hard","FLIP","`interface Rule { boolean ok(int n); }` and a method takes a `Rule`. Which change makes the call `use(n -> n > 0)` stop compiling?",[
    ["Add `boolean bad(int n);` to `Rule`","Two abstract methods remove the single target."],
    ["Replace `interface Rule` with `abstract class Rule` holding the same abstract method","A lambda cannot fill a class."],
    ["Add a `static` method with a body to `Rule`","Static methods do not count.","Counting a static method"],
    ["Rename the method `ok` to `holds` (and its call)","The lambda never mentions the name.","Thinking the lambda knows the name"]],["How many abstract methods remain?","Is the target still an interface?"],"The target must stay an interface with one abstract method.",A(216)),
  T("NUM","sl-p8","lazy-once","medium","BOUNDARY","How many lines are printed in total?\n"+J(`import java.util.stream.*;
public class Main {
    public static void main(String[] args) {
        Stream.of("a", "b", "c")
              .filter(s -> {
                  System.out.println("check " + s);
                  return false;
              })
              .limit(1)
              .forEach(System.out::println);
    }
}`),3,["Does any element reach `limit`?","How far must the search go?"],"Nothing passes, so all three are checked and none is printed by `forEach`.",A(217)),
  /* Advanced twist */
  T("SA","sl-p9","take-drop","medium","REP-SHIFT","A trace table shows a `dropWhile(n -> n < 6)` step: row 1 element 2 test `true`; row 2 element 7 test `false`; row 3 element 1; row 4 element 9. Type the elements that come out, separated by spaces.","7 1 9",["Where does the first `false` stand?","Rows after it are not tested."],"Everything from 7 onwards passes.",A(218)),
  M("sl-p10","take-vs-filter","hard","REVERSE","`src` is `Stream.iterate(3, n -> n + 3)`. The program must print 3, 6, 9 and **end**. Which endings work?",[
    ["`src.takeWhile(n -> n <= 9).forEach(System.out::println);`","The gate closes at 12."],
    ["`src.limit(3).forEach(System.out::println);`","Three elements, then stop."],
    ["`src.filter(n -> n <= 9).forEach(System.out::println);`","It never ends.","Thinking `filter` ends a stream"],
    ["`src.dropWhile(n -> n > 9).limit(2).forEach(System.out::println);`","The first value fails the dropping test, so only 3 and 6 appear.","Swapping take and drop"]],["Which steps stop the source?","How many lines does each give?"],"A closing gate or a count of three.",A(219)),
  T("SA","sl-p11","take-drop","hard","BOUNDARY","Type the printed text.\n"+J(`import java.util.stream.*;
public class Main {
    public static void main(String[] args) {
        Stream.of(5, 6, 7)
              .dropWhile(n -> n > 100)
              .takeWhile(n -> n > 100)
              .forEach(n -> System.out.print(n));
        System.out.print("end");
    }
}`),"end",["What does `dropWhile` remove when the first test fails?","What does `takeWhile` pass when its first test fails?"],"Nothing is dropped, then nothing is taken, so only `end` appears.",A(220)),
  M("sl-p12","equivalent","medium","REVERSE","Target: `Stream.of(2, 4, 8).forEach(n -> System.out.print(n + \",\"));` Which candidates print the same text and end?",[
    ["`Stream.iterate(2, n -> n * 2).limit(3).forEach(n -> System.out.print(n + \",\"));`","2, 4, 8."],
    ["`Stream.iterate(2, n -> n < 10, n -> n * 2).forEach(n -> System.out.print(n + \",\"));`","16 fails the condition, so the stream ends after 8."],
    ["`Stream.iterate(2, n -> n + 2).limit(3).forEach(n -> System.out.print(n + \",\"));`","It gives 2, 4, 6.","Mixing adding and doubling"],
    ["`Stream.of(2, 4, 8).forEach(System.out::print);`","The commas are missing.","Ignoring the layout"]],["List the values of each source.","Then compare the separators."],"Values and separators must both match.",A(221)),
  /* Exam-style transfer */
  T("SA","sl-p13","equivalent","hard","REP-SHIFT","Rewrite in your head as a loop and type the output.\n"+J(`import java.util.stream.*;
public class Main {
    public static void main(String[] args) {
        Stream.iterate(0, n -> n + 1)
              .filter(n -> n % 3 == 1)
              .map(n -> n * n)
              .limit(3)
              .forEach(n -> System.out.print(n + " "));
    }
}`),"1 16 49",["Which numbers leave remainder 1 when divided by 3?","Square the first three."],"1, 4 and 7 are the first survivors; their squares are 1, 16, 49.",A(222)),
  M("sl-p14","lazy-once","hard","FLIP","`Stream<String> s = Stream.of(\"u\", \"v\");` followed by `long a = s.count();` and then `long b = s.count();`. What happens?",[
    ["It compiles and throws `IllegalStateException` at the second call","The stream object was already consumed."],
    ["`a` and `b` are both 2","A stream cannot be run twice.","Thinking a stream is a collection"],
    ["It does not compile","The types are correct; the failure happens at run time.","Mixing compile time and run time"]],["Is the second call made on the same object?","Who can notice the reuse?"],"A second terminal call on one stream throws.",A(223)),
  T("NUM","sl-p15","take-vs-filter","hard","FLIP","What number does this print?\n"+J(`import java.util.stream.*;
public class Main {
    public static void main(String[] args) {
        long k = Stream.of(1, 2, 9, 3, 4)
                       .filter(n -> n < 5)
                       .count()
               - Stream.of(1, 2, 9, 3, 4)
                       .takeWhile(n -> n < 5)
                       .count();
        System.out.println(k);
    }
}`),2,["Count the survivors of each separately.","Where does the gate close?"],"`filter` keeps 4 values and `takeWhile` keeps 2, so the difference is 2.",A(224)),
  M("sl-p16","foreach-count","medium",null,"Which statements about the end of a pipeline are true?",[
    ["`count()` returns a `long`","That is its declared result type."],
    ["`forEach` returns nothing","It exists to perform an action."],
    ["`int k = Stream.of(1).count();` compiles","A `long` does not fit an `int` without a cast.","Treating the count as an `int`"],
    ["`forEach` returns the stream so that more steps can follow","It is terminal.","Treating `forEach` as a middle step"]],["What type does `count` declare?","Can anything follow `forEach`?"],"`count` gives a `long`; `forEach` ends the pipeline.",A(225))
 ],
 remember:{
  facts:["A lambda fills an interface with exactly one abstract method.","Middle steps are lazy; a terminal operation starts the flow, one element at a time (`sorted()` waits for all elements first).","`filter` keeps or drops; `map` replaces.","`iterate` with two arguments never ends; `limit` or `takeWhile` can stop it, `filter` cannot.","`takeWhile` closes at the first failure; `dropWhile` opens there.","A stream is used once."],
  traps:[{text:"Wrong: \"each step finishes the whole list before the next starts\". Right: each element goes through the whole chain in turn.",cause:"Reading the pipeline like separate loops"},
   {text:"Wrong: \"`map` with a test keeps the passing elements\". Right: it replaces every element with `true` or `false`.",cause:"Reading `map` as `filter`"},
   {text:"Wrong: \"`filter` will end an endless stream once values get too big\". Right: it never ends; overflow even brings negative values back.",cause:"Treating `filter` as a stop signal"},
   {text:"Wrong: \"`takeWhile` keeps every passing element\". Right: it stops at the first failure.",cause:"Reading `takeWhile` as `filter`"},
   {text:"Wrong: \"`dropWhile` removes every passing element\". Right: only those at the front.",cause:"Reading `dropWhile` as a reversed `filter`"},
   {text:"Wrong: \"an abstract class with one method can take a lambda\". Right: only an interface can.",cause:"Treating a class like an interface"},
   {text:"Wrong: \"`n % 2 == 1` finds all odd numbers\". Right: negative odd numbers give -1.",cause:"Forgetting the sign of the remainder"}],
  formulas:[
   {tex:"`source` then `middle steps` then `one terminal step`",means:"the shape of every pipeline",when:"any stream",breaksWhen:"the terminal step is missing: nothing runs"},
   {tex:"`filter(Predicate)`",means:"same element or nothing",when:"you decide who stays",breaksWhen:"the source is endless and you expect it to stop: it never does"},
   {tex:"`map(Function)`",means:"one new value per element",when:"you change values or types",breaksWhen:"a later step needs a field of the old object: compile error"},
   {tex:"`skip(k)`, `limit(k)`",means:"drop the first k arrivals; pass at most k",when:"controlling size",breaksWhen:"`limit` stands after a test that fewer than k values pass on an endless source: no end"},
   {tex:"`iterate(seed, f)`",means:"seed, f(seed), f(f(seed)), without end",when:"building a series",breaksWhen:"nothing downstream stops the pulling"},
   {tex:"`iterate(seed, test, f)`",means:"the series while the test holds",when:"a `for`-loop style source",breaksWhen:"the seed fails the test: the stream is empty"},
   {tex:"`takeWhile(p)`",means:"the front run that satisfies p",when:"cutting at the first failure",breaksWhen:"p never fails on a very long or endless source: no early stop"},
   {tex:"`dropWhile(p)`",means:"everything from the first failure on",when:"removing a front run",breaksWhen:"used to end an endless stream: the rest is still endless"},
   {tex:"functional interface = one abstract method",means:"a lambda may be its body",when:"passing behaviour",breaksWhen:"the target is a class, has two abstract methods, or is unknown as with `var`",asserts:A(110)}],
  cues:[["what is the output","write the source values, then one row per step"],["`iterate`","write a few values and find what stops the pulling"],["choose the code that gives the same output","write the target text, then strike candidates that fail to compile or end"],["`CODE BLOCK` that prints names","check the element type after every step"],["define the interface so the output is","count abstract methods and check it is an interface"]],
  selector:[["`filter`","`map`","you want to remove elements, not change them"],["`takeWhile`","`filter`","you want to stop at the first failure"],["`limit`","`takeWhile`","you know how many, not which condition"],["three-argument `iterate`","`iterate` and `filter`","the series must end by itself"]],
  examMoves:[["pipeline output","one element at a time, or one row per step",60,"count the lines and check their order"],["filter or map blank","write the element type after each step",45,"a field is used only on the object type"],["same output","target text first, then eliminate",90,"every kept candidate ends"],["endless stream","find the stopping step",60,"`filter` is not one"],["lambda declaration","interface, one abstract method, fitting parameters",45,"no class, no second method"]],
  hooks:["No terminal step, no movement.","Filter guards, map changes.","Take stops, drop starts.","Filter never says stop."]
 },
 methodCards:[
  {qType:"What is the output",recipe:"Write the source values; push them one by one through the steps (at `sorted()`, hold everything until the last element arrives, then sort); note what `skip` and `limit` have counted."},
  {qType:"Fill the CODE BLOCK",recipe:"Write the element type after every step; reject any use of a member the type does not have; then check the printed values."},
  {qType:"iterate pipeline",recipe:"List candidates in order, mark which survive, and stop when `limit` is full."},
  {qType:"Same output as the CODE BLOCK",recipe:"Fix the target text; strike code that does not compile, never ends, or differs in values, order or layout."},
  {qType:"takeWhile or dropWhile",recipe:"Find the first element that fails the test; split the list there."},
  {qType:"Interface for a lambda",recipe:"Interface, not class; exactly one abstract method; parameters that fit."}
 ],
 flash:[
  {front:"When does a stream pipeline start to run?",back:"When a terminal operation is called.",kind:"idea"},
  {front:"In what order do elements move?",back:"One element through all steps, then the next.",kind:"idea"},
  {front:"What can `filter` change about an element?",back:"Nothing; it only keeps or drops it.",kind:"idea"},
  {front:"What can `map` change about the number of elements?",back:"Nothing; it replaces each one.",kind:"idea"},
  {front:"Two filters in a row mean what?",back:"Both tests, as with `&&`.",kind:"idea"},
  {front:"`takeWhile` at the first failing element?",back:"Drops it and stops.",kind:"idea"},
  {front:"`dropWhile` at the first failing element?",back:"Keeps it and everything after it.",kind:"idea"},
  {front:"First move for an `iterate` question?",back:"Write the first few source values and find the stopping step.",kind:"move"},
  {front:"First move for a filter or map blank?",back:"Write the element type after each step.",kind:"move"},
  {front:"First move for a same-output question?",back:"Write the target output exactly.",kind:"move"},
  {front:"What makes an interface functional?",back:"Exactly one abstract method.",kind:"idea"},
  {front:"When does \"`filter` shortens the stream\" break?",back:"On an endless source: it never ends the flow.",kind:"breaks"},
  {front:"When does \"a lambda gets a type from its place\" break?",back:"With `var` or `Object`: there is no target.",kind:"breaks"},
  {front:"When may middle steps not run although `count` is called?",back:"When the size is already known from the source.",kind:"breaks"}
 ],
 test:[
  T("SA","sl-t1","lazy-once","hard","FLIP","Type the printed text.\n"+J(`import java.util.stream.*;
public class Main {
    public static void main(String[] args) {
        Stream.of(1, 2, 3, 4)
              .map(n -> { System.out.print("m" + n + " "); return n * n; })
              .filter(n -> n > 1)
              .limit(2)
              .forEach(n -> System.out.print("=" + n + " "));
    }
}`),"m1 m2 =4 m3 =9",["Follow one element all the way before the next.","When is `limit` full?"],"1 fails the test; 2 and 3 each print their map mark and then their square. 4 is never pulled.",A(230)),
  M("sl-t2","filter-vs-map","medium","REVERSE","`List<String> pets = List.of(\"cat\", \"horse\");` Which pipelines print `5` only?",[
    ["`pets.stream().filter(p -> p.length() > 3).map(p -> p.length()).forEach(System.out::println);`","Only `horse` passes and becomes 5."],
    ["`pets.stream().map(p -> p.length()).filter(n -> n > 3).forEach(System.out::println);`","Lengths 3 and 5, of which 5 passes."],
    ["`pets.stream().map(p -> p.length() > 3).forEach(System.out::println);`","It prints booleans.","Reading `map` as `filter`"],
    ["`pets.stream().map(p -> p.length()).filter(p -> p.length() > 3).forEach(System.out::println);`","After the `map` the element is an `Integer`, which has no `length()`; it does not compile.","Using the old type after `map`"]],["What type flows after each step?","What reaches `forEach`?"],"Test and map in either order, as long as each lambda fits the type it receives.",A(231)),
  T("NUM","sl-t3","iterate-limit","medium","BOUNDARY","What number does this print?\n"+J(`import java.util.stream.*;
public class Main {
    public static void main(String[] args) {
        long k = Stream.iterate(100, n -> n / 2)
                       .limit(10)
                       .filter(n -> n == 0)
                       .count();
        System.out.println(k);
    }
}`),3,["Halve repeatedly with whole-number division.","Count the zeros among the ten values."],"The values are 100, 50, 25, 12, 6, 3, 1, 0, 0, 0, so three are zero.",A(232)),
  T("SA","sl-t4","take-drop","medium",null,"Type the printed text.\n"+J(`import java.util.stream.*;
public class Main {
    public static void main(String[] args) {
        Stream.of(8, 6, 3, 10, 1)
              .takeWhile(n -> n > 5)
              .forEach(n -> System.out.print(n + " "));
        System.out.print("| ");
        Stream.of(8, 6, 3, 10, 1)
              .dropWhile(n -> n > 5)
              .forEach(n -> System.out.print(n + " "));
    }
}`),"8 6 | 3 10 1",["Which element fails first?","Split the list there."],"The split is just before 3.",A(233)),
  M("sl-t5","functional-iface","medium",null,"`interface Grader<T> { String grade(T t); }` Which declarations compile?",[
    ["`Grader<Integer> g = n -> n > 40 ? \"P\" : \"F\";`","An `Integer` goes in and a `String` comes out."],
    ["`Grader<String> g = String::toUpperCase;`","The reference takes a `String` and returns a `String`."],
    ["`Grader<Integer> g = n -> n > 40;`","The result is a `boolean`, not a `String`.","Ignoring the result type"],
    ["`Grader<Integer> g = n -> System.out.println(n);`","`println` gives no value.","Ignoring the result type"]],["What must come out?","Check each body's type."],"The body must produce a `String`.",A(234)),
  T("SA","sl-t6","pipeline-order","medium","REP-SHIFT","A belt table: source 9, 4, 7, 2, 6; step 1 keeps values over 3; step 2 adds 1; step 3 skips 2. Type the values that reach the end, separated by spaces.","8 7",["Apply step 1 to all five.","Skip counts what arrives at step 3."],"Step 1 keeps 9, 4, 7, 6; step 2 gives 10, 5, 8, 7; skipping two leaves 8 and 7.",A(235)),
  M("sl-t7","equivalent","hard","REVERSE","Target: `Stream.of(10, 20, 30).forEach(System.out::println);` Which candidates are equivalent?",[
    ["`Stream.iterate(10, n -> n <= 30, n -> n + 10).forEach(System.out::println);`","Ends after 30."],
    ["`Stream.of(1, 2, 3).map(n -> n * 10).forEach(System.out::println);`","The same three values."],
    ["`Stream.iterate(10, n -> n + 10).takeWhile(n -> n < 30).forEach(System.out::println);`","30 is shut out.","Off by one at the boundary"],
    ["`Stream.iterate(10, n -> n + 10).filter(n -> n <= 30).forEach(System.out::println);`","It never ends.","Thinking `filter` ends a stream"]],["Which candidates end?","Is 30 included?"],"Same values and a real end.",A(236)),
  T("NUM","sl-t8","foreach-count","medium",null,"What number does this print?\n"+J(`import java.util.*;
public class Main {
    public static void main(String[] args) {
        List<Integer> xs = List.of(4, 11, 15, 8, 23);
        long k = xs.stream()
                   .filter(x -> x > 7)
                   .filter(x -> x % 2 != 0)
                   .count();
        System.out.println(k);
    }
}`),3,["Apply the first test, then the second.","Count what is left."],"11, 15 and 23 pass both tests.",A(237))
 ],
 checklist:["I can write a lambda for a given interface","I can say whether a type can take a lambda","I can list the printed lines of a pipeline in the right order","I can choose between `filter` and `map` and name the element type after each step","I can trace `iterate` with `limit` and say whether it ends","I can split a list for `takeWhile` and `dropWhile`","I can judge whether two pipelines give the same output"],
 cheat:{
  methods:["One element at a time through the whole chain.","Element type after every step.","Endless source: find what stops the pulling.","`takeWhile` and `dropWhile`: cut at the first failure."],
  traps:["`map` with a test prints booleans.","`filter` never ends an endless stream.","`int` overflow makes negative values.","A stream cannot be reused.","A lambda cannot fill a class."]
 }
});
})();
