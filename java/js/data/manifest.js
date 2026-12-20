/* Course manifest. Totals are NOT stored here: js/counts.js is generated from the packs (node tests/gen_counts.js).
 * topics[] are in build order, which is also the order to learn them. expected{} is the audited bank (checked as packs arrive). */
(function(){
function sub(id,week,name,aliases){return {id:id,week:week,name:name,aliases:aliases}}
function topic(id,name,short,mark,weeks,uses,why,pyqs,marks,share,subs){
  return {id:id,name:name,short:short,mark:mark,weeks:weeks,status:"planned",uses:uses,why:why,subs:subs,expected:{q2:{pyqs:pyqs,marks:marks,share:share}},packs:{},patches:[]};
}
/* a built topic: its lessons are in and these pack files hold its past questions */
function ready(t,files){t.status="ready";t.packs={q2:files};return t}
function week(num,title,goal,topicIds,outcomes){return {num:num,title:title,goal:goal,topicIds:topicIds,outcomes:outcomes}}
APP.manifest={
 slug:"java",
 subject:"Programming Concepts using Java",
 short:"Java",
 dataVersion:1,
 engineVersion:"java-engine-1.4.0",
 toolkit:["CODE","THEORY"],
 defaultExam:"q2",
 hubUrl:"../",
 legacyStorageKeys:[],
 conventions:[
  "\"Compilation error\" means `javac` exits non-zero; \"runtime exception/error\" means it compiled and `java` failed. The two are never mixed.",
  "Assertions are off unless the stem's command says `-ea` (all application classes) or `-ea:Name` (that class only).",
  "`HashMap`/`HashSet` order is unspecified by contract even though one JDK prints one fixed order. `Linked…` keeps insertion order; `Tree…` is sorted (natural `String` order: capitals before small letters).",
  "Erasure: unbounded `T` becomes `Object`; `T extends B` becomes its first bound `B`; `List<T>` becomes raw `List`; `T[]` becomes an array of the erased type.",
  "A variable's static type decides what may be called and which overload; the object's dynamic type decides which override runs.",
  "Access: private < default (package) < protected < public. Outside the package, `protected` works only inside a subclass, on a reference of that subclass (or lower).",
  "`==` on objects compares references. String literals are interned; boxed `Integer`/`Character` are shared only for −128…127 / 0…127; `Integer == int` unboxes.",
  "`super.clone()` is a field-by-field copy. \"Shallow\" and \"deep\" refer to the objects those fields point to.",
  "Streams are lazy, single-use, and start only at a terminal operation.",
  "An activation record holds parameters, local variables, control link, return address and return-value link.",
  "Elided bodies (\"// constructor here\") mean the obvious code; the stub used is shown on the page.",
  "Execution truth: Oracle JDK 23.0.1, no preview features. Behaviour that is unspecified by contract is decided by the Java API or language specification."
 ],
 flags:["Exam date not given","The question bank has no Quiz 2 papers for 01 Dec 2024 and 14 Aug 2026","The bank has no answer keys: every key is worked out and marked [DERIVED]"],
 exams:{
  q1:{label:"Quiz 1",status:"planned",weeks:[1,2,3,4],newWeeks:[],examDate:"",papers:[],expected:{pyqs:0,marks:0,papers:0}},
  q2:{label:"Quiz 2",status:"ready",weeks:[1,2,3,4,5,6,7,8],newWeeks:[5,6,7,8],examDate:"",
      papers:["2022 July","2023 Aug","2023 Dec","2024 Mar 24","2024 Aug 04","2025 Mar 16","2025 Aug 03","2026 Apr 06","2026 Jul 16"],
      expected:{pyqs:135,marks:700,papers:9}},
  et:{label:"End Term",status:"planned",weeks:[1,2,3,4,5,6,7,8,9,10,11,12],newWeeks:[9,10,11,12],examDate:"",papers:[],expected:{pyqs:0,marks:0,papers:0}}
 },
 weeks:[
  week(1,"Java basics, memory, OOP ideas","How a program is organised in memory and what an object is.",["java-core"],["Say what lives on the stack and what lives on the heap"]),
  week(2,"Data types, control flow, classes and objects","Values, references, loops and making objects.",["java-core","cloning"],["Trace a loop over an array","Tell a copy from a second reference"]),
  week(3,"Inheritance, polymorphism, class hierarchy, modifiers","Which method runs, and what the compiler allows.",["oop-dispatch"],["Separate overloading from overriding"]),
  week(4,"Abstract classes, interfaces, private classes, callbacks, iterators","Contracts between classes and ways to hide them.",["oop-dispatch"],["Decide whether a call through an interface compiles"]),
  week(5,"Generic programming, subtyping, runtime behaviour","Type parameters and what is left of them at run time.",["generics"],["Write an erased signature","Spot a name clash"]),
  week(6,"Collections and maps","Choosing and using lists, sets, maps and deques.",["collections"],["Predict iteration order, or say it is unspecified"]),
  week(7,"Exceptions, assertions, packages, logging","What happens when something fails, and who may see what.",["exceptions","packages-access"],["Trace try and catch","Apply the four access levels"]),
  week(8,"Cloning, type inference, higher-order functions, streams","Copying objects and processing data in pipelines.",["cloning","streams-lambdas"],["Trace a stream pipeline element by element"]),
  week(9,"Optional, result collection, input and output, serialization","After Quiz 2.",[],[]),
  week(10,"Concurrency","After Quiz 2.",[],[]),
  week(11,"Concurrency in Java","After Quiz 2.",[],[]),
  week(12,"Graphical interfaces (Swing)","After Quiz 2.",[],[])
 ],
 topics:[
  ready(topic("oop-dispatch","OOP: Inheritance, Polymorphism, Interfaces and Inner Classes","OOP dispatch","OOP",[3,4],[],"Which method runs and what compiles: the base for most other topics.",23,111,0.171,[
   sub("casting-instanceof",3,"Type casting (`Object[]` to interface or subclass) and `instanceof`",["cast","instanceof","downcast"]),
   sub("interfaces-abstract",4,"Interfaces (`default` and `static` methods), abstract classes and callbacks",["interface","abstract","callback"]),
   sub("inner-classes",4,"Private inner classes, factory and iterator patterns",["inner class","iterator"]),
   sub("inheritance-overriding",3,"Inheritance, overriding, `super`, `final`, `toString()` and `equals()`",["override","overload","super","final"])]),["oop-dispatch-p1.js","oop-dispatch-p2.js"]),
  ready(topic("java-core","Core Java and the Runtime Memory Model","Core Java","CORE",[1,2],[],"References, the call stack and what `==` compares.",3,10,0.022,[
   sub("loops-arrays-refs",2,"Loops, arrays and reference passing",["loop","array","reference"]),
   sub("activation-records",1,"Activation records and the call stack",["stack frame","activation record"])]),["java-core.js"]),
  ready(topic("generics","Generics and Type Erasure","Generics","GEN",[5],["oop-dispatch"],"Type parameters sit inside every collection.",23,130,0.181,[
   sub("erasure-conflicts",5,"Type erasure and method signature conflicts",["erasure","name clash"]),
   sub("bounds-wildcards",5,"Bounded type parameters and wildcards (function headers)",["wildcard","extends","bound"]),
   sub("generic-containers",5,"Generic classes with collections and interfaces",["generic class"])]),["generics-p1.js","generics-p2.js"]),
  ready(topic("collections","Collections Framework","Collections","COL",[6],["generics","java-core"],"The largest share of a paper.",32,166,0.231,[
   sub("maps",6,"Maps (`HashMap`, `LinkedHashMap`, `TreeMap`, `merge`, `getOrDefault`)",["map","merge","getOrDefault"]),
   sub("sets",6,"Sets (`HashSet`, `LinkedHashSet`, `TreeSet`) and ordering",["set","order"]),
   sub("iterators",6,"Iterators and list iterators (`Iterator.remove()`)",["iterator","remove"]),
   sub("deques-stacks",6,"Deques and stacks (`ArrayDeque`, `Stack`, `poll`, `peek`, `pop`)",["deque","stack","queue"])]),["collections-p1.js","collections-p2.js"]),
  ready(topic("streams-lambdas","Streams and Functional Interfaces","Streams","STR",[8],["collections","generics"],"Lazy pipelines built from lambdas.",17,97,0.132,[
   sub("stream-pipelines",8,"Stream pipelines (`filter`, `map`, `skip`, `limit`, `count`, `forEach`)",["stream","filter","map"]),
   sub("takewhile-dropwhile",8,"Stream `takeWhile` and `dropWhile`",["takeWhile","dropWhile"]),
   sub("functional-interfaces",8,"Functional interfaces and lambdas",["lambda","functional interface"])]),["streams-lambdas.js"]),
  ready(topic("exceptions","Exception Handling and Assertions","Exceptions","EXC",[7],["oop-dispatch"],"Where control goes when something fails.",19,97,0.134,[
   sub("custom-exceptions",7,"Custom exceptions, `try`-`catch` and rethrowing",["try","catch","throw"]),
   sub("chained-exceptions",7,"Chained exceptions (`initCause`, `getCause`)",["cause","chaining"]),
   sub("assertions",7,"Assertions (`assert`, `-ea`)",["assert","-ea"])]),["exceptions.js"]),
  ready(topic("cloning","Cloning and Copy Constructors","Cloning","CLN",[2,8],["oop-dispatch","java-core","exceptions"],"Shallow and deep copies, seen as arrows between objects.",9,44,0.062,[
   sub("shallow-deep-clone",8,"Shallow and deep cloning (`Cloneable`, `clone()`)",["clone","shallow","deep"]),
   sub("copy-constructors",2,"Copy constructors",["copy constructor"])]),["cloning.js"]),
  ready(topic("packages-access","Packages and Access Modifiers","Packages","PKG",[7],["oop-dispatch"],"Who may see a member, within and across packages.",9,45,0.066,[
   sub("access-specifiers",7,"Access specifiers across packages (`private`, default, `protected`, `public`)",["private","protected","public"]),
   sub("package-names",7,"Package name conflicts and fully qualified names",["package","import"])]),["packages-access.js"])
 ]
};
})();
