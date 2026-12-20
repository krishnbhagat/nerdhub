/* Topic: packages-access (Week 7). All teaching text is [ADDED]; every program is fresh (no past-question code).
 * A program of several files is one block: each file starts with a "// File: path" line. tests/assertions_packages_access.py
 * reads the programs from this file, writes every file into its folder and compiles and runs it on JDK 23.0.1. */
(function(){
function A(){return [].slice.call(arguments).map(function(n){return "Tpackages_access-"+n})}
function J(src){return "```java\n"+src+"\n```"}
function turn(id,n){var s=0;for(var i=0;i<id.length;i++)s+=id.charCodeAt(i);return s%n}
/* choice question: rows are [choice, why, cause]; a row without a cause is correct */
function M(id,concept,diff,twist,stem,rows,hints,explain,asserts){
  var key=[],notes={},o={id:id,concept:concept,diff:diff,stem:stem,hints:hints,explain:explain,tag:"[ADDED]"};
  /* stored order is a fixed rotation of the written order, so the stored keys are spread over the letters */
  var n=turn(id,rows.length);rows=rows.slice(n).concat(rows.slice(0,n));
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
function TABLE(title,head,rows){return {kind:"table",title:title,head:head,items:rows.map(function(r){return {id:r[0],cells:r.slice(1)}})}}

/* package boundary pictures: packages are outlines, classes are boxes inside them; "on" marks the class in play */
function R(cls,x,y,w,h){return '<rect class="'+cls+'" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="2"/>'}
function X(cls,x,y,t){return '<text class="'+cls+'" x="'+x+'" y="'+y+'">'+t+'</text>'}
function PIC(pkgs,boxes,alt,anchors,H){
  var s="";
  pkgs.forEach(function(p){s+=R("vs-lane",p[1],p[2],p[3],p[4])+X("vs-lab",p[1]+7,p[2]+13,"package "+p[0])});
  boxes.forEach(function(b){
    s+=R((b.kind||"vs-obj")+(b.on?" on":""),b.x,b.y,148,22+b.lines.length*15+4)+X("vs-t",b.x+7,b.y+15,b.name);
    b.lines.forEach(function(l,i){s+=X("vs-sub",b.x+7,b.y+31+i*15,l)});
  });
  return {kind:"svg",svg:s,W:360,H:H,alt:alt,anchors:anchors||{}};
}

/* ================= programs ================= */
var PASSES=`// File: cinema/Pass.java
package cinema;

public class Pass {
    public String show() { return "film at 7"; }
}
// File: rail/Pass.java
package rail;

public class Pass {
    public String show() { return "train at 9"; }
}
// File: Main.java
public class Main {
    public static void main(String[] args) {
        cinema.Pass a = new cinema.Pass();
        rail.Pass b = new rail.Pass();
        System.out.println(a.show());
        System.out.println(b.show());
        System.out.println(a.getClass().getName());
    }
}`;
var ONEIMPORT=`// File: cinema/Pass.java
package cinema;

public class Pass {
    public String show() { return "film at 7"; }
}
// File: rail/Pass.java
package rail;

public class Pass {
    public String show() { return "train at 9"; }
}
// File: Main.java
import cinema.Pass;

public class Main {
    public static void main(String[] args) {
        Pass a = new Pass();
        rail.Pass b = new rail.Pass();
        System.out.println(a.show() + ", " + b.show());
    }
}`;
var SEARCH=`// File: cinema/Pass.java
package cinema;

public class Pass {
    public String show() { return "film at 7"; }
}
// File: cinema/Screen.java
package cinema;

public class Screen {
    public String show() { return "screen 2"; }
}
// File: rail/Pass.java
package rail;

public class Pass {
    public String show() { return "train at 9"; }
}
// File: Main.java
import cinema.*;
import rail.Pass;

public class Main {
    public static void main(String[] args) {
        Screen s = new Screen();
        Pass p = new Pass();
        System.out.println(s.show());
        System.out.println(p.show());
    }
}`;
var HOME=`// File: rail/Pass.java
package rail;

public class Pass {
    public String show() { return "train at 9"; }
}
// File: desk/Pass.java
package desk;

public class Pass {
    public String show() { return "desk visitor"; }
}
// File: desk/Main.java
package desk;

import rail.*;

public class Main {
    public static void main(String[] args) {
        System.out.println(new Pass().show());
        System.out.println(new rail.Pass().show());
    }
}`;

var LOCKER=`// File: bank/Locker.java
package bank;

public class Locker {
    private int pin;
    String tag;
    protected int floor;
    public String owner;

    public Locker(int pin, String tag, int floor, String owner) {
        this.pin = pin;
        this.tag = tag;
        this.floor = floor;
        this.owner = owner;
    }

    public boolean samePin(Locker other) {
        return pin == other.pin;
    }
}
// File: bank/Clerk.java
package bank;

public class Clerk {
    public String read(Locker k) {
        return k.tag + " / " + k.floor + " / " + k.owner;
    }
}
// File: Main.java
import bank.Clerk;
import bank.Locker;

public class Main {
    public static void main(String[] args) {
        Locker a = new Locker(41, "L1", 2, "Ira");
        Locker b = new Locker(41, "L2", 3, "Om");
        System.out.println(a.samePin(b));
        System.out.println(new Clerk().read(b));
    }
}`;
var OUTSIDE=LOCKER.replace(`        System.out.println(a.samePin(b));
        System.out.println(new Clerk().read(b));`,`        System.out.println(b.owner); // LINE 1
        System.out.println(b.floor); // LINE 2
        System.out.println(b.tag);   // LINE 3
        System.out.println(b.pin);   // LINE 4`).replace("import bank.Clerk;\n","");
var MIXER=`// File: studio/Mixer.java
package studio;

public class Mixer {
    public String set(int level) { return "number"; }
    String set(String preset) { return "preset"; }
    public String set(Object any) { return "anything"; }
}
// File: Main.java
import studio.Mixer;

public class Main {
    public static void main(String[] args) {
        Mixer m = new Mixer();
        System.out.println(m.set(4));
        System.out.println(m.set("loud"));
    }
}`;
var HIDDEN=`// File: lab/Recipe.java
package lab;

class Recipe {
    public int grams = 5;
}
// File: lab/Shelf.java
package lab;

public class Shelf {
    public int peek() { return new Recipe().grams; }
}
// File: Main.java
import lab.Shelf;

public class Main {
    public static void main(String[] args) {
        System.out.println(new Shelf().peek());
    }
}`;

var ROSE=`// File: garden/Plant.java
package garden;

public class Plant {
    protected int height = 10;
    protected String water() { return "water " + height; }
}
// File: yard/Rose.java
package yard;

import garden.Plant;

public class Rose extends Plant {
    public String care() {
        height = height + 5;
        return water() + ", " + this.water() + ", " + super.water();
    }
    public String help(Rose other) {
        return other.water();
    }
}
// File: Main.java
import yard.Rose;

public class Main {
    public static void main(String[] args) {
        Rose r = new Rose();
        System.out.println(r.care());
        System.out.println(r.help(new Rose()));
    }
}`;
var FOURREFS=`// File: garden/Plant.java
package garden;

public class Plant {
    protected String water() { return "water"; }
}
// File: yard/Rose.java
package yard;

import garden.Plant;

public class Rose extends Plant {
    public void check(Plant p, Rose r, Climber c, Tulip t) {
        p.water(); // LINE 1
        r.water(); // LINE 2
        c.water(); // LINE 3
        t.water(); // LINE 4
    }
}
// File: yard/Climber.java
package yard;

public class Climber extends Rose { }
// File: yard/Tulip.java
package yard;

import garden.Plant;

public class Tulip extends Plant { }
// File: Main.java
public class Main {
    public static void main(String[] args) { }
}`;
var VISITOR=`// File: garden/Plant.java
package garden;

public class Plant {
    protected String water() { return "plant watered"; }
}
// File: garden/Keeper.java
package garden;

import yard.Rose;

public class Keeper {
    public String visit() { return new Rose().water(); }
}
// File: yard/Rose.java
package yard;

import garden.Plant;

public class Rose extends Plant { }
// File: Main.java
import garden.Keeper;

public class Main {
    public static void main(String[] args) {
        System.out.println(new Keeper().visit());
    }
}`;

var PARCEL=`// File: post/Parcel.java
package post;

public class Parcel {
    public String kind() { return "parcel"; }
    protected int weigh() { return 2; }
    private String seal() { return "wax"; }
    public String slip() { return kind() + " " + weigh() + " " + seal(); }
}
// File: depot/Crate.java
package depot;

import post.Parcel;

public class Crate extends Parcel {
    @Override
    public String kind() { return "crate"; }
    @Override
    public int weigh() { return 30; }
    public String seal() { return "tape"; }
}
// File: Main.java
import depot.Crate;
import post.Parcel;

public class Main {
    public static void main(String[] args) {
        Parcel p = new Crate();
        Crate c = (Crate) p;
        System.out.println(p.kind());
        System.out.println(p.slip());
        System.out.println(c.weigh() + " " + c.seal());
    }
}`;
var TURNSTILE=`// File: metro/Beeps.java
package metro;

public interface Beeps { String beep(); }
// File: metro/Turnstile.java
package metro;

public class Turnstile implements Beeps {
    public String beep() { return "beep"; }
    public String count() { return "7 riders"; }
    String reset() { return "reset"; }
}
// File: Main.java
import metro.Beeps;
import metro.Turnstile;

public class Main {
    public static void main(String[] args) {
        Beeps b = new Turnstile();
        System.out.println(b.beep());                  // LINE 1
        System.out.println(b.count());                 // LINE 2
        System.out.println(((Turnstile) b).count());   // LINE 3
        System.out.println(((Turnstile) b).reset());   // LINE 4
    }
}`;
var CALLERS=`// File: bank/Vault.java
package bank;

public class Vault { public int gold = 3; }
// File: bank/Guard.java
package bank;

public class Guard { public int look() { return new Vault().gold; } }
// File: town/SafeVault.java
package town;

public class SafeVault extends bank.Vault { public int own() { return this.gold; } }
// File: town/Tourist.java
package town;

public class Tourist { public int peek() { return new bank.Vault().gold; } }`;
var STAMP=`// File: post/Stamp.java
package post;

public class Stamp {
    String ink() { return "blue"; }
    public String press() { return ink(); }
}
// File: depot/RedStamp.java
package depot;

import post.Stamp;

public class RedStamp extends Stamp {
    public String ink() { return "red"; }
}
// File: Main.java
import depot.RedStamp;
import post.Stamp;

public class Main {
    public static void main(String[] args) {
        Stamp s = new RedStamp();
        System.out.println(s.press());
        System.out.println(new RedStamp().ink());
    }
}`;

/* ================= players ================= */
var P_NAMES=(function(){
  var head=["Step","javac looks at","Match for the name"];
  function pic(on){
    return PIC([["cinema",8,6,166,132],["rail",186,6,166,132]],
      [{x:16,y:26,name:"class Pass",lines:["film at 7"],on:on==="cp"},{x:16,y:78,name:"class Screen",lines:["screen 2"],on:on==="cs"},{x:194,y:26,name:"class Pass",lines:["train at 9"],on:on==="rp"},
       {x:106,y:150,kind:"vs-frame",name:"Main.java",lines:["import cinema.*;","import rail.Pass;"],on:on==="m"}],
      "Packages cinema (classes Pass and Screen) and rail (class Pass); Main.java imports cinema.* and rail.Pass.",{},214);
  }
  function strip(n){return TABLE("Search record",head,[["s1","`Screen`: single-name imports","only `rail.Pass`, no match"],["s2","`Screen`: own package","no `Screen` there"],["s3","`Screen`: `*` imports","`cinema.Screen` found"],["s4","`Pass`: single-name imports","`rail.Pass` found, stop"]].slice(0,n))}
  return {t:"player",title:"Where javac finds a short name",frames:[
    {canvas:pic("m"),active:[],metrics:MT("Short name","`Screen`","Step","start","Chosen class","none yet"),caption:"`Main` writes the short name `Screen`. The compiler must turn it into one full name.",sync:strip(0)},
    {canvas:pic("m"),active:["s1"],metrics:MT("Short name","`Screen`","Step","1","Chosen class","none yet"),caption:"First it reads the imports that name one class. `rail.Pass` is not a `Screen`.",sync:strip(1)},
    {canvas:pic("m"),active:["s2"],metrics:MT("Short name","`Screen`","Step","2","Chosen class","none yet"),caption:"Next it looks in the file's own package. `Main` has no `Screen` there.",sync:strip(2)},
    {canvas:pic("cs"),active:["s3"],metrics:MT("Short name","`Screen`","Step","3","Chosen class","`cinema.Screen`"),caption:"Last come the `*` imports. `cinema.*` supplies `Screen`.",sync:strip(3),asserts:A(103)},
    {canvas:pic("rp"),active:["s4"],metrics:MT("Short name","`Pass`","Step","1","Chosen class","`rail.Pass`"),caption:"For `Pass`, the single-name import answers at once. The `Pass` inside `cinema.*` is never asked.",sync:strip(4),asserts:A(103)}
  ]};
})();
var P_MATRIX=(function(){
  var rows=[["private",[1,0,0,0]],["no modifier",[1,1,0,0]],["protected",[1,1,1,0]],["public",[1,1,1,1]]];
  function mark(v){return v?"✓ may use it":"✗ rejected"}
  return {t:"player",title:"One field, four callers, four levels",frames:rows.map(function(r,i){
    var mod=r[0],v=r[1],n=v[0]+v[1]+v[2]+v[3];
    return {canvas:PIC([["bank",8,6,166,138],["town",186,6,166,138]],
      [{x:16,y:26,name:"Vault",lines:[mod==="no modifier"?"int gold;":mod+" int gold;",mark(v[0])],on:!!v[0]},{x:16,y:84,name:"Guard",lines:["same package",mark(v[1])],on:!!v[1]},
       {x:194,y:26,name:"SafeVault",lines:["extends Vault",mark(v[2])],on:!!v[2]},{x:194,y:84,name:"Tourist",lines:["unrelated",mark(v[3])],on:!!v[3]}],
      "With "+mod+": Vault "+mark(v[0])+", Guard "+mark(v[1])+", SafeVault "+mark(v[2])+", Tourist "+mark(v[3])+".",{},152),
      active:["m"+i],metrics:MT("Written","`"+mod+"`","Classes allowed",n+" of 4","Leaves the package",v[2]||v[3]?"yes":"no"),
      caption:["`private` stops at the class that declares the field.","No modifier opens the field to the whole package `bank`, and nothing outside it.","`protected` adds subclasses in other packages, using the field of their own objects.","`public` opens the field to every class that can see `Vault`."][i],
      sync:TABLE("Access table so far",["Level","Same class","Same package","Subclass outside","Other outside"],rows.slice(0,i+1).map(function(x,k){return ["m"+k,"`"+x[0]+"`"].concat(x[1].map(function(y){return y?"yes":"no"}))})),
      asserts:A(121)};
  })};
})();
var P_PROTECTED=(function(){
  var calls=[
    ["c1","`Rose`","`super.water()`","compiles","rose",["Rose","super.water()"],"Inside `Rose`, `super.water()` reaches the protected method of the object's own parent part."],
    ["c2","`Rose`","`other.water()`, `Rose other`","compiles","rose",["Rose","other.water()"],"Another object is fine when its written type is `Rose` or a subclass of `Rose`."],
    ["c3","`Rose`","`p.water()`, `Plant p`","error","rose",["Rose","p.water()"],"Through a `Plant` variable the object might be any plant, so `Rose` is refused."],
    ["c4","`Visitor` (`yard`)","`new Rose().water()`","error","vis",["Visitor","rose.water()"],"`Visitor` is no subclass of `Plant`. A `Rose` variable does not help it."],
    ["c5","`Keeper` (`garden`)","`new Rose().water()`","compiles","keep",["Keeper","rose.water()"],"`Keeper` shares the package of `Plant`, where `water()` is declared, so it is allowed."]];
  function pic(who,text){
    return PIC([["garden",8,6,166,138],["yard",186,6,166,138]],
      [{x:16,y:26,name:"Plant",lines:["protected water()"]},{x:16,y:84,name:"Keeper",lines:["same package"],on:who==="keep"},
       {x:194,y:26,name:"Rose",lines:["extends Plant"],on:who==="rose"},{x:194,y:84,name:"Visitor",lines:["unrelated"],on:who==="vis"}],
      "Package garden holds Plant and Keeper; package yard holds Rose (extends Plant) and Visitor. Calling class: "+text+".",{},152);
  }
  return {t:"player",title:"Who may call a protected method?",frames:calls.map(function(c,i){
    return {canvas:pic(c[4],c[5][0]),active:[c[0]],metrics:MT("Calling class",c[5][0],"Written call","`"+c[5][1]+"`","Verdict",c[3]),caption:c[6],
      sync:TABLE("Verdicts so far",["Class","Call","Result"],calls.slice(0,i+1).map(function(x){return [x[0],x[1],x[2],x[3]]})),asserts:A(141)};
  })};
})();
var P_STATIC=(function(){
  var heap=[["o1","Crate",{}]];
  var P=["in Parcel",{kind:"public",weigh:"protected",seal:"private"}],C=["in Crate",{kind:"public",weigh:"public",seal:"public"}];
  var one=[["main",{p:"->o1"},{p:"Parcel"}],P,C],two=[["main",{p:"->o1",c:"->o1"},{p:"Parcel",c:"Crate"}],P,C];
  function strip(a,b){return PAIRS("Two questions for one call",[["q1","Compiler: may `Main` use it?",a],["q2","JVM: which body runs?",b]])}
  return {t:"player",title:"The variable decides access, the object decides the body",frames:[
    {canvas:SH(one,heap),active:["main.p","o1"],actionEdge:{from:"main.p",to:"o1",label:"Parcel view of a Crate"},metrics:MT("Static type","`Parcel`","Runtime class","`Crate`","Call","none yet"),caption:"`p` is written as `Parcel`. The object is a `Crate`, which made `weigh` `public`.",sync:strip("not asked","not asked")},
    {canvas:SH(one,heap),active:["in Parcel.kind","q1"],actionEdge:{from:"main.p",to:"in Parcel.kind",label:"check in Parcel"},metrics:MT("Checked in","`Parcel`","Level found","`public`","Call","`p.kind()`"),caption:"For `p.kind()` the compiler reads the `Parcel` declaration. It is `public`, so the call is allowed.",sync:strip("yes","not yet"),asserts:A(161)},
    {canvas:SH(one,heap),active:["in Crate.kind","q2"],actionEdge:{from:"o1",to:"in Crate.kind",label:"run time: Crate body"},metrics:MT("Runtime class","`Crate`","Body run","`Crate.kind`","Printed","`crate`"),caption:"At run time the object decides, so the `Crate` body runs.",sync:strip("yes","`Crate.kind`"),asserts:A(161)},
    {canvas:SH(one,heap),active:["in Parcel.weigh","q1"],actionEdge:{from:"main.p",to:"in Parcel.weigh",label:"check in Parcel"},metrics:MT("Checked in","`Parcel`","Level found","`protected`","Verdict","error"),caption:"`p.weigh()` is judged by `Parcel`: protected, and `Main` is no subclass. The public `Crate` version cannot help.",sync:strip("no","never runs"),asserts:A(162)},
    {canvas:SH(two,heap),active:["main.c","in Crate.weigh","q1","q2"],actionEdge:{from:"main.c",to:"in Crate.weigh",label:"check in Crate"},metrics:MT("Checked in","`Crate`","Level found","`public`","Printed","`30`"),caption:"After the cast, `c` has static type `Crate`. There `weigh()` is `public`, so the same object now answers.",sync:strip("yes","`Crate.weigh`"),asserts:A(161)}
  ]};
})();

/* ================= topic ================= */
APP.registerTopic("packages-access",{
 name:"Packages and Access Modifiers",
 tagline:"Every name has an address, and every member has a door.",
 story:"A big program has many classes, and two of them may share a short name. **Packages** give each class a full address. **Access modifiers** then say which code may use each member. The compiler checks both, using only what is **written**: the package lines, the imports, the modifiers and the types of variables.",
 mindmap:{center:"May this line use that name?",branches:[
  {t:"Names",kids:["package line","import","full name"]},
  {t:"Levels",kids:["private","no modifier","protected","public"]},
  {t:"Callers",kids:["same class","same package","subclass","outsider"]},
  {t:"Protected rule",kids:["own type or lower","super"]},
  {t:"Types",kids:["variable decides access","object decides body"]}]},
 connect:[
  ["packages","access levels","the package line decides who counts as a neighbour"],
  ["access levels","protected","protected is package access plus a narrow door for subclasses"],
  ["protected","static type","the written type of the variable decides whether that door opens"],
  ["static type","overriding","a child may widen a method, and only child-typed variables see the wider level"],
  ["imports","access levels","an import shortens a name and grants no permission"]],
 roadmap:[["Packages, imports and full names","pa-packages"],["The four access levels","pa-levels"],["Protected across packages","pa-protected"],["The static type and access","pa-static"]],
 prereqs:["r-run","r-class"],
 prereqCheck:[
  M("pa-pre-1","import-rules","easy",null,"A program has one line that `javac` rejects. What does the program print when you try to run it?",[
    ["Nothing: it never starts","A rejected file gives no class file, so there is nothing to run."],
    ["The lines before the bad one","The whole compile fails before anything runs.","Mixing compile time and run time"],
    ["Every line except the bad one","Java never skips a line.","Mixing compile time and run time"]],["Which tool reads the source first?","Can `java` start without a class file?"],"A compilation error means no run at all.",A(181)),
  T("TF","pa-pre-2","subclass-access","easy",null,"In `class Cub extends Bear`, the class `Cub` is the subclass of `Bear`.","True",["Which name follows `extends`?","The parent is the superclass."],"The class that writes `extends` is the child, the subclass.",A(182)),
  M("pa-pre-3","static-type-access","easy",null,"`class Pet { String call() { return \"pet\"; } }` `class Cat extends Pet { String call() { return \"cat\"; } }` What does `Pet p = new Cat(); System.out.print(p.call());` print?",[
    ["`cat`","The object is a `Cat`, so its body runs."],
    ["`pet`","The variable type does not pick the body.","Reading only the left side"],
    ["Nothing, it does not compile","A parent variable may hold a child object.","Rejecting a legal upcast"]],["Which class follows `new`?","Overriding is decided while the program runs."],"The runtime class picks the overriding body.",A(183))
 ],
 concepts:{
  "pkg-names":{name:"Package and class names",sub:"package-names",ease:2,repair:"Treat the package as the family name of a class. `rail.Pass` and `cinema.Pass` are two unrelated classes that only share a short name. When a line writes the short name, ask which full name the compiler can attach to it."},
  "import-rules":{name:"Import rules",sub:"package-names",ease:2,repair:"An import is a note that lets you write a short name. It copies nothing and gives no permission. An import that names one class beats the file's own package, and the own package beats a `*` import."},
  "access-matrix":{name:"The four access levels",sub:"access-specifiers",ease:2,repair:"Order the levels from closed to open: `private`, no modifier, `protected`, `public`. Each step adds one more group of callers. For any question, first name the class that writes the line, then check which group it belongs to."},
  "subclass-access":{name:"What a subclass can use",sub:"access-specifiers",ease:2,repair:"A subclass in another package gets only the `public` and `protected` members of its parent. Members with no modifier stay inside the parent's package, and `private` members stay inside the parent class. Being a child changes nothing for those two."},
  "protected-nonsub":{name:"`protected` from outside",sub:"access-specifiers",ease:3,repair:"A `protected` member is not public to people who use a subclass. In another package, only code written inside a subclass may use it, and only on its own kind of object. A class that merely creates the object is refused."},
  "static-type-access":{name:"Static type decides access",sub:"access-specifiers",ease:3,repair:"Read the type written beside the variable and open that class. The modifier written there decides whether the line compiles. The object's real class matters only afterwards, when the program picks which body to run."}
 },
 sections:[
 /* ---------------- 1 ---------------- */
 {id:"pa-packages",title:"Packages, imports and full names",studying:"how a class gets a full name and how a file refers to it",why:"questions show two classes with one short name and ask which lines compile",plain:"Two classes may share a short name if they live in different packages.",concepts:["pkg-names","import-rules"],needs:["r-run"],
  invariant:"A class is identified by its **full name**, package plus short name; an `import` only lets one file write the short form.",
  levers:["Delete the import lines","Import two classes with the same short name","Swap a one-class import for a `*` import","Move the using file into one of the packages"],
  terms:[["package","a named group of classes, declared by `package ...;` as the first statement of a file"],["fully qualified name","the package name, a dot, then the class name, such as `rail.Pass`"],["simple name","the class name alone, such as `Pass`"],["import","a line above the classes that lets the file use a simple name"]],
  diagnostic:M("pa-pk-d","pkg-names","easy",null,"A file with no `import` lines wants to create a `public` class `Drum` that lives in package `music`. Which line compiles?",[
    ["`music.Drum d = new music.Drum();`","The full name needs no import."],
    ["`Drum d = new Drum();`","Without an import the compiler does not know this short name.","Assuming every package is searched"],
    ["`Drum d = new music.Drum();`","The new object is named correctly, but the variable type is still an unknown short name.","Fixing only one side"]],["How many places write the class name?","Each written name must be known on its own."],"Every mention of the class needs either an import or the full name.",A(101)),
  core:[
   {t:"p",text:"A cinema app has a class called `Pass`. A railway app also has a class called `Pass`. One day you join the two apps. Which `Pass` does `new Pass()` mean?"},
   {t:"p",text:"Think of two people called Meera in one college. The first name is not enough, so you add the family name. For classes, the **package** plays that part. The analogy stops here: Java never guesses from context which one you meant."},
   {t:"p",text:"**Why this works.** Each source file may start with a `package` line. From then on, the class's real name includes the package. Two real names differ, so both classes can exist in one program. By convention the file sits in a folder with the same name as the package, and `javac -d` writes the `.class` files into matching folders."},
   {t:"co",kind:"def",title:"Full name and simple name",text:"With `package rail;` at the top, `class Pass` has the **fully qualified name** `rail.Pass`. Its **simple name** is `Pass`. A file with no `package` line puts its classes in the **unnamed package**, which no named package can import from. [assert:Tpackages_access-110]"},
   {t:"p",text:"Below are three files. The line `// File:` shows where each one is saved."},
   {t:"code",lang:"java",title:"Two classes called Pass",src:PASSES,lines:[[2,"the first `Pass` is `cinema.Pass`"],[8,"the second `Pass` is `rail.Pass`"],[16,"full names, so no import is needed"],[20,"prints `cinema.Pass`, the full name [assert:Tpackages_access-102]"]]},
   {t:"p",text:"Writing full names everywhere is tiring. An **import** is a line above the classes that says: when this file writes the short name, it means that full name. A **single-class import** names one class (`import rail.Pass;`). A **`*` import** offers every class of one package (`import rail.*;`). Neither one copies any code."},
   {t:"p",text:"When a file writes a short name, the compiler searches in a fixed order. Step through it."},
   {t:"code",lang:"java",title:"Screen and Pass",src:SEARCH,lines:[[20,"offers every class of `cinema`, only when nothing nearer matches"],[21,"claims the short name `Pass` for `rail.Pass`"],[25,"prints through `cinema.Screen`, giving `screen 2` [assert:Tpackages_access-103]"],[26,"is `rail.Pass`, giving `train at 9` [assert:Tpackages_access-103]"]]},
   P_NAMES,
   {t:"table",title:"Search order for a simple name",head:["Order","Where the compiler looks","If two match there"],rows:[["1","this file's own declarations and single-class imports","two single-class imports of one name are rejected"],["2","other classes of the file's own package","not possible: names are unique in a package"],["3","`*` imports, including the automatic `java.lang`","the name is **ambiguous** when you use it"]]},
   {t:"ex",level:"foundation",title:"One import, one full name",problem:"The program must use both passes. One is imported. What does it print?",code:ONEIMPORT,lang:"java",asked:"The printed line.",idea:"An import settles the short name once. The other class must be written in full.",steps:["`import cinema.Pass;` makes `Pass` mean `cinema.Pass` in `Main`.","`a` is therefore a `cinema.Pass`.","`b` is written as `rail.Pass`, a full name, so no import is involved.","The two `show()` texts are joined with a comma."],answer:"`film at 7, train at 9`",mistake:"Adding `import rail.Pass;` too. Two single-class imports cannot claim one short name.",asserts:A(104)},
   {t:"whatIf",base:"In the `Pass` program with one import, `Pass` means `cinema.Pass` and `rail.Pass` is written in full.",twists:[
    {change:"A second line `import rail.Pass;` is added under the first.",predict:"Does it compile?",answer:"It does not compile.",why:"The two single-class imports collide on the simple name `Pass`. `javac` rejects the second import line, and it also calls the later use of `Pass` ambiguous.",asserts:A(105)},
    {change:"The import becomes `import cinema.*;` and a line `import rail.*;` is added.",predict:"Which line is now rejected?",answer:"The line that uses the short name `Pass` does not compile.",why:"Two `*` imports may both be written. The clash is reported only where the simple name is used, as ambiguous.",asserts:A(106)},
    {change:"The import line is deleted and `a` is declared as `cinema.Pass a = new cinema.Pass();`.",predict:"What happens?",answer:"It compiles and prints the same line, `film at 7, train at 9`.",why:"Both classes are now written in full, so no short name needs to be searched.",asserts:A(107)}
   ]},
   {t:"ex",level:"exam",title:"Your own package against a star",problem:"`desk.Main` imports `rail.*`. Both `desk` and `rail` have a `Pass`. What prints?",code:HOME,lang:"java",asked:"Two lines.",idea:"The file's own package is searched before any `*` import.",steps:["`Main` is in package `desk`, as its first line says.","`new Pass()` looks for a single-class import: there is none.","Next comes the own package, and `desk.Pass` exists. The search stops.","`new rail.Pass()` is a full name, so it needs no search."],answer:"`desk visitor`, then `train at 9`",mistake:"Reporting an ambiguity. The star import never competes with the own package.",asserts:A(108)},
   {t:"contrast",title:"One name or a whole shelf",asserts:A(112),lang:"java",left:{label:"Single-class import",body:"Claims one short name firmly.",code:"import cinema.Pass;\nimport rail.*;"},right:{label:"Two star imports",body:"Offers two shelves, with no preference.",code:"import cinema.*;\nimport rail.*;"},diff:"Whether one line names the class itself.",rule:"With a single-class import, `Pass` is settled. With two stars only, using `Pass` is ambiguous."},
   {t:"yourMove",title:"Both passes in one file",asserts:A(111),id:"pa-ym-names",state:{code:"import cinema.Pass;\n// the file also needs rail.Pass",lang:"java"},prompt:"`Pass` already means `cinema.Pass`. Which declaration creates the railway one?",choices:["`rail.Pass r = new rail.Pass();`","`Pass r = new rail.Pass();`","`rail.Pass r = new Pass();`"],key:0,why:["Both mentions carry the full name, so nothing collides.","The variable type `Pass` is `cinema.Pass`, and a `rail.Pass` object cannot be stored in it.","`new Pass()` builds a `cinema.Pass`, which cannot be stored in a `rail.Pass` variable."]},
   {t:"co",kind:"breaks",title:"When this breaks",text:"\"A star import brings in everything below that name\" is **false**. `import farm.*;` offers the classes of package `farm` only. A package `farm.tools` is a separate package, so a class `farm.tools.Rake` still needs its own import or its full name. [assert:Tpackages_access-109]"}
  ],
  deep:[
   {t:"table",title:"Facts about imports",head:["Statement","True or false","Reason"],rows:[["`java.lang.String` needs an import","false","`java.lang` is imported automatically"],["a class in the same package needs an import","false","its simple name is already found"],["an import makes a hidden class usable","false","access is checked separately"],["a full name works without any import","true","nothing has to be searched"]]},
   {t:"p",text:"**Why an import grants nothing.** The compiler first turns a simple name into a full name, and only then asks whether this file may use that class or member. The second question has its own rules, which come next."}
  ],
  remember:["A full name is package plus class name.","An import only shortens a name inside one file.","Order: single-class import, own package, `*` import.","Two single-class imports of one simple name are rejected; two stars fail only when the name is used."],
  teachBack:{prompt:"Why can two classes called `Pass` live in one program, and how does one file use both?",model:"Their full names differ. The file imports at most one of them by name and writes the full name for the other, or writes both in full."},
  quiz:[
   M("pa-pk-q1","pkg-names","easy",null,"A file begins with `package shop.billing;` and declares `public class Slip`. What is the fully qualified name of the class?",[
    ["`shop.billing.Slip`","Package name, a dot, class name."],
    ["`billing.Slip`","The package name is the whole `shop.billing`.","Cutting the package name short"],
    ["`Slip`","That is only the simple name.","Mixing the two kinds of name"]],["Read the whole `package` line.","Add the class name after it."],"The package line is part of the class's name.",A(201)),
   M("pa-pk-q2","import-rules","medium","BOUNDARY","Packages `red` and `blue` each declare a `public class Pen`. A file has `import red.*;` and `import blue.*;` and **never** mentions `Pen`. It uses only classes that are unique. What happens?",[
    ["It compiles","An ambiguity is reported only where the shared name is used."],
    ["Compilation error on the second import","Two star imports are always allowed.","Reporting a clash that is never used"],
    ["Compilation error on both imports","Neither line is wrong by itself.","Reporting a clash that is never used"]],["Does any line ask which `Pen`?","A star import claims nothing by itself."],"A clash between star imports matters only when the name is used.",A(202)),
   M("pa-pk-q3","import-rules","medium","FLIP","The same two packages are imported as `import red.Pen;` and `import blue.*;`. What does the name `Pen` mean in this file?",[
    ["`red.Pen`","The single-class import wins over a star."],
    ["`blue.Pen`","A later star does not override a named import.","Thinking the last import wins"],
    ["It is ambiguous","Only two sources of equal strength clash.","Treating both imports as equal"]],["Which import names the class itself?","Strength matters, not order."],"A single-class import is stronger than a `*` import.",A(203)),
   T("TF","pa-pk-q4","import-rules","easy",null,"A file must write `import java.lang.Math;` before it can call `Math.abs(-3)`.","False",["Which package is imported automatically?","Where does `Math` live?"],"Every file already sees `java.lang`.",A(204))
  ]},
 /* ---------------- 2 ---------------- */
 {id:"pa-levels",title:"The four access levels",studying:"which classes may use a field, method or class",why:"the commonest question lists four methods and asks which callers can reach each",plain:"Each member carries a rule about who may mention it.",concepts:["access-matrix"],needs:["r-class"],
  invariant:"Access is decided from **where the line is written**: its class and its package, compared with the class that declares the member.",
  levers:["Change the modifier of the member","Move the calling class to another package","Make the caller a subclass","Add a wider overload beside a hidden one"],
  terms:[["access modifier","the word `public`, `protected` or `private` written before a member"],["package-private","the level you get with no modifier, also called default access"],["member","a field or method declared inside a class"],["top-level class","a class that is not declared inside another class"]],
  diagnostic:M("pa-lv-d","access-matrix","easy",null,"A field is written as `int stock;`, with no modifier, in class `Depot` of package `store`. Which code may read it?",[
    ["Any class in package `store`","No modifier means the whole package, and no further."],
    ["Only `Depot` itself","That is `private`.","Reading no modifier as `private`"],
    ["Any class anywhere","That is `public`.","Reading no modifier as `public`"]],["No word does not mean no rule.","Think of the package."],"No modifier gives package access.",A(211)),
  core:[
   {t:"p",text:"A bank `Locker` stores a secret `pin`, a shelf `tag`, a `floor` number and an `owner` name. The pin is nobody's business. The tag is for bank staff. The owner's name may be printed anywhere. How does one class say all of that?"},
   {t:"p",text:"Picture four doors in a building: your own room, your office floor, the family branch offices, and the street. Each wider door admits everyone from the narrower one. The picture stops at the family door, which has an extra condition that the next section explains."},
   {t:"p",text:"**Why have levels at all?** Whatever other code can touch, you can no longer change freely. A narrow level keeps the freedom to rewrite a class without breaking others. The compiler enforces this, so a forbidden line never runs."},
   {t:"table",title:"The access table",asserts:A(121),head:["Written","Same class","Same package","Subclass in another package","Other class in another package"],rows:[["`private`","yes","no","no","no"],["(no modifier)","yes","yes","no","no"],["`protected`","yes","yes","yes, with a condition","no"],["`public`","yes","yes","yes","yes"]]},
   {t:"co",kind:"def",title:"The four levels",text:"From closed to open: **`private`**, **package-private** (no modifier written), **`protected`**, **`public`**. `protected` includes everything package-private allows."},
   {t:"code",lang:"java",title:"Four callers of one field",src:CALLERS,lines:[[4,"the field to watch; each step of the picture changes the word in front of `int` [assert:Tpackages_access-121]"],[8,"a neighbour in package `bank`"],[12,"a subclass in package `town`, reading its own field"],[16,"an unrelated class in package `town`"]]},
   P_MATRIX,
   {t:"code",lang:"java",title:"A locker and its clerk",src:LOCKER,lines:[[5,"only code inside `Locker` may name `pin`"],[6,"no modifier: the package `bank`"],[7,"package `bank`, plus subclasses elsewhere"],[8,"everyone"],[18,"reads the `pin` of **another** locker, which is legal inside `Locker`"],[26,"`Clerk` is in `bank`, so three of the four fields are open to it"]]},
   {t:"ex",level:"foundation",title:"Private belongs to the class",problem:"`samePin` reads `other.pin`, a private field of a different object. What does the program print?",code:LOCKER,lang:"java",asked:"Two lines.",idea:"`private` is a limit on the **class** that writes the line, not on the object.",steps:["`a.samePin(b)` runs code written inside `Locker`.","Inside `Locker`, `other.pin` is legal for any `Locker` object.","Both pins are 41, so the first line is `true`.","`Clerk` shares the package, so it may read `tag`, `floor` and `owner` of `b`."],answer:"`true`, then `L2 / 3 / Om`",mistake:"Thinking one object can never see another object's private field.",asserts:A(122)},
   {t:"handTrace",title:"Four reads from outside",asserts:A(123),prompt:"`Main` is outside package `bank` and does not extend `Locker`. Type `CE` or `ok` for each read.",cols:["Line in Main","Outcome"],given:[["b.owner","ok"],["b.floor","CE"],["b.tag","CE"],["b.pin","CE"]],blanks:[[0,1],[1,1],[2,1],[3,1]],key:["ok","CE","CE","CE"]},
   {t:"ex",level:"exam",title:"Which lines are rejected",problem:"Which of the marked lines stop compilation?",code:OUTSIDE,lang:"java",asked:"The line numbers with errors.",idea:"Name the caller first, then read one row of the table per field.",steps:["The caller is `Main`: another package, no `extends`. Only the last column of the table applies.","`owner` is `public`: allowed.","`floor` is `protected`, and `Main` is not a subclass: rejected.","`tag` has no modifier and `Main` is outside `bank`: rejected.","`pin` is `private`: rejected."],answer:"`LINE 2`, `LINE 3` and `LINE 4`",mistake:"Allowing the `protected` field because it sounds more open than no modifier. For an unrelated outsider, both are closed.",asserts:A(123)},
   {t:"whatIf",base:"`Main` is outside `bank`, and only `b.owner` is accepted.",twists:[
    {change:"The four reads move into a new method of `Clerk`, inside package `bank`.",predict:"Which lines are still rejected?",answer:"Only the `pin` line does not compile.",why:"`Clerk` is a package neighbour, so only `private` still blocks it.",asserts:A(124)},
    {change:"The reads move into a method of `Locker` itself.",predict:"How many errors remain?",answer:"None: all four compile.",why:"Inside the declaring class every level is open.",asserts:A(125)},
    {change:"`tag` is changed to `public String tag;` and `Main` stays outside.",predict:"Which lines are rejected now?",answer:"The `floor` and `pin` lines do not compile.",why:"Only the modifier of `tag` changed, so only its line is repaired.",asserts:A(126)}
   ]},
   {t:"contrast",title:"No modifier against protected",asserts:A(130),lang:"java",left:{label:"No modifier",body:"A subclass in another package gets **nothing**.",code:"int floor;"},right:{label:"protected",body:"A subclass in another package may use it on its own objects.",code:"protected int floor;"},diff:"The single word `protected`.",rule:"The two differ only for subclasses outside the package. Inside the package they behave the same."},
   {t:"co",kind:"breaks",title:"When this breaks",text:"\"I called it with a `String`, so the `String` method ran, so I have access to it\" can be **false**. The compiler first throws away every method it may not use, then chooses the best remaining one. A hidden overload can silently lose to a wider visible one."},
   {t:"ex",level:"tricky",title:"The overload that is not there",problem:"`Mixer` has three `set` methods. The one taking a `String` has no modifier. What does `Main` print?",code:MIXER,lang:"java",asked:"Two lines.",idea:"Overload choice looks only at methods the caller may use.",steps:["`m.set(4)` fits the public `int` method: `number`.","For `m.set(\"loud\")`, the `String` method is package-private in `studio`, and `Main` is outside.","It is removed from the list of candidates.","The public `Object` method still accepts a `String`, so it runs."],answer:"`number`, then `anything`",mistake:"Predicting a compilation error, or `preset`. The call is legal because another method accepts the value.",asserts:A(127)}
  ],
  deep:[
   {t:"p",text:"**Classes have levels too.** A top-level class may be `public` or have no modifier. It may not be `private` or `protected`. A `public` class must sit in a file with its own name. A class with no modifier can be used only inside its package."},
   {t:"code",lang:"java",title:"A class kept inside its package",src:HIDDEN,lines:[[4,"no modifier: only package `lab` may write `Recipe`"],[11,"allowed, because `Shelf` is also in `lab`"],[18,"prints `5`: `Main` reaches the value only through the public `Shelf` [assert:Tpackages_access-128]"]]},
   {t:"co",kind:"warn",title:"A public member of a hidden class",text:"`grams` is `public`, yet `Main` cannot write `new lab.Recipe().grams`. The class name is checked first. [assert:Tpackages_access-129]"}
  ],
  remember:["Order: `private`, no modifier, `protected`, `public`.","`private` is per class: one object may read another object's private field there.","No modifier and `protected` differ only for subclasses outside the package.","Overload choice ignores methods the caller may not use.","A top-level class is `public` or package-private."],
  teachBack:{prompt:"A class calls `x.f(\"a\")` and it compiles. Why is that no proof that it can access the method `f(String)`?",model:"The compiler drops methods the caller may not use and picks from the rest. Another visible method, such as `f(Object)`, may have accepted the string."},
  quiz:[
   M("pa-lv-q1","access-matrix","easy",null,"Which two groups can use a `protected` method **without any condition**?",[
    ["The declaring class, and other classes of its package","Both use it freely."],
    ["All subclasses, and all classes that create the subclass","Creating a subclass object gives no right.","Reading `protected` as public to users"],
    ["Only subclasses","Package neighbours also have it.","Forgetting the package part"]],["`protected` contains package access.","Which door needs a condition?"],"Same class and same package are unconditional.",A(212)),
   M("pa-lv-q2","access-matrix","medium","REP-SHIFT","One row of this table is wrong for a member written with **no modifier**.\n\n| Row | Caller | Table says |\n|---|---|---|\n| 1 | declaring class | allowed |\n| 2 | another class, same package | allowed |\n| 3 | subclass, another package | allowed |\nWhich row?",[
    ["Row 3","A subclass outside the package gets no package-private members."],
    ["Row 2","Package neighbours are exactly who it is for.","Reading no modifier as `private`"],
    ["Row 1","A class can always use its own members.","Reading no modifier as `private`"]],["What does `extends` add at this level?","The level is named after the package."],"Inheritance does not open package access.",A(213)),
   T("SA","pa-lv-q3","access-matrix","medium","REVERSE","Type the single modifier word that lets a class in the same package **and** a subclass in another package use a method, while unrelated classes elsewhere may not.","protected",["`public` is too wide.","No word is too narrow."],"`protected` is the only level with exactly that set.",A(214)),
   T("TF","pa-lv-q4","access-matrix","medium",null,"Inside class `Coin`, the line `return other.weight;` is rejected when `weight` is `private` and `other` is a different `Coin`.","False",["Whose code is it?","Is the limit about objects or classes?"],"`private` is checked by class, so the line is legal.",A(215))
  ]},
 /* ---------------- 3 ---------------- */
 {id:"pa-protected",title:"Protected across packages",studying:"when a subclass, or anyone else, may use a protected member from another package",why:"which-line-fails questions are built from this rule",plain:"Being a child is not enough: the line must be written in the child and aimed at the child's own kind.",concepts:["subclass-access","protected-nonsub"],needs:["r-class"],
  invariant:"Outside the declaring package, a `protected` instance member is usable only **inside a subclass `S`**, through `super`, `this`, or a reference whose written type is `S` or lower.",
  levers:["Move the line into a class that is not a subclass","Change the written type of the reference to the parent","Use a sibling subclass as the reference","Move the calling class into the declaring package"],
  terms:[["declaring class","the class whose body contains the member's declaration"],["qualifier","the expression before the dot, such as `other` in `other.water()`"],["sibling","two classes with the same parent, neither extending the other"],["`super.m()`","call the parent's version of `m` on the current object"]],
  diagnostic:M("pa-pr-d","protected-nonsub","medium",null,"`Plant` in package `garden` has `protected void water()`. `Rose` in package `yard` extends it. In an unrelated class of package `yard`, is `new Rose().water();` accepted?",[
    ["No","The calling class is not a subclass, so the object's class does not help."],
    ["Yes, because the object is a `Rose`","The rule looks at the class that writes the line.","Reading `protected` as public to a subclass's users"],
    ["Yes, because both classes are in `yard`","`water()` is declared in `garden`, so `yard` is not the declaring package.","Taking the subclass's package for the declaring package"]],["Where is `water()` declared?","Where is the line written?"],"Neither door is open: wrong package and not a subclass.",A(221)),
  core:[
   {t:"p",text:"`Plant`, in package `garden`, offers a `protected` method `water()`. A team in package `yard` writes `Rose extends Plant`. Inside `Rose`, which of these may call the method, and may a visitor to the yard call it too?"},
   {t:"p",text:"Think of a family recipe. A daughter may cook it in her own kitchen. She may not walk into her cousin's kitchen and cook there, and a guest who visits her may not either. The picture stops here: Java judges the **written type** of a variable, not who really owns the kitchen."},
   {t:"p",text:"**Why the condition?** `protected` exists so that a child class can build on its parent. If `Rose` could use the method on **any** `Plant`, then by declaring a subclass anyone could reach into every plant, including unrelated kinds such as a `Tulip`. So Java asks for proof that the object is one of the child's own."},
   {t:"co",kind:"def",title:"The protected rule",text:"For code in class `S`, in a different package from the declaring class: the line `q.m()` is legal only if `S` is a subclass of the declaring class **and** the written type of `q` is `S` or a subclass of `S`. `super.m()` and a plain `m()` inside `S` are legal too."},
   {t:"code",lang:"java",title:"Rose uses what it inherits",src:ROSE,lines:[[6,"declared `protected` in `garden`"],[15,"a protected field of this object can be changed"],[16,"three ways to reach the same method on the current object"],[19,"`other` is written as `Rose`, so this is allowed"]]},
   {t:"ex",level:"foundation",title:"Three spellings, one method",problem:"What do `care()` and `help(...)` print?",code:ROSE,lang:"java",asked:"Two lines.",idea:"All the calls are inside `Rose` on `Rose` objects, so all are legal; then trace the field.",steps:["`new Rose()` starts with `height` equal to 10.","`care()` adds 5 to this object's `height`, giving 15.","`water()`, `this.water()` and `super.water()` all run the only version, in `Plant`.","`help(new Rose())` asks a **fresh** rose, whose `height` is still 10."],answer:"`water 15, water 15, water 15`, then `water 10`",mistake:"Carrying the 15 over to the second object.",asserts:A(142)},
   P_PROTECTED,
   {t:"ex",level:"exam",title:"Four references, inside Rose",problem:"`Climber` extends `Rose`. `Tulip` extends `Plant`. Which marked lines are rejected?",code:FOURREFS,lang:"java",asked:"The line numbers with errors.",idea:"For each qualifier, ask whether its written type is `Rose` or lower.",steps:["The code is written in `Rose`, in package `yard`; `water()` is declared in `garden`.","`p` is a `Plant`: higher than `Rose`, so rejected.","`r` is a `Rose`: allowed.","`c` is a `Climber`, below `Rose`: allowed.","`t` is a `Tulip`, a sibling and not below `Rose`: rejected."],answer:"`LINE 1` and `LINE 4`",mistake:"Allowing the sibling because it is also a subclass of `Plant`.",asserts:A(143)},
   {t:"whatIf",base:"Inside `Rose`, the `Plant` and `Tulip` references are rejected; the `Rose` and `Climber` references are accepted.",twists:[
    {change:"The same four lines are written inside `Climber` instead.",predict:"Which lines are rejected now?",answer:"The `Plant`, `Rose` and `Tulip` lines do not compile; only the `Climber` line is accepted.",why:"The bar is now `Climber` or lower, and a `Rose` is higher than that.",asserts:A(144)},
    {change:"`Rose.java` is moved to package `garden` (and the other files import it from there).",predict:"Which lines are rejected?",answer:"None: all four compile.",why:"`Rose` now shares the declaring package, so ordinary package access applies and no condition remains.",asserts:A(145)},
    {change:"`Rose` gets its own method `protected String water() { return \"rose\"; }`, and the `Plant` line stays.",predict:"Is the `Plant` line accepted now?",answer:"It still does not compile.",why:"The compiler looks up `water()` in `Plant`, the written type of `p`. The child's version changes nothing there.",asserts:A(146)}
   ]},
   {t:"ex",level:"tricky",title:"A neighbour of the parent",problem:"`Keeper` is in `garden`. `Rose` is in `yard` and declares nothing. Does `Keeper` compile, and what prints?",code:VISITOR,lang:"java",asked:"The output.",idea:"The relevant package is the one where the method is **declared**.",steps:["`new Rose().water()` names a method that `Rose` only inherits.","The declaration is in `Plant`, package `garden`.","`Keeper` is also in `garden`, so package access applies.","The call is legal and runs the `Plant` body."],answer:"`plant watered`",mistake:"Rejecting the call because the object's class lives in another package.",asserts:A(147)},
   {t:"contrast",title:"Same call, different reference",asserts:A(151),lang:"java",left:{label:"Own type",body:"Written inside `Rose`: accepted.",code:"String f(Rose x) { return x.water(); }"},right:{label:"Parent type",body:"Written inside `Rose`: rejected.",code:"String f(Plant x) { return x.water(); }"},diff:"The written type of the parameter.",rule:"Outside the package, the qualifier must be the writing class or lower."},
   {t:"yourMove",title:"Make the line legal",asserts:A(150),id:"pa-ym-prot",state:{code:"// inside class Rose, package yard\nString copy(Plant p) {\n    return p.water(); // rejected\n}",lang:"java"},prompt:"Which change makes the method compile?",choices:["Declare the parameter as `Rose p`.","Mark `copy` as `public`.","Import `garden.Plant` a second time."],key:0,why:["The qualifier is now of the writing class's own type, which the rule allows.","The level of `copy` says who may call `copy`. It does not change what `copy` may use.","An import only shortens names and grants no access."]},
   {t:"co",kind:"breaks",title:"When this breaks",text:"\"The qualifier must be my own type\" is a rule for **instance** members. For a `protected static` method, any subclass may write `Plant.kind()`, because there is no object whose kind could matter. [assert:Tpackages_access-148]"}
  ],
  deep:[
   {t:"table",title:"Where is the line written?",head:["Calling code","Reference","Verdict"],rows:[["subclass, other package","`super`, `this`, own type or lower","allowed"],["subclass, other package","parent type or sibling type","rejected"],["other class, other package","any type","rejected"],["any class of the declaring package","any type","allowed"]]},
   {t:"p",text:"**Constructors.** A `protected` constructor may be run from a subclass elsewhere as `super(...)`, but `new Plant()` in that subclass is rejected. [assert:Tpackages_access-149]"},
   {t:"p",text:"**Proof habit.** `javac` reports every bad line in one pass here, but test yourself line by line: name the writing class, name the declaring class, then read the qualifier's type."}
  ],
  remember:["Inside the declaring package, `protected` behaves like package access.","Outside, the line must be inside a subclass.","The qualifier must be that subclass or lower; `super.m()` is also fine.","A non-subclass is refused even through a subclass variable."],
  teachBack:{prompt:"Why may `Rose` not call `water()` on a variable of type `Tulip`, although both extend `Plant`?",model:"The rule needs the qualifier to be `Rose` or lower. A `Tulip` is never a `Rose`, so `Rose` gets no right over it."},
  quiz:[
   M("pa-pr-q1","subclass-access","easy",null,"`Kite` in package `park` extends `Toy` from package `shop`. Which members of `Toy` may `Kite` use on its own objects?",[
    ["`public` ones","Open to everyone."],
    ["`protected` ones","Open to subclasses on their own kind."],
    ["Package-private ones","These stay inside `shop`.","Thinking inheritance opens package access"],
    ["`private` ones","These stay inside `Toy`.","Thinking inheritance opens private access"]],["Which two levels cross a package?","Pick two."],"Only `public` and `protected` reach a subclass in another package.",A(222)),
   M("pa-pr-q2","protected-nonsub","medium","FLIP",'`Toy` (package `shop`) has `protected void fold()`. `Kite extends Toy` in package `park`. A class `Child` in `park`, which extends nothing, has `Kite k = new Kite(); k.fold();`. Which single change makes that line compile?',[
    ["`Kite` declares its own `protected void fold()`","The declaring class is now in `park`, the same package as `Child`."],
    ["`Child` imports `shop.Toy`","An import grants no access.","Treating an import as permission"],
    ["The variable becomes `Toy k = new Kite();`","The method is then looked up in `Toy`, still protected.","Choosing a wider variable type"]],["Which package must `Child` share?","Where could `fold()` be declared?"],"An override in `park` moves the declaring package to `park`.",A(223)),
   M("pa-pr-q3","subclass-access","medium","BOUNDARY","`Stunt` extends `Kite`, which extends `Toy` from another package, where `fold()` is `protected`. Written inside `Kite`, which calls are accepted?",[
    ["`Stunt s` then `s.fold()`","`Stunt` is below `Kite`."],
    ["`Kite k` then `k.fold()`","Own type."],
    ["`Toy t` then `t.fold()`","`Toy` is above `Kite`.","Allowing a parent-type reference"]],["Draw the three classes in a column.","Keep only references at or below the writing class."],"The writing class and everything under it qualify.",A(224)),
   T("TF","pa-pr-q4","protected-nonsub","easy",null,"A class in another package that extends nothing may call a `protected` method, as long as it created the object itself.","False",["Does creating an object change the writing class?","Only subclasses have the extra door."],"Creation gives no right.",A(225))
  ]},
 /* ---------------- 4 ---------------- */
 {id:"pa-static",title:"The static type and access",studying:"how access is checked when a parent variable holds a child object",why:"a child may open a method wider than its parent, and questions test which view wins",plain:"The compiler asks the variable's class for permission; the program asks the object for the body.",concepts:["static-type-access"],needs:["r-class"],
  invariant:"Whether a line compiles is decided by the member found in the **static type**; the object's class only chooses which overriding body runs.",
  levers:["Change the variable's written type to the child","Add a cast to the child","Make the child's override `public`","Give the child a method matching a private parent method"],
  terms:[["static type","the type written for a variable or expression; the compiler uses it"],["runtime class","the class used with `new`; the object keeps it"],["override","a child method with the same signature that replaces an inherited method at run time"],["widening","an override that uses a more open access level than the parent"]],
  diagnostic:M("pa-st-d","static-type-access","medium",null,"A parent method is `protected`. The child overrides it as `public`. From an unrelated class in a third package, `Parent p = new Child(); p.m();` is",[
    ["rejected","The compiler judges `m` as declared in `Parent`."],
    ["accepted, because the object is a `Child`","Objects are not known to the access check.","Judging access by the object"],
    ["accepted, then failing at run time","Access errors are found by `javac`.","Moving the check to run time"]],["Which type is written beside `p`?","What level does `m` have there?"],"The static type `Parent` offers only the protected version.",A(231)),
  core:[
   {t:"p",text:"A `Parcel` from package `post` keeps `weigh()` `protected`. A `Crate` from package `depot` extends it and makes `weigh()` `public`. In `Main`, one variable written as `Parcel` and one written as `Crate` point at the **same** crate. Which of them may ask for the weight?"},
   {t:"p",text:"Think of one building with two entrances. The front entrance lets visitors into more rooms than the side entrance. The building is the same; the entrance you use decides what you may ask for. Here the entrance is the type written on the variable."},
   {t:"p",text:"**Why not look at the object?** The compiler works before the program runs, so it cannot know which object a variable will hold. It can only promise safety from what is written. After that promise, the running program picks the most specific body for the actual object."},
   {t:"co",kind:"def",title:"Two questions, in order",text:"**1. Compile time:** does the static type declare or inherit this member, and may this line use it at that level? **2. Run time:** for an overridable method, which body does the object's class supply?"},
   {t:"code",lang:"java",title:"Parcel and Crate",src:PARCEL,lines:[[5,"`public` in the parent"],[6,"`protected` in the parent"],[7,"`private`: only `Parcel` can name it"],[8,"a public method of `Parcel` that uses all three"],[19,"widened to `public`, which an override may do"],[20,"a new method: the private `seal` was never inherited"]]},
   {t:"ex",level:"foundation",title:"Same object, two views",problem:"What does the program print?",code:PARCEL,lang:"java",asked:"Three lines.",idea:"Check access through the written type, then run the object's bodies.",steps:["`p.kind()` is public in `Parcel`; the object is a `Crate`, so it gives `crate`.","`p.slip()` is public and not overridden, so the `Parcel` body runs on the crate.","Inside it, `kind()` and `weigh()` are overridden: `crate` and `30`.","`seal()` is private in `Parcel`, so the parent's own method is used: `wax`.","`c` is a `Crate`, whose `weigh()` and `seal()` are public: `30 tape`."],answer:"`crate`, then `crate 30 wax`, then `30 tape`",mistake:"Writing `tape` in the second line. A private method is never replaced by a child method.",asserts:A(162,163)},
   P_STATIC,
   {t:"handTrace",title:"Compile or not",asserts:A(170),prompt:"`Main` is in neither `post` nor `depot`. `p` is written as `Parcel`, `c` as `Crate`. Type `CE` or `ok`.",cols:["Call","Outcome"],given:[["p.kind()","ok"],["p.weigh()","CE"],["c.weigh()","ok"],["p.seal()","CE"],["c.seal()","ok"]],blanks:[[0,1],[1,1],[2,1],[3,1],[4,1]],key:["ok","CE","ok","CE","ok"]},
   {t:"ex",level:"exam",title:"Which view is refused",problem:"`b` is written as the interface `Beeps`. Which marked lines are rejected?",code:TURNSTILE,lang:"java",asked:"The line numbers with errors.",idea:"For each line, find the type written in front of the dot. Does it declare the method, and may `Main` use it there?",steps:["`b.beep()`: `Beeps` declares it, and this interface method is public: accepted.","`b.count()`: `Beeps` declares no `count`, so the line is rejected, although the object has one.","`((Turnstile) b).count()`: the cast opens `Turnstile`, where `count` is `public`: accepted.","`((Turnstile) b).reset()`: the cast finds `reset`, but it has no modifier and `Main` is outside `metro`: rejected."],answer:"`LINE 2` and `LINE 4`",mistake:"Thinking a cast opens every method. It changes which class is read; the access level written there still applies.",asserts:A(164)},
   {t:"whatIf",base:"`Main` is outside package `metro`. `LINE 1` and `LINE 3` are accepted; `LINE 2` and `LINE 4` are not.",twists:[
    {change:"`Beeps` also declares `String count();`",predict:"What happens to `LINE 2`?",answer:"It compiles and prints `7 riders`.",why:"The written type now declares the method.",asserts:A(165)},
    {change:"`reset()` in `Turnstile` is written `public`.",predict:"What does `LINE 4` print?",answer:"It prints `reset`.",why:"The cast already finds the method, and now `Main` may use it.",asserts:A(166)},
    {change:"The word `public` is removed from `beep()` in `Turnstile`.",predict:"What happens?",answer:"`Turnstile` does not compile.",why:"A method that implements an interface method may not be narrower than `public`.",asserts:A(167)}
   ]},
   {t:"contrast",title:"Which entrance",asserts:A(171),lang:"java",left:{label:"Parent view",body:"Rejected from `Main`.",code:"Parcel x = new Crate();\nx.weigh();"},right:{label:"Child view",body:"Accepted from `Main`.",code:"Crate x = new Crate();\nx.weigh();"},diff:"The type written before the variable name.",rule:"The object is identical; permission comes from the static type."},
   {t:"co",kind:"breaks",title:"When this breaks",text:"\"The object's class picks the body\" fails for a **package-private** method redeclared in another package. The child cannot see the parent's method, so it does not override it. The parent's own code keeps calling the parent's version."},
   {t:"ex",level:"tricky",title:"A method that was never overridden",problem:"`RedStamp` declares a public `ink()`. The parent's `ink()` has no modifier. What prints?",code:STAMP,lang:"java",asked:"Two lines.",idea:"First decide whether the child overrides at all.",steps:["`Stamp.ink()` is package-private in `post`; `RedStamp` is in `depot`.","So `RedStamp.ink()` is a separate new method.","`s.press()` runs in `Stamp` and calls `Stamp`'s `ink()`: `blue`.","`new RedStamp().ink()` is a call on the static type `RedStamp`: `red`."],answer:"`blue`, then `red`",mistake:"Expecting `red` twice. Adding `@Override` to the child method would make `javac` reject it.",asserts:A(168,169)}
  ],
  deep:[
   {t:"table",title:"Parent level and what the child may write",asserts:A(172),head:["Parent method","Child may declare","Is it an override?"],rows:[["`public`","`public` only","yes"],["`protected`","`protected` or `public`","yes"],["no modifier, same package","anything but `private`","yes"],["no modifier, other package","any level","no, a new method"],["`private`","any level","no, a new method"]]},
   {t:"p",text:"**Why narrowing is banned.** Code holding a parent variable was promised that the method is usable. A child that closed it would break that promise at run time, so the compiler refuses the child class."}
  ],
  remember:["The static type decides whether a call compiles.","The runtime class decides which override runs.","An override may widen access, never narrow it.","A private or hidden package-private parent method is not overridden."],
  teachBack:{prompt:"A parent variable holds a child object whose method is `public`. Why can the call still be rejected?",model:"The compiler checks the method as declared in the static type. If it is `private` or `protected` there and this class may not use it, the line fails before any object exists."},
  quiz:[
   M("pa-st-q1","static-type-access","easy",null,"Which type does `javac` use to decide whether `x.m()` is permitted?",[
    ["The written type of `x`","Access is a compile-time question."],
    ["The class used with `new`","That class is used at run time to pick a body.","Judging access by the object"],
    ["The class containing `main`","The calling class matters, but the member is looked up in the type of `x`.","Looking in the wrong class"]],["When is the check made?","What is known at that time?"],"The member is looked up in the static type.",A(232)),
   M("pa-st-q2","static-type-access","medium","REVERSE","The child class `Bike` overrides `String ride()` of `Cycle`. `Cycle` declares it `protected`. Which child headers compile?",[
    ["`protected String ride()`","The same level is allowed."],
    ["`public String ride()`","Widening is allowed."],
    ["`String ride()`","No modifier is narrower than `protected`.","Thinking an override may narrow"],
    ["`private String ride()`","Narrower again.","Thinking an override may narrow"]],["Order the four levels.","The child may go up, not down."],"An override keeps or widens the level.",A(233)),
   T("SA","pa-st-q3","static-type-access","hard","FLIP","Type the exact output.\n"+J(`public class Main {
    static class Cycle {
        private String bell() { return "ting"; }
        String ring() { return bell(); }
    }
    static class Bike extends Cycle {
        String bell() { return "honk"; }
    }
    public static void main(String[] args) {
        System.out.println(new Bike().ring());
    }
}`),"ting",["Is `bell` inherited by `Bike`?","Whose code calls `bell()`?"],"A private method is not overridden, so the parent's code calls its own `bell`.",A(234))
  ]}
 ],
 practice:[
  /* beginner */
  M("pa-pc-1","import-rules","easy",null,"Package `zoo` has a `public class Owl`. Package `zoo.night` has a `public class Bat`. A file writes only `import zoo.*;`. Which declarations compile?",[
    ["`Owl o = new Owl();`","`Owl` is in `zoo`."],
    ["`zoo.night.Bat b = new zoo.night.Bat();`","The full name needs no import."],
    ["`Bat b = new Bat();`","`zoo.night` is a separate package.","Thinking a star covers sub-packages"]],["List the classes of package `zoo` only.","A full name always works."],"A star import covers one package, not the packages whose names begin the same way.",A(301)),
  M("pa-pc-2","pkg-names","easy","REP-SHIFT","The classes are compiled with `javac -d out`. A class has the full name `art.paint.Brush`. Where is its class file?",[
    ["`out/art/paint/Brush.class`","Each part of the package becomes a folder."],
    ["`out/art.paint.Brush.class`","The dots become folder separators.","Keeping dots in the file name"],
    ["`out/Brush.class`","The package folders are part of the path.","Ignoring the package on disk"]],["Folders mirror the package.","Count the parts before the class name."],"`javac -d` builds one folder per part of the package name.",A(302)),
  /* intermediate */
  M("pa-pc-3","import-rules","medium","REVERSE","Packages `tea` and `coffee` each have a `public class Cup` whose `toString` returns the package name. `System.out.println(new Cup());` must print `coffee`. Which import headers achieve it?",[
    ["`import coffee.Cup;` and `import tea.*;`","The single-class import wins."],
    ["`import coffee.*;` and nothing for `tea`","Only one `Cup` is offered."],
    ["`import coffee.*;` and `import tea.*;`","Using `Cup` is then ambiguous.","Preferring the first star"],
    ["`import tea.Cup;` and `import coffee.*;`","The single-class import chooses `tea`.","Thinking the later import wins"]],["Which kind of import is stronger?","Two stars offer two equal choices."],"Name the wanted class directly, or offer only its package.",A(303)),
  M("pa-pc-4","pkg-names","medium","BOUNDARY","`Main` is in package `home` and imports `away.Lamp`. Package `home` also has a class `Lamp`. In `Main`, `new Lamp()` builds a",[
    ["`away.Lamp`","A single-class import is stronger than the file's own package."],
    ["`home.Lamp`","The import names this simple name, so it takes it over.","Thinking the own package always wins"],
    ["nothing: the name is ambiguous","The two sources have different strength.","Treating all sources as equal"]],["Compare with the case of a star import.","Which line names the class itself?"],"Only a star import loses to the own package.",A(304)),
  M("pa-pc-5","import-rules","medium",null,"Package `kit` has `class Glue` with no modifier. A file in package `home` writes `import kit.Glue;`. What happens?",[
    ["Compilation error: `Glue` cannot be used outside `kit`","An import cannot open a package-private class."],
    ["It compiles, and `Glue` can be used","The class is hidden whatever the file imports.","Treating an import as permission"],
    ["It compiles, and fails only when run","The compiler checks access.","Moving the check to run time"]],["What level does `Glue` have?","What does an import grant?"],"The class is package-private, so the import itself is rejected.",A(305)),
  /* advanced */
  M("pa-pc-6","access-matrix","hard","FLIP","Package `gym` has `public class Rack` with these methods: `void a()`, `protected void b()`, `public void c()`. A class `Coach` is moved from package `home` **into** `gym`. It extends nothing. Which calls on a `Rack` can it now make?",[
    ["`a()`","Package access applies to a neighbour."],
    ["`b()`","`protected` includes the whole package."],
    ["`c()`","Open to all."],
    ["None except `c()`","That was true only before the move.","Keeping the old package's verdict"]],["Which door does a neighbour use?","What does `protected` include?"],"Inside the declaring package, only `private` is closed.",A(306)),
  M("pa-pc-7","protected-nonsub","hard","REVERSE","`Tool` (package `shed`) has `protected void oil()`. `Saw extends Tool` is in package `shop`, and `Bench` in `shop` extends nothing. `Bench` must end up calling the body of `oil()` on a `Saw`. Which addition works?",[
    ["`Saw` adds `public void service() { oil(); }` and `Bench` calls `service()`","The protected call is written inside the subclass, and the new method is open."],
    ["`Bench` writes `((Tool) new Saw()).oil()`","The cast keeps the method protected and `Bench` is still no subclass.","Hoping a cast grants access"],
    ["`Bench` imports `shed.Tool` and writes `new Saw().oil()`","An import grants nothing.","Treating an import as permission"]],["Which class is allowed to write `oil()`?","Offer it through a door `Bench` may use."],"A subclass can publish a protected action through a public method of its own.",A(307)),
  /* exam level */
  M("pa-pc-8","static-type-access","hard","REP-SHIFT","One row of this table is wrong. `Base` has `protected void run()`; `Sub` (another package) overrides it as `public`. The caller is an unrelated class in a third package.\n\n| Row | Variable written as | Object | Table says `v.run()` compiles |\n|---|---|---|---|\n| 1 | `Base` | `Base` | no |\n| 2 | `Base` | `Sub` | yes |\n| 3 | `Sub` | `Sub` | yes |\nWhich row?",[
    ["Row 2","The variable is a `Base`, where `run` is protected."],
    ["Row 1","This is correctly refused.","Reading `protected` as public"],
    ["Row 3","`Sub` declares it `public`.","Judging by the parent's level for every variable"]],["Cover the object column.","Read only the variable's type."],"Access follows the variable's written type, whatever the object is.",A(308)),
  T("SA","pa-pc-9","static-type-access","hard","BOUNDARY","Type the exact output.\n"+J(`// File: office/Desk.java
package office;

public class Desk {
    public String owner() { return "shared"; }
    public String card() { return "Desk of " + owner(); }
}
// File: home/Corner.java
package home;

import office.Desk;

public class Corner extends Desk {
    @Override
    public String owner() { return "Tara"; }
}
// File: Main.java
import home.Corner;
import office.Desk;

public class Main {
    public static void main(String[] args) {
        Desk d = new Corner();
        System.out.println(d.card());
    }
}`),"Desk of Tara",["Which class declares `card`?","`owner()` is public, so is it overridden across packages?"],"A public method is overridden even across packages, so the parent's `card` gets the child's `owner`.",A(309))
 ],
 remember:{
  facts:["A class's full name is its package plus its simple name.","An import shortens a name and never grants access.","Levels from closed to open: `private`, no modifier, `protected`, `public`.","No modifier means the declaring package only.","Outside the package, `protected` works only inside a subclass, on its own type or lower, or through `super`.","The static type decides whether a member may be used; the runtime class decides which override runs."],
  traps:[{text:"Wrong: \"`protected` means public to anyone who uses a subclass\". Right: only subclass code may use it from outside.",cause:"Judging by the object instead of the writing class"},
   {text:"Wrong: \"a subclass inherits access to package-private members\". Right: not across packages.",cause:"Thinking `extends` opens every door"},
   {text:"Wrong: \"no modifier means `public`\". Right: it means the package.",cause:"Reading a missing word as no rule"},
   {text:"Wrong: \"the child made it public, so a parent variable can call it\". Right: the parent's level decides.",cause:"Judging access by the object"},
   {text:"Wrong: \"the call compiled, so the matching overload is accessible\". Right: a wider visible overload may have taken it.",cause:"Forgetting that hidden methods leave the candidate list"},
   {text:"Wrong: \"`import a.*` also imports `a.b`\". Right: `a.b` is a different package.",cause:"Reading package names as folders that include each other"}],
  formulas:[
   {tex:"`private` < none < `protected` < `public`",means:"each level admits everyone the previous one admits",when:"any member",breaksWhen:"you read `protected` as open to all outsiders: outside the package it needs a subclass and a suitable reference"},
   {tex:"outside: `q.m()` in `S` needs `q` of type `S` or lower",means:"the protected rule for instance members",when:"the writing class is in another package than the declaring class",breaksWhen:"the member is `static`: any subclass may use it, whatever the qualifier"},
   {tex:"check: static type; body: runtime class",means:"compile-time permission, then run-time choice",when:"overridable methods",breaksWhen:"the parent method is `private`, or package-private and the child is elsewhere: no override"},
   {tex:"override level >= parent level",means:"an override may widen access only",when:"a child method that replaces a parent method",breaksWhen:"the parent method is invisible to the child: the child method is new and may use any level"},
   {tex:"single-class import > own package > `*` import",means:"which class a simple name means",when:"several classes share a simple name",breaksWhen:"two `*` imports are the only sources: using the name is ambiguous"}
  ],
  cues:[["\"which methods can class B / class C access\"","Write B's and C's package and `extends` beside them, then read one table row per method."],["`extends` across packages with `LINE` markers","Cross out package-private and private; check the reference type for protected."],["a call from a class that only creates the object","It is not a subclass: only `public` (or same package as the declaring class)."],["`Parent p = new Child()` and a call","Open `Parent` for the modifier."],["two classes with one name","Look for full names or one single-class import."]],
  selector:[["judging by the object's class","any compile-or-not question","Start from the line's class and the static type."],["the plain four-column table","the caller is a subclass using a parent-type or sibling reference","Apply the protected reference rule."],["adding a second import","two classes share a simple name","Write one of them in full."]],
  examMoves:[["Which methods can each class access","Caller's package, then caller's parent, then each modifier",60,"`private` never appears in an answer"],["Which lines fail","Mark writing class, declaring class, static type; judge each line alone",90,"`public` lines always survive"],["Fill the block with clashing names","Reject any short name with no import",60,"Variable type and `new` both need a known name"]],
  hooks:["Package lines first: they decide who is a neighbour.","`protected`: my family's thing, on my own branch only.","The variable asks permission; the object does the work."]
 },
 methodCards:[
  {qType:"Which methods can class X access",recipe:"Write X's package and parent. Same package: all but `private`. Subclass elsewhere: `public` and `protected`. Otherwise `public`."},
  {qType:"Which lines give compilation errors",recipe:"For each line: static type of the qualifier, modifier found there, writing class; for `protected` outside, check subclass and reference type."},
  {qType:"Which code block compiles and prints",recipe:"Every class name needs a full name or an import; then check each called method is accessible; then read `toString`."},
  {qType:"Output with a parent variable",recipe:"First confirm the call is allowed through the static type, then run the object's override."}
 ],
 flash:[
  {front:"Fully qualified name",back:"Package name, a dot, the class name.",kind:"idea"},
  {front:"What does an `import` do?",back:"Lets one file write a simple name. No copying, no permission.",kind:"idea"},
  {front:"Two single-class imports with one simple name",back:"Compilation error.",kind:"move"},
  {front:"Two `*` imports offering one name",back:"Fine until the name is used; then ambiguous.",kind:"breaks"},
  {front:"Own package against a `*` import",back:"Own package wins.",kind:"move"},
  {front:"Single-class import against own package",back:"The import wins.",kind:"breaks"},
  {front:"Level with no modifier",back:"Package-private: the declaring package only.",kind:"idea"},
  {front:"Wording: \"Class B in the same package\"",back:"Everything except `private`.",kind:"cue"},
  {front:"Wording: \"subclass in another package\"",back:"`public` and `protected`; check the reference type for `protected`.",kind:"cue"},
  {front:"Non-subclass, other package, `new Sub().protectedMethod()`",back:"Rejected, unless `Sub` declares it in the caller's package.",kind:"move"},
  {front:"Sibling reference to a `protected` member",back:"Rejected outside the package.",kind:"move"},
  {front:"Which class does `javac` open for `p.m()`?",back:"The static type of `p`.",kind:"idea"},
  {front:"May an override narrow access?",back:"No. Only keep or widen.",kind:"idea"},
  {front:"Hidden overload, wider visible overload",back:"The visible one is chosen and the call compiles.",kind:"breaks"},
  {front:"Package-private parent method, child elsewhere",back:"Not overridden; parent code keeps its own.",kind:"breaks"},
  {front:"`private` across two objects of one class",back:"Allowed inside that class.",kind:"breaks"}
 ],
 test:[
  M("pa-t1","access-matrix","easy",null,"A caller is in another package and extends nothing. Which levels may it use?",[
    ["`public` only","Nothing else reaches an unrelated outsider."],
    ["`public` and `protected`","`protected` needs a subclass outside the package.","Reading `protected` as public"],
    ["`public` and no modifier","No modifier stops at the package.","Reading a missing word as `public`"]],["The caller has no tie to the class.","Which door needs none?"],"Only `public` is open to an unrelated outsider.",A(321)),
  M("pa-t2","import-rules","medium","BOUNDARY","Package `lake` has a `public class Boat` and no other classes of interest. A file in package `shore` writes `import lake.*;` and also declares its own top-level class `Boat`. In that file, `new Boat()` builds",[
    ["the file's own `shore.Boat`","A class of your own file and package beats a star."],
    ["`lake.Boat`","A star is the weakest source.","Thinking an import always wins"],
    ["neither: ambiguous","The sources are not equal.","Treating all sources as equal"]],["How strong is a star?","Where does the file's own class live?"],"Own declarations beat `*` imports.",A(322)),
  M("pa-t3","subclass-access","medium",null,"`Bell` (package `hall`) has `protected void toll()`. Inside `Chime extends Bell` (package `tower`), which statements compile?",[
    ["`toll();`","Own inherited member."],
    ["`super.toll();`","The parent's version on this object."],
    ["`new Chime().toll();`","Qualifier of the writing class's type."],
    ["`new Bell().toll();`","The qualifier is a parent type.","Allowing a parent-type reference"]],["Read each qualifier's type.","Only own type or lower, or `super`."],"A `Bell` qualifier is above the writing class.",A(323)),
  M("pa-t4","protected-nonsub","hard","FLIP","With the same `Bell` and `Chime`, the class `Ringer` is in package **`hall`**, extends nothing, and writes `new Chime().toll();`. What happens?",[
    ["It compiles","`Ringer` shares the package where `toll` is declared."],
    ["Compilation error: `Ringer` is not a subclass","Package neighbours need no `extends`.","Applying the outside rule inside the package"],
    ["Compilation error: `Chime` is in another package","The declaring class's package matters.","Taking the object's package for the declaring package"]],["Where is `toll` declared?","Which package is `Ringer` in?"],"Package access to the declaring class is enough.",A(324)),
  M("pa-t5","static-type-access","hard","REVERSE","`Form` (package `doc`) has `protected String code()`. `Visa extends Form` (package `gate`) overrides it as `public`. An unrelated class has `Form f = new Visa();`. Which expressions compile there?",[
    ["`((Visa) f).code()`","The static type is now `Visa`, where it is public."],
    ["`f.code()`","In `Form` it is protected.","Judging by the object"],
    ["`((Form) f).code()`","The static type is still `Form`.","Hoping any cast helps"]],["Which static type declares it public?","A cast changes only the view."],"Only a view as `Visa` sees the wider level.",A(325)),
  T("NUM","pa-t6","subclass-access","hard","REP-SHIFT","`Root` (package `soil`) declares four methods: `void a()`, `private void b()`, `protected void c()`, `public void d()`. `Stem extends Root` in package `air`. Inside `Stem`, it calls each of the four once on `this`. How many of those lines are compilation errors?",2,["Check each level for an outside subclass.","Which two cross the package?"],"The package-private and private ones are rejected.",A(326)),
  M("pa-t7","pkg-names","medium","FLIP","`east.Map` and `west.Map` are both public. A file has `import east.Map;`. Which line creates a `west.Map`?",[
    ["`west.Map m = new west.Map();`","Both mentions are full names."],
    ["`Map m = new west.Map();`","`Map` means `east.Map`, so the types differ.","Fixing only one side"],
    ["`import west.Map;` then `Map m = new Map();`","The second single-class import is rejected.","Importing both"]],["What does `Map` already mean?","Which spelling needs no import?"],"Write the other class in full.",A(327)),
  M("pa-t8","access-matrix","hard",null,"`Radio` (package `air`) has `public void tune(long f)` and `void tune(int f)`. A class outside `air` calls `new Radio().tune(5)`. What happens?",[
    ["The `long` method runs","The `int` method is invisible there, and 5 widens to `long`."],
    ["Compilation error","A visible method accepts the value.","Stopping at the best match without checking access"],
    ["The `int` method runs","It is package-private.","Ignoring access during overload choice"]],["Which methods are candidates?","Can an `int` become a `long`?"],"Hidden methods are not candidates.",A(328))
 ],
 checklist:["I can write the full name of a class and use two classes that share a simple name","I can predict which class a simple name means with imports","I can fill the four-by-four access table from memory","I can judge a protected call from a subclass by the reference type","I can say why a non-subclass is refused even through a subclass variable","I can separate the static-type check from the run-time choice of body"],
 cheat:{
  methods:["Writing class, declaring class, static type: name all three before judging a line.","Same package: all but `private`.","Outside subclass: `public`, plus `protected` on own type or lower.","Outside non-subclass: `public` only.","Names: single-class import, own package, star."],
  traps:["`protected` is not public to users of a subclass.","A child's `public` override does not open the parent view.","A wider overload can take a call meant for a hidden one.","A star import does not cover sub-packages.","An import grants no access."]
 }
});
})();
