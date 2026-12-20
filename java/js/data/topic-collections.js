/* Topic: collections (Week 6). All teaching text is [ADDED]; every program is fresh (no past-question code).
 * Programs shown here are compiled and run by tests/assertions_collections.py, which reads them from this file.
 * HashMap and HashSet order is unspecified by contract: no program here prints it and no text promises it. */
(function(){
function A(){return [].slice.call(arguments).map(function(n){return "Tcollections-"+n})}
function J(src){return "```java\n"+src+"\n```"}
/* choice question: rows are [choice, why, cause]; a row without a cause is correct */
var nM=0;
function M(id,concept,diff,twist,stem,rows,hints,explain,asserts){
  /* rows are written right-first; turn them by a running count so keys are spread */
  var by=(nM++*3+1)%rows.length;rows=rows.slice(by).concat(rows.slice(0,by));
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
function STRIP(kind,title,rows){return {kind:kind,title:title,items:rows.map(function(r){return {id:r[0],value:r[1]}})}}
function QUEUE(title,rows){return STRIP("queue",title,rows)}
function ARR(title,rows){return STRIP("arr",title,rows)}
/* printed lines so far */
function LOG(lines){return QUEUE("Printed so far",lines.map(function(x,i){return ["log"+i,x]}))}
/* the slots of a sequence as the fields of one heap object: slots(["a","b"]) -> {"[0]":"a","[1]":"b"} */
function slots(a){var o={};a.forEach(function(v,i){o["["+i+"]"]=String(v)});return o}
function F(canvas,active,metrics,caption,sync,edge,asserts){var f={canvas:canvas,active:active,metrics:metrics,caption:caption};if(sync)f.sync=sync;if(edge)f.actionEdge={from:edge[0],to:edge[1],label:edge[2]};if(asserts)f.asserts=asserts;return f}

/* ================= programs: choosing and looping ================= */
var ALIAS=`import java.util.*;
public class Main {
    public static void main(String[] args) {
        Map<String, List<Integer>> temps = new TreeMap<>();
        temps.put("east", new ArrayList<>(List.of(18, 21)));
        temps.put("west", new ArrayList<>(List.of(15)));
        List<Integer> view = temps.get("east");
        view.add(24);
        System.out.println(temps);
        view = temps.get("west");
        System.out.println(view.size() + " " + temps.get("east").size());
    }
}`;
var RAIN=`import java.util.*;
public class Main {
    public static void main(String[] args) {
        List<Integer> rain = new ArrayList<>();
        rain.add(12);
        rain.add(7);
        rain.add(30);
        int total = 0;
        for (int mm : rain) {
            total += mm;
        }
        System.out.println("total " + total);
        System.out.println("average " + total / rain.size());
    }
}`;
var CLUBS=`import java.util.*;
public class Main {
    public static void main(String[] args) {
        Map<String, List<String>> clubs = new TreeMap<>();
        clubs.put("rowing", List.of("Ivo", "Perpetua"));
        clubs.put("chess", List.of("Bartholomew", "Ng", "Oyelaran"));
        String longest = "";
        for (List<String> members : clubs.values()) {
            for (String name : members) {
                if (name.length() > longest.length()) {
                    longest = name;
                }
            }
        }
        System.out.println(longest + " of " + clubs.size() + " clubs");
    }
}`;
var REMOVE=`import java.util.*;
public class Main {
    public static void main(String[] args) {
        List<Integer> lanes = new ArrayList<>(List.of(5, 1, 8));
        lanes.remove(1);
        System.out.println(lanes);
        List<Integer> bibs = new ArrayList<>(List.of(5, 1, 8));
        bibs.remove(Integer.valueOf(5));
        System.out.println(bibs);
    }
}`;
var NOCHANGE=`import java.util.*;
public class Main {
    public static void main(String[] args) {
        List<Integer> fares = new ArrayList<>(List.of(30, 45));
        for (int fare : fares) {
            fare = fare * 2;
        }
        System.out.println(fares);
    }
}`;

/* ================= programs: map order ================= */
var BOARD=`import java.util.*;
public class Main {
    public static void main(String[] args) {
        Map<String, Integer> arrival = new LinkedHashMap<>();
        Map<String, Integer> sorted = new TreeMap<>();
        String[] routes = {"M7", "C2", "K9", "C2"};
        int[] minutes = {4, 11, 6, 3};
        for (int i = 0; i < routes.length; i++) {
            arrival.put(routes[i], minutes[i]);
            sorted.put(routes[i], minutes[i]);
        }
        System.out.println(arrival);
        System.out.println(sorted);
    }
}`;
var BIRDS=`import java.util.*;
public class Main {
    public static void main(String[] args) {
        Map<String, Integer> seen = new HashMap<>();
        seen.put("heron", 2);
        seen.put("wren", 9);
        seen.put("owl", 1);
        Map<String, Integer> index = new TreeMap<>(seen);
        index.remove("owl");
        index.put("kite", 4);
        System.out.println(index);
        System.out.println(index.containsKey("owl") + " " + seen.containsKey("owl"));
    }
}`;
var VIEWS=`import java.util.*;
public class Main {
    public static void main(String[] args) {
        var locker = new TreeMap<Integer, String>();
        locker.put(30, "Zed");
        locker.put(4, "Ama");
        String old = locker.put(30, "Lin");
        System.out.println(old);
        System.out.println(locker.keySet() + " " + locker.values());
        for (Map.Entry<Integer, String> e : locker.entrySet()) {
            System.out.println(e.getKey() + ":" + e.getValue());
        }
    }
}`;
var NATURAL=`import java.util.*;
public class Main {
    public static void main(String[] args) {
        var words = new TreeMap<String, Integer>();
        words.put("apt", 1);
        words.put("Zulu", 2);
        words.put("10", 3);
        words.put("9", 4);
        System.out.println(words.keySet());
    }
}`;
var NULLKEY=`import java.util.*;
public class Main {
    public static void main(String[] args) {
        var loose = new LinkedHashMap<String, Integer>();
        loose.put(null, 1);
        System.out.println(loose);
        var strict = new TreeMap<String, Integer>();
        strict.put(null, 1);
        System.out.println(strict);
    }
}`;

/* ================= programs: accumulate and merge ================= */
var LETTERS=`import java.util.*;
public class Main {
    public static void main(String[] args) {
        Map<Character, Integer> tally = new LinkedHashMap<>();
        for (char c : "bobbin".toCharArray()) {
            tally.put(c, tally.getOrDefault(c, 0) + 1);
        }
        System.out.println(tally);
    }
}`;
var PARCEL=`import java.util.*;
public class Main {
    public static void main(String[] args) {
        Map<String, Integer> kilos = new LinkedHashMap<>();
        kilos.merge("van", 40, (old, extra) -> old + extra);
        kilos.merge("bike", 6, (old, extra) -> old + extra);
        kilos.merge("van", 25, (old, extra) -> old + extra);
        System.out.println(kilos);
    }
}`;
var STOCK=`import java.util.*;
public class Main {
    public static void main(String[] args) {
        Map<String, Integer> shelf = new TreeMap<>();
        shelf.put("glue", 8);
        shelf.put("tape", 3);
        shelf.merge("glue", 5, (have, sold) -> have - sold);
        shelf.merge("tape", 3, (have, sold) -> have.equals(sold) ? null : have - sold);
        shelf.merge("pins", 7, (have, sold) -> have - sold);
        System.out.println(shelf);
    }
}`;
var NOTE=`import java.util.*;
public class Main {
    public static void main(String[] args) {
        Map<String, String> log = new TreeMap<>();
        String[][] events = {{"gate", "open"}, {"pump", "on"}, {"gate", "shut"}};
        for (String[] e : events) {
            log.merge(e[0], e[1], (before, now) -> before + ">" + now);
        }
        System.out.println(log);
    }
}`;
var MISSING=`import java.util.*;
public class Main {
    public static void main(String[] args) {
        Map<String, Integer> laps = new TreeMap<>();
        laps.put("Noor", 3);
        System.out.println(laps.get("Teo"));
        int next = laps.get("Teo") + 1;
        System.out.println(next);
    }
}`;
var NULLVAL=`import java.util.*;
public class Main {
    public static void main(String[] args) {
        Map<String, Integer> seats = new HashMap<>();
        seats.put("A", null);
        System.out.println(seats.getOrDefault("A", 50));
        System.out.println(seats.getOrDefault("B", 50));
        seats.merge("A", 2, (x, y) -> x * y);
        System.out.println(seats.get("A"));
    }
}`;

/* ================= programs: sets ================= */
var SIGNIN=`import java.util.*;
public class Main {
    public static void main(String[] args) {
        Set<String> seen = new LinkedHashSet<>();
        Set<String> repeated = new TreeSet<>();
        for (String id : new String[]{"R12", "B40", "R12", "A07", "B40", "R12"}) {
            if (!seen.add(id)) {
                repeated.add(id);
            }
        }
        System.out.println(repeated);
        System.out.println(seen.remove("R12") + " " + seen.remove("Z99"));
        seen.add("R12");
        System.out.println(seen);
    }
}`;
var REORDER=`import java.util.*;
public class Main {
    public static void main(String[] args) {
        Map<Integer, Set<String>> byLength = new TreeMap<>();
        for (String word : "saw nails brush hinge saw".split(" ")) {
            if (!byLength.containsKey(word.length())) {
                byLength.put(word.length(), new TreeSet<>());
            }
            byLength.get(word.length()).add(word);
        }
        System.out.println(byLength);
    }
}`;
var STAMP=`import java.util.*;
class Stamp {
    private final int code;
    Stamp(int code) { this.code = code; }
    @Override
    public boolean equals(Object o) {
        return o instanceof Stamp && ((Stamp) o).code == code;
    }
    @Override
    public int hashCode() { return code; }
}
public class Main {
    public static void main(String[] args) {
        Set<Stamp> album = new HashSet<>();
        System.out.println(album.add(new Stamp(6)));
        System.out.println(album.add(new Stamp(9)));
        System.out.println(album.add(new Stamp(6)));
        System.out.println(album.size() + " " + album.contains(new Stamp(9)));
    }
}`;
var NOHASH=STAMP.replace(`    @Override
    public int hashCode() { return code; }
`,"");
var ADDALL=`import java.util.*;
public class Main {
    public static void main(String[] args) {
        TreeSet<Integer> distinct = new TreeSet<>(List.of(7, 2, 7, 11, 2));
        System.out.println(distinct.add(11) + " " + distinct.remove(7) + " " + distinct.add(7));
        System.out.println(distinct + " " + distinct.first() + " " + distinct.last());
    }
}`;
var NOCOMP=`import java.util.*;
class Kite {
    int span;
    Kite(int span) { this.span = span; }
}
public class Main {
    public static void main(String[] args) {
        Set<Kite> loose = new HashSet<>();
        loose.add(new Kite(2));
        System.out.println(loose.size());
        Set<Kite> ranked = new TreeSet<>();
        ranked.add(new Kite(2));
        System.out.println(ranked.size());
    }
}`;

/* ================= programs: iterators ================= */
var PRUNE=`import java.util.*;
public class Main {
    public static void main(String[] args) {
        List<Integer> waits = new ArrayList<>(List.of(4, 65, 90, 12));
        Iterator<Integer> walker = waits.iterator();
        while (walker.hasNext()) {
            int minutes = walker.next();
            if (minutes > 60) {
                walker.remove();
            }
        }
        System.out.println(waits);
    }
}`;
var SORTDESK=`import java.util.*;
public class Main {
    public static void main(String[] args) {
        List<String> desk = new ArrayList<>(List.of("memo", "x-old", "invoice", "x-spam", "map"));
        int longer = 0;
        Iterator<String> it = desk.iterator();
        while (it.hasNext()) {
            String paper = it.next();
            if (paper.startsWith("x-")) {
                it.remove();
            } else if (paper.length() > 3) {
                longer++;
            }
        }
        System.out.println(desk);
        System.out.println(longer);
    }
}`;
var CME=`import java.util.*;
public class Main {
    public static void main(String[] args) {
        List<String> crew = new ArrayList<>(List.of("Ada", "Bo", "Cyr", "Dee"));
        for (String name : crew) {
            System.out.println(name);
            if (name.equals("Ada")) {
                crew.remove(name);
            }
        }
        System.out.println(crew);
    }
}`;
var SILENT=CME.replace('if (name.equals("Ada")) {','if (name.equals("Cyr")) {');
var FIXED=`import java.util.*;
public class Main {
    public static void main(String[] args) {
        List<String> doors = List.of("north", "south");
        Iterator<String> it = doors.iterator();
        System.out.println(it.next());
        it.remove();
        System.out.println(doors);
    }
}`;

/* ================= programs: list iterators ================= */
var TITLES=`import java.util.*;
public class Main {
    public static void main(String[] args) {
        List<String> tracks = new ArrayList<>(List.of("intro", "rain", "outro"));
        ListIterator<String> cur = tracks.listIterator();
        while (cur.hasNext()) {
            int at = cur.nextIndex();
            String t = cur.next();
            cur.set(at + "-" + t);
        }
        System.out.println(tracks);
    }
}`;
var BREAKS_=`import java.util.*;
public class Main {
    public static void main(String[] args) {
        List<String> day = new LinkedList<>(List.of("maths", "gym", "art", "gym"));
        ListIterator<String> cur = day.listIterator();
        while (cur.hasNext()) {
            if (cur.next().equals("gym")) {
                cur.add("rest");
            }
        }
        System.out.println(day);
        while (cur.hasPrevious()) {
            String s = cur.previous();
            if (s.equals("rest")) {
                cur.remove();
            }
        }
        System.out.println(day);
        System.out.println(cur.nextIndex() + " " + cur.next());
    }
}`;
var BACKFORTH=`import java.util.*;
public class Main {
    public static void main(String[] args) {
        ListIterator<Integer> cur = new ArrayList<>(List.of(10, 20, 30)).listIterator();
        System.out.println(cur.next());
        System.out.println(cur.next());
        System.out.println(cur.previous());
        System.out.println(cur.next());
        System.out.println(cur.nextIndex() + " " + cur.previousIndex());
    }
}`;
var ADDSET=`import java.util.*;
public class Main {
    public static void main(String[] args) {
        List<String> row = new ArrayList<>(List.of("a", "b"));
        ListIterator<String> cur = row.listIterator();
        cur.next();
        cur.add("new");
        System.out.println(row);
        cur.set("oops");
        System.out.println(row);
    }
}`;

/* ================= programs: deques and stacks ================= */
var TWOPILES=`import java.util.*;
public class Main {
    public static void main(String[] args) {
        Stack<String> undo = new Stack<>();
        Deque<String> print = new ArrayDeque<>();
        for (String job : new String[]{"cv", "form", "poster"}) {
            undo.push(job);
            print.add(job);
        }
        System.out.println(undo + " " + print);
        System.out.println(undo.pop() + " " + print.poll());
        System.out.println(undo.peek() + " " + print.peek());
        System.out.println(undo + " " + print);
    }
}`;
var BOTHENDS=`import java.util.*;
public class Main {
    public static void main(String[] args) {
        Deque<String> line = new ArrayDeque<>();
        line.add("Mia");
        line.addLast("Raj");
        line.push("Eve");
        line.addFirst("Kai");
        line.offer("Sol");
        System.out.println(line);
        System.out.println(line.pollFirst() + " " + line.pollLast());
        System.out.println(line.pop() + " " + line.peekLast());
        System.out.println(line);
    }
}`;
var ASSTACK=`import java.util.*;
public class Main {
    public static void main(String[] args) {
        Stack<Integer> old = new Stack<>();
        Deque<Integer> modern = new ArrayDeque<>();
        for (int plate = 1; plate <= 3; plate++) {
            old.push(plate);
            modern.push(plate);
        }
        System.out.println(old);
        System.out.println(modern);
        System.out.println(old.peek() + " " + modern.peek());
    }
}`;
var EMPTY=`import java.util.*;
public class Main {
    public static void main(String[] args) {
        Deque<String> tray = new ArrayDeque<>();
        System.out.println(tray.poll());
        System.out.println(tray.peek());
        System.out.println(tray.pop());
    }
}`;

/* ================= programs: look or remove ================= */
var DRAIN=`import java.util.*;
public class Main {
    public static void main(String[] args) {
        Deque<Integer> tickets = new ArrayDeque<>(List.of(41, 42, 43));
        while (!tickets.isEmpty()) {
            int now = tickets.poll();
            System.out.println("serving " + now + ", left " + tickets.size());
        }
        System.out.println(tickets.poll());
    }
}`;
var STUCK=`import java.util.*;
public class Main {
    public static void main(String[] args) {
        Deque<Integer> shelf = new ArrayDeque<>(List.of(4, 6, 31, 2));
        int used = 0;
        while (!shelf.isEmpty() && used + shelf.peek() <= 15) {
            used += shelf.poll();
        }
        System.out.println(used + " " + shelf);
    }
}`;
var DANCE=`import java.util.*;
public class Main {
    public static void main(String[] args) {
        Deque<String> floor = new ArrayDeque<>(List.of("Ana", "Ben", "Cleo", "Dax", "Eli"));
        while (floor.size() > 1) {
            System.out.println(floor.pollFirst() + " + " + floor.pollLast());
        }
        System.out.println("solo " + floor.peek());
    }
}`;
var BIG=`import java.util.*;
public class Main {
    public static void main(String[] args) {
        Deque<Integer> readings = new ArrayDeque<>(List.of(5000, 5000));
        Integer first = readings.pollFirst();
        Integer last = readings.pollLast();
        System.out.println(first == last);
        System.out.println(first.equals(last));
        System.out.println(first == 5000);
    }
}`;

/* ================= players ================= */
var P_ALIAS=(function(){
  function heap(east,west){return [["m","TreeMap",{east:"->e",west:"->w"}],["e","ArrayList",slots(east)],["w","ArrayList",slots(west)]]}
  var ty={temps:"Map<..>",view:"List<Integer>"};
  function st(v){var vars={temps:"->m"};if(v)vars.view=v;return [["main",vars,ty]]}
  return {t:"player",title:"One list, two ways to reach it",frames:[
    F(SH(st(),heap([18,21],[15])),["m"],MT("Maps",1,"Lists",2,"Names",1),"The map stores two arrows, one per key. Each list is its own object on the heap.",PAIRS("Keys and lists",[["m.east","east","[18, 21]"],["m.west","west","[15]"]]),["main.temps","m","reaches"]),
    F(SH(st("->e"),heap([18,21],[15])),["main.view","e"],MT("Maps",1,"Lists",2,"Names",2),"`get(\"east\")` hands back the arrow, so `view` reaches the very same list. Nothing was copied.",PAIRS("Keys and lists",[["m.east","east","[18, 21]"],["m.west","west","[15]"]]),["main.view","e","same list"]),
    F(SH(st("->e"),heap([18,21,24],[15])),["e.[2]","m.east"],MT("Maps",1,"Lists",2,"Names",2),"`view.add(24)` changes that one list. The map sees the new value when printed.",PAIRS("Keys and lists",[["m.east","east","[18, 21, 24]"],["m.west","west","[15]"]]),["main.view","e.[2]","add"],A(101)),
    F(SH(st("->w"),heap([18,21,24],[15])),["main.view","w"],MT("Maps",1,"Lists",2,"Names",2),"Assigning `view` again only moves the arrow. The east list keeps all three values.",PAIRS("Keys and lists",[["m.east","east","[18, 21, 24]"],["m.west","west","[15]"]]),["main.view","w","moved"],A(101))
  ]};
})();
var P_ORDER=(function(){
  function fr(n,li,tr,hi,cap,call){return F(SH([["main",{arrival:"->l",sorted:"->t"},{arrival:"Map",sorted:"Map"}]],[["l","LinkedHashMap",slots(li)],["t","TreeMap",slots(tr)]]),hi,MT("Puts",n,"Keys",li.length,"Call",call),cap,ARR("Calls made",["M7 4","C2 11","K9 6","C2 3"].slice(0,n).map(function(x,i){return ["p"+i,x]})),null,A(111))}
  return {t:"player",title:"Same puts, two orders",frames:[
    fr(1,["M7=4"],["M7=4"],["l.[0]","t.[0]","p0"],"The first put: both maps hold one pair.","M7"),
    fr(2,["M7=4","C2=11"],["C2=11","M7=4"],["l.[1]","t.[0]","p1"],"`C2` joins the end of the linked map, but moves to the front of the tree map because C comes before M.","C2"),
    fr(3,["M7=4","C2=11","K9=6"],["C2=11","K9=6","M7=4"],["l.[2]","t.[1]","p2"],"`K9` goes last in arrival order, and between C and M in sorted order.","K9"),
    fr(4,["M7=4","C2=3","K9=6"],["C2=3","K9=6","M7=4"],["l.[1]","t.[0]","p3"],"`C2` again: the value is replaced. The key keeps its place in both maps.","C2")
  ]};
})();
var P_MERGE=(function(){
  function fr(call,vars,pairs,hi,m,cap){var st=[["main",{kilos:"->m"},{kilos:"Map"}]];if(vars)st.push(["lambda",vars]);
    return F(SH(st,[["m","LinkedHashMap",pairs]]),hi,MT("Call",call,"Lambda runs",m,"Keys",Object.keys(pairs).length),cap,PAIRS("The map",Object.keys(pairs).map(function(k){return ["m."+k,k,pairs[k]]})),null,A(121))}
  return {t:"player",title:"merge, call by call",frames:[
    fr("van 40",null,{van:"40"},["m.van"],0,"`van` is missing, so `merge` stores 40 as it is. The lambda is not run."),
    fr("bike 6",null,{van:"40",bike:"6"},["m.bike"],0,"`bike` is also new. Again the value is stored directly."),
    fr("van 25",{old:"40",extra:"25"},{van:"40",bike:"6"},["lambda","lambda.old","lambda.extra"],1,"`van` exists. The lambda receives the stored value first and the new value second."),
    fr("van 25",null,{van:"65",bike:"6"},["m.van"],1,"The result, 65, replaces the old value. The key keeps its first place.")
  ]};
})();
var P_BUCKET=(function(){
  function fr(code,bucket,b,hi,cap,size,ans){var t={"bucket 0":b[0],"bucket 1":b[1],"bucket 2":b[2],"bucket 3":b[3]},heap=[["t","HashSet table",t]];
    if(b[2]!=="empty")heap.push(["s6","Stamp",b[2]==="->s6"?{code:"6"}:{code:"6"}]);if(b[1]!=="empty")heap.push(["s9","Stamp",{code:"9"}]);
    return F(SH([["main",{album:"->t",hash:code},{album:"Set<Stamp>"}]],heap),hi,MT("hashCode",code,"Bucket",bucket,"Size",size),cap,LOG(ans),null,A(131))}
  var e="empty";
  return {t:"player",title:"A model of hash buckets",frames:[
    fr("6","2",[e,e,"->s6",e],["t.bucket 2","s6"],"This model has four buckets and uses `hashCode % 4`. Code 6 leads to bucket 2, which is empty, so it is stored.",1,["true"]),
    fr("9","1",[e,"->s9","->s6",e],["t.bucket 1","s9"],"Code 9 leads to bucket 1. Also empty, so a second element is stored.",2,["true","true"]),
    fr("6","2",[e,"->s9","->s6",e],["t.bucket 2","s6"],"A new `Stamp(6)`: only bucket 2 is searched. `equals` says it matches, so `add` returns `false`.",2,["true","true","false"]),
    fr("9","1",[e,"->s9","->s6",e],["t.bucket 1","s9"],"`contains(new Stamp(9))` goes straight to bucket 1 and finds an equal element.",2,["true","true","false","2 true"])
  ]};
})();
var P_CONTRACT=(function(){
  function fr(heap,t,hi,m,cap,rows,as){return F(SH([["main",{album:"->t"},{album:"Set<Stamp>"}]],[["t","HashSet table",t]].concat(heap)),hi,m,cap,PAIRS("Two rules",rows),null,as)}
  var a=["a","Stamp",{code:"6"}],b=["b","Stamp",{code:"6"}];
  return {t:"player",title:"equals without hashCode",frames:[
    fr([a,b],{"a's bucket":"->a","other":"empty"},["t.a's bucket","a"],MT("equals","true","Same hash","no","Size",1),"`equals` calls the two stamps equal, but the inherited `hashCode` knows nothing about `code`.",[["r1","equals(a, b)","true"],["r2","same hash code","not required to be"]],A(132)),
    fr([a,b],{"a's bucket":"->a","other":"->b"},["t.other","b"],MT("equals","true","Same hash","no","Size",2),"The two codes are almost always different. Then the set does not match the first stamp and stores a second one.",[["r1","equals(a, b)","true"],["r2","set sees them as","two elements"]],A(132)),
    fr([a,b],{"a's bucket":"->a","other":"empty"},["t.a's bucket","a"],MT("equals","true","Same hash","yes","Size",1),"Add `hashCode` returning `code`: equal stamps share a bucket, `equals` is asked, and the second is refused.",[["r1","equals(a, b)","true"],["r2","same hash code","yes, as the contract demands"]],A(131))
  ]};
})();
var P_ITER=(function(){
  function fr(list,next,min,last,hi,cap,extra){var vars={waits:"->l",walker:"->it"};if(min!=null)vars.minutes=min;
    return F(SH([["main",vars,{walker:"Iterator"}]],[["l","ArrayList",slots(list)],["it","Iterator",{next:String(next),lastReturned:last}]]),hi,MT("Size",list.length,"Next index",next,"May remove",last==="none"?"no":"yes"),cap,ARR("The list now",list.map(function(v,i){return ["l.["+i+"]",String(v)]})),extra,A(141))}
  return {t:"player",title:"The cursor and a safe removal",frames:[
    fr([4,65,90,12],0,null,"none",["it"],"A fresh iterator points before the first element. Nothing has been returned yet."),
    fr([4,65,90,12],1,"4","4",["l.[0]","it.next"],"`next()` returns 4 and steps forward. 4 is not over 60, so it stays."),
    fr([4,65,90,12],2,"65","65",["l.[1]","it.lastReturned"],"`next()` returns 65, which must go."),
    fr([4,90,12],1,"65","none",["l.[1]","it.next"],"`remove()` deletes the last returned element and moves the cursor back by one, so 90 is not skipped.",["it.next","l.[1]","next to visit"]),
    fr([4,90,12],2,"90","90",["l.[1]","it.next"],"`next()` returns 90."),
    fr([4,12],1,"90","none",["l.[1]"],"90 is removed in the same safe way."),
    fr([4,12],2,"12","12",["l.[1]","it.next"],"12 is visited and kept. `hasNext()` is now `false`, so the loop ends.")
  ]};
})();
var P_CME=(function(){
  function fr(list,next,exp,mod,hi,cap,log){return F(SH([["main",{crew:"->l"}],["hidden loop",{it:"->it"}]],[["l","ArrayList",Object.assign(slots(list),{changes:String(mod)})],["it","Iterator",{next:String(next),expected:String(exp)}]]),hi,MT("Size",list.length,"Next index",next,"Counts match",mod===exp?"yes":"no"),cap,LOG(log),null,A(145))}
  return {t:"player",title:"Changing a list behind the loop",frames:[
    fr(["Ada","Bo","Cyr","Dee"],0,0,0,["it"],"A for-each loop builds an iterator that notes how many structural changes the list has had.",[]),
    fr(["Ada","Bo","Cyr","Dee"],1,0,0,["l.[0]","it.next"],"The loop body gets `Ada` and prints it.",["Ada"]),
    fr(["Bo","Cyr","Dee"],1,0,1,["l.changes","it.expected"],"`crew.remove(name)` goes around the iterator. The list counts a change; the iterator does not know.",["Ada"]),
    fr(["Bo","Cyr","Dee"],1,0,1,["it.expected"],"`hasNext()` says yes (1 is not the size 3). `next()` compares the counts and throws `ConcurrentModificationException`.",["Ada"])
  ]};
})();
var P_LIST=(function(){
  var ids=["a","b","c"];
  function fr(list,cur,last,hi,cap,shown){return F(SH([["main",{row:"->l",cur:"->it"},{cur:"ListIterator"}]],[["l","ArrayList",slots(list)],["it","ListIterator",{cursor:"gap "+cur,lastReturned:last}]]),hi,MT("nextIndex",cur,"previousIndex",cur-1,"Last returned",last),cap,ARR("Printed so far",shown.map(function(v,i){return ["s"+i,v]})),null,A(155))}
  return {t:"player",title:"The cursor lives between elements",frames:[
    fr([10,20,30],0,"none",["it.cursor"],"Gap 0 is before the first element.",[]),
    fr([10,20,30],1,"10",["l.[0]","s0"],"`next()` jumps over 10 and returns it.",["10"]),
    fr([10,20,30],2,"20",["l.[1]","s1"],"`next()` returns 20. The cursor is in gap 2.",["10","20"]),
    fr([10,20,30],1,"20",["l.[1]","s2"],"`previous()` jumps back over 20 and returns the same element again.",["10","20","20"]),
    fr([10,20,30],2,"20",["l.[1]","s3"],"One more `next()` returns 20 a third time.",["10","20","20","20"]),
    fr([10,20,30],2,"20",["it.cursor"],"The last line prints the two index numbers around the gap: 2 and 1.",["10","20","20","20","2 1"])
  ]};
})();
var P_PILES=(function(){
  function fr(u,p,hi,m,cap,log){return F(SH([["main",{undo:"->s",print:"->q"},{undo:"Stack",print:"Deque"}]],[["s","Stack (top last)",slots(u)],["q","ArrayDeque, head [0]",slots(p)]]),hi,m,cap,LOG(log),null,A(161))}
  return {t:"player",title:"Same input, two exits",frames:[
    fr(["cv"],["cv"],["s.[0]","q.[0]"],MT("Added",1,"Stack top","cv","Queue head","cv"),"The first job goes into both containers.",[]),
    fr(["cv","form","poster"],["cv","form","poster"],["s.[2]","q.[0]"],MT("Added",3,"Stack top","poster","Queue head","cv"),"Both print in the order added, yet their exits differ: a stack leaves from the newest end.",["[cv, form, poster] [cv, form, poster]"]),
    fr(["cv","form"],["form","poster"],["s.[1]","q.[0]"],MT("Removed",1,"Stack top","form","Queue head","form"),"`pop()` took the newest, `poster`. `poll()` took the oldest, `cv`.",["[cv, form, poster] [cv, form, poster]","poster cv"]),
    fr(["cv","form"],["form","poster"],["s.[1]","q.[0]"],MT("Removed",1,"Stack top","form","Queue head","form"),"`peek()` only reads the next one to leave. Both containers are unchanged.",["[cv, form, poster] [cv, form, poster]","poster cv","form form","[cv, form] [form, poster]"])
  ]};
})();
var P_ENDS=(function(){
  function fr(line,call,hi,cap,log){return F(SH([["main",{line:"->d"},{line:"Deque<String>"}]],[["d","ArrayDeque",slots(line)]]),hi,MT("Call",call,"Head",line[0]||"none","Tail",line[line.length-1]||"none"),cap,ARR("Front to back",line.map(function(v,i){return ["d.["+i+"]",v]})),null,A(165))}
  return {t:"player",title:"Which end does each call use?",frames:[
    fr(["Mia","Raj"],"add, addLast",["d.[1]"],"`add` and `addLast` both join at the tail.",[]),
    fr(["Eve","Mia","Raj"],"push",["d.[0]"],"`push` joins at the head, in front of everyone."),
    fr(["Kai","Eve","Mia","Raj"],"addFirst",["d.[0]"],"`addFirst` also uses the head."),
    fr(["Kai","Eve","Mia","Raj","Sol"],"offer",["d.[4]"],"`offer` is the queue's way to join the tail."),
    fr(["Eve","Mia","Raj"],"pollFirst, pollLast",["d.[0]","d.[2]"],"`pollFirst` removed `Kai` from the head and `pollLast` removed `Sol` from the tail."),
    fr(["Mia","Raj"],"pop, peekLast",["d.[1]"],"`pop` removed `Eve` from the head. `peekLast` only read `Raj`.")
  ]};
})();
var P_STUCK=(function(){
  function fr(items,used,hi,cap,seen){return F(SH([["main",{shelf:"->d",used:String(used)},{shelf:"Deque",used:"int"}]],[["d","ArrayDeque",slots(items)]]),hi,MT("Used",used,"Size",items.length,"Head",items[0]),cap,QUEUE("Head tested by the condition",seen.map(function(v,i){return ["h"+i,v]})),null,A(171))}
  return {t:"player",title:"The test peeks, the body polls",frames:[
    fr([4,6,31,2],0,["d.[0]","h0"],"The test peeks at the head: 0 + 4 is at most 15, so the body may take it.",["4"]),
    fr([6,31,2],4,["d.[0]","h1"],"`poll` removed 4. The next test peeks at 6: 4 + 6 still fits.",["4","6"]),
    fr([31,2],10,["d.[0]","h2"],"`poll` removed 6. Now 10 + 31 is over 15, so the loop stops and 31 stays.",["4","6","31"])
  ]};
})();
var P_PAIR=(function(){
  function fr(items,turn,hi,cap,log){return F(SH([["main",{floor:"->d"},{floor:"Deque"}]],[["d","ArrayDeque",items.length?slots(items):{size:"0"}]]),hi,MT("Turn",turn,"Size",items.length,"Test size > 1",items.length>1?"true":"false"),cap,LOG(log),null,A(173))}
  return {t:"player",title:"Pairing from both ends, odd count",frames:[
    fr(["Ana","Ben","Cleo","Dax","Eli"],0,["d.[0]","d.[4]"],"Five dancers. The test `size() > 1` holds, so a pair can be formed.",[]),
    fr(["Ben","Cleo","Dax"],1,["d.[0]","d.[2]"],"Turn 1 removed the two ends.",["Ana + Eli"]),
    fr(["Cleo"],2,["d.[0]"],"Turn 2 removed two more. One dancer is left, so the test is now `false`.",["Ana + Eli","Ben + Dax"]),
    fr(["Cleo"],"after",["d.[0]"],"The middle dancer is read with `peek`. A test of `size() > 0` would have asked an empty end for a partner.",["Ana + Eli","Ben + Dax","solo Cleo"])
  ]};
})();

APP.registerTopic("collections",{
 name:"Collections Framework",
 tagline:"Name the container first: its rules decide the order, the duplicates and the exit.",
 story:"A program rarely holds one value. It holds many: a list of readings, a map of totals, a set of badges, a line of waiting jobs. Java gives each shape its own class, and each class makes promises about order, repeats and removal. Past questions test whether you know exactly what is promised, and what is not.",
 mindmap:{center:"What does it promise?",branches:[
  {t:"Maps",kids:["HashMap: no order","LinkedHashMap: arrival","TreeMap: sorted","getOrDefault, merge"]},
  {t:"Sets",kids:["no repeats","equals and hashCode","add returns boolean"]},
  {t:"Walking",kids:["for-each","Iterator.remove","ListIterator"]},
  {t:"Ends",kids:["stack: newest out","queue: oldest out","poll or peek"]}]},
 connect:[
  ["maps","sets","the same three families, Hash, Linked and Tree, give the same three order rules"],
  ["iterators","maps","a loop over `entrySet()` walks the map in the map's own order"],
  ["iterators","list iterators","a list iterator is an iterator that can also go back, replace and insert"],
  ["lambdas","merge","`merge` takes a small function that combines the old value with the new one"],
  ["deques","stacks","one deque can act as a queue or as a stack, depending on the calls used"]],
 roadmap:[["Which container?","col-choose"],["Three map orders","col-maporder"],["Totals with merge","col-merge"],["Sets and sameness","col-sets"],["Removing while walking","col-iter"],["Editing while walking","col-listiter"],["Stacks, queues, deques","col-deque"],["Look or remove","col-loops"]],
 prereqs:["r-class","r-references","r-lambda"],
 prereqCheck:[
  T("NUM","col-pre-1","foreach-types","easy",null,"`int[] a = {2}; int[] b = a; b[0] = 7;` What is `a[0]`?",7,["Count the arrays.","`b` copies the arrow."],"Both names reach one array.",A(191)),
  M("col-pre-2","set-unique","easy",null,"A class overrides `equals(Object o)` to compare an `id` field. Two different objects have the same `id`. Which statement holds?",[
    ["`a == b` is `false` and `a.equals(b)` is `true`","`==` compares the arrows, `equals` runs your comparison."],
    ["Both are `true`","`==` does not call `equals`.","Reading `==` as equal contents"],
    ["Both are `false`","The override compares the fields.","Ignoring the override"]],
    ["What does `==` compare?","Whose code does `equals` run?"],"Two objects, equal by your rule.",A(192)),
  T("SA","col-pre-3","map-merge","easy",null,"Type the printed number.\n"+J(`import java.util.function.BinaryOperator;
public class Main {
    public static void main(String[] args) {
        BinaryOperator<Integer> gap = (a, b) -> a - b;
        System.out.println(gap.apply(10, 4));
    }
}`),"6",["The first argument becomes `a`.","The arrow body is the returned value."],"`apply(10, 4)` evaluates `10 - 4`.",A(193))
 ],
 concepts:{
  "foreach-types":{name:"Element types in loops",sub:"maps",ease:1,repair:"Read the type inside the angle brackets, from the outside in. A loop over a collection hands you one element of that inner type each turn. A loop variable of any unrelated type is rejected by `javac`."},
  "map-order":{name:"Map iteration order",sub:"maps",ease:1,repair:"Ask which class was built after `new`. A linked map replays the order in which keys first arrived. A tree map walks the keys from smallest to largest, whatever order you used."},
  "map-accumulate":{name:"Accumulating with `getOrDefault`",sub:"maps",ease:2,repair:"To add to a total you must first know the old total. `getOrDefault` gives it, or a starting value when the key is new. Then `put` stores the new total over the old one."},
  "map-merge":{name:"`merge`",sub:"maps",ease:2,repair:"Picture two cases. If the key has no value, the new value is stored and your function never runs. If it has one, your function receives old then new, and its answer is stored."},
  "hash-order":{name:"Unspecified hash order",sub:"sets",ease:1,repair:"A hash container files elements by a number computed from them. The class promises nothing about the order in which you meet them again. A run may look tidy, but that is not a promise you can build on."},
  "linked-vs-tree":{name:"Linked or tree set",sub:"sets",ease:1,repair:"Both refuse repeats. The linked set shows survivors in the order of their first arrival. The tree set shows them sorted, so capitals come before small letters."},
  "set-unique":{name:"Uniqueness",sub:"sets",ease:2,repair:"A set holds at most one of each equal element, so a second `add` changes nothing and returns `false`. A hash set decides equality with `hashCode` and then `equals`. A tree set decides it by comparing for order."},
  "tree-classify":{name:"Sorting into tree sets",sub:"sets",ease:2,repair:"Treat the problem as two steps. First test each entry and drop its key into one of two sets. Then print each set sorted, ignoring the order in which the entries were visited."},
  "iterator-remove":{name:"`Iterator.remove`",sub:"iterators",ease:2,repair:"The iterator remembers the element it just handed out. Its `remove` method, which takes no argument, deletes exactly that one. Changing the list by any other route during the walk leaves the iterator out of date."},
  "list-iterator":{name:"`ListIterator`",sub:"iterators",ease:2,repair:"Picture a cursor standing in a gap between two elements. `next` and `previous` jump over one element and return it. `remove` and `set` act on that returned element, while `add` inserts in the gap."},
  "stack-vs-queue":{name:"Stack or queue",sub:"deques-stacks",ease:1,repair:"A stack gives back the newest item first, like a pile of plates. A queue gives back the oldest first, like a line at a counter. `pop` on a stack and `poll` on a queue therefore return different ends of the same input."},
  "deque-ends":{name:"The two ends of a deque",sub:"deques-stacks",ease:2,repair:"Write the deque as a row with the head on the left. Each method name tells you which end it uses. A loop that takes from both ends must stop before one element is left alone."},
  "peek-vs-poll":{name:"Look or remove",sub:"deques-stacks",ease:1,repair:"Some calls only read the head, and some read it and take it away. A loop that waits for the deque to shrink makes progress only with a removing call. With a reading call, the same head returns on every turn."}
 },
 sections:[
 /* ---------------- 1 choosing ---------------- */
 {id:"col-choose",title:"Which container?",studying:"the four main shapes of collection and what a loop hands you from each",why:"fill-the-block questions offer loop headers whose element type is wrong",plain:"Different questions about data need different containers.",concepts:["foreach-types"],needs:["r-references"],
  invariant:"A collection stores references to its elements, and the type in the angle brackets says what every one of them may be.",
  levers:["Change the loop variable's type","Nest one collection inside another","Loop over keys, values or entries of a map","Call `remove` with an `int` on a list of `Integer`"],
  terms:[["collection","an object that holds a group of other objects"],["element","one item held in a collection"],["interface","a type that lists methods; a class that `implements` it provides them"],["type argument","the type inside angle brackets, as in `List<String>`: this list holds strings"],["`var`","lets the compiler take a local variable's type from the right side"],["autoboxing","automatic change between a primitive such as `int` and its object form `Integer`"],["boxed value","a primitive wrapped in an object, such as an `Integer`"],["unboxing","turning a boxed value back into a primitive"]],
  diagnostic:M("col-ch-d","foreach-types","easy",null,"`List<String> names` holds three names. Which loop header compiles?",[
    ["`for (String n : names)`","Each element is a `String`."],
    ["`for (int n : names)`","A `String` cannot become an `int`.","Ignoring the type argument"],
    ["`for (List<String> n : names)`","That asks for a list as each element.","Confusing the element with the container"]],["What is inside the angle brackets?","One turn gives one element."],"The loop variable takes the element type.",A(102)),
  core:[
   {t:"p",text:"A weather station keeps three kinds of data. Readings arrive in time order and may repeat. Station codes must never repeat. Each region has its own list of readings, found by the region's name. One container cannot serve all three well."},
   {t:"p",text:"Think of office furniture. A numbered rack keeps papers in order. A guest list holds each name once. A filing cabinet finds a folder by its label. A waiting line serves from its ends. The picture stops at size: Java containers grow by themselves."},
   {t:"table",title:"Four questions, four interfaces",head:["You need to","Interface","Usual classes"],rows:[["keep positions, allow repeats","`List`","`ArrayList`, `LinkedList`"],["hold each value once","`Set`","`HashSet`, `LinkedHashSet`, `TreeSet`"],["look a value up by a key","`Map`","`HashMap`, `LinkedHashMap`, `TreeMap`"],["add and remove at the ends","`Deque`","`ArrayDeque`, `LinkedList`"]]},
   {t:"p",text:"**Why two names on one line?** In `List<Integer> rain = new ArrayList<>();` the left side says what you may call. The right side chooses how it is stored. The empty `<>` copies the type argument from the left. Code written against `List` keeps working if you switch the class."},
   {t:"co",kind:"def",title:"The element rule of for-each",text:"In `for (T x : things)`, `T` must be able to receive one element of `things`. For a `List<Integer>`, `T` may be `Integer` or `int`. A `Map` is not walked directly: choose `keySet()`, `values()` or `entrySet()`."},
   {t:"ex",level:"foundation",title:"Adding up boxed numbers",problem:"The list holds `Integer` objects. The loop variable is an `int`. What prints?",code:RAIN,lang:"java",asked:"Two lines.",idea:"Each element is unboxed into `mm`. Both operands of the division are whole numbers.",steps:["The list receives 12, 7 and 30.","Each turn unboxes one element into `mm` and adds it to `total`, giving 12, 19, 49.","`total / rain.size()` is `49 / 3` with two `int` values, so the fraction is dropped."],answer:"`total 49`, then `average 16`",mistake:"Writing 16.33. Division of two `int` values never keeps a fraction.",asserts:A(103)},
   {t:"whatIf",base:"The `rain` program prints `total 49` and `average 16`.",twists:[
    {change:"The loop header becomes `for (Long mm : rain)`, and `total` still receives `mm`.",predict:"Does it compile?",answer:"It does not compile.",why:"An `Integer` element is not a `Long`. `Integer` and `Long` never convert into each other.",asserts:A(104)},
    {change:"The loop header becomes `for (Integer mm : rain)`.",predict:"What prints?",answer:"The output is unchanged: `total 49`, `average 16`.",why:"`total += mm` unboxes the `Integer` for the addition.",asserts:A(105)},
    {change:"The last line divides `(double) total / rain.size()`.",predict:"Is the average still 16?",answer:"No: the second line prints a fraction that starts `average 16.33`.",why:"One `double` operand makes the whole division keep its fraction.",asserts:A(106)}
   ]},
   {t:"p",text:"Containers can sit inside containers. A map's value can itself be a list. The map holds only a reference to that list, so there is one list however you reach it. Step through the picture."},
   {t:"code",lang:"java",title:"A map of lists",src:ALIAS,lines:[[5,"builds a list and stores its reference under `east`; `List.of` supplies the starting values"],[7,"`get` returns that reference: no copy is made"],[9,"prints the map with 24 inside the east list [assert:Tcollections-101]"],[11,"prints `1 3`: the west list has one value and the east list three [assert:Tcollections-101]"]]},
   P_ALIAS,
   {t:"ex",level:"exam",title:"Walking a map of lists",problem:"Each club maps to a list of member names. What prints?",code:CLUBS,lang:"java",asked:"One line.",idea:"Peel one layer per loop: each value is a `List<String>`, and each element of that is a `String`.",steps:["`values()` gives one list per club.","The first name longer than the empty text is kept, and only a longer one replaces it.","The lengths include `Bartholomew` with 11 letters; no other name is as long.","`size()` of the map counts clubs, not people: 2."],answer:"`Bartholomew of 2 clubs`",mistake:"Writing the inner loop as `for (List<String> name : members)`. One element of a list of strings is one string.",asserts:A(107)},
   {t:"yourMove",title:"Choose the header",id:"col-ym-head",state:{code:"Map<String, List<Double>> marks = new TreeMap<>();\n// fill the map\n// next line: visit the map one entry at a time",lang:"java"},prompt:"Which header walks the map entry by entry?",choices:["`for (Map.Entry<String, List<Double>> e : marks.entrySet())`","`for (List<Double> e : marks.entrySet())`","`for (String e : marks.entrySet())`"],key:0,why:["Each element of `entrySet()` is one entry with a `String` key and a list value.","An entry is not a list, so this does not compile.","An entry is not a `String`, so this does not compile."],asserts:A(270)},
   {t:"contrast",title:"Remove by position or by value",lang:"java",left:{label:"An int argument",code:"List<Integer> lanes = new ArrayList<>(List.of(2, 0, 1));\nlanes.remove(1);"},right:{label:"An Integer argument",code:"List<Integer> lanes = new ArrayList<>(List.of(2, 0, 1));\nlanes.remove(Integer.valueOf(1));"},diff:"The argument's type: `int` against `Integer`.",rule:"A list has `remove(int index)` and `remove(Object value)`. An `int` picks the position; an object picks the first equal element. Here the left leaves `[2, 1]` and the right `[2, 0]`.",asserts:A(271)},
   {t:"co",kind:"breaks",title:"When this breaks",text:"The loop variable of a for-each holds a copy of the element's value or reference. Assigning to it changes the variable only, so the collection keeps its old contents."},
   {t:"code",lang:"java",title:"Doubling that does nothing",src:NOCHANGE,lines:[[6,"stores a new value in `fare`, not in the list"],[8,"prints `[30, 45]` [assert:Tcollections-108]"]]}
  ],
  deep:[
   {t:"table",title:"Reading a nested type from outside to inside",head:["Expression","Type","One turn of a for-each over it gives"],rows:[["`marks`","`Map<String, List<Double>>`","not allowed"],["`marks.keySet()`","`Set<String>`","a `String`"],["`marks.values()`","a collection of `List<Double>`","a `List<Double>`"],["`marks.get(who)`","`List<Double>`","a `Double`"]]},
   {t:"code",lang:"java",title:"Two meanings of remove",src:REMOVE,lines:[[5,"removes position 1"],[6,"prints `[5, 8]` [assert:Tcollections-109]"],[8,"removes the value 5"],[9,"prints `[1, 8]` [assert:Tcollections-109]"]]},
   {t:"co",kind:"extra",text:"A container written without a type argument, such as plain `List`, is called raw. Its elements are seen as `Object`, so `for (int x : rawList)` does not compile. `Arrays.asList` and `List.of` build lists whose size cannot change, but they differ: `Arrays.asList` is a view of the array, so `set` works and writes through to the array (and array changes show in the list), while `add` and `remove` throw `UnsupportedOperationException`. `List.of` is immutable: `add`, `remove` and `set` all throw `UnsupportedOperationException`, and a `null` element throws `NullPointerException`."}
  ],
  remember:["Pick the interface by the question: position, uniqueness, lookup or ends.","The loop variable must accept the element type; `int` accepts `Integer` by unboxing.","Walk a map through `keySet()`, `values()` or `entrySet()`.","Collections hold references, so one list can be reached through several names.","Assigning to the loop variable does not change the collection."],
  teachBack:{prompt:"Why does `view.add(24)` change what the map prints, when `view = otherList` does not?",model:"`add` changes the object that both the map and `view` point at. Assignment only moves the arrow held by `view`."},
  quiz:[
   M("col-ch-q1","foreach-types","medium",null,"`Map<Integer, List<String>> floors` is filled. Which loop headers compile?",[
    ["`for (Integer f : floors.keySet())`","Keys are `Integer`."],
    ["`for (int f : floors.keySet())`","Each key unboxes to `int`."],
    ["`for (String s : floors.values())`","Each value is a whole list.","Skipping one layer of nesting"],
    ["`for (List<String> row : floors)`","A map cannot be walked directly.","Walking a map like a list"]],["What is the key type and the value type?","Which views of a map can be walked?"],"Keys give integers; values give lists.",A(110)),
   T("SA","col-ch-q2","foreach-types","medium","BOUNDARY","Type the printed line.\n"+J(`import java.util.*;
public class Main {
    public static void main(String[] args) {
        List<Integer> parts = new ArrayList<>(List.of(9, 4));
        int sum = 0;
        for (int p : parts) {
            sum += p;
            p = 100;
        }
        System.out.println(sum + " " + parts);
    }
}`),"13 [9, 4]",["What does assigning to `p` change?","The list is only read."],"The sum is 13 and the list is untouched.",A(111+78)),
   T("SA","col-ch-q3","foreach-types","medium","FLIP","Type the printed line.\n"+J(`import java.util.*;
public class Main {
    public static void main(String[] args) {
        List<Integer> doors = new ArrayList<>(List.of(3, 2, 1, 0));
        doors.remove(2);
        doors.remove(Integer.valueOf(2));
        System.out.println(doors);
    }
}`),"[3, 0]",["The first call uses a position.","The second call uses a value."],"Position 2 held 1; then the value 2 is removed.",A(194))
  ]
 },
 /* ---------------- 2 map order ---------------- */
 {id:"col-maporder",title:"Three map orders",studying:"the order in which `HashMap`, `LinkedHashMap` and `TreeMap` hand back their keys",why:"output questions print the same data from two kinds of map and ask which line is which",plain:"The class you build decides the order you see.",concepts:["map-order"],needs:["r-class"],
  invariant:"A map holds at most one value per key; putting an existing key replaces the value and creates no second entry.",
  levers:["Swap `LinkedHashMap` for `TreeMap`","Put an existing key again","Mix capital and small first letters","Copy from a source map of another class"],
  terms:[["map","a container of pairs: each **key** leads to one **value**"],["entry","one key and value pair, of type `Map.Entry`"],["insertion order","the order in which keys were first added"],["natural order","the order a type defines for itself: numbers by size, strings character by character"],["`containsKey(k)`","says whether the map has an entry for `k`"]],
  diagnostic:M("col-mo-d","map-order","easy",null,"Keys `\"m\"`, `\"c\"`, `\"t\"` are put in that order into a `TreeMap`. In which order does printing list them?",[
    ["`c`, `m`, `t`","A tree map keeps its keys sorted."],
    ["`m`, `c`, `t`","That is arrival order, which a linked map keeps.","Mixing up linked and tree"],
    ["It cannot be known","Only hash maps leave the order open.","Treating every map as a hash map"]],["What does the word tree promise?","Sort the three letters."],"Sorted keys.",A(112)),
  core:[
   {t:"p",text:"A bus depot records minutes until each route arrives. The driver's board must list routes **as they were reported**. The public index must list them **alphabetically**. The data is the same. Only the container differs."},
   {t:"p",text:"Picture three secretaries. One throws each card into whichever drawer a code picks, and never promises how you will meet the cards again. One does the same but also ties a thread from each card to the next one that arrived. One files every card in sorted position at once."},
   {t:"table",title:"The three maps",head:["Class","Iteration order","`null` key"],rows:[["`HashMap`","**unspecified**: no promise at all","one allowed"],["`LinkedHashMap`","order of first insertion","one allowed"],["`TreeMap`","keys sorted in natural order","rejected"]]},
   {t:"p",text:"**Why three?** Keeping an order costs memory or time. A hash map keeps none. A linked map keeps the thread, which costs two extra arrows per entry. A tree map compares keys on every insertion so that walking it is already sorted."},
   {t:"co",kind:"def",title:"One order everywhere",text:"A map's order applies to printing, to `keySet()`, to `values()` and to `entrySet()` alike. Printing a map shows `{key=value, key=value}`."},
   {t:"code",lang:"java",title:"The depot",src:BOARD,lines:[[4,"keeps arrival order"],[5,"keeps sorted order"],[10,"the fourth put repeats the key `C2`"],[12,"prints `{M7=4, C2=3, K9=6}` [assert:Tcollections-111]"],[13,"prints `{C2=3, K9=6, M7=4}` [assert:Tcollections-111]"]]},
   P_ORDER,
   {t:"ex",level:"foundation",title:"Keys, values, and what put returns",problem:"A `TreeMap` with number keys receives key 30 twice. What prints?",code:VIEWS,lang:"java",asked:"Four lines.",idea:"`put` returns the value that the key had before, or `null` for a new key.",steps:["Key 30 gets `Zed`, then key 4 gets `Ama`.","The third `put` replaces `Zed` with `Lin` and returns `Zed`.","Numbers sort by size, so 4 comes before 30 in both `keySet()` and `values()`.","The `entrySet()` loop visits the same order."],answer:"`Zed`, then `[4, 30] [Ama, Lin]`, then `4:Ama`, `30:Lin`",mistake:"Expecting two entries for key 30, or values sorted by their own text.",asserts:A(113)},
   {t:"handTrace",title:"Follow one linked map",prompt:"A `LinkedHashMap` receives `put(\"oak\", 1)`, `put(\"elm\", 2)`, `put(\"oak\", 5)`, `put(\"ash\", 3)`. Type the map after each call exactly as it prints.",cols:["Call","Printed map"],given:[["put oak 1","{oak=1}"],["put elm 2","{oak=1, elm=2}"],["put oak 5","{oak=5, elm=2}"],["put ash 3","{oak=5, elm=2, ash=3}"]],blanks:[[1,1],[2,1],[3,1]],key:["{oak=1, elm=2}","{oak=5, elm=2}","{oak=5, elm=2, ash=3}"]},
   {t:"ex",level:"exam",title:"A sorted copy that changes alone",problem:"A `TreeMap` is built from a `HashMap`, then changed. What prints?",code:BIRDS,lang:"java",asked:"Two lines.",idea:"The copy takes the entries and sorts them. After that the two maps are separate.",steps:["`index` starts with the three entries of `seen`, sorted by key: heron, owl, wren.","`remove(\"owl\")` changes `index` only.","`put(\"kite\", 4)` adds a key that sorts between heron and wren.","`index` no longer has `owl`, but `seen` still does."],answer:"`{heron=2, kite=4, wren=9}`, then `false true`",mistake:"Believing that a removal from the copy also removes from the source.",asserts:A(114)},
   {t:"whatIf",base:"The copy program prints `{heron=2, kite=4, wren=9}` and then `false true`.",twists:[
    {change:"The line `index.remove(\"owl\");` is deleted.",predict:"What prints?",answer:"It prints `{heron=2, kite=4, owl=1, wren=9}`, then `true true`.",why:"`owl` is still in the copy, and it sorts between kite and wren.",asserts:A(115)},
    {change:"The put becomes `index.put(\"wren\", 0);`",predict:"What prints?",answer:"It prints `{heron=2, wren=0}`, then `false true`.",why:"`wren` already exists, so its value is replaced and no key is added.",asserts:A(116)}
   ]},
   {t:"contrast",title:"Arrival or sorted",lang:"java",left:{label:"LinkedHashMap",code:"var m = new LinkedHashMap<String, Integer>();\nm.put(\"yak\", 1);\nm.put(\"ant\", 2);\nSystem.out.println(m);"},right:{label:"TreeMap",code:"var m = new TreeMap<String, Integer>();\nm.put(\"yak\", 1);\nm.put(\"ant\", 2);\nSystem.out.println(m);"},diff:"The class after `new`.",rule:"The linked map shows `yak` first because it arrived first. The tree map shows `ant` first because it sorts first."},
   {t:"co",kind:"breaks",title:"When this breaks",text:"\"Sorted\" means the type's natural order, not dictionary order. For strings, digits come before capital letters, and capitals before small letters. Text such as `\"10\"` sorts before `\"9\"` because the first characters are compared."},
   {t:"code",lang:"java",title:"Natural order of text",src:NATURAL,lines:[[9,"prints `[10, 9, Zulu, apt]` [assert:Tcollections-117]"]]}
  ],
  deep:[
   {t:"p",text:"**Walking entries.** `for (Map.Entry<String, Integer> e : m.entrySet())` gives one pair per turn, read with `e.getKey()` and `e.getValue()`. It avoids a second lookup for each key."},
   {t:"code",lang:"java",title:"Null keys",src:NULLKEY,lines:[[6,"a linked map accepts one `null` key and prints `{null=1}` [assert:Tcollections-118]"],[8,"a tree map must compare the key, so this line throws `NullPointerException` [assert:Tcollections-118]"]]},
   {t:"co",kind:"warn",title:"Hash maps",text:"One version of Java may print a small `HashMap` in a neat order. The class documentation makes no promise about it. In an exam, treat the order of a hash map as unknown unless the question only looks keys up."}
  ],
  remember:["`HashMap`: order unspecified. `LinkedHashMap`: first insertion. `TreeMap`: sorted keys.","Putting an existing key replaces the value and keeps one entry; a linked map keeps the key's place.","Natural string order puts digits, then capitals, then small letters.","A `TreeMap` copy sorts whatever the source hands over, and later changes to the copy leave the source alone."],
  teachBack:{prompt:"Why can a `TreeMap` copy of a `HashMap` be printed with confidence?",model:"A tree map sorts its keys as they are added, so the order in which the source hands them over cannot show."},
  quiz:[
   T("SA","col-mo-q1","map-order","easy",null,"Type the printed line.\n"+J(`import java.util.*;
public class Main {
    public static void main(String[] args) {
        var m = new LinkedHashMap<String, Integer>();
        m.put("sun", 1);
        m.put("moon", 2);
        m.put("sun", 3);
        System.out.println(m);
    }
}`),"{sun=3, moon=2}",["How many different keys are there?","Does a repeated key move?"],"The value changes and the key stays first.",A(119)),
   M("col-mo-q2","map-order","medium","FLIP","A linked map receives keys 20, 3, 11 in that order. It is then copied with `new TreeMap<>(linked)`. What does printing the copy's `keySet()` show?",[
    ["`[3, 11, 20]`","The tree map sorts numbers by size."],
    ["`[20, 3, 11]`","The copy does not keep the source's order.","Thinking order is copied"],
    ["`[11, 20, 3]`","Numbers are not compared as text.","Sorting numbers as text"]],["Which class decides the copy's order?","Are the keys text or numbers?"],"The receiving map's rule applies.",A(120)),
   T("SA","col-mo-q3","map-order","medium","BOUNDARY","Type the printed line.\n"+J(`import java.util.*;
public class Main {
    public static void main(String[] args) {
        var m = new TreeMap<String, Integer>();
        m.put("bus", 1);
        m.put("Cab", 2);
        m.put("Bus", 3);
        System.out.println(m);
    }
}`),"{Bus=3, Cab=2, bus=1}",["Is `bus` the same key as `Bus`?","Where do capitals sort?"],"Capitals sort first, and the two spellings are different keys.",A(195))
  ]
 },
 /* ---------------- 3 accumulate and merge ---------------- */
 {id:"col-merge",title:"Totals: getOrDefault and merge",studying:"two ways to build a running total, count or best value per key",why:"this is the most frequent kind of map question",plain:"The first value for a key and later values need different handling.",concepts:["map-accumulate","map-merge"],needs:["r-lambda"],
  invariant:"After each call the map holds exactly one value per key, built from that key's earlier value and the new one.",
  levers:["Change the combining function from sum to max or min","Give a new key that has no value yet","Swap `merge` for `put`","Remove the default value"],
  terms:[["accumulate","to build one result step by step from many values"],["default value","the value used when the key has none"],["lambda","a short unnamed function, written `(a, b) -> a + b`"],["method reference","a short name for an existing method, such as `Integer::sum`, usable where a lambda fits"],["remapping function","the function that `merge` runs on the old and new values"]],
  diagnostic:M("col-mg-d","map-accumulate","easy",null,"An empty map receives `m.put(\"k\", m.getOrDefault(\"k\", 0) + 4);` twice. What is the value of `k`?",[
    ["8","The first call stores 4, the second adds 4 to it."],
    ["4","The second call reads the stored 4.","Using the default every time"],
    ["0","`put` stores the sum, not the default.","Reading the default as the result"]],["What does the first call find?","What does the second call find?"],"The default is used only while the key is missing.",A(122)),
  core:[
   {t:"p",text:"A parcel office adds up kilograms per courier as parcels come in. For a courier seen before, add to the old total. For a new courier there is no old total, and `get` answers `null`."},
   {t:"p",text:"Think of a ledger. Before you write a new balance, you look for the old one. If the page is blank, you pretend it says zero. `getOrDefault` is that pretence: it reads, but writes nothing."},
   {t:"p",text:"**Why not just `get`?** `get` returns `null` for a missing key. Adding 1 to a `null` `Integer` forces Java to unbox `null`, which throws `NullPointerException`."},
   {t:"co",kind:"def",title:"getOrDefault",text:"`m.getOrDefault(key, d)` returns the value stored for `key`, or `d` if the map has no entry for the key. It never changes the map. Both arguments are required."},
   {t:"ex",level:"foundation",title:"Count the letters",problem:"What does this print?",code:LETTERS,lang:"java",asked:"The map after the loop.",idea:"Each turn reads the old count (or 0), adds one, and writes it back.",steps:["`b`: missing, so 0 + 1 = 1.","`o`: missing, so 1.","`b` again: old 1, new 2. Then `b` once more: 3.","`i` and `n` are new, each 1.","The map is linked, so keys keep the order of their first appearance."],answer:"`{b=3, o=1, i=1, n=1}`",mistake:"Listing the keys alphabetically, or listing `b` three times.",asserts:A(123)},
   {t:"p",text:"Java offers the whole pattern as one call. `merge(key, value, function)` says: store `value` if the key has none; otherwise combine the old value with `value`."},
   {t:"co",kind:"def",title:"The merge rule",text:"1. No value for the key (or a stored `null`): store the given value. The function does **not** run. 2. A value exists: call `function(oldValue, givenValue)` and store its result. 3. If that result is `null`: remove the key. The given value itself must not be `null`."},
   {t:"code",lang:"java",title:"Parcels",src:PARCEL,lines:[[5,"new key: stores 40"],[7,"existing key: runs `40 + 25`"],[8,"prints `{van=65, bike=6}` [assert:Tcollections-121]"]]},
   P_MERGE,
   {t:"ex",level:"exam",title:"Sales that can empty a shelf",problem:"Each `merge` records units sold. The second function may answer `null`. What prints?",code:STOCK,lang:"java",asked:"The final map.",idea:"Apply the three cases of the rule to each call.",steps:["`glue` has 8, so the function runs: `8 - 5` stores 3.","`tape` has 3 and 3 are sold. `have.equals(sold)` is true, so the function answers `null` and `tape` is removed.","`pins` has no value, so 7 is stored directly. The function does not run, although it is a subtraction.","The tree map prints in key order."],answer:"`{glue=3, pins=7}`",mistake:"Writing `pins=-7`. A new key stores the given value as it is.",asserts:A(124)},
   {t:"whatIf",base:"The shelf program prints `{glue=3, pins=7}`.",twists:[
    {change:"The first function becomes `(have, sold) -> sold - have`.",predict:"What happens to `glue`?",answer:"It prints `{glue=-3, pins=7}`.",why:"The parameters keep their meaning by position: the first receives the old value 8, the second the new value 5.",asserts:A(125)},
    {change:"The `glue` call becomes `shelf.put(\"glue\", 5);`",predict:"What prints?",answer:"It prints `{glue=5, pins=7}`.",why:"`put` ignores the old value completely.",asserts:A(126)},
    {change:"The `pins` call is made twice.",predict:"What is the value of `pins`?",answer:"It prints `{glue=3, pins=0}`.",why:"The second call finds 7, runs `7 - 7` and stores 0. A result of 0 is a value, not `null`.",asserts:A(127)}
   ]},
   {t:"yourMove",title:"Next value",id:"col-ym-merge",state:{table:{head:["Key","Value"],rows:[["red","12"],["blue","30"]]},code:"m.merge(\"red\", 20, (a, b) -> Math.min(a, b));",lang:"java"},prompt:"What does `m` hold under `red` after this call?",choices:["12","20","32"],key:0,why:["`Math.min(12, 20)` is 12, so the old value wins.","`put` would store 20. `merge` asks the function, which picks the smaller.","That would be a sum. This function takes a minimum."]},
   {t:"ex",level:"tricky",title:"Joining text",problem:"The values are strings. What prints?",code:NOTE,lang:"java",asked:"The final map.",idea:"Order of the two parameters now shows in the output.",steps:["`gate` is new: stores `open`.","`pump` is new: stores `on`.","`gate` exists: the function builds `open>shut`.","The tree map prints `gate` before `pump`."],answer:"`{gate=open>shut, pump=on}`",mistake:"Writing `shut>open`. The old value is the first parameter.",asserts:A(128)},
   {t:"contrast",title:"Replace or combine",lang:"java",left:{label:"put",body:"The old value is lost.",code:"hits.put(\"home\", 1);"},right:{label:"merge",body:"The old value takes part.",code:"hits.merge(\"home\", 1, Integer::sum);"},diff:"`merge` has a third argument that combines old and new.",rule:"`Integer::sum` is the same function as `(a, b) -> a + b`. `Math::max` and `Math::min` keep the larger or smaller value."},
   {t:"co",kind:"breaks",title:"When this breaks",text:"`getOrDefault` uses the default only when the key is **absent**. If the key is present with the value `null`, it returns `null`. `merge`, in contrast, treats a stored `null` like no value."},
   {t:"code",lang:"java",title:"A stored null",src:NULLVAL,lines:[[6,"the key `A` exists, so this prints `null` [assert:Tcollections-129]"],[7,"the key `B` is absent, so this prints `50` [assert:Tcollections-129]"],[9,"prints `2`: `merge` stored the value without multiplying [assert:Tcollections-129]"]]}
  ],
  deep:[
   {t:"code",lang:"java",title:"No default, no mercy",src:MISSING,lines:[[6,"prints `null` [assert:Tcollections-130]"],[7,"unboxing that `null` throws `NullPointerException` [assert:Tcollections-130]"]]},
   {t:"trace",title:"The letter count, turn by turn",cols:["c","old (or 0)","stored"],rows:[["b","0","1"],["o","0","1"],["b","1","2"],["b","2","3"],["i","0","1"],["n","0","1"]]},
   {t:"table",title:"Wording to function",head:["The task says","Function"],rows:[["total","`Integer::sum`"],["highest","`Math::max`"],["lowest","`Math::min`"],["latest","`(old, now) -> now`"],["first seen","`(old, now) -> old`"],["join in order","`(old, now) -> old + now`"]]},
   {t:"co",kind:"extra",text:"`putIfAbsent` stores only when the key has no value. `computeIfAbsent` builds a missing value with a function. Neither appears in the past questions."}
  ],
  remember:["`getOrDefault` reads only; the default covers an absent key.","Total pattern: `m.put(k, m.getOrDefault(k, 0) + x)`.","`merge` stores directly for a new key; otherwise `function(old, new)`.","A `null` function result removes the key."],
  teachBack:{prompt:"Explain why `merge(k, v, f)` does not need a default value.",model:"For a missing key it stores `v` itself, so there is nothing to combine and no starting value is needed."},
  quiz:[
   T("SA","col-mg-q1","map-accumulate","medium",null,"Type the printed line.\n"+J(`import java.util.*;
public class Main {
    public static void main(String[] args) {
        var goals = new TreeMap<String, Integer>();
        String[] who = {"Lu", "Ox", "Lu"};
        int[] n = {2, 5, 4};
        for (int i = 0; i < who.length; i++) {
            goals.put(who[i], goals.getOrDefault(who[i], 10) + n[i]);
        }
        System.out.println(goals);
    }
}`),"{Lu=16, Ox=15}",["The default is not zero here.","It is used only once per key."],"`Lu`: 10 + 2, then + 4. `Ox`: 10 + 5.",A(181)),
   M("col-mg-q2","map-merge","medium","REVERSE","A map holds `{ink=9}`. After one call it must hold `{ink=9}`, and for a missing key the same call must store the given value. Which call does that with key `ink` and value 4?",[
    ["`m.merge(\"ink\", 4, Math::max)`","The larger of 9 and 4 is 9."],
    ["`m.merge(\"ink\", 4, Math::min)`","The smaller is 4.","Reversing min and max"],
    ["`m.merge(\"ink\", 4, Integer::sum)`","The sum is 13.","Summing when asked to keep"],
    ["`m.put(\"ink\", 4)`","`put` replaces the value.","Reading `put` as combine"]],["Which function returns 9 from 9 and 4?","Check what each stores."],"`Math::max` keeps 9.",A(182)),
   T("SA","col-mg-q3","map-merge","hard","BOUNDARY","Type the printed line.\n"+J(`import java.util.*;
public class Main {
    public static void main(String[] args) {
        var m = new TreeMap<String, Integer>();
        m.merge("z", 3, (a, b) -> null);
        m.merge("y", 8, (a, b) -> a * b);
        m.merge("z", 5, (a, b) -> null);
        m.merge("y", 2, (a, b) -> a * b);
        System.out.println(m);
    }
}`),"{y=16}",["Which calls find a value already there?","What does a `null` result do?"],"The first `z` stores 3; the second removes it. `y` becomes 8 times 2.",A(183)),
   M("col-mg-q4","map-accumulate","medium",null,"A `TreeMap` `m` holds `{k=3}`. Which statements leave it as `{k=6}`?",[
    ["`m.merge(\"k\", 3, Integer::sum);`","The old 3 and the new 3 add to 6."],
    ["`m.put(\"k\", m.getOrDefault(\"k\", 0) * 2);`","The stored 3 is read, doubled and put back."],
    ["`m.merge(\"k\", 6, Math::min);`","The smaller of 3 and 6 is stored, which is 3.","Expecting merge to take the new value"],
    ["`m.getOrDefault(\"k\", 6);`","It only reads, and the key is present, so nothing changes.","Expecting a read to store"]],["Which statements store something?","Work out the new value for each."],"Two statements store 6.",A(184))
  ]
 },
 /* ---------------- 4 sets ---------------- */
 {id:"col-sets",title:"Sets, sameness and order",studying:"how the three sets refuse repeats and in which order they show what remains",why:"questions ask for the printed order, the class to build, or what happens on a repeat",plain:"A set answers one question: is this value already here?",concepts:["set-unique","linked-vs-tree","tree-classify","hash-order"],needs:["r-class","r-references"],
  invariant:"A set never holds two elements it regards as equal, however many times you add them.",
  levers:["Swap `HashSet`, `LinkedHashSet` and `TreeSet`","Add an element that is already present","Remove `hashCode` from a class used in a hash set","Change what decides which set a value joins"],
  terms:[["set","a collection with no repeated elements"],["hash code","an `int` that an object computes from itself with `hashCode()`"],["bucket","one of the compartments a hash container files elements into"],["unspecified","the documentation makes no promise, so no particular result may be relied on"],["contract","the promises a method's documentation requires every class to keep"]],
  diagnostic:M("col-st-d","set-unique","easy",null,"A `HashSet<String>` is empty. What do two calls `s.add(\"x\")` return, in order?",[
    ["`true`, then `false`","The second call finds the value already there."],
    ["`true`, then `true`","A set refuses the repeat and says so.","Treating a set like a list"],
    ["Nothing: `add` has no result","`add` returns a `boolean`.","Not knowing the return value"]],["Can a set hold `x` twice?","`add` reports whether anything changed."],"`add` returns whether the set grew.",A(133)),
  core:[
   {t:"p",text:"A lab door logs badge numbers. People swipe more than once, but the report must name each person once. One report keeps the order of first arrival; another is sorted."},
   {t:"p",text:"A set is a guest list with a strict doorman. Before writing a name, the doorman asks whether it is already there. The difference between the three sets is how the doorman searches and how the list reads afterwards. The picture stops at identity: the doorman compares by your class's rules, not by face."},
   {t:"table",title:"The three sets",head:["Class","Order when walked","How a repeat is detected"],rows:[["`HashSet`","**unspecified**","`hashCode`, then `equals`"],["`LinkedHashSet`","order of first insertion","`hashCode`, then `equals`"],["`TreeSet`","sorted in natural order","comparing for order: 0 means the same"]]},
   {t:"co",kind:"def",title:"add reports",text:"`add(x)` returns `true` if the set changed and `false` if an equal element was already present. A refused repeat does not move the first copy."},
   {t:"ex",level:"foundation",title:"The sign-in sheet",problem:"Some ids swipe more than once. What prints?",code:SIGNIN,lang:"java",asked:"Three lines.",idea:"`add` answers `false` for a repeat. `remove` answers whether something was there.",steps:["`R12`, `B40` and `A07` are each accepted the first time.","The repeats are `R12`, `B40` and `R12`; the tree set holds each once, sorted: B40, R12.","`seen.remove(\"R12\")` is `true`; `seen.remove(\"Z99\")` is `false`.","Adding `R12` again puts it at the end of the linked order."],answer:"`[B40, R12]`, `true false`, `[B40, A07, R12]`",mistake:"Putting `R12` back in its old first place.",asserts:A(134)},
   {t:"p",text:"**Why does a hash set need a number?** Searching every element for a repeat would be slow. A hash set first computes a number from the element and uses it to jump to one bucket. Only the elements there are compared with `equals`. The next picture is a **model** with four buckets. Real hash sets pick buckets by their own formula."},
   {t:"code",lang:"java",title:"Stamps that know when they are equal",src:STAMP,lines:[[7,"two stamps are equal when their codes are equal"],[10,"equal stamps therefore report equal hash codes"],[15,"prints `true`: first stamp 6 [assert:Tcollections-131]"],[17,"prints `false`: an equal stamp is already present [assert:Tcollections-131]"],[18,"prints `2 true` [assert:Tcollections-131]"]]},
   P_BUCKET,
   {t:"co",kind:"def",title:"The equals and hashCode contract",text:"If `a.equals(b)` is `true`, then `a.hashCode()` and `b.hashCode()` must be the same number. The reverse is not required: unequal objects may share a code. A class that overrides `equals` must override `hashCode` to match."},
   P_CONTRACT,
   {t:"whatIf",base:"The stamp program prints `true`, `true`, `false`, `2 true`.",twists:[
    {change:"`hashCode` returns `1` for every stamp.",predict:"What prints?",answer:"The same four lines print: `true`, `true`, `false`, `2 true`.",why:"The contract still holds. All stamps share a bucket, so `equals` does all the work.",asserts:A(135)},
    {change:"The `hashCode` method is deleted.",predict:"What is the third line?",answer:"On this run it prints `true`, and the last line starts with 3.",why:"Equal stamps now report unrelated codes. The contract is broken, so the set cannot be relied on to see them as equal.",asserts:A(132)},
    {change:"`album` is built as `new TreeSet<>()` and nothing else changes.",predict:"What happens at the first `add`?",answer:"It compiles and then throws `ClassCastException`.",why:"A tree set must compare elements for order, and `Stamp` offers no such comparison.",asserts:A(136)}
   ]},
   {t:"co",kind:"warn",title:"Hash order",text:"`HashSet` documentation says it makes no guarantee about iteration order, nor that the order stays the same over time. A question that asks what a hash set walk **always** prints has no fixed line to give."},
   {t:"ex",level:"exam",title:"Grouping by length",problem:"Words are grouped by how many letters they have. What prints?",code:REORDER,lang:"java",asked:"One line.",idea:"The map sorts the lengths, and each tree set sorts its own words.",steps:["`saw` has 3 letters, so key 3 gets a new set holding `saw`.","`nails`, `brush` and `hinge` all have 5 letters and share one set.","The second `saw` finds its set and is refused as a repeat.","Printing shows keys in order, and the words of each set in order."],answer:"`{3=[saw], 5=[brush, hinge, nails]}`",mistake:"Listing `saw` twice, or keeping arrival order inside a set.",asserts:A(137)},
   {t:"yourMove",title:"Where does it go?",id:"col-ym-set",state:{table:{head:["TreeSet before","Next call"],rows:[["`[fig, kiwi]`","`add(\"date\")`"]]}},prompt:"What does printing show afterwards?",choices:["`[date, fig, kiwi]`","`[fig, kiwi, date]`","`[kiwi, fig, date]`"],key:0,why:["The tree set places `date` where it sorts: before `fig`.","That is how a linked set would behave.","A tree set sorts from smallest to largest."]},
   {t:"ex",level:"tricky",title:"What add and remove report",problem:"A tree set is built from a list with repeats, then changed. What prints?",code:ADDALL,lang:"java",asked:"Two lines.",idea:"Each call answers `true` only if the set changed.",steps:["The set starts as 2, 7, 11.","`add(11)` finds 11 already present: `false`.","`remove(7)` deletes it: `true`.","`add(7)` puts it back: `true`. The set is 2, 7, 11 again."],answer:"`false true true`, then `[2, 7, 11] 2 11`",mistake:"Expecting `add` to answer `true` for a value that is already there.",asserts:A(138)},
   {t:"contrast",title:"Linked set or tree set",lang:"java",left:{label:"LinkedHashSet",code:"Set<String> s = new LinkedHashSet<>();\ns.add(\"pear\");\ns.add(\"date\");"},right:{label:"TreeSet",code:"Set<String> s = new TreeSet<>();\ns.add(\"pear\");\ns.add(\"date\");"},diff:"The class after `new`.",rule:"Printed order is arrival order for the linked set and sorted order for the tree set."},
   {t:"contrast",title:"Linked set or plain hash set",lang:"java",left:{label:"LinkedHashSet",code:"Set<String> s = new LinkedHashSet<>(words);"},right:{label:"HashSet",code:"Set<String> s = new HashSet<>(words);"},diff:"The word `Linked`.",rule:"Only the linked set promises the source's order. The plain hash set promises none."},
   {t:"co",kind:"breaks",title:"When this breaks",text:"A tree set needs elements it can compare. `String` and `Integer` can compare themselves. A class of your own without that ability passes the compiler and fails when added."},
   {t:"code",lang:"java",title:"No order to sort by",src:NOCOMP,lines:[[10,"the hash set accepts it and prints `1` [assert:Tcollections-139]"],[12,"the tree set throws `ClassCastException` [assert:Tcollections-139]"]]}
  ],
  deep:[
   {t:"table",title:"What decides sameness",head:["Container","Two elements are one when"],rows:[["`HashSet`, `LinkedHashSet`","equal hash codes and `equals` returns `true`"],["`TreeSet`","comparing them for order gives 0"],["`HashMap` keys","the same as `HashSet`"],["`TreeMap` keys","the same as `TreeSet`"]]},
   {t:"handTrace",title:"What does each add return?",prompt:"A `TreeSet<Integer>` starts empty. Type `true` or `false` for each call and the final printed set.",cols:["Call","Result"],given:[["add(8)","true"],["add(3)","true"],["add(8)","false"],["add(1)","true"],["print the set","[1, 3, 8]"]],blanks:[[2,1],[3,1],[4,1]],key:["false","true","[1, 3, 8]"]},
   {t:"co",kind:"warn",title:"Do not change an element inside a hash set",text:"If you change a field that `hashCode` uses while the object is in a hash set, the documentation leaves the set's behaviour unspecified. The object can then be hard to find, even with itself."},
   {t:"co",kind:"extra",text:"A `TreeSet` can be given its own comparison rule, called a `Comparator`. A `PriorityQueue` hands out its smallest element first with `poll()`, but printing it or looping over it shows the internal heap order, which is **not** sorted. Neither is asked in the past questions."}
  ],
  remember:["Sets refuse repeats; `add` returns `false` for one.","Hash order is unspecified; linked keeps first arrival; tree sorts.","Override `equals` and `hashCode` together.","A tree set judges sameness by order and needs comparable elements.","Grouping into tree sets gives sorted groups whatever the arrival order."],
  teachBack:{prompt:"Why can two equal objects both sit in a `HashSet` when only `equals` is overridden?",model:"The set searches by hash code first. Without a matching `hashCode`, the second object is looked for elsewhere and `equals` is never asked about the first."},
  quiz:[
   T("SA","col-st-q1","linked-vs-tree","easy",null,"Type the printed line.\n"+J(`import java.util.*;
public class Main {
    public static void main(String[] args) {
        Set<String> a = new LinkedHashSet<>();
        for (String s : "to be or not to be".split(" ")) {
            a.add(s);
        }
        System.out.println(a);
    }
}`),"[to, be, or, not]",["Which words repeat?","A repeat does not move."],"Four different words, in first-arrival order.",A(185)),
   M("col-st-q2","hash-order","medium",null,"A program adds four strings to a `HashSet` and prints them with a for-each loop. Which statement is correct?",[
    ["The order is not specified by the class","The documentation makes no promise."],
    ["The strings come out in insertion order","Only a linked set promises that.","Treating hash order as insertion order"],
    ["The strings come out sorted","Only a tree set promises that.","Treating hash order as sorted order"],
    ["The program does not compile","A hash set can be walked.","Confusing order with legality"]],["Which sets promise an order?","What does `HashSet` promise?"],"No order is promised.",A(186)),
   T("NUM","col-st-q3","set-unique","hard","BOUNDARY","How many elements does `s` hold at the end?\n"+J(`import java.util.*;
class Dot {
    final int x;
    Dot(int x) { this.x = x; }
    @Override
    public boolean equals(Object o) {
        return o instanceof Dot && ((Dot) o).x / 10 == x / 10;
    }
    @Override
    public int hashCode() { return x / 10; }
}
public class Main {
    public static void main(String[] args) {
        Set<Dot> s = new HashSet<>();
        for (int x : new int[]{3, 8, 12, 19, 20}) {
            s.add(new Dot(x));
        }
        System.out.println(s.size());
    }
}`),3,["Which values share a tens digit?","Equal dots also share a hash code."],"The groups are 0 (3 and 8), 1 (12 and 19) and 2 (20).",A(187)),
   M("col-st-q4","tree-classify","medium","REP-SHIFT","A `TreeMap<Character, TreeSet<String>>` groups the words `mint`, `basil`, `mace` by first letter. What does printing the map show?",[
    ["`{m=[mint, mace], b=[basil]}`","That keeps arrival order, which neither tree class does.","Keeping arrival order"],
    ["`{b=[basil], m=[mace, mint]}`","Keys are sorted, and so are the words in each set."],
    ["`{b=[basil], m=[mint, mace]}`","The keys are sorted here, but the words under `m` are not: `mace` sorts before `mint`.","Sorting only the keys"],
    ["`{b=basil, m=mace}`","Each value is a whole set, not one word.","Expecting one word per key"]],["What does the map sort?","What does each set sort?"],"Both layers sort.",A(188))
  ]
 },
 /* ---------------- 5 iterators ---------------- */
 {id:"col-iter",title:"Removing while walking",studying:"the iterator behind every loop and its safe way to delete",why:"fill-the-line questions offer four removal calls and only one is right",plain:"An iterator is a bookmark that can delete what it just read.",concepts:["iterator-remove"],needs:["r-references"],
  invariant:"`it.remove()` deletes exactly the element that the latest `next()` returned, and may be called once for it.",
  levers:["Call `remove()` before `next()` or twice","Remove through the list instead of the iterator","Move the removed element to another position","Walk a list whose size cannot change"],
  terms:[["iterator","an object that hands out a collection's elements one at a time"],["`next()`","returns the next element and moves forward"],["`hasNext()`","says whether another element remains"],["`ConcurrentModificationException`","thrown when an iterator notices that its collection changed behind its back"],["cursor","the place where an iterator stands between elements"]],
  diagnostic:M("col-it-d","iterator-remove","medium",null,"How many times may `it.remove()` follow one `it.next()`?",[
    ["Once","One returned element can be removed one time."],
    ["Any number of times","The second call has no returned element left.","Expecting repeat removals"],
    ["Not at all: it must come before `next()`","Before `next()` there is nothing to delete.","Removing before reading"]],["What does `remove` delete?","How many elements did one `next` return?"],"One removal per `next`.",A(142)),
  core:[
   {t:"p",text:"A clinic screen lists waiting times. Anyone waiting over 60 minutes moves to another desk, so the screen must drop them while it walks down the list."},
   {t:"p",text:"An **iterator** is your finger moving down a paper list. If someone else cuts a line out while your finger is on the page, you lose your place. If **your** hand strikes out the line you just read, you know where you are. The picture stops here: a real iterator moves one step back after a removal, so nothing is skipped."},
   {t:"p",text:"**Why only through the iterator?** The iterator remembers a position number and how often the list has changed. Its own `remove` updates both. A change through the list updates only the list, and the mismatch is reported on a later `next()`."},
   {t:"co",kind:"def",title:"The iterator loop",text:"`Iterator<T> it = c.iterator();` then `while (it.hasNext()) { T x = it.next(); if (drop) it.remove(); }`. Call `remove()` with **no argument**, after `next()`, at most once per `next()`."},
   {t:"code",lang:"java",title:"Drop the long waits",src:PRUNE,lines:[[5,"asks the list for an iterator"],[7,"advances and reads: call it once per turn"],[9,"deletes the element just read"],[12,"prints `[4, 12]` [assert:Tcollections-141]"]]},
   P_ITER,
   {t:"ex",level:"foundation",title:"Remove from a fixed list",problem:"The program calls `remove()` on a list built with `List.of`. What happens?",code:FIXED,lang:"java",asked:"Output and any exception.",idea:"Ask what `List.of` builds: a list whose size is fixed.",steps:["`it.next()` returns `north`, which prints.","`it.remove()` tries to shrink the list.","A list from `List.of` cannot change, so the call throws.","The last line is never reached."],answer:"`north`, then `UnsupportedOperationException`",mistake:"Calling this a compilation error. The call compiles, because `Iterator` declares `remove`.",asserts:A(143)},
   {t:"whatIf",base:"The waiting-list program prints `[4, 12]`.",twists:[
    {change:"`walker.remove();` is written twice in the `if` body.",predict:"What happens?",answer:"It throws `IllegalStateException` at the first time over 60.",why:"The second call has no unremoved element: the one from `next()` is already gone.",asserts:A(146)},
    {change:"The line `int minutes = walker.next();` is replaced by `int minutes = 99;`",predict:"What happens?",answer:"It throws `IllegalStateException` on the first turn.",why:"`remove()` was called before any `next()`, so there is nothing to delete.",asserts:A(147)},
    {change:"The test becomes `minutes < 60`.",predict:"What prints?",answer:"It prints `[65, 90]`.",why:"The same machinery drops the short waits instead.",asserts:A(148)}
   ]},
   {t:"ex",level:"exam",title:"Remove some, count others",problem:"Papers starting with `x-` go. The other papers longer than three letters are counted. What prints?",code:SORTDESK,lang:"java",asked:"Two lines.",idea:"Judge each paper once. Removal changes the list; counting leaves it alone.",steps:["`memo`: not `x-`, and 4 letters, so it is counted.","`x-old`: removed.","`invoice`: counted.","`x-spam`: removed.","`map`: 3 letters, neither removed nor counted."],answer:"`[memo, invoice, map]`, then `2`",mistake:"Counting the removed papers too.",asserts:A(144)},
   {t:"yourMove",title:"Which one goes?",id:"col-ym-it",state:{code:"// it walks the list [a, b, c]\nit.next();   // returns \"a\"\nit.next();   // returns \"b\"\nit.remove();",lang:"java"},prompt:"What does this `remove()` delete?",choices:["`b`","`a`","Both `a` and `b`"],key:0,why:["`remove()` deletes the element that the latest `next()` returned.","`a` was returned earlier; only the latest one counts.","One call deletes one element."],asserts:A(272)},
   {t:"contrast",title:"Who deletes?",lang:"java",left:{label:"The iterator",body:"Safe during the walk.",code:"String t = it.next();\nit.remove();"},right:{label:"The list",body:"Changes the list behind the iterator.",code:"String t = it.next();\ntasks.remove(t);"},diff:"The object that receives the call, and the argument.",rule:"During a walk, only the walking iterator may change the size of the collection."},
   {t:"code",lang:"java",title:"The loud failure",src:CME,lines:[[5,"a for-each loop uses a hidden iterator"],[8,"changes the list directly; the next `next()` throws, after printing only `Ada` [assert:Tcollections-145]"]]},
   P_CME,
   {t:"co",kind:"breaks",title:"When this breaks",text:"\"Removing through the list always throws\" is **false**. The check runs inside `next()` and the iterator's `remove()`, not inside `hasNext()`. If the loop ends before another `next()`, nothing is thrown. The documentation calls this detection best effort: never rely on it either way."},
   {t:"code",lang:"java",title:"The silent skip",src:SILENT,lines:[[7,"removes the second to last name"],[8,"now the size is 3 and the next position is 3, so `hasNext()` says no: `Dee` is never visited, and on this JDK the program prints `Ada`, `Bo`, `Cyr`, then `[Ada, Bo, Dee]` [assert:Tcollections-149]"]]}
  ],
  deep:[
   {t:"table",title:"Calls that fail",head:["Call","When","Exception"],rows:[["`it.next()`","no element left","`NoSuchElementException`"],["`it.remove()`","before `next()`, or twice","`IllegalStateException`"],["`it.next()`","list changed by another route","`ConcurrentModificationException`"],["`it.remove()`","fixed-size list from `List.of`","`UnsupportedOperationException`"]]},
   {t:"handTrace",title:"Trace the survivors",prompt:"A list `[5, 14, 20, 7]` is walked with an iterator that removes even numbers. Type the list after each visit as it prints.",cols:["Visited","List afterwards"],given:[["5","[5, 14, 20, 7]"],["14","[5, 20, 7]"],["20","[5, 7]"],["7","[5, 7]"]],blanks:[[1,1],[2,1],[3,1]],key:["[5, 20, 7]","[5, 7]","[5, 7]"]}
  ],
  remember:["`it.remove()` takes no argument and deletes the last `next()` result.","One `remove` per `next`; earlier or twice throws `IllegalStateException`.","Changing the list directly during a walk usually throws on a later `next()`.","A for-each loop hides an iterator, so the same rule applies."],
  teachBack:{prompt:"Why can `it.remove()` be safe while `list.remove(x)` is not, in the same loop?",model:"The iterator's own method adjusts its position and its change count. The list's method changes the list without telling the iterator."},
  quiz:[
   T("SA","col-it-q1","iterator-remove","medium",null,"Type the printed line.\n"+J(`import java.util.*;
public class Main {
    public static void main(String[] args) {
        List<Integer> load = new ArrayList<>(List.of(11, 6, 7, 12, 5));
        Iterator<Integer> it = load.iterator();
        while (it.hasNext()) {
            if (it.next() % 3 != 0) {
                it.remove();
            }
        }
        System.out.println(load);
    }
}`),"[6, 12]",["Which numbers divide by 3?","The `if` removes the others."],"Only multiples of 3 stay.",A(189+60)),
   T("SA","col-it-q2","iterator-remove","medium","REP-SHIFT","Type the printed line.\n"+J(`import java.util.*;
public class Main {
    public static void main(String[] args) {
        List<String> q = new ArrayList<>(List.of("go", "skip", "a", "b", "skip", "c"));
        Iterator<String> it = q.iterator();
        while (it.hasNext()) {
            if (it.next().equals("skip")) {
                it.next();
                it.remove();
            }
        }
        System.out.println(q);
    }
}`),"[go, skip, b, skip]",["Which element did the latest `next()` return?","The `if` calls `next()` a second time."],"After each `skip` the following element is read, and that one is removed.",A(250)),
   M("col-it-q3","iterator-remove","hard","BOUNDARY","`it` is a fresh iterator over `new ArrayList<>(List.of(\"a\"))`. Which sequences throw an exception?",[
    ["`it.remove();`","Nothing was returned yet."],
    ["`it.next(); it.remove(); it.remove();`","The element is already removed."],
    ["`it.next(); it.next();`","There is no second element."],
    ["`it.next(); it.remove(); it.hasNext();`","All three calls are legal, and `hasNext()` answers `false`.","Thinking any call after remove fails"]],["Which calls need an element?","Count the `next` calls before each `remove`."],"Removing too early, removing twice and reading past the end each break one rule.",A(251))
  ]
 },
 /* ---------------- 6 list iterators ---------------- */
 {id:"col-listiter",title:"List iterators: edit while walking",studying:"the two-way iterator that lists offer, and what it may change",why:"fill-the-line questions use a list iterator and mix its calls with list calls",plain:"A list iterator can also go back, replace and insert.",concepts:["list-iterator"],needs:["r-references"],
  invariant:"The cursor always sits in a gap between elements; `remove` and `set` act on the element last returned by `next` or `previous`.",
  levers:["Call `previous()` right after `next()`","Call `set` or `remove` after `add`","Use `Iterator` instead of `ListIterator`","Walk backwards"],
  terms:[["`ListIterator`","an iterator for lists that moves both ways and can edit"],["cursor","the gap where the iterator stands"],["`previous()`","moves back over one element and returns it"],["`nextIndex()`","the position of the element `next()` would return"]],
  diagnostic:M("col-li-d","list-iterator","easy",null,"A fresh list iterator calls `next()` and then `previous()` on the list `[p, q]`. What do the two calls return?",[
    ["`p` and then `p`","The cursor jumps forward over `p`, then back over it."],
    ["`p` and then `q`","`previous` goes back, not forward.","Reading previous as next"],
    ["`p`, then an exception","One element lies behind the cursor.","Forgetting that the cursor moved"]],["Where is the cursor after `next()`?","Which element lies just behind it?"],"Both calls cross the same element.",A(152)),
  core:[
   {t:"p",text:"A timetable must get a rest period after every sports lesson, while you walk down it once. A plain iterator can only read and delete. You need a tool that can **insert** at your current place."},
   {t:"p",text:"Picture a text cursor. It blinks **between** letters. Pressing the right arrow jumps over one letter. Typing inserts at the blink. Pressing delete removes the letter you just crossed. The picture stops at one point: after you type, the iterator refuses to delete or overwrite until it crosses another element."},
   {t:"p",text:"**Why a gap?** An element position becomes unclear once you delete it. A gap stays meaningful: whatever you add or remove, \"between these two neighbours\" is still a place."},
   {t:"table",title:"The editing calls",head:["Call","Effect"],rows:[["`next()` / `previous()`","cross one element and return it"],["`remove()`","delete the element last returned"],["`set(x)`","overwrite the element last returned"],["`add(x)`","insert at the cursor; the cursor ends up after it"],["`nextIndex()` / `previousIndex()`","positions on either side of the cursor"]]},
   {t:"co",kind:"def",title:"The one-edit rule",text:"`set` needs a `next` or `previous` with no `add` or `remove` since. `remove` also needs that, and cannot run twice. `add` may follow anything. Breaking the rule throws `IllegalStateException`."},
   {t:"ex",level:"foundation",title:"Back and forth",problem:"A list `[10, 20, 30]` is walked. What prints?",code:BACKFORTH,lang:"java",asked:"Five lines.",idea:"Move the cursor on paper: each call crosses one element.",steps:["Two `next()` calls return 10 and 20. The cursor is after 20.","`previous()` crosses 20 backwards and returns it.","`next()` crosses it again: 20.","The cursor sits between 20 and 30: next index 2, previous index 1."],answer:"`10`, `20`, `20`, `20`, `2 1`",mistake:"Printing 10 for `previous()`, as if it returned the element before the last one returned.",asserts:A(155)},
   P_LIST,
   {t:"code",lang:"java",title:"Number every track",src:TITLES,lines:[[7,"asks for the position before it moves"],[9,"overwrites the element just returned"],[11,"prints `[0-intro, 1-rain, 2-outro]` [assert:Tcollections-151]"]]},
   {t:"whatIf",base:"The track program prints `[0-intro, 1-rain, 2-outro]`.",twists:[
    {change:"`cur.set(...)` becomes `cur.remove();`",predict:"What prints?",answer:"It prints `[]`.",why:"Each element is deleted right after it is returned.",asserts:A(153)},
    {change:"`cur` is declared as `Iterator<String>` and built with `tracks.iterator()`, keeping the loop body.",predict:"Does it compile?",answer:"It does not compile.",why:"`Iterator` has neither `nextIndex` nor `set`.",asserts:A(154)},
    {change:"The line `int at = cur.nextIndex();` moves below `String t = cur.next();`",predict:"What prints?",answer:"It prints `[1-intro, 2-rain, 3-outro]`.",why:"After `next()` the gap has moved forward by one.",asserts:A(156)}
   ]},
   {t:"ex",level:"exam",title:"Insert, then clean up backwards",problem:"A rest is added after each `gym`, then a backward walk removes every rest. What prints?",code:BREAKS_,lang:"java",asked:"Three lines.",idea:"`add` places the new item behind the cursor, so the forward walk never reads it.",steps:["After the first `gym`, `rest` is inserted and the cursor is after it.","The walk continues with `art`, then the second `gym`, followed by another insert.","First print: `[maths, gym, rest, art, gym, rest]`.","Walking back, each `rest` is returned by `previous()` and removed.","The cursor ends at the start: `nextIndex()` is 0 and `next()` gives `maths`."],answer:"`[maths, gym, rest, art, gym, rest]`, `[maths, gym, art, gym]`, `0 maths`",mistake:"Expecting the forward loop to meet the inserted `rest` and loop on it.",asserts:A(157)},
   {t:"handTrace",title:"Where is the gap?",prompt:"On the list `[u, v, w]` the calls run in order. Type what each call returns.",cols:["Call","Returns"],given:[["next()","u"],["next()","v"],["previous()","v"],["previous()","u"],["next()","u"]],blanks:[[2,1],[3,1],[4,1]],key:["v","u","u"]},
   {t:"contrast",title:"Two iterators",lang:"java",left:{label:"Iterator",body:"Forward only; may remove.",code:"Iterator<String> it = row.iterator();"},right:{label:"ListIterator",body:"Both ways; may remove, set and add. Lists only.",code:"ListIterator<String> it = row.listIterator();"},diff:"The type and the method that builds it.",rule:"Pick `listIterator()` when you must insert, replace or go back."},
   {t:"co",kind:"breaks",title:"When this breaks",text:"\"I can always `set` the element I just read\" is false once you have called `add`. The program compiles and then throws."},
   {t:"code",lang:"java",title:"set after add",src:ADDSET,lines:[[8,"prints `[a, new, b]` [assert:Tcollections-158]"],[9,"throws `IllegalStateException`, because `add` came after the last `next()` [assert:Tcollections-158]"]]}
  ],
  deep:[
   {t:"trace",title:"The timetable, first walk",cols:["Call","List","nextIndex"],rows:[["start","[maths, gym, art, gym]","0"],["next maths","[maths, gym, art, gym]","1"],["next gym","[maths, gym, art, gym]","2"],["add rest","[maths, gym, rest, art, gym]","3"],["next art","[maths, gym, rest, art, gym]","4"],["next gym","[maths, gym, rest, art, gym]","5"],["add rest","[maths, gym, rest, art, gym, rest]","6"]]},
   {t:"co",kind:"tip",text:"A `Set` and a `Map` offer no list iterator, because they have no positions to move between."}
  ],
  remember:["The cursor is a gap; `next` and `previous` cross one element.","`remove` and `set` use the last returned element; `add` uses the gap.","After `add`, cross another element before `set` or `remove`.","`ListIterator` exists for lists only."],
  teachBack:{prompt:"Why does a forward loop never read the element it has just added?",model:"`add` puts the element before the cursor, so the cursor is already past it."},
  quiz:[
   T("SA","col-li-q1","list-iterator","medium",null,"Type the printed line.\n"+J(`import java.util.*;
public class Main {
    public static void main(String[] args) {
        List<Integer> n = new ArrayList<>(List.of(2, 5, 8));
        ListIterator<Integer> it = n.listIterator();
        while (it.hasNext()) {
            int v = it.next();
            if (v % 2 == 0) {
                it.add(v / 2);
            } else {
                it.set(v * 10);
            }
        }
        System.out.println(n);
    }
}`),"[2, 1, 50, 8, 4]",["Does the walk read an added element?","Handle 2, 5 and 8 once each."],"2 gains a 1 behind it, 5 becomes 50, and 8 gains a 4.",A(252)),
   M("col-li-q2","list-iterator","medium","REVERSE","The list is `[\"a\",\"b\"]`. Which loop body turns it into `[A, B]` using `ListIterator<String> it`?",[
    ["`it.set(it.next().toUpperCase());`","`set` overwrites the element that `next` just returned."],
    ["`it.add(it.next().toUpperCase());`","This keeps the old letters as well.","Using add for replace"],
    ["`it.next().toUpperCase();`","Strings never change in place, and nothing is stored.","Expecting the string to change"],
    ["`it.set(it.toUpperCase());`","The iterator has no such method.","Calling a string method on the iterator"]],["Which call overwrites?","What does `toUpperCase` return?"],"Read with `next`, write with `set`.",A(253)),
   T("SA","col-li-q3","list-iterator","hard","BOUNDARY","Type the printed line.\n"+J(`import java.util.*;
public class Main {
    public static void main(String[] args) {
        ListIterator<String> it = new ArrayList<>(List.of("x")).listIterator();
        System.out.println(it.hasPrevious() + " " + it.next() + " " + it.hasNext() + " " + it.hasPrevious());
    }
}`),"false x false true",["Where does the cursor start?","Where is it after one `next`?"],"At the start nothing lies behind; after `next` nothing lies ahead.",A(254))
  ]
 },
 /* ---------------- 7 deques and stacks ---------------- */
 {id:"col-deque",title:"Stacks, queues and deques",studying:"which end each call adds to and removes from",why:"questions build a stack and a deque from the same input and compare their exits",plain:"The order out depends on which end you use.",concepts:["stack-vs-queue","deque-ends"],needs:["r-references"],
  invariant:"A deque keeps its items in one row from head to tail, and every call touches exactly one of those two ends.",
  levers:["Replace `add` with `push`","Poll from the tail instead of the head","Use a `Stack` instead of a deque","Call a removing method on an empty container"],
  terms:[["stack","the newest item leaves first"],["queue","the oldest item leaves first"],["deque","a double-ended queue: items join or leave at either end"],["head","the front end of a deque, where `poll` and `pop` take from"],["tail","the back end, where `add` puts items"]],
  diagnostic:M("col-dq-d","stack-vs-queue","easy",null,"1, 2, 3 are pushed on a `Stack`, and also added to a queue. What do `pop()` and `poll()` return?",[
    ["3 and 1","The stack returns the newest, the queue the oldest."],
    ["1 and 3","This swaps the two rules.","Swapping stack and queue"],
    ["3 and 3","A queue serves the oldest first.","Treating a queue like a stack"]],["Which item is on top?","Which item has been in line longest?"],"Newest from a stack, oldest from a queue.",A(162)),
  core:[
   {t:"p",text:"A copy shop has two containers. Print jobs must be done in the order they came. Undo steps must be undone newest first. Same items, opposite exits."},
   {t:"p",text:"A queue is a line at a counter: join at the back, leave at the front. A stack is a pile of plates: add on top, take from the top. A **deque** is a corridor with a door at each end, so it can act as either. The pictures stop at peeking: Java lets you look at an end without taking the item."},
   {t:"table",title:"Calls by end (Deque)",head:["Job","Head","Tail"],rows:[["add","`addFirst`, `offerFirst`, `push`","`addLast`, `offerLast`, `add`, `offer`"],["remove","`pollFirst`, `poll`, `pop`, `remove`, `removeFirst`","`pollLast`, `removeLast`"],["look","`peekFirst`, `peek`, `element`, `getFirst`","`peekLast`, `getLast`"]]},
   {t:"p",text:"**Why so many names?** `Deque` serves two older vocabularies at once. Queue words (`add`, `offer`, `poll`, `peek`) join at the tail and leave from the head. Stack words (`push`, `pop`, `peek`) use the head for both."},
   {t:"co",kind:"def",title:"Two behaviours from one rule",text:"Queue: `add` at the tail, `poll` from the head. Stack on a deque: `push` and `pop`, both at the head. The class `Stack` also has `push`, `pop` and `peek`, and treats the newest item as its top."},
   {t:"code",lang:"java",title:"The copy shop",src:TWOPILES,lines:[[10,"prints `[cv, form, poster] [cv, form, poster]` [assert:Tcollections-161]"],[11,"prints `poster cv` [assert:Tcollections-161]"],[12,"prints `form form`: after one removal each, both happen to show the middle job [assert:Tcollections-161]"],[13,"prints `[cv, form] [form, poster]` [assert:Tcollections-161]"]]},
   P_PILES,
   {t:"ex",level:"foundation",title:"Which pile is printed how?",problem:"A `Stack` and an `ArrayDeque` both receive `push(1)`, `push(2)`, `push(3)`. What prints?",code:ASSTACK,lang:"java",asked:"Three lines.",idea:"Both use stack words, but they print from different ends.",steps:["`Stack` prints from the bottom: the first pushed comes first.","A deque prints from its head, and `push` puts each new item at the head.","So the two lists look reversed.","Both `peek()` calls show the newest item, 3."],answer:"`[1, 2, 3]`, then `[3, 2, 1]`, then `3 3`",mistake:"Assuming both print the same list because both are used as stacks.",asserts:A(163)},
   {t:"whatIf",base:"The copy shop prints `poster cv` on its second line.",twists:[
    {change:"The deque uses `print.push(job)` in place of `print.add(job)`.",predict:"What is the second line?",answer:"It prints `poster poster`.",why:"`push` puts each job at the head, so `poll` returns the newest: the deque now behaves as a stack.",asserts:A(164)},
    {change:"`print.poll()` becomes `print.pollLast()`.",predict:"What is the second line?",answer:"It prints `poster poster`.",why:"The tail holds the job added last.",asserts:A(166)},
    {change:"The line `print.add(job);` becomes `print.addFirst(job);` and `print.poll()` becomes `print.pollLast()`.",predict:"What is the second line?",answer:"It prints `poster cv`.",why:"Both ends were swapped, so the queue behaviour returns.",asserts:A(167)}
   ]},
   {t:"ex",level:"exam",title:"Five ways in, four ways out",problem:"A deque receives five names through five different calls. What prints?",code:BOTHENDS,lang:"java",asked:"Four lines.",idea:"Draw the row with the head on the left and place each name at the end its call uses.",steps:["`add` and `addLast`: `Mia Raj`.","`push` and `addFirst` use the head: `Kai Eve Mia Raj`.","`offer` uses the tail: `Sol` goes last.","`pollFirst` gives `Kai`, `pollLast` gives `Sol`.","`pop` gives `Eve`; `peekLast` reads `Raj` without removing."],answer:"`[Kai, Eve, Mia, Raj, Sol]`, `Kai Sol`, `Eve Raj`, `[Mia, Raj]`",mistake:"Treating `push` like `add`. They use opposite ends.",asserts:A(165)},
   P_ENDS,
   {t:"yourMove",title:"One call",id:"col-ym-dq",state:{table:{head:["Deque (head first)","Call"],rows:[["`[7, 8, 9]`","`d.push(6)`"]]}},prompt:"What is the deque afterwards?",choices:["`[6, 7, 8, 9]`","`[7, 8, 9, 6]`","`[7, 8, 6]`"],key:0,why:["`push` adds at the head.","That is what `add` or `offer` would do.","`push` never removes anything."]},
   {t:"contrast",title:"push or add",lang:"java",left:{label:"push",code:"Deque<String> d = new ArrayDeque<>();\nd.push(\"a\");\nd.push(\"b\");"},right:{label:"add",code:"Deque<String> d = new ArrayDeque<>();\nd.add(\"a\");\nd.add(\"b\");"},diff:"The method name.",rule:"`push` builds the row backwards (`b` at the head); `add` builds it in arrival order."},
   {t:"co",kind:"breaks",title:"When this breaks",text:"\"An empty container just answers `null`\" holds for `poll` and `peek` only. `pop` on an empty deque throws `NoSuchElementException`, and `pop` or `peek` on an empty `Stack` throws `EmptyStackException`."},
   {t:"code",lang:"java",title:"Empty tray",src:EMPTY,lines:[[5,"prints `null` [assert:Tcollections-168]"],[6,"prints `null` [assert:Tcollections-168]"],[7,"throws `NoSuchElementException` [assert:Tcollections-168]"]]}
  ],
  deep:[
   {t:"table",title:"Empty container",head:["Call","Result when empty"],rows:[["deque `poll`, `peek`, `pollLast`, `peekLast`","`null`"],["deque `remove`, `element`, `pop`, `getLast`","`NoSuchElementException`"],["`Stack` `pop`, `peek`","`EmptyStackException`"]]},
   {t:"co",kind:"warn",text:"`ArrayDeque` refuses `null` elements: `add(null)` throws `NullPointerException`. That is why a `null` answer from `poll` can only mean \"empty\"."},
   {t:"co",kind:"extra",text:"`Stack` is an old class. New code usually uses a deque with `push` and `pop`. A `PriorityQueue` removes the smallest item first with `poll()` or `remove()`, but printing it or looping over it shows the internal heap order, not sorted order. It is not asked in the past questions."}
  ],
  remember:["Stack: newest out. Queue: oldest out.","`push`, `pop`, `poll`, `peek` use the head; `add`, `offer` use the tail.","A `Stack` prints bottom first; a deque prints head first.","`poll` and `peek` give `null` on empty; `pop` and `remove` throw."],
  teachBack:{prompt:"How can one `ArrayDeque` serve as a queue in one program and a stack in another?",model:"It has two usable ends. Add at the tail and remove at the head for a queue; add and remove at the head for a stack."},
  quiz:[
   T("SA","col-dq-q1","stack-vs-queue","medium",null,"Type the printed line.\n"+J(`import java.util.*;
public class Main {
    public static void main(String[] args) {
        Stack<Integer> s = new Stack<>();
        Deque<Integer> q = new ArrayDeque<>();
        for (int v = 4; v <= 7; v++) {
            s.push(v);
            q.add(v);
        }
        System.out.println(s.pop() + s.pop() + " " + q.poll() + q.poll());
    }
}`),"13 45",["The first `+` joins two numbers.","After text appears, `+` joins text."],"`7 + 6` is 13. After the space, 4 and 5 are glued as text.",A(255)),
   M("col-dq-q2","deque-ends","medium","REVERSE","A deque is built with calls and must print `[b, a, c]`. Which sequence does that?",[
    ["`d.add(\"a\"); d.push(\"b\"); d.add(\"c\");`","`b` goes to the head and `c` to the tail."],
    ["`d.push(\"a\"); d.add(\"b\"); d.add(\"c\");`","This gives `a`, `b`, `c`.","Confusing push with add"],
    ["`d.add(\"b\"); d.add(\"a\"); d.push(\"c\");`","`c` would be at the head.","Using the wrong end"],
    ["`d.addFirst(\"c\"); d.addFirst(\"a\"); d.addLast(\"b\");`","This gives `a`, `c`, `b`.","Using the wrong end"]],["Which calls use the head?","Place each letter as it arrives."],"Only `add` a, `push` b, `add` c ends as `b a c`.",A(256)),
   T("SA","col-dq-q3","deque-ends","hard","BOUNDARY","Type the printed line.\n"+J(`import java.util.*;
public class Main {
    public static void main(String[] args) {
        Deque<String> d = new ArrayDeque<>();
        d.offer("solo");
        System.out.println(d.pollFirst() + " " + d.pollLast() + " " + d.peek());
    }
}`),"solo null null",["How many items are there?","What does `poll` give when empty?"],"The first call takes the only item.",A(257)),
   M("col-dq-q4","stack-vs-queue","medium","FLIP","`Deque<Integer> d` receives 1, 2, 3 with `push`. Which expressions are 1?",[
    ["`d.pollLast()`","The first value pushed sits at the tail."],
    ["`d.peekLast()`","It reads the same tail."],
    ["`d.pop()`","`pop` takes the head, which is 3.","Forgetting which end push uses"],
    ["`d.peek()`","`peek` reads the head, 3.","Treating the deque as a queue"]],["Where did the first push end up?","Which calls read the tail?"],"After three pushes the head is 3 and the tail is 1.",A(258))
  ]
 },
 /* ---------------- 8 look or remove ---------------- */
 {id:"col-loops",title:"Loops that look or remove",studying:"loops that run until a deque is small or a limit is reached, and comparing what comes out",why:"questions ask which condition prints a result and which one never ends or fails",plain:"A shrinking loop must really shrink.",concepts:["peek-vs-poll","deque-ends"],needs:["r-references"],
  invariant:"A loop whose condition tests only the size ends only if every turn that continues also changes the size.",
  levers:["Swap `poll` for `peek`","Change `size() > 1` to `size() > 0`","Use an odd number of items","Compare large boxed values with `==`"],
  terms:[["terminate","come to an end"],["boxed value","a primitive wrapped in an object, such as an `Integer`"],["unboxing","turning a boxed value back into a primitive"]],
  diagnostic:M("col-lp-d","peek-vs-poll","easy",null,"A deque holds one item. Which loop ends?",[
    ["`while (!d.isEmpty()) { d.poll(); }`","Each turn removes an item."],
    ["`while (!d.isEmpty()) { d.peek(); }`","`peek` removes nothing, so the deque never empties.","Reading peek as removal"],
    ["`while (d.size() > 0) { d.element(); }`","`element` only reads.","Reading element as removal"]],["Which call takes the item away?","What does the condition test?"],"Only a removing call reaches the end.",A(175)),
  core:[
   {t:"p",text:"A ticket counter serves people until the line is empty. A packer takes boxes from a line until a weight limit is reached. Both are loops over a deque. One mistake makes a loop run for ever."},
   {t:"p",text:"Reading the label on the front box does not move the box. If you keep reading it and never lift it, the next box never appears. `peek` reads; `poll` lifts. The picture stops at the empty shelf: `poll` then calmly hands back `null`."},
   {t:"p",text:"**Why does this matter for the loop?** The condition asks about the size. Only a removing call changes the size, so only a removing call brings the condition closer to `false`."},
   {t:"co",kind:"def",title:"Look and remove",text:"`peek` and `element` return the head and keep it. `poll`, `remove` and `pop` return the head and delete it. On an empty deque, `peek` and `poll` give `null`; the other three throw."},
   {t:"ex",level:"foundation",title:"Drain the counter",problem:"What does this print?",code:DRAIN,lang:"java",asked:"Four lines.",idea:"Every turn removes one ticket, then reports what is left.",steps:["Turn 1 removes 41, leaving 2.","Turn 2 removes 42, leaving 1.","Turn 3 removes 43, leaving 0, so the loop ends.","The final `poll` finds nothing and returns `null`."],answer:"`serving 41, left 2`, `serving 42, left 1`, `serving 43, left 0`, `null`",mistake:"Expecting an exception from the last `poll`.",asserts:A(174)},
   {t:"code",lang:"java",title:"A budget that stops the loop",src:STUCK,lines:[[6,"the test peeks: it checks whether `used` plus the head stays within 15, without removing the head or changing `used`"],[7,"`poll` removes the head and adds it"],[9,"prints `10 [31, 2]` [assert:Tcollections-171]"]]},
   P_STUCK,
   {t:"whatIf",base:"The budget loop prints `10 [31, 2]`.",twists:[
    {change:"The body becomes `used += shelf.peek();`",predict:"What prints?",answer:"It prints `12 [4, 6, 31, 2]`.",why:"Nothing is removed, but `used` grows by 4 each turn until one more would pass 15.",asserts:A(172)},
    {change:"The body uses `peek` and the condition is only `!shelf.isEmpty()`.",predict:"Does the loop end?",answer:"No, it never ends.",why:"The condition tests only the deque, and nothing in the body changes the deque.",asserts:A(176)},
    {change:"The limit 15 becomes 100.",predict:"What prints?",answer:"It prints `43 []`.",why:"Every item fits, so the loop stops only when the deque is empty.",asserts:A(177)}
   ]},
   {t:"p",text:"Now loops that take from **both** ends. With an odd count, one item is left in the middle. The condition decides whether the loop asks that single item for a partner."},
   {t:"ex",level:"exam",title:"Dance partners",problem:"Dancers pair up from the two ends of the floor. What prints?",code:DANCE,lang:"java",asked:"The pairs and the last line.",idea:"The loop runs while at least two remain.",steps:["Size 5: `Ana` with `Eli`.","Size 3: `Ben` with `Dax`.","Size 1: the condition `size() > 1` is false.","`peek` shows who is left."],answer:"`Ana + Eli`, `Ben + Dax`, `solo Cleo`",mistake:"Pairing `Cleo` with herself, or printing a pair with `null`.",asserts:A(173)},
   P_PAIR,
   {t:"yourMove",title:"One dancer left",id:"col-ym-pair",state:{table:{head:["Deque","Condition"],rows:[["`[Cleo]`","`while (floor.size() > 0)`"]]},code:"System.out.println(floor.pollFirst() + \" + \" + floor.pollLast());",lang:"java"},prompt:"What does one more turn print?",choices:["`Cleo + null`","`Cleo + Cleo`","An exception"],key:0,why:["`pollFirst` removes `Cleo`; `pollLast` then finds nothing and gives `null`.","The item is removed by the first call, so the second cannot see it.","`poll` calls give `null` on an empty deque and do not throw."]},
   {t:"contrast",title:"Strictly more than one",lang:"java",left:{label:"At least two",code:"while (d.size() > 1) {\n    d.pollFirst();\n    d.pollLast();\n}"},right:{label:"At least one",code:"while (d.size() > 0) {\n    d.pollFirst();\n    d.pollLast();\n}"},diff:"The number in the condition.",rule:"`> 1` leaves a lone middle item; `> 0` takes it and then receives `null` from the other end."},
   {t:"ex",level:"tricky",title:"Equal numbers, different objects",problem:"Two readings of 5000 are polled into `Integer` variables. What prints?",code:BIG,lang:"java",asked:"Three lines.",idea:"`==` between two objects compares arrows. `equals` and a comparison with an `int` compare the number.",steps:["Values this large are normally boxed into separate objects.","`first == last` compares two references: on this JDK it is `false`.","`first.equals(last)` compares the numbers: `true`.","`first == 5000` unboxes `first` and compares numbers: `true`."],answer:"`false`, `true`, `true`",mistake:"Using `==` between two boxed values because it worked for small ones. Java only promises shared objects for -128 to 127.",asserts:A(178)},
   {t:"co",kind:"breaks",title:"When this breaks",text:"A test such as `a != b` on two polled values compares **objects** when both sides are boxed. It works for `Character` values up to 127 and `Integer` values from -128 to 127, which Java shares. For anything else, use `equals`. If one side may be `null` and the other is an `int`, unboxing throws `NullPointerException`."}
  ],
  deep:[
   {t:"trace",title:"Pairing five dancers",cols:["Turn","Size before","pollFirst","pollLast"],rows:[["1","5","Ana","Eli"],["2","3","Ben","Dax"],["test","1","loop stops",""]]},
   {t:"handTrace",title:"Four items from both ends",prompt:"A deque holds `[2, 4, 6, 9]`. The loop `while (d.size() > 1)` prints `pollFirst() + pollLast()` each turn. Type the two sums and the final size.",cols:["Turn","Printed sum","Size after"],given:[["1","11","2"],["2","10","0"]],blanks:[[0,1],[1,1],[1,2]],key:["11","10","0"]},
   {t:"table",title:"First move for a search question",head:["The condition uses","Ask"],rows:[["`peek` or `element`","can the head ever change?"],["`poll`, `remove` or `pop`","does the target come out before the deque empties?"]]},
   {t:"co",kind:"tip",text:"A loop that never ends is proved by a reason, such as \"nothing in the body changes the deque\", never by waiting."}
  ],
  remember:["`peek` and `element` keep the head; `poll`, `remove`, `pop` delete it.","A loop that tests only the size ends only if each turn shrinks the deque.","From both ends with an odd count, use `> 1` to leave the middle alone.","Compare boxed values with `equals`; `==` on them compares references."],
  teachBack:{prompt:"The budget loop tests with `peek`. Why does it still end?",model:"The test only reads, but the body uses `poll`, so every turn that continues removes one item."},
  quiz:[
   M("col-lp-q1","peek-vs-poll","medium",null,"A deque is not empty. Which calls leave its size unchanged?",[
    ["`peek()`","It only reads."],
    ["`element()`","It only reads."],
    ["`poll()`","It removes the head.","Reading poll as a look"],
    ["`remove()`","It removes the head.","Reading remove as a look"]],["Which calls take the item?","Two names read, three remove."],"Reading calls keep the size.",A(259)),
   T("SA","col-lp-q2","deque-ends","hard","BOUNDARY","Type the printed text.\n"+J(`import java.util.*;
public class Main {
    public static void main(String[] args) {
        Deque<Integer> d = new ArrayDeque<>(List.of(1, 2, 3));
        while (d.size() > 0) {
            System.out.print(d.pollFirst() + "," + d.pollLast() + ";");
        }
    }
}`),"1,3;2,null;",["The count is odd.","What does `pollLast` find on the second turn?"],"The middle item pairs with `null`.",A(260)),
   M("col-lp-q3","peek-vs-poll","hard","FLIP","`d` is an `ArrayDeque` that is not empty. For which bodies does `while (d.size() > 0) { BODY }` end?",[
    ["`d.pollLast();`","Each turn removes the tail, so the size falls to 0."],
    ["`d.removeFirst();`","Each turn removes the head, so the size falls to 0."],
    ["`d.addLast(d.pollFirst());`","One item leaves and one returns, so the size never changes.","Seeing a poll and stopping there"],
    ["`d.peekLast();`","It only reads.","Reading peek as removal"]],["What does each body do to the size?","Count items in and items out."],"Only bodies that shrink the deque end the loop.",A(261))
  ]
 }
 ],
 practice:[
  /* beginner */
  T("SA","col-p1","foreach-types","easy","BOUNDARY","Type the printed line.\n"+J(`import java.util.*;
public class Main {
    public static void main(String[] args) {
        List<String> none = new ArrayList<>();
        int seen = 0;
        for (String s : none) {
            seen++;
        }
        System.out.println(seen + " " + none);
    }
}`),"0 []",["How many elements are there?","How often does the body run?"],"An empty collection gives zero turns.",A(201)),
  M("col-p2","hash-order","easy",null,"Which results can you rely on for a `HashSet<Integer>` holding 4, 9 and 2?",[
    ["`size()` is 3","The count does not depend on order."],
    ["`contains(9)` is `true`","Membership does not depend on order."],
    ["Walking it gives 2, 4, 9","No order is promised, even if one run shows it.","Treating hash order as sorted"],
    ["Walking it gives 4, 9, 2","No order is promised.","Treating hash order as insertion order"]],["What does a set promise about members?","What does it promise about order?"],"Rely on membership and size, never on order.",A(202)),
  T("SA","col-p3","stack-vs-queue","easy","REP-SHIFT","The table lists calls on an empty `ArrayDeque` used as a queue: `add(5)`, `add(9)`, `poll()`, `add(2)`. Type the deque as it prints afterwards.",
    "[9, 2]",["Which end does `add` use?","Which end does `poll` use?"],"5 leaves from the head, and 2 joins at the tail.",A(203)),
  T("SA","col-p4","map-order","easy","FLIP","Type the printed line.\n"+J(`import java.util.*;
public class Main {
    public static void main(String[] args) {
        var m = new TreeMap<Integer, String>();
        m.put(100, "c");
        m.put(9, "a");
        m.put(25, "b");
        System.out.println(m.values());
    }
}`),"[a, b, c]",["Sort the keys as numbers.","Then read the values in that order."],"Keys 9, 25, 100 give values `a`, `b`, `c`.",A(204)),
  /* intermediate */
  M("col-p5","foreach-types","medium","REVERSE","The body is `n += x.length();` with `int n`. The loop header is `for (String x : EXPR)`. For `Map<Integer, String> tags`, which `EXPR` compiles?",[
    ["`tags.values()`","Each value is a `String`."],
    ["`tags.keySet()`","Keys are `Integer`.","Mixing keys and values"],
    ["`tags.entrySet()`","Each element is an entry, not a string.","Walking entries as values"],
    ["`tags`","A map cannot be walked directly.","Walking a map like a list"]],["Which view holds strings?","What is the key type?"],"Only `values()` yields strings.",A(205)),
  M("col-p6","hash-order","medium","REVERSE","A program must print the words of a list with no repeats, in the order of first appearance, on every run and every Java version. Which collection should receive the words?",[
    ["`LinkedHashSet`","It promises first-insertion order and no repeats."],
    ["`HashSet`","Its order is unspecified.","Trusting hash order"],
    ["`TreeSet`","It would sort the words.","Confusing sorted with first appearance"],
    ["`ArrayList`","It keeps repeats.","Forgetting uniqueness"]],["Which promise is needed about order?","Which about repeats?"],"Both promises come from the linked set.",A(206)),
  T("NUM","col-p7","set-unique","medium","BOUNDARY","What does the program print?\n"+J(`import java.util.*;
public class Main {
    public static void main(String[] args) {
        Set<String> s = new HashSet<>();
        s.add("ox");
        s.add("Ox");
        s.add("o" + "x");
        s.add(new String("ox"));
        System.out.println(s.size());
    }
}`),2,["Does `equals` for strings ignore capitals?","Does `equals` care which object it is?"],"Only the letters count, and capitals differ.",A(207)),
  M("col-p8","peek-vs-poll","medium","BOUNDARY","`Deque<Integer> d = new ArrayDeque<>();` is empty. Which statements run without an exception?",[
    ["`Integer a = d.peek();`","It gives `null`, stored in an object variable."],
    ["`Integer b = d.poll();`","It gives `null` too."],
    ["`int c = d.poll();`","Unboxing `null` throws `NullPointerException`.","Unboxing null"],
    ["`Integer e = d.pop();`","`pop` throws on an empty deque.","Thinking pop returns null"]],["Which calls answer `null`?","What happens when `null` becomes an `int`?"],"Only `peek` and `poll` into an object variable survive.",A(208)),
  T("SA","col-p9","map-accumulate","medium","REP-SHIFT","Read the table, then type the printed map.\n\n| Order | Shop | Crates |\n|---|---|---|\n| 1 | `\"Nw\"` | 6 |\n| 2 | `\"Ba\"` | 1 |\n| 3 | `\"Nw\"` | 5 |\n\nThe code runs `m.put(shop, m.getOrDefault(shop, 0) + crates)` for each row on an empty `TreeMap`.","{Ba=1, Nw=11}",["Add the rows with the same shop.","Which class sorts the keys?"],"6 + 5 for `Nw`, and `Ba` prints first.",A(209)),
  /* advanced twist */
  M("col-p10","list-iterator","hard","BOUNDARY","A list iterator `it` over `[k, m]` was just created. Which call sequences throw an exception?",[
    ["`it.previous();`","Nothing lies behind the cursor."],
    ["`it.set(\"z\");`","No element has been returned yet."],
    ["`it.next(); it.remove(); it.set(\"z\");`","`set` may not follow `remove`."],
    ["`it.add(\"z\"); it.next();`","`add` is always allowed here, and `k` still lies ahead.","Thinking add uses up the next element"]],["What has been returned so far?","Which edits forbid a later `set`?"],"Going back from the start, and `set` with no current element, break the cursor rules.",A(210)),
  T("SA","col-p11","list-iterator","hard","FLIP","Type the printed line.\n"+J(`import java.util.*;
public class Main {
    public static void main(String[] args) {
        List<Integer> n = new ArrayList<>(List.of(1, 2, 3, 4));
        ListIterator<Integer> it = n.listIterator(n.size());
        while (it.hasPrevious()) {
            if (it.previous() % 2 == 1) {
                it.add(0);
                it.previous();
            }
        }
        System.out.println(n);
    }
}`),"[0, 1, 2, 0, 3, 4]",["The walk starts at the end.","After `add`, the extra `previous` crosses the new 0."],"A 0 is inserted at the cursor, in front of each odd number.",A(211)),
  M("col-p12","deque-ends","hard","REVERSE","A deque holds `[1, 2, 3, 4, 5]`. The loop `while (CONDITION) { d.pollFirst(); d.pollLast(); }` must leave `[3]`. Which `CONDITION` works?",[
    ["`d.size() > 1`","It stops with one item."],
    ["`d.size() >= 2`","The same test written another way."],
    ["`d.size() > 0`","It runs once more and empties the deque.","Missing the odd item"],
    ["`d.size() > 3`","It stops with three items.","Stopping too early"]],["Trace the sizes 5, 3, 1.","At size 1, which tests are false?"],"Both tests that are false at size 1 and true at size 3 work.",A(212)),
  /* exam-style transfer */
  T("SA","col-p13","map-merge","hard","FLIP","Type the printed line.\n"+J(`import java.util.*;
public class Main {
    public static void main(String[] args) {
        var best = new LinkedHashMap<String, Integer>();
        String[] who = {"Jin", "Abe", "Jin", "Abe", "Jin"};
        int[] secs = {52, 47, 49, 50, 55};
        for (int i = 0; i < who.length; i++) {
            best.merge(who[i], secs[i], Math::min);
        }
        System.out.println(best);
    }
}`),"{Jin=49, Abe=47}",["Which function keeps the faster time?","The map is linked."],"Each key keeps its smallest value, in first-arrival order.",A(213)),
  M("col-p14","linked-vs-tree","hard","REVERSE","The words `tin`, `Ore`, `ash`, `tin` are added to a set in that order, and it must print `[Ore, ash, tin]`. Which sets do that on every run?",[
    ["`new TreeSet<>()`","Sorted order puts the capital first."],
    ["`new LinkedHashSet<>()`","It would print `tin` first.","Reading linked as sorted"],
    ["`new HashSet<>()`","No order is guaranteed.","Trusting hash order"]],["Which order is the wanted one?","Where do capitals sort?"],"Only sorted order matches and is guaranteed.",A(214)),
  T("SA","col-p15","tree-classify","hard","REP-SHIFT","The words `fig`, `date`, `kiwi`, `yam` are grouped by length into a `TreeMap` of `TreeSet`s. Type the printed map.","{3=[fig, yam], 4=[date, kiwi]}",["Count the letters of each word.","Sort the keys, then each set."],"Two groups, each sorted.",A(215))
 ],
 remember:{
  facts:["A for-each variable must accept the element type; maps are walked through `keySet()`, `values()` or `entrySet()`.","`HashMap` and `HashSet` order is unspecified; linked means first-insertion order; tree means sorted.","`merge` stores a new value directly, else stores `function(old, new)`, and removes the key on `null`.","Sets refuse equal elements; override `equals` and `hashCode` together.","`it.remove()` deletes the element last returned by `next()`.","A list iterator's `set` and `remove` act on the last returned element; `add` inserts at the cursor.","`push`, `pop`, `poll`, `peek` use a deque's head; `add` uses its tail."],
  traps:[{text:"Wrong: \"a `HashMap` keeps insertion order\". Right: its order is unspecified.",cause:"Reading one run as a promise"},
   {text:"Wrong: \"a repeated key moves to the end of a linked map\". Right: it keeps its place.",cause:"Treating put as remove and add"},
   {text:"Wrong: \"`merge` runs the function for a new key\". Right: it stores the value directly.",cause:"Skipping the first case of the rule"},
   {text:"Wrong: \"`list.remove(x)` is as safe as `it.remove()`\". Right: it changes the list behind the iterator.",cause:"Forgetting the hidden change count"},
   {text:"Wrong: \"`peek` moves to the next item\". Right: it reads the same head again.",cause:"Reading a look as a removal"},
   {text:"Wrong: \"`push` adds at the tail\". Right: it adds at the head.",cause:"Mixing queue words and stack words"},
   {text:"Wrong: \"`==` always compares boxed numbers\". Right: it compares references; only small values are shared.",cause:"Generalising from small values"},
   {text:"Wrong: \"overriding `equals` is enough for a hash set\". Right: `hashCode` must match.",cause:"Ignoring how buckets are chosen"}],
  formulas:[
   {tex:"`for (T x : coll)` needs the element to fit `T`",means:"one element per turn",when:"any collection or array",breaksWhen:"the target is a `Map`: use `keySet()`, `values()` or `entrySet()`"},
   {tex:"`HashMap` / `LinkedHashMap` / `TreeMap`",means:"no order / first insertion / sorted keys",when:"printing and walking",breaksWhen:"a `null` key goes into a tree map: it throws",asserts:A(118)},
   {tex:"`m.getOrDefault(k, d)`",means:"the value, or `d` when the key is absent",when:"reading before updating",breaksWhen:"the key is present with value `null`: the result is `null`",asserts:A(129)},
   {tex:"`m.merge(k, v, f)`",means:"absent: store `v`; present: store `f(old, v)`",when:"running totals, maxima and minima",breaksWhen:"`f` returns `null`: the key is removed",asserts:A(124)},
   {tex:"`set.add(x)` returns `boolean`",means:"`false` when an equal element is present",when:"any set",breaksWhen:"a class overrides `equals` but not `hashCode`: a hash set may keep two equal objects",asserts:A(132)},
   {tex:"`next()` then `remove()`",means:"safe deletion during a walk",when:"iterator loops",breaksWhen:"the list is fixed-size, or `remove()` is called twice: it throws",asserts:A(143,146)},
   {tex:"`ListIterator`: `set`, `remove`, `add`",means:"overwrite, delete, insert",when:"lists",breaksWhen:"`set` or `remove` follows `add` with no new `next` or `previous`",asserts:A(158)},
   {tex:"queue `add` + `poll`; stack `push` + `pop`",means:"oldest out; newest out",when:"deques",breaksWhen:"the container is empty: `pop` throws while `poll` returns `null`",asserts:A(168)},
   {tex:"loop on size needs a removing call",means:"`poll`, `remove`, `pop` shrink the deque",when:"search and drain loops",breaksWhen:"the body only uses `peek` or `element`, the condition tests only the size, and no `return` or `break` is reached",asserts:A(171)},
   {tex:"`while (size() > 1)` for end pairs",means:"leaves the lone middle item",when:"two-ended loops",breaksWhen:"you write `> 0`: an odd count pairs the middle item with `null`",asserts:A(173)}],
  cues:[["printed order of a map or set","circle the class after `new`"],["fill the block that loops over a map","write the element type of each layer"],["`merge` with a function","split each call into new key or existing key"],["frequency or total","check the first occurrence of each key"],["\"always\" prints with a set","only linked and tree promise an order"],["fill the line to remove","who is walking, and which call takes no argument"],["deque prints or search never ends","note which end, and whether the call removes"]],
  selector:[["`LinkedHashMap`","`TreeMap`","arrival order or sorted order"],["`getOrDefault` with `put`","`merge`","need the old value in your own expression, or one function"],["`Iterator`","`ListIterator`","delete only, or also insert, replace and go back"],["queue calls","stack calls","oldest first or newest first"],["`poll`","`peek`","consume or only look"]],
  examMoves:[["map output","list keys in arrival order, then apply the class's order",90,"one entry per key"],["merge or getOrDefault","make a two-column table and update it per call",100,"new keys keep the given value"],["removal blank","reject calls that do not compile, then calls that bypass the iterator",60,"the output list matches"],["palindrome-like deque loop","trace sizes, then check the lone middle item",120,"loop ends and the answer matches both inputs"],["which block never ends","ask what changes the size",60,"a reason, not a guess"]],
  hooks:["Hash: no promise. Linked: arrival. Tree: sorted.","New key stores; old key combines.","Walker removes.","Peek looks, poll takes."]
 },
 methodCards:[
  {qType:"Which collection gives this output",recipe:"Compare the lines with arrival order and sorted order; keep only classes that promise the order shown."},
  {qType:"Map output after loops",recipe:"Write each key in the order of first arrival, update its value call by call, then reorder if the class is a tree map."},
  {qType:"merge or getOrDefault",recipe:"For each call decide: new key (store) or old key (combine, old value first)."},
  {qType:"Fill the loop or block",recipe:"Write the element type of each collection layer, then reject headers that cannot receive it."},
  {qType:"Fill the removal line",recipe:"Find the walking iterator; choose its `remove()` with no argument."},
  {qType:"Deque or stack output",recipe:"Draw the row, mark the head, and run each call against the right end."},
  {qType:"Search loop",recipe:"Ask whether the body removes; then whether the target is reached before the deque is empty."}
 ],
 flash:[
  {front:"Order of a `HashMap`?",back:"Unspecified.",kind:"idea"},
  {front:"Order of a `LinkedHashSet`?",back:"Order of first insertion.",kind:"idea"},
  {front:"Which sorts first: `Z` or `a`?",back:"`Z`: capitals come before small letters.",kind:"idea"},
  {front:"What does `put` return?",back:"The previous value, or `null`.",kind:"idea"},
  {front:"`merge` on a missing key?",back:"Stores the given value; the function does not run.",kind:"idea"},
  {front:"`merge` function returns `null`?",back:"The key is removed.",kind:"breaks"},
  {front:"First move for a map output question?",back:"Circle the class after `new`.",kind:"move"},
  {front:"What does `set.add` return for a repeat?",back:"`false`.",kind:"idea"},
  {front:"What must go with an `equals` override in a hash set?",back:"A matching `hashCode`.",kind:"breaks"},
  {front:"The only safe removal in an iterator loop?",back:"`it.remove()`.",kind:"move"},
  {front:"`ListIterator.add` puts the element where?",back:"At the cursor, just before the element `next()` would return.",kind:"idea"},
  {front:"`push` on a deque uses which end?",back:"The head.",kind:"idea"},
  {front:"`poll` on an empty deque?",back:"`null`.",kind:"idea"},
  {front:"`pop` on an empty deque?",back:"Throws `NoSuchElementException`.",kind:"breaks"},
  {front:"A `peek` loop waiting for empty?",back:"Never ends unless it returns or breaks on the first head.",kind:"breaks"},
  {front:"First move for a two-ended loop?",back:"Trace the sizes and check the odd middle item.",kind:"move"}
 ],
 test:[
  T("SA","col-t1","map-order","medium","FLIP","Type the printed line.\n"+J(`import java.util.*;
public class Main {
    public static void main(String[] args) {
        var a = new LinkedHashMap<String, Integer>();
        a.put("jug", 1);
        a.put("Mat", 2);
        a.put("axe", 3);
        var b = new TreeMap<>(a);
        a.put("jug", 4);
        System.out.println(a.keySet() + " " + b);
    }
}`),"[jug, Mat, axe] {Mat=2, axe=3, jug=1}",["Is `b` linked to later changes of `a`?","Where does `Mat` sort?"],"The copy has its own entries; capitals sort first.",A(221)),
  M("col-t2","foreach-types","medium","REVERSE","`Map<String, List<Integer>> log` is filled. A loop must add up every number into `int sum`. The outer header is `for (HEADER)` and the inner is `for (int n : row) sum += n;`. Which `HEADER` works?",[
    ["`List<Integer> row : log.values()`","Each value is one list of integers."],
    ["`Integer row : log.values()`","A value is a list, not a number.","Skipping one layer"],
    ["`List<Integer> row : log.keySet()`","Keys are strings.","Mixing keys and values"],
    ["`List<Integer> row : log`","A map cannot be walked directly.","Walking a map like a list"]],["What is the type of one value?","Which view gives values?"],"Walk the values; each is a list.",A(222)),
  T("SA","col-t3","map-merge","hard","BOUNDARY","Type the printed line.\n"+J(`import java.util.*;
public class Main {
    public static void main(String[] args) {
        var m = new TreeMap<String, Integer>();
        String[] k = {"q", "p", "q", "p", "q"};
        for (String s : k) {
            m.merge(s, 1, (old, one) -> old == 2 ? null : old + one);
        }
        System.out.println(m);
    }
}`),"{p=2}",["Follow the count of `q` through three calls.","A `null` result removes the key."],"`q` reaches 2 and the third call removes it.",A(223)),
  M("col-t4","hash-order","medium",null,"A program copies a `HashSet<String>` into a `TreeSet<String>` and into a `LinkedHashSet<String>`, then prints both. Which statements are guaranteed?",[
    ["The tree set prints in sorted order","The tree set sorts whatever it receives."],
    ["Both print the same number of elements","Neither drops or adds distinct strings."],
    ["The linked set prints in the order the strings were first put into the hash set","The linked set copies the hash set's walk order, which is unspecified.","Thinking a copy recovers insertion order"],
    ["The two printed lines are identical","Only chance would make them match.","Assuming hash order is sorted"]],["What order does the source give?","Which targets keep or change it?"],"Sorting and size are guaranteed; the old insertion order is gone.",A(224)),
  T("SA","col-t5","iterator-remove","medium","REP-SHIFT","The table shows a walk with an iterator over `[3, 8, 4, 6]` that calls `remove()` after returning an even number. Type the list as printed afterwards.\n\n| Turn | `next()` returns | `remove()` called |\n|---|---|---|\n| 1 | 3 | no |\n| 2 | 8 | yes |\n| 3 | 4 | yes |\n| 4 | 6 | yes |","[3]",["Delete exactly the rows marked yes.","Does a removal skip the next element?"],"All three even numbers go and none is skipped.",A(225)),
  M("col-t6","linked-vs-tree","medium","FLIP","`List.of(\"lime\", \"Date\", \"lime\", \"apple\")` is copied into a set that is then printed. Which pairs of class and output are right?",[
    ["`LinkedHashSet`: `[lime, Date, apple]`","First arrivals, repeats dropped."],
    ["`TreeSet`: `[Date, apple, lime]`","Capitals sort first."],
    ["`TreeSet`: `[apple, Date, lime]`","That ignores the capital.","Sorting without regard to case"],
    ["`LinkedHashSet`: `[Date, lime, apple]`","A repeat does not move the first copy.","Moving the repeat"]],["Which letters sort first?","Does a repeat change a position?"],"Two pairs are right.",A(226)),
  T("SA","col-t7","stack-vs-queue","hard","FLIP","Type the printed line.\n"+J(`import java.util.*;
public class Main {
    public static void main(String[] args) {
        Deque<Character> a = new ArrayDeque<>();
        Deque<Character> b = new ArrayDeque<>();
        for (char c : "tram".toCharArray()) {
            a.push(c);
            b.add(c);
        }
        String out = "";
        while (!a.isEmpty()) {
            out += a.pop();
            out += b.poll();
        }
        System.out.println(out);
    }
}`),"mtarratm",["Which end does `push` fill?","Take one from each, in turn."],"The stack gives `m a r t` and the queue gives `t r a m`.",A(227)),
  M("col-t8","peek-vs-poll","hard","BOUNDARY","`Deque<String> d` is empty. Which loops finish with no exception?",[
    ["`while (!d.isEmpty()) { d.peek(); }`","The condition is false at once, so the body never runs."],
    ["`while (d.poll() != null) { }`","`poll` gives `null` and the loop ends."],
    ["`do { d.pop(); } while (!d.isEmpty());`","The body runs once and `pop` throws.","Forgetting that do runs first"],
    ["`do { d.element(); } while (!d.isEmpty());`","`element` throws on an empty deque.","Treating element like peek"]],["Which loops test before running?","Which calls throw on empty?"],"A `while` loop skips its body, and `poll` is safe.",A(228))
 ],
 checklist:["I can pick the loop variable type for any layer of a collection","I can predict the order of the three maps and the three sets","I can update a map by hand through `getOrDefault` and `merge`","I can say why an equal object is or is not refused by a set","I can choose the removal call that compiles and is safe","I can track a list iterator's cursor through `next`, `previous`, `add` and `set`","I can trace stack and queue calls on the right ends","I can say whether a deque loop ends, fails or leaves an item"],
 cheat:{
  methods:["Order comes from the class after `new`.","Map updates: new key stores, old key combines.","Remove through the walking iterator.","Deque: draw the row, mark the head.","Loop on size: something must remove."],
  traps:["Hash order is unspecified.","A repeat keeps its place in linked containers.","`merge` ignores the function for a new key.","`equals` without `hashCode` breaks hash sets.","`push` uses the head, `add` the tail.","Odd count with `size() > 0` meets `null`."]
 }
});
})();
