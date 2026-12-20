/* Topic: cloning (Weeks 2 and 8). All teaching text is [ADDED]; every program is fresh (no past-question code).
 * Programs shown here are compiled and run by tests/assertions_cloning.py, which reads them from this file.
 * Identity hash codes and exception messages are never shown or asserted. */
(function(){
function A(){return [].slice.call(arguments).map(function(n){return "Tcloning-"+n})}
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
function SH(stack,heap){return {kind:"stackHeap",stack:stack.map(function(f){return {frame:f[0],vars:f[1],types:f[2]||{}}}),heap:heap.map(function(o){return {id:o[0],cls:o[1],fields:o[2]}})}}
function MT(a,av,b,bv,c,cv){return [{label:a,value:av},{label:b,value:bv},{label:c,value:cv}]}
function PAIRS(title,rows){return {kind:"pairs",title:title,items:rows.map(function(r){return {id:r[0],key:r[1],value:r[2]}})}}
function F(canvas,active,edge,metrics,caption,sync,asserts){
  var f={canvas:canvas,active:active,metrics:metrics,caption:caption,sync:sync};
  if(edge)f.actionEdge={from:edge[0],to:edge[1],label:edge[2]};if(asserts)f.asserts=asserts;return f;
}

/* ================= programs ================= */
var LAMP=`class Lamp implements Cloneable {
    int watts;
    Lamp(int watts) { this.watts = watts; }
    public Lamp clone() throws CloneNotSupportedException {
        return (Lamp) super.clone();
    }
}
public class Main {
    public static void main(String[] args) throws CloneNotSupportedException {
        Lamp hall = new Lamp(40);
        Lamp same = hall;
        Lamp spare = hall.clone();
        same.watts = 60;
        spare.watts += 5;
        System.out.println(hall.watts + " " + same.watts + " " + spare.watts);
        System.out.println((hall == same) + " " + (hall == spare));
    }
}`;
var BADGE=`class Badge implements Cloneable {
    String owner;
    int floor;
    Badge(String owner, int floor) {
        this.owner = owner;
        this.floor = floor;
        System.out.println("built " + owner);
    }
    Badge duplicate() throws CloneNotSupportedException {
        return (Badge) super.clone();
    }
    String line() { return owner + " on " + floor; }
}
public class Main {
    public static void main(String[] args) throws CloneNotSupportedException {
        Badge first = new Badge("Anu", 2);
        Badge second = first.duplicate();
        Badge third = second;
        second.owner = "Bela";
        third.floor = 7;
        first.floor++;
        System.out.println(first.line());
        System.out.println(second.line());
        System.out.println(third.line());
    }
}`;
var SUITCASE=`class Label {
    String city;
    Label(String city) { this.city = city; }
}
class Suitcase implements Cloneable {
    int kilos;
    Label label;
    int[] pockets;
    Suitcase(int kilos, Label label, int[] pockets) {
        this.kilos = kilos;
        this.label = label;
        this.pockets = pockets;
    }
    public Suitcase clone() throws CloneNotSupportedException {
        return (Suitcase) super.clone();
    }
    String show() { return kilos + " " + label.city + " " + pockets[1]; }
}
public class Main {
    public static void main(String[] args) throws CloneNotSupportedException {
        Suitcase mine = new Suitcase(12, new Label("Goa"), new int[] {1, 2});
        Suitcase yours = mine.clone();
        yours.kilos = 15;
        yours.label.city = "Pune";
        yours.pockets[1] = 8;
        System.out.println(mine.show());
        System.out.println(yours.show());
    }
}`;
var KIT=`class Kit implements Cloneable {
    int[] marks = {4, 4};
    StringBuilder colour = new StringBuilder("red");
    public Kit clone() throws CloneNotSupportedException {
        return (Kit) super.clone();
    }
}
public class Main {
    public static void main(String[] args) throws CloneNotSupportedException {
        Kit a = new Kit();
        Kit b = a.clone();
        b.marks[0] = 9;
        b.colour.append("-blue");
        b.marks = new int[] {0, 0};
        b.marks[1] = 6;
        b.colour = new StringBuilder("green");
        System.out.println(a.marks[0] + " " + a.marks[1] + " " + a.colour);
        System.out.println(b.marks[0] + " " + b.marks[1] + " " + b.colour);
    }
}`;
var DRONE=`class Motor implements Cloneable {
    int rpm;
    Motor(int rpm) { this.rpm = rpm; }
    public Motor clone() throws CloneNotSupportedException {
        return (Motor) super.clone();
    }
}
class Drone implements Cloneable {
    String code;
    Motor motor;
    int[] route;
    Drone(String code, Motor motor, int[] route) {
        this.code = code;
        this.motor = motor;
        this.route = route;
    }
    public Drone clone() throws CloneNotSupportedException {
        Drone copy = (Drone) super.clone();
        copy.motor = motor.clone();
        copy.route = route.clone();
        return copy;
    }
    String show() { return code + " " + motor.rpm + " " + route[0]; }
}
public class Main {
    public static void main(String[] args) throws CloneNotSupportedException {
        Drone a = new Drone("A1", new Motor(900), new int[] {2, 6});
        Drone b = a.clone();
        b.code = "B2";
        b.motor.rpm = 1200;
        b.route[0] = 3;
        System.out.println(a.show());
        System.out.println(b.show());
    }
}`;
var BED=`import java.util.ArrayList;

class Plant implements Cloneable {
    String kind;
    int height;
    Plant(String kind, int height) {
        this.kind = kind;
        this.height = height;
    }
    public Plant clone() throws CloneNotSupportedException {
        return (Plant) super.clone();
    }
    public String toString() { return kind + "=" + height; }
}
class Bed implements Cloneable {
    ArrayList<Plant> plants = new ArrayList<>();
    public Bed clone() throws CloneNotSupportedException {
        Bed copy = (Bed) super.clone();
        copy.plants = new ArrayList<>();
        for (Plant p : plants) {
            copy.plants.add(p.clone());
        }
        return copy;
    }
}
public class Main {
    public static void main(String[] args) throws CloneNotSupportedException {
        Bed north = new Bed();
        north.plants.add(new Plant("fern", 10));
        north.plants.add(new Plant("mint", 4));
        Bed south = north.clone();
        south.plants.remove(0);
        south.plants.get(0).height = 25;
        south.plants.add(new Plant("sage", 2));
        System.out.println(north.plants);
        System.out.println(south.plants);
    }
}`;
var HALL=`public class Main {
    public static void main(String[] args) {
        int[][] seats = { {1, 1}, {2, 2} };
        int[][] plan = seats.clone();
        plan[0][0] = 7;
        plan[1] = new int[] {8, 8};
        System.out.println(seats[0][0] + " " + seats[1][0]);
        System.out.println(plan[0][0] + " " + plan[1][0]);
    }
}`;
var GATE=`class Stamp implements Cloneable {
    int value = 5;
    public Stamp clone() throws CloneNotSupportedException {
        return (Stamp) super.clone();
    }
}
class Token {
    int value = 2;
    public Token clone() throws CloneNotSupportedException {
        return (Token) super.clone();
    }
}
public class Main {
    public static void main(String[] args) {
        try {
            Stamp s = new Stamp().clone();
            System.out.println("stamp " + s.value);
            Token t = new Token().clone();
            System.out.println("token " + t.value);
        } catch (CloneNotSupportedException e) {
            System.out.println("refused");
        }
        System.out.println("end");
    }
}`;
var ORGAN=`class Instrument implements Cloneable {
    int volume = 3;
    public Instrument clone() throws CloneNotSupportedException {
        return (Instrument) super.clone();
    }
    String sound() { return "hum"; }
}
class Organ extends Instrument {
    int pipes = 8;
    @Override
    String sound() { return "chord"; }
}
public class Main {
    public static void main(String[] args) throws CloneNotSupportedException {
        Instrument one = new Organ();
        Instrument two = one.clone();
        two.volume = 9;
        System.out.println(two.sound() + " " + two.getClass().getSimpleName());
        System.out.println(((Organ) two).pipes + " " + one.volume + " " + two.volume);
        System.out.println(two instanceof Cloneable);
    }
}`;
var TENT=`class Shelter implements Cloneable {
    int[] poles = {2};
    public Shelter clone() throws CloneNotSupportedException {
        Shelter copy = (Shelter) super.clone();
        copy.poles = poles.clone();
        return copy;
    }
}
class Tent extends Shelter {
    int[] pegs = {6};
}
public class Main {
    public static void main(String[] args) throws CloneNotSupportedException {
        Tent a = new Tent();
        Tent b = (Tent) a.clone();
        b.poles[0] = 3;
        b.pegs[0] = 10;
        System.out.println(a.poles[0] + " " + a.pegs[0]);
        System.out.println(b.poles[0] + " " + b.pegs[0]);
    }
}`;
var PLAYLIST=`class Playlist {
    int plays;
    StringBuilder mood;
    int[] seconds;
    Playlist(String word, int first, int second) {
        mood = new StringBuilder(word);
        seconds = new int[] {first, second};
    }
    Playlist(Playlist source) {
        this.plays = source.plays;
        this.mood = source.mood;
        this.seconds = source.seconds;
    }
    String show() { return mood + " " + seconds[1] + " " + plays; }
}
public class Main {
    public static void main(String[] args) {
        Playlist base = new Playlist("calm", 200, 180);
        Playlist copy = new Playlist(base);
        copy.mood.append("-night");
        copy.plays = 4;
        copy.seconds[1] = 95;
        System.out.println(base.show());
        System.out.println(copy.show());
    }
}`;
var METER=`import java.util.Arrays;

class Meter implements Cloneable {
    static int built = 0;
    int[] log;
    Meter(int first) {
        log = new int[] {first};
        built++;
    }
    Meter(Meter source) {
        log = Arrays.copyOf(source.log, source.log.length);
        built++;
    }
    public Meter clone() throws CloneNotSupportedException {
        return (Meter) super.clone();
    }
    String unit() { return "plain"; }
}
class WaterMeter extends Meter {
    WaterMeter() { super(30); }
    @Override
    String unit() { return "litres"; }
}
public class Main {
    public static void main(String[] args) throws CloneNotSupportedException {
        Meter real = new WaterMeter();
        Meter viaConstructor = new Meter(real);
        Meter viaClone = real.clone();
        real.log[0] = 31;
        System.out.println(viaConstructor.unit() + " " + viaConstructor.log[0]);
        System.out.println(viaClone.unit() + " " + viaClone.log[0]);
        System.out.println("constructors run: " + Meter.built);
    }
}`;

/* ================= players ================= */
var P_SUPER=(function(){
  var ty={hall:"Lamp",spare:"Lamp"};
  function main(v){return ["main",v,ty]}
  var one=["o1","Lamp",{watts:"40",place:"->s1"}],str=["s1","String",{text:"\"hall\""}];
  function two(w,p){return ["o2","Lamp",{watts:w,place:p}]}
  function strip(a,b,c){return PAIRS("Fields of the new object",[["fw","`watts`",a],["fp","`place`",b],["fc","constructor calls",c]])}
  return {t:"player",title:"super.clone() copies every field (steps shown in logical order)",frames:[
    F(SH([main({hall:"->o1"})],[one,str]),["main.hall","o1"],["main.hall","o1","hall refers to it"],MT("Lamp objects",1,"Constructor runs",1,"Strings",1),"One `Lamp` exists. It has a number and a reference to a text.",strip("not yet","not yet","1")),
    F(SH([main({hall:"->o1"})],[one,str,two("0","null")]),["o2"],null,MT("Lamp objects",2,"Constructor runs",1,"Strings",1),"`super.clone()` makes a new object of the same class; no constructor runs. The next steps show the copy in logical order (the JVM copies it in one step).",strip("empty","empty","1"),A(121)),
    F(SH([main({hall:"->o1"})],[one,str,two("40","null")]),["o1.watts","o2.watts","fw"],["o1.watts","o2.watts","copy the number"],MT("Lamp objects",2,"Constructor runs",1,"Strings",1),"A primitive field is copied as a value. The two objects now hold their own 40.",strip("own copy of 40","empty","1"),A(121)),
    F(SH([main({hall:"->o1"})],[one,str,two("40","->s1")]),["o2.place","s1","fp"],["o2.place","s1","copy the reference"],MT("Lamp objects",2,"Constructor runs",1,"Strings",1),"A reference field is copied as a reference. No second `String` is made.",strip("own copy of 40","same String","1"),A(122)),
    F(SH([main({hall:"->o1",spare:"->o2"})],[one,str,two("40","->s1")]),["main.spare","o2"],["main.spare","o2","clone() returns"],MT("Lamp objects",2,"Constructor runs",1,"Strings",1),"The cast result is stored in `spare`. `hall == spare` is `false`.",strip("own copy of 40","same String","1"),A(122)),
    F(SH([main({hall:"->o1",spare:"->o2"})],[one,str,two("45","->s1")]),["o2.watts","fw"],["main.spare","o2.watts","spare.watts += 5"],MT("Lamp objects",2,"hall.watts",40,"spare.watts",45),"Changing a number in the copy leaves the original alone.",strip("45, original keeps 40","same String","1"),A(121))
  ]};
})();
var P_SHALLOW=(function(){
  var ty={mine:"Suitcase",yours:"Suitcase"},m=["main",{mine:"->o1",yours:"->o2"},ty];
  function lab(c){return ["lab","Label",{city:c}]}
  function arr(x){return ["arr","int[]",{"0":"1","1":x}]}
  function bag(id,k,l){return [id,"Suitcase",{kilos:k,label:l||"->lab",pockets:"->arr"}]}
  function strip(k,c,p){return PAIRS("What `mine` sees",[["vk","`mine.kilos`",k],["vc","`mine.label.city`",c],["vp","`mine.pockets[1]`",p]])}
  return {t:"player",title:"A shallow clone shares what the fields point to",frames:[
    F(SH([["main",{mine:"->o1"},ty]],[bag("o1","12"),lab("Goa"),arr("2")]),["o1"],["main.mine","o1","mine refers to it"],MT("Suitcases",1,"Labels",1,"Arrays",1),"One suitcase points at one label and one array.",strip("12","Goa","2")),
    F(SH([m],[bag("o1","12"),lab("Goa"),arr("2"),bag("o2","12")]),["o2","main.yours"],["main.yours","o2","mine.clone()"],MT("Suitcases",2,"Labels",1,"Arrays",1),"The clone copies three fields. Both suitcases point at the same label and array.",strip("12","Goa","2"),A(212)),
    F(SH([m],[bag("o1","12"),lab("Goa"),arr("2"),bag("o2","15")]),["o2.kilos","vk"],["main.yours","o2.kilos","yours.kilos = 15"],MT("Suitcases",2,"Labels",1,"Arrays",1),"A number belongs to one object only. `mine.kilos` stays 12.",strip("12","Goa","2"),A(211)),
    F(SH([m],[bag("o1","12"),lab("Pune"),arr("2"),bag("o2","15")]),["lab.city","vc"],["o2.label","lab.city","follow, then write"],MT("Suitcases",2,"Labels",1,"Arrays",1),"`yours.label.city` follows the arrow and writes in the shared label. `mine` sees Pune.",strip("12","Pune","2"),A(211)),
    F(SH([m],[bag("o1","12"),lab("Pune"),arr("8"),bag("o2","15")]),["arr.1","vp"],["o2.pockets","arr.1","yours.pockets[1] = 8"],MT("Suitcases",2,"Labels",1,"Arrays",1),"The array is shared too. `mine` prints `12 Pune 8` and `yours` prints `15 Pune 8`.",strip("12","Pune","8"),A(211))
  ]};
})();
var P_DEEP=(function(){
  var ty={a:"Drone",b:"Drone"};
  function main(v){return ["main",v,ty]}
  function dr(id,m,r){return [id,"Drone",{motor:"->"+m,route:"->"+r}]}
  function mo(id,v){return [id,"Motor",{rpm:v}]}
  function ar(id,v){return [id,"int[]",{"0":v,"1":"6"}]}
  function strip(m,r){return PAIRS("Is it shared with `a`?",[["sm","`motor`",m],["sr","`route`",r]])}
  var m1=mo("m1","900"),r1=ar("r1","2");
  return {t:"player",title:"A deep clone replaces each shared arrow",frames:[
    F(SH([main({a:"->d1"})],[dr("d1","m1","r1"),m1,r1]),["d1"],["main.a","d1","a refers to it"],MT("Drones",1,"Motors",1,"Arrays",1),"The original drone owns one motor and one route array.",strip("no copy yet","no copy yet")),
    F(SH([main({a:"->d1"})],[dr("d1","m1","r1"),m1,r1,dr("d2","m1","r1")]),["d2","sm","sr"],null,MT("Drones",2,"Motors",1,"Arrays",1),"Step one is `super.clone()`. For a moment the copy is shallow: both arrows are shared.",strip("shared","shared"),A(312)),
    F(SH([main({a:"->d1"})],[dr("d1","m1","r1"),m1,r1,dr("d2","m2","r1"),mo("m2","900")]),["d2.motor","m2","sm"],["d2.motor","m2","motor.clone()"],MT("Drones",2,"Motors",2,"Arrays",1),"`copy.motor = motor.clone()` makes a second motor and moves only the copy's arrow.",strip("separate","shared"),A(311)),
    F(SH([main({a:"->d1"})],[dr("d1","m1","r1"),m1,r1,dr("d2","m2","r2"),mo("m2","900"),ar("r2","2")]),["d2.route","r2","sr"],["d2.route","r2","route.clone()"],MT("Drones",2,"Motors",2,"Arrays",2),"The same is done for the array. Now no mutable object is shared.",strip("separate","separate"),A(311)),
    F(SH([main({a:"->d1",b:"->d2"})],[dr("d1","m1","r1"),m1,r1,dr("d2","m2","r2"),mo("m2","1200"),ar("r2","3")]),["m2.rpm","r2.0"],["main.b","d2","writes through b"],MT("a.motor.rpm",900,"b.motor.rpm",1200,"a.route[0]",2),"Writes through `b` stay in the copy. `a` still shows 900 and 2.",strip("separate","separate"),A(311))
  ]};
})();
var P_GATE=(function(){
  function strip(a,b){return PAIRS("The run-time test of `Object.clone`",[["gs","`Stamp` is Cloneable?",a],["gt","`Token` is Cloneable?",b]])}
  var s1=["s1","Stamp",{value:"5"}],s2=["s2","Stamp",{value:"5"}],t1=["t1","Token",{value:"2"}];
  return {t:"player",title:"The Cloneable test happens while the program runs",frames:[
    F(SH([["main",{}]],[s1]),["s1"],null,MT("Objects",1,"Printed lines",0,"Exception","none"),"`new Stamp().clone()` is about to run. The compiler already accepted every line.",strip("not asked","not asked")),
    F(SH([["main",{}],["Stamp.clone",{"this":"->s1"}]],[s1]),["Stamp.clone","gs"],["Stamp.clone.this","s1","super.clone()"],MT("Objects",1,"Printed lines",0,"Exception","none"),"Inside `Object.clone` the runtime class is tested: does `Stamp` implement `Cloneable`? Yes.",strip("yes","not asked"),A(411)),
    F(SH([["main",{s:"->s2"},{s:"Stamp"}]],[s1,s2]),["main.s","s2"],["main.s","s2","the copy"],MT("Objects",2,"Printed lines",1,"Exception","none"),"A copy is made and `stamp 5` is printed.",strip("yes","not asked"),A(411)),
    F(SH([["main",{s:"->s2"},{s:"Stamp"}],["Token.clone",{"this":"->t1"}]],[s1,s2,t1]),["Token.clone","gt"],["Token.clone.this","t1","super.clone()"],MT("Objects",3,"Printed lines",1,"Exception","about to start"),"`Token` has a `clone` method but lacks `implements Cloneable`.",strip("yes","no"),A(411)),
    F(SH([["main",{}]],[s1,s2,t1]),["main","gt"],null,MT("Token copies",0,"Printed lines",2,"Exception","caught"),"`CloneNotSupportedException` leaves the call. The rest of the `try` is skipped and `refused` is printed.",strip("yes","no"),A(411)),
    F(SH([["main",{}]],[s1,s2,t1]),["main"],null,MT("Token copies",0,"Printed lines",3,"Exception","handled"),"Execution continues after the `catch` and prints `end`.",strip("yes","no"),A(411))
  ]};
})();
var P_COPY=(function(){
  var ty={base:"Playlist",copy:"Playlist"};
  function main(v){return ["main",v,ty]}
  function pl(id,n,sec){return [id,"Playlist",{plays:n,seconds:sec}]}
  function ar(x){return ["arr","int[]",{"0":"200","1":x}]}
  function strip(a,b){return PAIRS("Field assignments in the copy constructor",[["co","`this.plays`",a],["cs","`this.seconds`",b]])}
  var base=pl("p1","0","->arr"),ctor="Playlist(source)";
  return {t:"player",title:"A copy constructor does only what you wrote",frames:[
    F(SH([main({base:"->p1"})],[base,ar("180")]),["p1"],["main.base","p1","base refers to it"],MT("Playlists",1,"Arrays",1,"base.seconds[1]",180),"One playlist and one array of track lengths. The `mood` field is left out of this picture.",strip("not run","not run")),
    F(SH([main({base:"->p1"}),[ctor,{source:"->p1"}]],[base,ar("180"),pl("p2","0","null")]),[ctor+".source","p2"],[ctor+".source","p1","source is the original"],MT("Playlists",2,"Arrays",1,"base.seconds[1]",180),"`new Playlist(base)` creates an object with default fields, then runs your constructor with `source` set to `base`.",strip("next","next"),A(514)),
    F(SH([main({base:"->p1"}),[ctor,{source:"->p1"}]],[base,ar("180"),pl("p2","0","null")]),["p2.plays","co"],["p1.plays","p2.plays","this.plays = source.plays"],MT("Playlists",2,"Arrays",1,"base.seconds[1]",180),"A number is copied as a value. Each playlist now holds its own 0.",strip("own number","next"),A(511)),
    F(SH([main({base:"->p1"}),[ctor,{source:"->p1"}]],[base,ar("180"),pl("p2","0","->arr")]),["p2.seconds","arr","cs"],["p2.seconds","arr","this.seconds = source.seconds"],MT("Playlists",2,"Arrays",1,"base.seconds[1]",180),"This line copies the reference, not the array. This copy constructor is shallow.",strip("own number","same array"),A(511)),
    F(SH([main({base:"->p1",copy:"->p2"})],[base,ar("95"),pl("p2","4","->arr")]),["p2.plays","arr.1"],["main.copy","p2","writes through copy"],MT("Playlists",2,"Arrays",1,"base.seconds[1]",95),"The new count stays in `copy`. A write into the array is seen by `base` too.",strip("4 only in copy","same array"),A(511))
  ]};
})();

APP.registerTopic("cloning",{
 name:"Cloning and Copy Constructors",
 tagline:"A copy is only as separate as the arrows you cut.",
 story:"You want to experiment on an object without damaging the original. Java offers three things that look alike: a **second name**, a **clone** and an object built by a **copy constructor**. Draw the boxes and arrows, and each question becomes: after this line, which object did the write land in?",
 mindmap:{center:"What is shared?",branches:[
  {t:"Alias",kids:["one object","two names"]},
  {t:"Shallow",kids:["new outer object","inner objects shared"]},
  {t:"Deep",kids:["clone the parts","copy the arrays"]},
  {t:"Contract",kids:["Cloneable","checked exception","runtime class"]},
  {t:"Copy constructor",kids:["your code","declared class"]}]},
 connect:[
  ["alias","shallow","a clone makes a new outer object, an alias does not"],
  ["shallow","deep","a deep clone is a shallow clone plus new inner objects"],
  ["contract","shallow","`super.clone()` does the field copy only when the class is `Cloneable`"],
  ["deep","copy constructor","both need you to decide, field by field, what to share"]],
 roadmap:[["A second name or a second object","cl-alias"],["What a shallow clone shares","cl-shallow"],["Cutting the shared arrows","cl-deep"],["Who may be cloned","cl-contract"],["Copy constructors","cl-copyctor"]],
 prereqs:["r-class","r-references"],
 prereqCheck:[
  T("NUM","cl-pre-1","field-copy","easy",null,"`int[] a = {4}; int[] b = a; b[0] = 9;` What is `a[0]`?",9,["Count the arrays.","`b = a` copies the arrow."],"There is one array with two names, so `a[0]` is 9.",A(101)),
  M("cl-pre-2","clone-inherit","easy",null,"`class Animal { String cry() { return \"...\"; } }` `class Cow extends Animal { String cry() { return \"moo\"; } }` What does `Animal a = new Cow(); System.out.print(a.cry());` print?",[
    ["`...`","The written type does not choose the body.","Choosing the body from the static type"],
    ["`moo`","The object is a `Cow`, so the `Cow` body runs."],
    ["Nothing: it is a compilation error","`cry` is declared in `Animal`, so the call compiles.","Mixing compile time and run time"]],["Which class follows `new`?","Who picks an overridden method?"],"The runtime class picks the body.",A(102)),
  M("cl-pre-3","cloneable-contract","medium",null,"A method calls another method that declares `throws InterruptedException`, a checked exception. What must the caller do for the file to compile?",[
    ["Nothing at all","A checked exception cannot be ignored.","Treating checked exceptions as unchecked"],
    ["Catch it, or declare it with `throws`","These are the two ways to satisfy the compiler."],
    ["Add `implements Cloneable`","That interface has nothing to do with this rule.","Linking unrelated ideas"]],["Is the exception checked?","There are two choices for a caller."],"A checked exception is caught or declared.",A(103))
 ],
 concepts:{
  "field-copy":{name:"Alias against a field-by-field copy",sub:"shallow-deep-clone",ease:1,repair:"Count the boxes on the heap, not the names on the stack. An assignment such as `b = a` makes no box. A clone makes one new outer box and fills each field with the same value the original field holds."},
  "shallow-shared":{name:"What a shallow clone shares",sub:"shallow-deep-clone",ease:2,repair:"After `super.clone()` every reference field of both objects points to the same inner object. A write that goes through such an arrow is seen from both sides. Assigning the field itself moves one arrow and leaves the other object alone."},
  "deep-clone":{name:"Deep cloning",sub:"shallow-deep-clone",ease:2,repair:"Start from the shallow copy and visit each reference field. Replace every mutable inner object with its own copy, and continue inside that copy if it holds references too. A field that you skip stays shared."},
  "cloneable-contract":{name:"`Cloneable` and the checked exception",sub:"shallow-deep-clone",ease:2,repair:"Two different checks exist. The compiler asks whether you may call `clone` here and whether the checked exception is handled. The running program then asks whether the object's class implements `Cloneable`."},
  "clone-inherit":{name:"Cloning in a class hierarchy",sub:"shallow-deep-clone",ease:3,repair:"`super.clone()` always builds an object of the runtime class, however high in the family the call travels. All inherited and own fields are copied one by one. A deep step written in a parent knows nothing about new fields added by a child."},
  "copy-ctor":{name:"Copy constructors",sub:"copy-constructors",ease:2,repair:"A copy constructor is an ordinary constructor whose parameter is an object of the same class. Java copies nothing by itself inside it. Read each assignment and ask whether it copies a value, copies an arrow, or builds a new inner object."}
 },
 sections:[
 /* ---------------- alias vs copy ---------------- */
 {id:"cl-alias",title:"A second name or a second object",studying:"the difference between assigning a reference and cloning an object",why:"an output question often keeps one change on both lines of output and another on only one",plain:"Some lines add a name. Some lines add an object.",concepts:["field-copy"],needs:["r-references"],
  invariant:"An assignment never creates an object; `super.clone()` creates exactly one new object and gives each of its fields the value the original field holds at that moment.",
  levers:["Replace `hall.clone()` with `hall`","Move the clone call before or after a write","Make a field a number, a text or an array","Write through the copy or through the original"],
  terms:[["alias","a second reference to the same object"],["clone","a new object made by `clone()` from an existing one"],["field","a variable that each object holds"],["primitive","a plain value such as an `int`, stored in the field itself"]],
  diagnostic:T("SA","cl-alias-d","field-copy","easy",null,"`int x = 3; int y = x; y = 8;` Type the output of `System.out.println(x + \" \" + y);`","3 8",["Is `x` an object?","What is stored in `y`?"],"A primitive is copied as a value, so it prints `3 8`.",A(104)),
  core:[
   {t:"p",text:"You have a lamp object set to 40 watts. You want to try 45 watts without touching the real lamp. Writing `Lamp trial = hall;` looks like a copy. Then `trial.watts = 45;` also changes `hall.watts`. Why?"},
   {t:"p",text:"A variable of a class type holds a **reference**, an arrow to an object. A street address on a slip of paper works the same way: copying the slip gives two slips and still one house. The picture stops being true in one place: Java may reclaim an object once no reference reaches it, while a house stays."},
   {t:"p",text:"To get a second house you must build one. `hall.clone()` asks Java to make a new object of the same class and to fill its fields from the original. Later writes into the new object's own fields cannot be seen through the old arrow, because they land in a different box."},
   {t:"p",text:"**How do you write it?** `Object` already has a method called `clone`. To offer it to the outside world, a class does three things: it says `implements Cloneable`, it declares a `public` method `clone()`, and that method calls `super.clone()`. The call can throw the checked exception `CloneNotSupportedException`, hence the `throws` clause. The section **Who may be cloned** explains each of the three."},
   {t:"co",kind:"def",title:"What `super.clone()` does",text:"It creates a **new object** of the same runtime class. It then copies the fields one by one: a primitive field gets the same value, a reference field gets the same arrow. No constructor runs."},
   {t:"ex",level:"foundation",title:"One lamp, two names",problem:"`same` is assigned from `hall`, and `spare` is cloned from `hall`. What do the two output lines show?",code:LAMP,lang:"java",asked:"Both lines.",idea:"Count the objects first, then apply each write to its box.",steps:["`new Lamp(40)` makes object 1.","`same = hall` adds a name for object 1.","`hall.clone()` makes object 2 with `watts` equal to 40.","`same.watts = 60` writes object 1.","`spare.watts += 5` writes object 2: 40 becomes 45.","The first line reads objects 1, 1 and 2: `60 60 45`. The second line asks about identity: `true false`."],answer:"`60 60 45` then `true false`",mistake:"Reading `same = hall` as a copy.",asserts:A(111)},
   {t:"whatIf",base:"The program prints `60 60 45` and `true false`.",twists:[
    {change:"The third object line becomes `Lamp spare = same;`.",predict:"What are the two lines now?",answer:"It prints `65 65 65` and `true true`.",why:"Only one object exists. Both writes land in it.",asserts:A(112)},
    {change:"`Lamp spare = hall.clone();` moves below `same.watts = 60;`.",predict:"What is the first line?",answer:"It prints `60 60 65` and `true false`.",why:"The clone copies the values that exist **when it is called**, so `spare` starts at 60.",asserts:A(113)},
    {change:"`spare.watts += 5;` becomes `hall.watts += 5;`.",predict:"What is the first line?",answer:"It prints `65 65 40` and `true false`.",why:"The clone stays at 40 because neither write reaches it.",asserts:A(114)}
   ]},
   {t:"contrast",title:"Second name against second object",lang:"java",left:{label:"Alias",body:"One object after this line.",code:"Lamp spare = hall;"},right:{label:"Clone",body:"Two objects after this line.",code:"Lamp spare = hall.clone();"},diff:"Only the right side calls `clone()`.",rule:"Without `new` or `clone()` (or a method that uses one of them), an assignment adds a name only."},
   {t:"ex",level:"exam",title:"Text, numbers and a third name",problem:"`second` is a clone of `first`, and `third` is assigned from `second`. A constructor prints a line. What is the full output?",code:BADGE,lang:"java",asked:"All printed lines.",idea:"Draw two boxes. `third` is a second arrow to the second box.",steps:["`new Badge(\"Anu\", 2)` runs the constructor and prints `built Anu`.","`duplicate()` is a method of the class that returns `super.clone()`; its name is free. The call `first.duplicate()` copies both fields. The constructor does **not** run, so no second `built` line appears.","`third = second` adds a name for box 2.","`second.owner = \"Bela\"` assigns a field of box 2. Box 1 still refers to the text `Anu`.","`third.floor = 7` writes box 2. `first.floor++` makes box 1 hold 3.","Output: `built Anu`, `Anu on 3`, `Bela on 7`, `Bela on 7`."],answer:"`built Anu`, `Anu on 3`, `Bela on 7`, `Bela on 7`",mistake:"Printing `built` twice, or letting `Bela` appear in the first object.",asserts:A(115)},
   {t:"co",kind:"notice",title:"Notice that",text:"`second.owner = \"Bela\"` did not change a text. It moved one arrow to another text. A `String` object can never change its letters; such an object is called **immutable**. That is why a shared `String` field causes no trouble."},
   P_SUPER,
   {t:"co",kind:"breaks",title:"When This Breaks",text:"\"The copy is independent\" holds for fields that are **assigned** afterwards. It breaks when a field refers to an object that can change, such as an array: `copy.data[0] = 1;` assigns no field of the copy, it writes inside an object that both share."}
  ],
  deep:[
   {t:"code",lang:"java",title:"The clone method, line by line",src:"class Lamp implements Cloneable {\n    int watts;\n    Lamp(int watts) { this.watts = watts; }\n    public Lamp clone() throws CloneNotSupportedException {\n        return (Lamp) super.clone();\n    }\n}",lines:[[1,"`Cloneable` gives the permission that is checked while the program runs"],[4,"`public` so other classes may call it; the return type is narrowed to `Lamp`"],[5,"`super.clone()` returns type `Object`, so a cast to `Lamp` is written"]]},
   {t:"yourMove",id:"cl-ym-alias",title:"Which box changes?",state:{mem:{stack:[{frame:"main",vars:{red:"->o1",blue:"->o2",green:"->o1"}}],heap:[{id:"o1",cls:"Dial",fields:{mark:"2"}},{id:"o2",cls:"Dial",fields:{mark:"2"}}]}},prompt:"`o2` is a clone of `o1`. The next line is `green.mark = 11;`. Which reads now give 11?",choices:["`red.mark` and `green.mark`","`blue.mark` and `green.mark`","`green.mark` only","All three"],key:0,why:["`green` and `red` reach `o1`.","`blue` reaches the clone, which was not written.","`red` is a second name for the same object.","`blue` reaches a different object."],asserts:A(116)},
   {t:"handTrace",title:"Two meters, three names",lang:"java",prompt:"`class Dial implements Cloneable` has one field `int mark` and a public `clone()`. Fill the values **after** each line.",cols:["line","`a.mark`","`b.mark`","`c.mark`"],given:[["`a.mark = 2; b = a.clone(); c = a;`","2","2","2"],["`c.mark = 8;`","8","2","8"],["`b.mark = a.mark + 1;`","8","9","8"],["`c = b; c.mark = 0;`","8","0","0"]],blanks:[[1,1],[1,2],[2,2],[3,1],[3,2]],key:["8","2","9","8","0"],asserts:A(117)}
  ],
  remember:["`b = a` makes no object.","`super.clone()` makes one new object and copies each field's value or arrow.","No constructor runs during `super.clone()`.","A clone holds the values that existed at the moment of the call."],
  teachBack:{prompt:"Explain to a friend why `first.floor++` did not change the clone.",model:"The clone is a second object with its own `floor` field. The increment writes the field of the first object, so the other box is untouched."},
  quiz:[
   T("SA","cl-alias-1","field-copy","easy",null,"Type the printed line.\n"+J(`class Dot implements Cloneable {
    int x = 1;
    public Dot clone() throws CloneNotSupportedException {
        return (Dot) super.clone();
    }
}
public class Main {
    public static void main(String[] args) throws CloneNotSupportedException {
        Dot p = new Dot();
        Dot q = p.clone();
        Dot r = q;
        r.x = 6;
        System.out.println(p.x + " " + q.x + " " + r.x);
    }
}`),"1 6 6",["How many objects exist?","Which names share one?"],"`q` and `r` share the clone, so the line is `1 6 6`.",A(131)),
   M("cl-alias-2","field-copy","medium",null,"`Lamp y = x.clone();` has just run and `x` is not `null`. The class calls `super.clone()` in its `clone` method. Which statements are true?",[
    ["`x == y` is `false`","Two separate objects exist."],
    ["`y.getClass() == x.getClass()` is `true`","The clone has the same runtime class."],
    ["The constructor of the class ran once more","`super.clone()` copies fields without a constructor.","Believing a clone is built with `new`"]],["Does `==` compare arrows or contents?","How is the new object filled?"],"A clone is another object of the same class, built without a constructor.",A(132)),
   T("SA","cl-alias-3","field-copy","medium","BOUNDARY","Type the printed line.\n"+J(`class Sign implements Cloneable {
    String word;
    public Sign clone() throws CloneNotSupportedException {
        return (Sign) super.clone();
    }
}
public class Main {
    public static void main(String[] args) throws CloneNotSupportedException {
        Sign a = new Sign();
        Sign b = a.clone();
        a.word = "stop";
        System.out.println(a.word + " " + b.word);
    }
}`),"stop null",["What was `word` when the clone was taken?","A text field starts as `null`."],"The clone copied `null`; the later assignment changes only `a`, giving `stop null`.",A(133))
  ]},
 /* ---------------- shallow ---------------- */
 {id:"cl-shallow",title:"What a shallow clone shares",studying:"what happens to arrays and other objects reached through a cloned object",why:"questions change a nested value through the copy and then print the original",plain:"The outer box is new. What it points to is old.",concepts:["shallow-shared"],
  invariant:"A shallow clone and its original hold equal references in every reference field until one of them is **assigned** a new value.",
  levers:["Write into the shared object, or assign the field","Change an array field into a number field","Do the write before or after the field is assigned","Write through the original and read through the clone"],
  terms:[["shallow copy","a new outer object whose reference fields point to the same inner objects as the original"],["mutable","able to change after creation, such as an array or a `StringBuilder`"]],
  diagnostic:M("cl-shallow-d","shallow-shared","medium",null,"An object holds `int[] data`. After `copy = original.clone();` with a plain `super.clone()`, how many arrays exist?",[
    ["One","The reference was copied, not the array."],
    ["Two","`super.clone()` does not copy arrays held in fields.","Believing a clone copies nested objects"],
    ["None, because arrays cannot be in a cloned object","Any field type is allowed.","Inventing a restriction"]],["What is stored in the field?","Is the array itself a field value?"],"The field value is an arrow, and the arrow is what gets copied.",A(201)),
  core:[
   {t:"p",text:"A suitcase object has a weight, a name label and a list of pocket contents. You clone it to plan a second trip. You change the destination on the copy's label, and the original label changes too. The clone did make a second suitcase. So what happened?"},
   {t:"p",text:"The suitcase does not hold the label **inside** it. It holds an arrow to the label. Think of two index cards that both say \"see shelf 4\": rewriting what is on shelf 4 affects both cards. The picture stops being true if you erase one card's note and write \"see shelf 9\": only that card changes."},
   {t:"p",text:"**Why does Java copy this way?** `super.clone()` knows only the fields of the object. It cannot know whether you want the label shared or separate, so it copies what is stored: the arrow. This result is called a **shallow copy**."},
   {t:"ex",level:"foundation",title:"Pack a second suitcase",problem:"The copy changes its weight, the label's city and one pocket. What do `mine` and `yours` show?",code:SUITCASE,lang:"java",asked:"Both lines.",idea:"Ask of every write: is it a field of the copy, or something reached through a field?",steps:["The clone has its own `kilos`, `label` and `pockets` fields. The last two hold the same arrows as in `mine`.","`yours.kilos = 15` assigns a field of the copy only.","`yours.label.city = \"Pune\"` follows the arrow and writes in the one shared label.","`yours.pockets[1] = 8` writes in the one shared array.","`mine` shows 12, Pune, 8. `yours` shows 15, Pune, 8."],answer:"`12 Pune 8` then `15 Pune 8`",mistake:"Printing `Goa` for the original because a clone was made.",asserts:A(211)},
   {t:"whatIf",base:"The program prints `12 Pune 8` and `15 Pune 8`.",twists:[
    {change:"`yours.label.city = \"Pune\";` becomes `yours.label = new Label(\"Pune\");`.",predict:"What does the first line print?",answer:"It prints `12 Goa 8`, then `15 Pune 8`.",why:"Now a field of the copy is assigned. The original arrow still ends at the old label.",asserts:A(213)},
    {change:"The line `mine.pockets[1] = 30;` is added just before the two prints.",predict:"What do both lines end with?",answer:"It prints `12 Pune 30` and `15 Pune 30`.",why:"Sharing works in both directions: a write through the original is seen by the copy.",asserts:A(214)},
    {change:"`Suitcase yours = mine.clone();` becomes `Suitcase yours = mine;`.",predict:"What does the first line print?",answer:"Both lines print `15 Pune 8`.",why:"With an alias even the weight is shared.",asserts:A(215)}
   ]},
   {t:"contrast",title:"Write into it, or point somewhere else",lang:"java",left:{label:"Write into the shared array",body:"The original sees it.",code:"copy.data[0] = 7;"},right:{label:"Assign a new array to the field",body:"The original does not see it.",code:"copy.data = new int[] {7};"},diff:"The left line has an index after the field; the right line assigns the field itself.",rule:"A dot or an index **after** the field name writes into a shared object. An `=` directly on the field moves one arrow."},
   {t:"ex",level:"exam",title:"Share, then separate",problem:"The copy first writes into both fields' objects, then assigns both fields, then writes again. What are the two lines?",code:KIT,lang:"java",asked:"Both lines.",idea:"Go line by line and mark the moment each arrow stops being shared.",steps:["After the clone, `a` and `b` share the array `{4, 4}` and the builder `red`.","`b.marks[0] = 9` changes the shared array to `{9, 4}`.","`b.colour.append(\"-blue\")` changes the shared builder to `red-blue`.","`b.marks = new int[] {0, 0}` moves only `b`'s arrow. The next write gives `b` the array `{0, 6}`.","`b.colour = new StringBuilder(\"green\")` moves the other arrow of `b`.","`a` reads `9 4 red-blue`; `b` reads `0 6 green`."],answer:"`9 4 red-blue` then `0 6 green`",mistake:"Undoing the two early writes once `b` gets new objects. They already happened to the shared objects.",asserts:A(216)},
   P_SHALLOW,
   {t:"co",kind:"breaks",title:"When This Breaks",text:"\"The copy changed it, so the original sees it\" breaks when the shared object cannot change. `copy.name = copy.name.toUpperCase();` creates a new `String` and assigns the copy's field, so the original keeps its letters. [assert:Tcloning-217]"}
  ],
  deep:[
   {t:"table",title:"One write on the copy: does the original see it?",head:["Line","Field kind","Original sees it?"],rows:[["`copy.size = 4;`","primitive","no"],["`copy.name = \"new\";`","reference, assigned","no"],["`copy.data[0] = 4;`","array element","yes"],["`copy.data = new int[3];`","reference, assigned","no"],["`copy.log.append('!');`","method that changes the object","yes"],["`copy.list.add(x);`","method that changes the list","yes"]]},
   {t:"p",text:"**The standard copy tools are shallow too.** `array.clone()` makes a new array and copies its elements. `new ArrayList<>(list)` makes a new list and copies its references. If the elements are mutable objects, both containers reach the same elements."},
   {t:"code",lang:"java",title:"A new list with old elements",src:"import java.util.ArrayList;\nimport java.util.List;\n\npublic class Main {\n    public static void main(String[] args) {\n        List<StringBuilder> first = new ArrayList<>();\n        first.add(new StringBuilder(\"ox\"));\n        List<StringBuilder> second = new ArrayList<>(first);\n        second.get(0).append(\"en\");\n        second.add(new StringBuilder(\"yak\"));\n        System.out.println(first + \" \" + second);\n    }\n}",lines:[[8,"a new list holding the same reference"],[9,"changes the shared element"],[10,"changes only the second list"],[11,"prints `[oxen] [oxen, yak]` [assert:Tcloning-218]"]]},
   {t:"yourMove",id:"cl-ym-shallow",title:"Predict the arrow",state:{mem:{stack:[{frame:"main",vars:{p:"->o1",q:"->o2"}}],heap:[{id:"o1",cls:"Crate",fields:{size:"2",items:"->arr"}},{id:"o2",cls:"Crate",fields:{size:"2",items:"->arr"}},{id:"arr",cls:"int[]",fields:{"0":"5"}}]}},prompt:"`q` is a shallow clone of `p`. Which single line leaves `p.items[0]` equal to 5?",choices:["`q.items = new int[] {1};`","`q.items[0] = 1;`","`q.items[0]++;`","`p.items[0]--;`"],key:0,why:["Only the arrow in `q` moves.","This writes in the shared array.","The increment also writes in the shared array.","This writes in the shared array through `p`."],asserts:A(219)}
  ],
  remember:["`super.clone()` copies references, never the objects behind them.","Writing into a shared object is seen from both sides.","Assigning a field changes one object only.","`array.clone()` and `new ArrayList<>(list)` are shallow."],
  teachBack:{prompt:"When is a shallow copy completely safe?",model:"When every reference field points to an object that cannot change, such as a `String`, or when nobody ever writes into the shared objects."},
  quiz:[
   T("SA","cl-shallow-1","shallow-shared","medium",null,"Type the printed line.\n"+J(`class Tank implements Cloneable {
    int[] fish = {3};
    int plants = 2;
    public Tank clone() throws CloneNotSupportedException {
        return (Tank) super.clone();
    }
}
public class Main {
    public static void main(String[] args) throws CloneNotSupportedException {
        Tank a = new Tank();
        Tank b = a.clone();
        b.fish[0] += 4;
        b.plants += 4;
        System.out.println(a.fish[0] + " " + a.plants);
    }
}`),"7 2",["One field is an array, one is a number.","Which write is shared?"],"The array is shared and the number is not: `7 2`.",A(231)),
   M("cl-shallow-2","shallow-shared","medium","REVERSE","`b` is a shallow clone of `a`; both have `int[] t` and `a.t[0]` is 1. Which one line, run next, makes `a.t[0]` equal 2?",[
    ["`b.t = new int[] {2};`","This moves only `b`'s arrow.","Treating a field assignment as shared"],
    ["`b.t[0] = 2;`","The element lives in the shared array."],
    ["`b = null;`","Removing a name writes nothing.","Confusing a variable with its object"]],["Which line writes inside an object?","Look for an index."],"Only a write into the shared array reaches `a`.",A(232)),
   T("SA","cl-shallow-3","shallow-shared","hard","REVERSE","The program prints `5 1`. Type the number that replaces `/* FILL */`.\n"+J(`class Pad implements Cloneable {
    int[] keys = {1, 1};
    public Pad clone() throws CloneNotSupportedException {
        return (Pad) super.clone();
    }
}
public class Main {
    public static void main(String[] args) throws CloneNotSupportedException {
        Pad a = new Pad();
        Pad b = a.clone();
        b.keys[/* FILL */] = 5;
        System.out.println(a.keys[0] + " " + a.keys[1]);
    }
}`),"0",["Which index shows 5?","The array is shared."],"Writing index `0` through `b` changes the first element that `a` reads.",A(233))
  ]},
 /* ---------------- deep ---------------- */
 {id:"cl-deep",title:"Cutting the shared arrows: deep cloning",studying:"how a clone method gives the copy its own inner objects",why:"the same output question has a different answer as soon as one inner clone is added",plain:"Make new inner boxes, then point the copy at them.",concepts:["deep-clone"],
  invariant:"In a deep clone, no mutable object that can be reached from the copy can also be reached from the original.",
  levers:["Delete one inner clone line","Clone a list but not its elements","Clone a 2-D array without cloning its rows","Let a field be `null`"],
  terms:[["deep copy","a copy that also copies the mutable objects it reaches, so nothing mutable is shared"],["element","one item stored in an array or a list"]],
  diagnostic:M("cl-deep-d","deep-clone","medium",null,"A `clone` method does `copy.data = data.clone();` where `data` is an `int[]`. Which write through the copy is still seen by the original?",[
    ["No write into `data` is seen","The two arrays are separate and hold plain numbers."],
    ["`copy.data[0] = 1;`","The copy has its own array now.","Treating the inner clone as shallow sharing"],
    ["All writes, because `clone` is always shallow","The extra line replaced the shared array.","Applying the shallow rule to a replaced field"]],["How many arrays exist?","What do the elements store?"],"The array was copied and its elements are plain values.",A(301)),
  core:[
   {t:"p",text:"A drone has a motor object and a route array. You clone the drone to test a new motor speed. With a plain `super.clone()` the test would also speed up the real drone. You need a second motor and a second route."},
   {t:"p",text:"Think of photocopying a folder that contains a list of other folders. Copying the cover and the list is not enough: you must also copy each listed folder. The picture stops being true for sheets nobody can write on. Those may stay shared, like `String` objects."},
   {t:"p",text:"**Why two steps?** First call `super.clone()` to get an object of the right class with all fields filled. Then **overwrite** each reference field that needs its own object. Until the second step runs, the copy is still shallow."},
   {t:"co",kind:"def",title:"The pattern",text:"`Type copy = (Type) super.clone();` then, for each mutable field, `copy.field = field.clone();` and finally `return copy;`. An inner object of your own class can be cloned this way only if that class offers a `clone()` that this code may call."},
   {t:"ex",level:"foundation",title:"A drone with its own parts",problem:"The copy renames itself, speeds up its motor and edits its route. What do the two drones show?",code:DRONE,lang:"java",asked:"Both lines.",idea:"Check which fields were replaced inside `clone()`.",steps:["`clone()` starts with a shallow copy.","`motor.clone()` gives the copy a second `Motor`.","`route.clone()` gives the copy a second array.","The three later writes use `b` and touch only `b`'s own objects.","`a` keeps A1, 900, 2. `b` shows B2, 1200, 3."],answer:"`A1 900 2` then `B2 1200 3`",mistake:"Letting 1200 appear in `a` out of habit from shallow questions.",asserts:A(311)},
   {t:"whatIf",base:"The program prints `A1 900 2` and `B2 1200 3`.",twists:[
    {change:"The line `copy.route = route.clone();` is deleted.",predict:"What is the first line?",answer:"It prints `A1 900 3`, then `B2 1200 3`.",why:"The array is shared again, so the route write is seen by `a`.",asserts:A(313)},
    {change:"Only the line `copy.motor = motor.clone();` is deleted.",predict:"What is the first line?",answer:"It prints `A1 1200 2`, then `B2 1200 3`.",why:"One motor serves both drones.",asserts:A(314)},
    {change:"The first drone is built with `null` as its motor.",predict:"What happens when it is cloned?",answer:"It throws `NullPointerException` inside `clone()`.",why:"`motor.clone()` calls a method on `null`. A guard such as `motor == null ? null : motor.clone()` avoids it.",asserts:A(315)}
   ]},
   {t:"contrast",title:"Shallow body against deep body",lang:"java",left:{label:"Shallow",body:"The array stays shared.",code:"Drone copy = (Drone) super.clone();\nreturn copy;"},right:{label:"Deep for the route",body:"The copy owns its array.",code:"Drone copy = (Drone) super.clone();\ncopy.route = route.clone();\nreturn copy;"},diff:"One extra assignment replaces a copied arrow.",rule:"Read the body of `clone()` before the `main` method. Each inner assignment removes one piece of sharing."},
   {t:"ex",level:"exam",title:"A garden bed with plants",problem:"`clone()` builds a new list and puts a clone of every plant in it. The copy then removes its first plant, edits the plant now at index 0 and adds one. What prints?",code:BED,lang:"java",asked:"Both lists.",idea:"Two levels must be separate: the list and each plant.",steps:["`super.clone()` copies the arrow to the list.","A fresh list is assigned to the copy.","The loop adds a **clone** of each plant, so four `Plant` objects exist.","`south.plants.remove(0)` takes the fern out of the copy's list only.","`get(0)` is now the copy's own mint, so its height becomes 25.","`add` changes only the copy's list.","The first list is still `[fern=10, mint=4]`; the second is `[mint=25, sage=2]`."],answer:"`[fern=10, mint=4]` then `[mint=25, sage=2]`",mistake:"Stopping at the new list and forgetting what the loop adds to it.",asserts:A(316)},
   P_DEEP,
   {t:"ex",level:"tricky",title:"A grid that is only half copied",problem:"`seats.clone()` copies a two-dimensional array. One element is changed and one row is replaced. What prints?",code:HALL,lang:"java",asked:"Both lines.",idea:"A 2-D array is an array of references to row arrays.",steps:["`seats.clone()` makes a new outer array holding the same two row arrows.","`plan[0][0] = 7` writes in the shared first row.","`plan[1] = new int[] {8, 8}` assigns a slot of the new outer array only.","`seats` reads 7 and 2; `plan` reads 7 and 8."],answer:"`7 2` then `7 8`",mistake:"Calling `clone()` on the outer array deep.",asserts:A(317)},
   {t:"co",kind:"breaks",title:"When This Breaks",text:"The pattern \"clone, then assign the field\" fails for a `final` field. `copy.route = route.clone();` does not compile if `route` is declared `final int[] route`, because a final field cannot be assigned again. [assert:Tcloning-318]"}
  ],
  deep:[
   {t:"table",title:"How deep does each tool go?",head:["Code","New objects made","Still shared"],rows:[["`super.clone()`","the outer object","everything it refers to"],["`ints.clone()`","one array","nothing mutable: elements are numbers"],["`objects.clone()`","one array","every element object"],["`grid.clone()`","the outer array","every row"],["`new ArrayList<>(list)`","one list","every element object"],["a loop that adds `p.clone()`","a new object per element","whatever each element's `clone` leaves shared"]]},
   {t:"code",lang:"java",title:"Copying the rows too",src:"import java.util.Arrays;\n\npublic class Main {\n    static int[][] deepGrid(int[][] source) {\n        int[][] copy = source.clone();\n        for (int r = 0; r < copy.length; r++) {\n            copy[r] = source[r].clone();\n        }\n        return copy;\n    }\n    public static void main(String[] args) {\n        int[][] a = { {1, 2}, {3} };\n        int[][] b = deepGrid(a);\n        b[0][1] = 40;\n        System.out.println(Arrays.deepToString(a) + \" \" + Arrays.deepToString(b));\n    }\n}",lines:[[5,"a new outer array, same rows"],[7,"each row slot gets its own copy"],[15,"prints `[[1, 2], [3]] [[1, 40], [3]]` [assert:Tcloning-319]"]]},
   {t:"handTrace",title:"List copied, element not",lang:"java",prompt:"`copy.list = new ArrayList<>(list)` is used, with **mutable** `int[]` elements. Both lists start as one element `{5}`. Fill the cells.",cols:["line","original element","copy element","copy list size"],given:[["after the clone","5","5","1"],["`copy.list.get(0)[0] = 6;`","6","6","1"],["`copy.list.add(new int[] {9});`","6","6","2"],["`copy.list.set(0, new int[] {0});`","6","0","2"]],blanks:[[1,1],[2,3],[3,1],[3,2]],key:["6","2","6","0"],asserts:A(320)}
  ],
  remember:["Deep clone = `super.clone()` plus a new object for each mutable field.","A skipped field stays shared.","Copying a list or a 2-D array does not copy its elements or rows.","A `final` reference field cannot be replaced after `super.clone()`.","Guard `null` fields before calling `clone()` on them."],
  teachBack:{prompt:"Why is a new `ArrayList` alone not a deep copy?",model:"The new list stores the same references. Editing an element through one list changes the object that the other list also reaches."},
  quiz:[
   T("SA","cl-deep-1","deep-clone","medium",null,"Type the printed line.\n"+J(`class Safe implements Cloneable {
    int[] coins = {2};
    int[] notes = {5};
    public Safe clone() throws CloneNotSupportedException {
        Safe copy = (Safe) super.clone();
        copy.notes = notes.clone();
        return copy;
    }
}
public class Main {
    public static void main(String[] args) throws CloneNotSupportedException {
        Safe a = new Safe();
        Safe b = a.clone();
        b.coins[0] = 9;
        b.notes[0] = 9;
        System.out.println(a.coins[0] + " " + a.notes[0]);
    }
}`),"9 5",["Which field was replaced in `clone`?","The other stays shared."],"Only `notes` was copied, so `9 5` prints.",A(331)),
   M("cl-deep-2","deep-clone","medium","REVERSE","A class has `int[] scores`. Which line, placed after `super.clone()` as in the pattern, stops the copy from sharing the array?",[
    ["`copy.scores = scores;`","This assigns the same reference again.","Assigning an arrow and calling it a copy"],
    ["`copy.scores = scores.clone();`","A second array is created for the copy."],
    ["`int[] extra = scores.clone();`","The new array is never stored in the copy.","Forgetting to store the new object"]],["Which line creates an array?","Where is it stored?"],"A new array must be made and stored in the copy's field.",A(332)),
   T("SA","cl-deep-3","deep-clone","hard","BOUNDARY","Type the printed line.\n"+J(`public class Main {
    public static void main(String[] args) {
        int[][] a = { {1}, {2} };
        int[][] b = a.clone();
        b[0] = new int[] {7};
        b[1][0] = 8;
        System.out.println(a[0][0] + " " + a[1][0]);
    }
}`),"1 8",["One line assigns a row slot.","One line writes inside a shared row."],"The first row slot of the copy moved; the second row is shared: `1 8`.",A(333)),
   M("cl-deep-4","deep-clone","hard","FLIP","`Drone` clones its `motor` and `route`. A new field `StringBuilder log` is added and `clone()` is left unchanged. Which statement is true?",[
    ["The copy and the original share the builder","`super.clone()` copied the reference and nothing replaced it."],
    ["The builder is cloned automatically","No field is deep copied unless code does it.","Believing a deep clone is contagious"],
    ["The program no longer compiles","A new field does not affect compilation.","Inventing a compiler check"]],["What does `super.clone()` store in `log`?","Is any line replacing it?"],"Every new mutable field needs its own line.",A(334))
  ]},
 /* ---------------- contract ---------------- */
 {id:"cl-contract",title:"Who may be cloned: the contract and inheritance",studying:"the three conditions for a successful clone and what subclasses inherit",why:"a question can offer a refusal message, or ask what a subclass object becomes after cloning",plain:"The compiler checks two things. The running program checks one.",concepts:["cloneable-contract","clone-inherit"],
  invariant:"`Object.clone` succeeds only when the object's runtime class implements `Cloneable`, and the object it returns has that same runtime class.",
  levers:["Remove `implements Cloneable`","Declare `Cloneable` on a parent instead of the child","Add a mutable field in a subclass","Remove the `try`-`catch` or the `throws` clause"],
  terms:[["marker interface","an interface with no methods, used only to label a class"],["checked exception","an exception that the compiler forces you to catch or declare"],["covariant return type","a more specific return type in an overriding method"],["`protected`","usable in the same package, and, with limits, inside subclasses"]],
  diagnostic:M("cl-contract-d","cloneable-contract","medium",null,"How many methods does the interface `Cloneable` declare?",[
    ["None","It only labels a class."],
    ["One, called `clone`","`clone` is declared in `Object`, not in `Cloneable`.","Assuming the interface supplies the method"],
    ["Two, `clone` and `copy`","Neither is declared there.","Guessing from the name"]],["Where does `super.clone()` come from?","Some interfaces are only labels."],"`Cloneable` is a marker interface.",A(401)),
  core:[
   {t:"p",text:"A shop lets staff duplicate a stamp but not a one-time token. Both classes may contain a `clone` method written in the same way. One call succeeds, the other fails while the program is running. What tells them apart?"},
   {t:"p",text:"Picture a door with two guards. The **compiler** stands at the first: may this code call `clone` here, and is the checked exception handled? The **running program** stands at the second: is this object's class labelled `Cloneable`? Passing the first guard says nothing about the second."},
   {t:"p",text:"**Why a label?** Copying every field is not right for every object: a copied ticket or key could be wrong. So the method in `Object` refuses unless a class opts in. `Cloneable` adds no method; it is the opt-in label, called a **marker interface**."},
   {t:"table",title:"The three conditions",head:["Condition","Checked by","If missing"],rows:[["A `clone` method you are allowed to call (`Object.clone` is `protected`, so classes usually declare a `public` one)","compiler","compilation error"],["`CloneNotSupportedException` caught or declared","compiler","compilation error"],["The runtime class implements `Cloneable`","running program, inside `Object.clone`","`CloneNotSupportedException` is thrown"]]},
   {t:"ex",level:"foundation",title:"Stamp yes, token no",problem:"Only `Stamp` implements `Cloneable`. Both are cloned inside one `try`. What prints?",code:GATE,lang:"java",asked:"All lines.",idea:"Run the calls in order and stop the `try` at the first refusal.",steps:["The file compiles: both `clone` methods are public and the exception is caught.","`new Stamp().clone()` succeeds, so `stamp 5` is printed.","`new Token().clone()` reaches `Object.clone`, which finds no `Cloneable` label and throws.","The line printing the token is skipped; the `catch` prints `refused`.","The program goes on and prints `end`."],answer:"`stamp 5`, `refused`, `end`",mistake:"Calling the missing `implements Cloneable` a compilation error.",asserts:A(411)},
   {t:"whatIf",base:"The program prints `stamp 5`, `refused`, `end`.",twists:[
    {change:"`Token` is declared `implements Cloneable`.",predict:"What prints now?",answer:"It prints `stamp 5`, `token 2`, `end`.",why:"Both runtime classes pass the test, so the `catch` never runs.",asserts:A(412)},
    {change:"`Stamp` loses `implements Cloneable` and `Token` still lacks it.",predict:"How many lines print?",answer:"It prints `refused` and `end`.",why:"The first clone already throws, so the rest of the `try` is skipped.",asserts:A(413)},
    {change:"The `try` and `catch` are removed and `main` declares nothing.",predict:"Does it compile?",answer:"No, it is a compilation error.",why:"`clone()` declares a checked exception, which must be caught or declared.",asserts:A(414)}
   ]},
   P_GATE,
   {t:"p",text:"**Now families.** A parent class declares `Cloneable` and a `clone` method. A child inherits both. When the child object is cloned, `super.clone()` travels up to `Object`, which looks at the **runtime class**. So the result is again a child object, with the inherited fields and the child's own fields copied."},
   {t:"ex",level:"exam",title:"Cloning through the parent type",problem:"An `Organ` is held in an `Instrument` variable and cloned. `Organ` declares no `clone` and no `implements`. What prints?",code:ORGAN,lang:"java",asked:"All three lines.",idea:"The static type decides what you may write; the runtime class decides what is built.",steps:["`one.clone()` runs the inherited method.","`Object.clone` sees the runtime class `Organ`, which is `Cloneable` through its parent.","The result is a new `Organ`: `sound()` returns `chord` and its class name is `Organ`.","`pipes` was copied (8). The write `two.volume = 9` leaves `one.volume` at 3.","`two instanceof Cloneable` is `true`."],answer:"`chord Organ`, `8 3 9`, `true`",mistake:"Expecting an `Instrument` because the variable and the method are declared there.",asserts:A(415)},
   {t:"ex",level:"tricky",title:"A child adds a field",problem:"`Shelter.clone()` copies its own array. `Tent` adds a second array and overrides nothing. What prints?",code:TENT,lang:"java",asked:"Both lines.",idea:"The parent method can only copy deeply what it knows about.",steps:["The clone is a `Tent`, and every field is first copied shallowly.","The parent then replaces `poles` with a new array.","No code replaces `pegs`, so it stays shared.","`a` shows 2 and 10; `b` shows 3 and 10."],answer:"`2 10` then `3 10`",mistake:"Assuming that one deep `clone` in the parent protects every later field.",asserts:A(416)},
   {t:"contrast",title:"Who handles the checked exception?",lang:"java",left:{label:"Passed to the caller",body:"The caller must catch or declare it.",code:"public Pen clone() throws CloneNotSupportedException {\n    return (Pen) super.clone();\n}"},right:{label:"Handled inside",body:"The caller writes no `try`.",code:"public Pen clone() {\n    try { return (Pen) super.clone(); }\n    catch (CloneNotSupportedException e) { throw new AssertionError(); }\n}"},diff:"The `throws` clause is replaced by a `try`-`catch` inside the method. [assert:Tcloning-417]",rule:"The caller's duty comes from the `throws` clause of the method named by the static type."},
   {t:"co",kind:"breaks",title:"When This Breaks",text:"\"The subclass gets a subclass copy\" holds only if every class in the chain uses `super.clone()`. If a parent writes `return new Parent();` instead, cloning a child gives a parent object, and casting it to the child throws `ClassCastException`. [assert:Tcloning-418]"}
  ],
  deep:[
   {t:"table",title:"Which of these compile?",asserts:A(419,420,421,422,423,424,426),head:["Situation","Result"],rows:[["`Main` calls `box.clone()` and `Box` declares no `clone`","compilation error: `Object.clone` is `protected` [assert:Tcloning-419]"],["An override calls `super.clone()` with no `try` and no `throws`","compilation error [assert:Tcloning-420]"],["An override returns `Object` and the caller writes `Box b = box.clone();`","compilation error: a cast is needed [assert:Tcloning-421]"],["An override returns `Box` (covariant return type)","compiles, no cast at the call [assert:Tcloning-422]"],["A child override declares `throws CloneNotSupportedException` but the parent override declares no `throws`","compilation error [assert:Tcloning-423]"],["`catch (CloneNotSupportedException e)` after a `try` body in which nothing can throw it","compilation error: a checked exception that cannot occur may not be caught [assert:Tcloning-426]"],["`int[] copy = ints.clone();`","compiles: arrays offer a public `clone` that returns the array type and declares no checked exception [assert:Tcloning-424]"]]},
   {t:"yourMove",id:"cl-ym-gate",title:"Which guard stops it?",state:{code:"class Key {\n    public Key clone() throws CloneNotSupportedException {\n        return (Key) super.clone();\n    }\n}\n// in main, which declares throws Exception:\nKey k = new Key().clone();",lang:"java"},prompt:"What happens to the last line?",choices:["It compiles and throws `CloneNotSupportedException`","It does not compile","It returns a new `Key`","It returns `null`"],key:0,why:["Both compile-time conditions hold, and the run-time label is missing.","The method is public and the exception is declared, so the compiler accepts it.","`Key` lacks the `Cloneable` label.","`Object.clone` never answers with `null`."],asserts:A(425)}
  ],
  remember:["`Cloneable` has no methods; it is tested while the program runs.","`Object.clone` is `protected` and declares a checked exception.","The clone has the runtime class of the original.","A subclass inherits `Cloneable` and the parent's `clone`.","A child's new mutable field is shared unless the child's code copies it."],
  teachBack:{prompt:"Why can a call to `clone()` compile and still fail?",model:"The compiler checks access and the checked exception. Whether the object's class implements `Cloneable` is tested only inside `Object.clone` at run time."},
  quiz:[
   M("cl-contract-1","cloneable-contract","medium","FLIP","A class has a correct public `clone()` calling `super.clone()` but does **not** implement `Cloneable`. The caller catches the exception. What happens when `clone()` is called?",[
    ["`CloneNotSupportedException` is thrown","`Object.clone` tests the label at run time."],
    ["The file does not compile","The compiler does not require the label.","Moving the run-time test to compile time"],
    ["A shallow copy is returned","The label is required for the copy.","Thinking the label is decoration"]],["When is the label tested?","Who tests it?"],"Missing label: compiles, then throws.",A(431)),
   T("SA","cl-contract-2","clone-inherit","medium",null,"Type the printed line.\n"+J(`class Base implements Cloneable {
    public Base clone() throws CloneNotSupportedException {
        return (Base) super.clone();
    }
    String who() { return "base"; }
}
class Leaf extends Base {
    String who() { return "leaf"; }
}
public class Main {
    public static void main(String[] args) throws CloneNotSupportedException {
        Base b = new Leaf();
        Base c = b.clone();
        System.out.println(c.who() + " " + (c == b));
    }
}`),"leaf false",["Which class is the new object?","Is it the same object?"],"A new `Leaf` is returned: `leaf false`.",A(432)),
   M("cl-contract-3","clone-inherit","hard","REVERSE","`class Cart implements Cloneable` has `public Cart clone() throws CloneNotSupportedException`. `class BigCart extends Cart` does not override it. Which declaration compiles for `BigCart big` in a method that declares the exception?",[
    ["`BigCart two = big.clone();`","The inherited method's return type is `Cart`.","Using the runtime class to type the result"],
    ["`BigCart two = (BigCart) big.clone();`","The cast narrows `Cart` to `BigCart`, and the object really is one."],
    ["`Cart two = big.clone();`","`Cart` is exactly the declared return type."]],["What is the return type of the inherited method?","A narrower variable needs a cast."],"The declared return type is `Cart`.",A(433)),
   T("TF","cl-contract-4","cloneable-contract","easy",null,"`int[] b = a.clone();` needs a `try`-`catch` for `CloneNotSupportedException`.","False",["Arrays have their own `clone`.","Does it declare a checked exception?"],"Cloning an array declares no checked exception.",A(434))
  ]},
 /* ---------------- copy constructors ---------------- */
 {id:"cl-copyctor",title:"Copy constructors",studying:"a constructor that builds a new object from an existing one",why:"a question can place a copy constructor beside an alias and ask who sees which change",plain:"A constructor you write yourself that reads another object of the same class.",concepts:["copy-ctor"],
  invariant:"A copy constructor creates one new object of the class named after `new`, and shares or separates each field exactly as its assignments say.",
  levers:["Assign a reference field, or build a new object from it","Replace `new Type(x)` with `x`","Pass a subclass object to the parent's copy constructor","Pass `null`"],
  terms:[["copy constructor","a constructor whose parameter is an object of the same class and which copies its state"],["`this.field`","the field of the object being built"]],
  diagnostic:M("cl-copyctor-d","copy-ctor","easy",null,"A class declares no constructor that takes an object of its own type. Does Java add a copy constructor?",[
    ["No, you must write it","Java generates only the no-argument default constructor, and only when you write none."],
    ["Yes, every class has one","No such constructor is generated.","Carrying the idea over from another language"],
    ["Yes, if the class is `Cloneable`","`Cloneable` concerns `clone()`, not constructors.","Linking two separate mechanisms"]],["Which constructor does Java supply?","Does it take arguments?"],"A copy constructor is ordinary code that you write.",A(501)),
  core:[
   {t:"p",text:"A music app lets you start a new playlist from an old one. You do not want to use `Cloneable`, a cast or a checked exception. You can write a constructor: `Playlist(Playlist source)`."},
   {t:"p",text:"Think of filling in a blank form by looking at a finished one. You decide for each box whether to rewrite the value or to staple a note saying \"same attachment as the other form\". The picture stops being true for numbers: they are always rewritten."},
   {t:"p",text:"**Why use it?** It is ordinary code: no interface, no cast, no checked exception, and `final` fields can be filled. The price is that **you** must mention every field. A field that you forget keeps what a new object starts with: the value in its declaration, or else `0`, `false` or `null`."},
   {t:"ex",level:"foundation",title:"A playlist from a playlist",problem:"The copy appends to the mood, changes its play count and shortens a track. `show()` joins the mood, the second track length and the count. What do the two playlists show?",code:PLAYLIST,lang:"java",asked:"Both lines.",idea:"Read the copy constructor first: which assignment creates a new object?",steps:["None of the three assignments creates an object, so the builder and the array are shared.","`copy.mood.append(\"-night\")` changes the shared builder.","`copy.plays = 4` assigns a number field of the new object only.","`copy.seconds[1] = 95` writes in the shared array.","`base` shows calm-night, 95, 0. `copy` shows calm-night, 95, 4."],answer:"`calm-night 95 0` then `calm-night 95 4`",mistake:"Assuming that the word \"copy\" means the inner objects are copied.",asserts:A(511)},
   {t:"whatIf",base:"The program prints `calm-night 95 0` and `calm-night 95 4`.",twists:[
    {change:"The last assignment in the copy constructor becomes `this.seconds = source.seconds.clone();`.",predict:"What is the first line?",answer:"It prints `calm-night 180 0`, then `calm-night 95 4`.",why:"The new object has its own array. The builder is still shared.",asserts:A(512)},
    {change:"`Playlist copy = new Playlist(base);` becomes `Playlist copy = base;`.",predict:"What are both lines?",answer:"Both print `calm-night 95 4`.",why:"No constructor runs and only one object exists.",asserts:A(513)},
    {change:"The line `this.plays = source.plays;` is deleted and `base.plays = 6;` is added before the copy is made, with `copy.plays = 4;` removed.",predict:"What are the two lines?",answer:"It prints `calm-night 95 6`, then `calm-night 95 0`.",why:"A field that the copy constructor never assigns keeps its default.",asserts:A(514)}
   ]},
   P_COPY,
   {t:"ex",level:"exam",title:"Which class comes out?",problem:"A `WaterMeter` is copied twice: once by the `Meter` copy constructor and once by `clone()`. Then the original's log changes. What prints?",code:METER,lang:"java",asked:"All three lines.",idea:"`new Meter(...)` builds what its name says. `clone()` builds the runtime class.",steps:["`new WaterMeter()` runs `Meter(30)`, so the counter is 1.","`new Meter(real)` builds a plain `Meter` with its own array, and the counter becomes 2.","`real.clone()` builds a `WaterMeter` without a constructor. It shares the array.","`real.log[0] = 31` is seen by the clone, not by the constructed copy.","Output: `plain 30`, `litres 31`, `constructors run: 2`."],answer:"`plain 30`, `litres 31`, `constructors run: 2`",mistake:"Expecting the constructed copy to be a `WaterMeter`.",asserts:A(515)},
   {t:"contrast",title:"Copy constructor against clone",lang:"java",left:{label:"Constructor",body:"Builds a `Meter`, whatever `m` really is. Runs your constructor code.",code:"Meter two = new Meter(m);"},right:{label:"Clone",body:"Builds the runtime class of `m`. Runs no constructor.",code:"Meter two = m.clone();"},diff:"The class is named after `new` on the left; on the right the object itself decides.",rule:"`new Type(x)` fixes the class in the source. `x.clone()` with `super.clone()` keeps the class of `x`."},
   {t:"co",kind:"breaks",title:"When This Breaks",text:"\"A copy constructor gives a faithful copy\" breaks for subclass objects: the extra fields and overridden methods of the subclass are left behind. It also breaks for `null`: `new Playlist((Playlist) null)` throws `NullPointerException` at the first field read. [assert:Tcloning-516]"}
  ],
  deep:[
   {t:"table",title:"Three ways to get \"another one\"",head:["","Alias `b = a`","Copy constructor","`a.clone()`"],rows:[["New object?","no","yes","yes"],["Class of result","same object","the class after `new`","runtime class of `a`"],["Constructor runs?","no","yes","no (with `super.clone()`)"],["Needs `Cloneable`?","no","no","yes"],["Inner objects","shared","as you code it","shared unless you code more"]]},
   {t:"code",lang:"java",title:"A deep copy constructor",src:"class Shelf {\n    final String[] books;\n    Shelf(String... books) { this.books = books; }\n    Shelf(Shelf other) { this.books = other.books.clone(); }\n}\npublic class Main {\n    public static void main(String[] args) {\n        Shelf a = new Shelf(\"atlas\", \"poems\");\n        Shelf b = new Shelf(a);\n        b.books[0] = \"maps\";\n        System.out.println(a.books[0] + \" \" + b.books[0]);\n    }\n}",lines:[[2,"a `final` field is allowed: a constructor may assign it once"],[3,"`String...` lets a caller list the texts; inside, `books` is a `String[]`"],[4,"a new array; the `String` elements cannot change, so this is deep enough"],[11,"prints `atlas maps` [assert:Tcloning-517]"]]},
   {t:"handTrace",title:"Alias beside constructed copy",lang:"java",prompt:"`Cup(Cup c)` does `this.sips = c.sips.clone(); this.tag = c.tag;` Start: `a.sips[0] = 1`, `a.tag = \"x\"`, `b = new Cup(a)`, `c = a`. Fill the cells.",cols:["line","`a.sips[0]`","`b.sips[0]`","`c.tag`"],given:[["start","1","1","x"],["`c.sips[0] = 4;`","4","1","x"],["`b.sips[0] = 7;`","4","7","x"],["`a.tag = \"y\";`","4","7","y"]],blanks:[[1,1],[1,2],[2,1],[3,3]],key:["4","1","4","y"],asserts:A(518)}
  ],
  remember:["Java writes no copy constructor for you.","Each assignment decides: value, shared arrow or new object.","`new Parent(child)` builds a `Parent`.","A constructor may fill `final` fields; `clone()` cannot reassign them."],
  teachBack:{prompt:"Name two differences between a copy constructor and `clone()`.",model:"A copy constructor runs constructor code and builds the class named after `new`. `super.clone()` runs no constructor and builds the runtime class, and it needs `Cloneable`."},
  quiz:[
   T("SA","cl-copyctor-1","copy-ctor","medium",null,"Type the printed line.\n"+J(`class Jar {
    int[] beans;
    int lid;
    Jar() { beans = new int[] {2}; lid = 1; }
    Jar(Jar j) { beans = j.beans; lid = j.lid; }
}
public class Main {
    public static void main(String[] args) {
        Jar a = new Jar();
        Jar b = new Jar(a);
        b.beans[0] = 8;
        b.lid = 8;
        System.out.println(a.beans[0] + " " + a.lid);
    }
}`),"8 1",["Which field is an arrow?","Which is a number?"],"The array is shared and the number is separate: `8 1`.",A(531)),
   T("SA","cl-copyctor-2","copy-ctor","medium","BOUNDARY","Type the printed line.\n"+J(`class Card {
    String name = "blank";
    int stars;
    Card() { }
    Card(Card c) { stars = c.stars; }
}
public class Main {
    public static void main(String[] args) {
        Card a = new Card();
        a.name = "gold";
        a.stars = 3;
        Card b = new Card(a);
        System.out.println(b.name + " " + b.stars);
    }
}`),"blank 3",["Is `name` mentioned in the copy constructor?","Field initializers run for every constructed object."],"`name` keeps its initial value in the new object: `blank 3`.",A(532)),
   M("cl-copyctor-3","copy-ctor","hard","REVERSE","`class Dog extends Pet`. `Pet p = new Dog();` Which expression creates another object that is really a `Dog`, given that `Pet` has `Pet(Pet o)` and a public `clone()` that calls `super.clone()` and implements `Cloneable`?",[
    ["`new Pet(p)`","This builds a `Pet`.","Expecting the argument to choose the class"],
    ["`p.clone()`","`super.clone()` keeps the runtime class."],
    ["`p`","That is the same object, not another one.","Counting an alias as a copy"]],["Which one reads the runtime class?","Does `new Pet` ever build a `Dog`?"],"Only `clone()` builds a new object of the runtime class.",A(533))
  ]}
 ],
 practice:[
  /* beginner */
  T("SA","cl-p1","field-copy","easy",null,"Type the printed line.\n"+J(`class Clock implements Cloneable {
    int hour = 7;
    public Clock clone() throws CloneNotSupportedException {
        return (Clock) super.clone();
    }
}
public class Main {
    public static void main(String[] args) throws CloneNotSupportedException {
        Clock a = new Clock();
        a.hour = 9;
        Clock b = a.clone();
        a.hour = 11;
        System.out.println(a.hour + " " + b.hour);
    }
}`),"11 9",["Take the value at the moment of the clone.","Later writes go to one object."],"The clone froze 9, then the original moved on: `11 9`.",A(601)),
  T("SA","cl-p2","copy-ctor","easy",null,"Type the printed line.\n"+J(`class Seat {
    int row;
    Seat(int row) { this.row = row; }
    Seat(Seat s) { this.row = s.row + 1; }
}
public class Main {
    public static void main(String[] args) {
        Seat a = new Seat(2);
        Seat b = new Seat(a);
        Seat c = new Seat(b);
        System.out.println(a.row + " " + b.row + " " + c.row);
    }
}`),"2 3 4",["A copy constructor is ordinary code.","Read what it adds."],"The constructor does what it says, not only copying: `2 3 4`.",A(602)),
  M("cl-p3","cloneable-contract","easy",null,"Which statements about `Cloneable` are true?",[
    ["It declares no methods","It is a marker interface."],
    ["`Object.clone` checks for it while the program runs","A missing label causes `CloneNotSupportedException`."],
    ["Implementing it makes `clone()` public","The interface adds no method and changes no access.","Assuming the interface supplies the method"]],["What is inside the interface?","What does `Object.clone` look at?"],"`Cloneable` is only a label, tested at run time.",A(603)),
  /* intermediate */
  T("SA","cl-p4","shallow-shared","medium","FLIP","The field is now a `String`, not an array. Type the printed line.\n"+J(`class Flag implements Cloneable {
    String colour = "red";
    public Flag clone() throws CloneNotSupportedException {
        return (Flag) super.clone();
    }
}
public class Main {
    public static void main(String[] args) throws CloneNotSupportedException {
        Flag a = new Flag();
        Flag b = a.clone();
        b.colour += "dish";
        System.out.println(a.colour + " " + b.colour);
    }
}`),"red reddish",["Can a `String` change its letters?","What does `+=` assign?"],"`+=` builds a new text and assigns the field of `b`: `red reddish`.",A(604)),
  M("cl-p5","cloneable-contract","medium",null,"`class Pin { int code; }` has no `clone` method. Which statements are true inside `main` of a different class in the same package?",[
    ["`new Pin().clone()` is a compilation error","`Object.clone` is `protected`, and this class is not allowed to call it on a `Pin`."],
    ["Adding `implements Cloneable` alone makes that call compile","The label does not change access.","Assuming the interface supplies a public method"],
    ["`int[] a = {1}; a.clone();` compiles","Arrays declare a public `clone`."]],["Who may call a `protected` method of `Object`?","Do arrays differ?"],"Access to `clone` comes from a declared public method, or from arrays.",A(605)),
  M("cl-p6","deep-clone","medium","REVERSE","The program must print `1 9`. Which body completes `clone()`?\n"+J(`class Rack implements Cloneable {
    int[] bolts = {1};
    int[] nuts = {1};
    public Rack clone() throws CloneNotSupportedException {
        Rack c = (Rack) super.clone();
        /* FILL */
        return c;
    }
}
public class Main {
    public static void main(String[] args) throws CloneNotSupportedException {
        Rack a = new Rack();
        Rack b = a.clone();
        b.bolts[0] = 9;
        b.nuts[0] = 9;
        System.out.println(a.bolts[0] + " " + a.nuts[0]);
    }
}`),[
    ["`c.nuts = nuts.clone();`","Only `nuts` is separated, so `a` would read `9 1`.","Separating the wrong field"],
    ["`c.bolts = bolts.clone();`","`bolts` is separated and `nuts` stays shared."],
    ["`c.bolts = bolts.clone(); c.nuts = nuts.clone();`","Both are separated, giving `1 1`.","Copying more than the output allows"],
    ["`c.bolts = bolts;`","This assigns the same arrow, giving `9 9`.","Assigning an arrow and calling it a copy"]],["Which array must stay unchanged in `a`?","The other one must be shared."],"Separate only the array that keeps its value.",A(606)),
  T("SA","cl-p7","clone-inherit","medium",null,"Type the printed line.\n"+J(`class Toy implements Cloneable {
    int[] parts = {1};
    public Toy clone() throws CloneNotSupportedException {
        Toy c = (Toy) super.clone();
        c.parts = parts.clone();
        return c;
    }
}
class Robot extends Toy {
    int[] arms = {2};
    @Override
    public Robot clone() throws CloneNotSupportedException {
        Robot c = (Robot) super.clone();
        c.arms = arms.clone();
        return c;
    }
}
public class Main {
    public static void main(String[] args) throws CloneNotSupportedException {
        Robot a = new Robot();
        Robot b = a.clone();
        b.parts[0] = 5;
        b.arms[0] = 6;
        System.out.println(a.parts[0] + " " + a.arms[0] + " " + b.parts[0] + " " + b.arms[0]);
    }
}`),"1 2 5 6",["Each class copies its own field.","Both bodies run."],"The parent and child each separate their own array: `1 2 5 6`.",A(607)),
  /* advanced twist */
  T("SA","cl-p8","shallow-shared","hard","BOUNDARY","The array holds objects. Type the printed line.\n"+J(`public class Main {
    public static void main(String[] args) {
        StringBuilder[] a = { new StringBuilder("up"), null };
        StringBuilder[] b = a.clone();
        b[0].append("on");
        b[1] = new StringBuilder("in");
        System.out.println(a[0] + " " + a[1] + " " + b[1]);
    }
}`),"upon null in",["`clone` copies the slots.","Does `b[0]` have its own builder?"],"The first builder is shared; the second slot of `b` was assigned: `upon null in`.",A(608)),
  T("SA","cl-p9","deep-clone","hard","BOUNDARY","The inner field starts as `null`. Type the printed line.\n"+J(`class Note implements Cloneable {
    int[] beats;
    public Note clone() throws CloneNotSupportedException {
        Note c = (Note) super.clone();
        c.beats = beats == null ? new int[] {0} : beats.clone();
        return c;
    }
}
public class Main {
    public static void main(String[] args) throws CloneNotSupportedException {
        Note a = new Note();
        Note b = a.clone();
        b.beats[0] = 4;
        System.out.println(a.beats + " " + b.beats[0]);
    }
}`),"null 4",["Which branch runs for `null`?","Is the original field assigned anywhere?"],"The copy gets a new array and the original stays `null`: `null 4`.",A(609)),
  M("cl-p10","cloneable-contract","hard","FLIP","Here only the **child** declares `Cloneable`. What does the program print?\n"+J(`class Root {
    public Root clone() throws CloneNotSupportedException {
        return (Root) super.clone();
    }
}
class Twig extends Root implements Cloneable { }
public class Main {
    static void attempt(Root r) {
        try {
            r.clone();
            System.out.print("yes ");
        } catch (CloneNotSupportedException e) {
            System.out.print("no ");
        }
    }
    public static void main(String[] args) {
        attempt(new Twig());
        attempt(new Root());
    }
}`),[
    ["`no no`","The `Twig` object carries the label.","Looking at the class that declares the method"],
    ["`yes no`","The test uses the runtime class: `Twig` passes and `Root` fails."],
    ["`yes yes`","A parent does not receive a label from its child.","Passing a label upwards"],
    ["It does not compile","Both calls are legal for the compiler.","Moving the run-time test to compile time"]],["Which class is tested?","Do labels travel up or down?"],"Interfaces are inherited downwards only.",A(610)),
  M("cl-p11","clone-inherit","hard","BOUNDARY","What happens at run time?\n"+J(`class Cell implements Cloneable {
    public Cell clone() {
        return new Cell();
    }
}
class Egg extends Cell { }
public class Main {
    public static void main(String[] args) {
        Cell c = new Egg().clone();
        System.out.println("made");
        Egg e = (Egg) c;
        System.out.println("cast");
    }
}`),[
    ["It prints `made`, then throws `ClassCastException`","`new Cell()` builds a `Cell`, which cannot be viewed as an `Egg`."],
    ["It prints `made` and `cast`","The object is not an `Egg`.","Believing every `clone` keeps the runtime class"],
    ["It throws `CloneNotSupportedException`","`Object.clone` is never called.","Linking the exception to any `clone` method"],
    ["It does not compile","A cast from `Cell` to `Egg` is allowed by the compiler.","Moving the cast check to compile time"]],["Does this `clone` call `super.clone()`?","What class did `new` name?"],"Only `super.clone()` preserves the runtime class.",A(611)),
  /* exam-style transfer */
  M("cl-p12","copy-ctor","medium","REP-SHIFT","After `Box b = new Box(a);` the heap shows: two `Box` objects, both `items` fields pointing to **one** array, and `b.size` holding its own number. Which constructor produced this?",[
    ["`Box(Box o) { items = o.items.clone(); size = o.size; }`","That would give two arrays.","Reading a cloned array as shared"],
    ["`Box(Box o) { items = o.items; size = o.size; }`","The arrow is copied and the number is copied."],
    ["`Box(Box o) { size = o.size; }`","`items` would not point to the old array.","Assuming unmentioned fields are copied"],
    ["No constructor: `Box b = a;`","That gives only one `Box`.","Confusing an alias with a copy"]],["How many arrays are drawn?","Does `b.items` point anywhere?"],"One shared array means the arrow was assigned.",A(612)),
  T("SA","cl-p13","copy-ctor","hard","FLIP","The constructor copies the array **and** makes it longer. Type the printed line.\n"+J(`import java.util.Arrays;

class Score {
    int[] runs = {4, 1};
    Score() { }
    Score(Score s) { runs = Arrays.copyOf(s.runs, 3); }
}
public class Main {
    public static void main(String[] args) {
        Score a = new Score();
        Score b = new Score(a);
        b.runs[0] = 6;
        System.out.println(Arrays.toString(a.runs) + Arrays.toString(b.runs));
    }
}`),"[4, 1][6, 1, 0]",["What fills the new slot?","Is the array shared?"],"`copyOf` makes a new array padded with 0: `[4, 1][6, 1, 0]`.",A(613)),
  T("SA","cl-p14","field-copy","hard","REVERSE","The program must print `2 2 8`. Type the single name that replaces `/* FILL */`.\n"+J(`class Vote implements Cloneable {
    int n = 2;
    public Vote clone() throws CloneNotSupportedException {
        return (Vote) super.clone();
    }
}
public class Main {
    public static void main(String[] args) throws CloneNotSupportedException {
        Vote x = new Vote();
        Vote y = x;
        Vote z = x.clone();
        /* FILL */.n = 8;
        System.out.println(x.n + " " + y.n + " " + z.n);
    }
}`),"z",["Only the last read must show 8.","Which name has an object to itself?"],"`z` is the only name of the second object, so writing through `z` gives `2 2 8`.",A(614)),
  M("cl-p15","cloneable-contract","hard","REVERSE","`class Ink` calls `super.clone()` inside `public Ink clone()` and declares **no** `throws` clause. What must the method body contain for the file to compile?",[
    ["A `try`-`catch` for `CloneNotSupportedException`","The checked exception must be handled where it can occur."],
    ["Nothing, if `Ink` implements `Cloneable`","The compiler ignores the label and still sees a checked exception.","Believing the label removes the compile-time duty"],
    ["A cast to `Ink` only","The cast does not handle the exception.","Mixing type checks with exception checks"]],["What does `Object.clone` declare?","Catch or declare."],"Without `throws`, the method has to catch it.",A(615))
 ],
 remember:{
  facts:["Assignment copies the reference and makes no object.","`super.clone()` makes one new object of the runtime class and copies every field's value or reference.","No constructor runs during `super.clone()`.","Shallow: inner objects are shared. Deep: each mutable inner object is copied by your code.","`Cloneable` has no methods; `Object.clone` tests it at run time.","`CloneNotSupportedException` is checked.","A copy constructor is ordinary code that builds the class named after `new`."],
  traps:[
   {text:"`clone()` copies the nested objects too",cause:"Reading the word clone as \"copy everything\""},
   {text:"A copy constructor always makes an independent object",cause:"Trusting the name instead of reading the assignments"},
   {text:"A change in the copy can never reach the original",cause:"Not separating a field assignment from a write into a shared object"},
   {text:"A missing `implements Cloneable` is a compilation error",cause:"Mixing the compiler's checks with the run-time test"},
   {text:"The clone of a subclass object is a parent object",cause:"Using the static type to decide the runtime class"},
   {text:"A new list is a deep copy",cause:"Forgetting that a list stores references"}],
  formulas:[
   {tex:"`b = a;`",means:"one object, two names",when:"any reference assignment",breaksWhen:"the type is primitive: then the value itself is copied"},
   {tex:"`super.clone()`",means:"new object, same runtime class, fields copied one by one",when:"the runtime class is `Cloneable`",breaksWhen:"the class lacks the label: `CloneNotSupportedException` is thrown"},
   {tex:"`c.f = f.clone();`",means:"the copy gets its own array or object",when:"`f` is mutable and not `null`",breaksWhen:"`f` holds references: its elements are still shared; or `f` is `null`"},
   {tex:"`new T(old)`",means:"a new `T` built by your constructor",when:"`T` declares that constructor",breaksWhen:"`old` is a subclass object: the result is still a plain `T`"},
   {tex:"`c.f = x;` against `c.f[0] = x;`",means:"move one arrow against write in the object",when:"`c` is a shallow copy",breaksWhen:"the field was already replaced by the clone: then even the index write stays private"}],
  cues:[["output after `clone()`","read the body of `clone()` before `main`"],["array or object field in a clone question","draw one box per `new` or `.clone()`"],["\"Cloning not possible\" style message among the choices","check `implements Cloneable` on the class or a parent"],["subclass calls `super.clone()`","runtime class is preserved; list all inherited fields"],["a constructor taking its own class","mark each assignment: value, arrow or new object"],["a second variable assigned from the first","it is an alias: same box"]],
  selector:[["an alias","a copy","do two names have to show the same changes?"],["a shallow clone","a deep clone","are there mutable inner objects that will be written to?"],["`clone()`","a copy constructor","must the copy keep the runtime class, or are `final` fields to be filled?"],["field assignment","write through the field","is there an index or a dot after the field name?"]],
  examMoves:[["output after cloning","boxes and arrows, then apply writes in order",90,"count objects = `new` plus successful clones"],["adding two results","compute each object's value, then check whether `+` adds numbers or joins text",60,"a `String` on either side means joining"],["copy constructor","mark each assignment as value, arrow or new",75,"aliases show identical lines"],["hierarchy clone","find where `super.clone()` ends, then list fields and who copies them",90,"the class of the result is the class after `new`"]],
  hooks:["Count boxes, not names.","New outside, old inside.","Dot or index after the field: shared write.","The object picks its clone's class."]
 },
 methodCards:[
  {qType:"Output after `clone()`",recipe:"Draw the original; add one outer box; cut an arrow only where `clone()` assigns a new object; apply writes in order."},
  {qType:"Nested object changed through the copy",recipe:"Ask whether the line assigns a field or writes through it."},
  {qType:"List of objects inside a clone",recipe:"Check separately: is the list new, and is each element new?"},
  {qType:"Clone in a subclass",recipe:"Runtime class stays; every field is copied; deep steps apply only to fields their code names."},
  {qType:"Copy constructor",recipe:"Per assignment: number, arrow or new object. Then mark aliases."},
  {qType:"Will cloning fail?",recipe:"Compile: access and exception. Run: is the runtime class `Cloneable`?"}
 ],
 flash:[
  {front:"What does `b = a` create?",back:"No object: only a second reference.",kind:"idea"},
  {front:"What does `super.clone()` copy?",back:"Each field: a primitive value or a reference.",kind:"idea"},
  {front:"Does a constructor run during `super.clone()`?",back:"No.",kind:"idea"},
  {front:"What is a shallow copy?",back:"A new outer object whose reference fields share the same inner objects.",kind:"idea"},
  {front:"What is a deep copy?",back:"A copy that also copies every mutable object it reaches.",kind:"idea"},
  {front:"First move in a clone output question?",back:"Read the body of `clone()` and draw the boxes.",kind:"move"},
  {front:"A choice mentions the failure message. What do you check?",back:"Whether the runtime class or a parent implements `Cloneable`.",kind:"move"},
  {front:"`copy.data[0] = 1` against `copy.data = other`?",back:"The first writes a possibly shared array; the second moves only the copy's arrow.",kind:"move"},
  {front:"When is a missing `Cloneable` noticed?",back:"At run time, inside `Object.clone`.",kind:"idea"},
  {front:"What runtime class does a clone have?",back:"The same as the original.",kind:"idea"},
  {front:"When does a parent's deep `clone()` still share data?",back:"When a subclass adds a mutable field and no code copies it.",kind:"breaks"},
  {front:"When does a new list still share data?",back:"When its elements are mutable objects.",kind:"breaks"},
  {front:"When is a shallow copy harmless?",back:"When the shared objects cannot change, such as `String`.",kind:"breaks"},
  {front:"Can `clone()` reassign a `final` field?",back:"No: it is a compilation error.",kind:"breaks"},
  {front:"What does `new Parent(childObject)` build?",back:"A `Parent`, not the child class.",kind:"idea"}
 ],
 test:[
  T("SA","cl-t1","field-copy","medium",null,"Type the printed line.\n"+J(`class Gauge implements Cloneable {
    int psi = 10;
    public Gauge clone() throws CloneNotSupportedException {
        return (Gauge) super.clone();
    }
}
public class Main {
    public static void main(String[] args) throws CloneNotSupportedException {
        Gauge g = new Gauge();
        Gauge h = g;
        Gauge k = h.clone();
        g.psi += 2;
        k.psi -= 2;
        System.out.println(g.psi + " " + h.psi + " " + k.psi);
    }
}`),"12 12 8",["How many objects exist?","Which names share?"],"`g` and `h` share one object: `12 12 8`.",A(701)),
  T("SA","cl-t2","shallow-shared","medium","FLIP","The inner object is changed through the **original**. Type the printed line.\n"+J(`class Pet {
    int age = 1;
}
class Home implements Cloneable {
    Pet pet = new Pet();
    int rooms = 2;
    public Home clone() throws CloneNotSupportedException {
        return (Home) super.clone();
    }
}
public class Main {
    public static void main(String[] args) throws CloneNotSupportedException {
        Home a = new Home();
        Home b = a.clone();
        a.pet.age = 5;
        a.rooms = 4;
        System.out.println(b.pet.age + " " + b.rooms);
    }
}`),"5 2",["Sharing works both ways.","Which field is a number?"],"The copy sees the pet's change and keeps its own room count: `5 2`.",A(702)),
  M("cl-t3","deep-clone","hard","REVERSE","The program must print `[a] [a, b]`. Which line completes `clone()`?\n"+J(`import java.util.ArrayList;

class Roll implements Cloneable {
    ArrayList<String> names = new ArrayList<>();
    public Roll clone() throws CloneNotSupportedException {
        Roll c = (Roll) super.clone();
        /* FILL */
        return c;
    }
}
public class Main {
    public static void main(String[] args) throws CloneNotSupportedException {
        Roll x = new Roll();
        x.names.add("a");
        Roll y = x.clone();
        y.names.add("b");
        System.out.println(x.names + " " + y.names);
    }
}`),[
    ["`c.names = names;`","The same list stays shared, giving `[a, b] [a, b]`.","Assigning an arrow and calling it a copy"],
    ["`c.names = new ArrayList<>(names);`","A second list with the same texts; the texts cannot change."],
    ["`c.names = new ArrayList<>();`","The copy would start empty, giving `[a] [b]`.","Making a new list without copying its content"]],["Which list must keep one name?","The copy must still contain `a`."],"The copy needs a new list that starts with the old content.",A(703)),
  M("cl-t4","cloneable-contract","medium","BOUNDARY","`class Map1` has a public `clone()` that calls `super.clone()`, declares the exception and lacks `Cloneable`. `main` also declares it and calls `new Map1().clone()` before any print. What does the run show?",[
    ["The exception ends the program before the print","The run-time test fails, and nothing catches the exception."],
    ["A compilation error","Access and the declared exception are in order.","Moving the run-time test to compile time"],
    ["The print, with a `null` object","`clone` does not return `null` here.","Expecting a quiet failure"]],["Is anything wrong for the compiler?","Who handles the exception?"],"It compiles and then ends with `CloneNotSupportedException`.",A(704)),
  T("SA","cl-t5","clone-inherit","hard","BOUNDARY","Type the printed line.\n"+J(`class Wheel implements Cloneable {
    int[] spokes = {8};
    public Wheel clone() throws CloneNotSupportedException {
        Wheel c = (Wheel) super.clone();
        c.spokes = spokes.clone();
        return c;
    }
}
class Gear extends Wheel {
    int[] teeth = {12};
}
public class Main {
    public static void main(String[] args) throws CloneNotSupportedException {
        Gear a = new Gear();
        Wheel w = a.clone();
        Gear b = (Gear) w;
        b.spokes[0]--;
        b.teeth[0]--;
        System.out.println(a.spokes[0] + " " + a.teeth[0] + " " + w.getClass().getSimpleName());
    }
}`),"8 11 Gear",["Which array did the parent copy?","What class is the new object?"],"`spokes` is separate, `teeth` is shared, and the class is `Gear`: `8 11 Gear`.",A(705)),
  T("SA","cl-t6","copy-ctor","medium","FLIP","The copy constructor builds a new inner object. Type the printed line.\n"+J(`class Tune {
    StringBuilder bars;
    Tune(String s) { bars = new StringBuilder(s); }
    Tune(Tune t) { bars = new StringBuilder(t.bars); }
}
public class Main {
    public static void main(String[] args) {
        Tune a = new Tune("do");
        Tune b = new Tune(a);
        Tune c = b;
        c.bars.append("re");
        System.out.println(a.bars + " " + b.bars + " " + c.bars);
    }
}`),"do dore dore",["How many builders exist?","Which two names share a `Tune`?"],"`b` and `c` are one object with its own builder: `do dore dore`.",A(706)),
  T("SA","cl-t7","deep-clone","hard","REP-SHIFT","The copy has its own outer array only. Draw both outer arrays, then type the printed line.\n"+J(`class Table implements Cloneable {
    int[][] rows = { {3}, {4} };
    public Table clone() throws CloneNotSupportedException {
        Table c = (Table) super.clone();
        c.rows = rows.clone();
        return c;
    }
}
public class Main {
    public static void main(String[] args) throws CloneNotSupportedException {
        Table a = new Table();
        Table b = a.clone();
        b.rows[1] = a.rows[0];
        b.rows[1][0] = 9;
        System.out.println(a.rows[0][0] + " " + a.rows[1][0]);
    }
}`),"9 4",["Draw the outer arrays separately.","After the assignment, which row does `b.rows[1]` reach?"],"`b.rows[1]` now reaches the first row of `a`, so the line is `9 4`.",A(707)),
  M("cl-t8","clone-inherit","medium",null,"`class Kite extends Toy`, where `Toy implements Cloneable` and has a public `clone()` that calls `super.clone()`. For `Toy t = new Kite(); Toy u = t.clone();`, which are true?",[
    ["`u.getClass() == t.getClass()` is `true`","The runtime class is preserved."],
    ["`u instanceof Cloneable` is `true`","The label is inherited."],
    ["`u == t` is `true`","A new object is made.","Treating a clone as an alias"]],["Which class is built?","Do subclasses inherit interfaces?"],"A new `Kite`, which is also `Cloneable`.",A(708))
 ],
 checklist:["I can say how many objects a few lines create","I can tell whether a write through a copy reaches the original","I can write a deep `clone()` and name what stays shared","I can predict when `clone()` compiles and when it throws","I can state the runtime class of a clone","I can read a copy constructor field by field"],
 cheat:{
  methods:["Read `clone()` first, then `main`.","One box per `new` or successful clone.","Assignment to a field moves one arrow; a write through it changes the shared object.","Compile checks: access and checked exception. Run check: `Cloneable`.","Copy constructor: judge each assignment."],
  traps:["Shallow is the default.","A new list keeps old elements.","`new Parent(child)` loses the subclass.","A child's new field is not copied by the parent's deep step.","`final` reference fields cannot be replaced in `clone()`."]
 }
});
})();
