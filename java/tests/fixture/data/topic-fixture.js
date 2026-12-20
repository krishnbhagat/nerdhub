/* ENGINE FIXTURE topic (test only): every block type and question type. All teaching text is [ADDED]; code is fresh. */
(function(){
var BADGE="class Badge {\n    int level;\n    Badge(int level) { this.level = level; }\n}\npublic class Main {\n    public static void main(String[] args) {\n        Badge a = new Badge(3);\n        Badge b = a;\n        Badge c = new Badge(a.level);\n        b.level = 8;\n        System.out.println(a.level + \" \" + c.level);\n    }\n}";
function Q(o){o.tag=o.tag||"[ADDED]";return o}
function B(id,level){return {id:id,cls:"Badge",fields:{level:level}}}
function SH(vars,heap){var types={};Object.keys(vars).forEach(function(k){types[k]="Badge"});return {kind:"stackHeap",stack:[{frame:"main",vars:vars,types:types}],heap:heap}}
function M(objects,arrows,level){return [{label:"Objects",value:objects},{label:"Arrows",value:arrows},{label:"a.level",value:level}]}
function REFS(list){return {kind:"pairs",title:"Which object each name reaches",items:list.map(function(x){return {id:x[0],key:x[1],value:x[2]}})}}
/* pipeline frames: where each element is, and what has been printed */
function PIPE(items){return {kind:"pipeline",source:"List.of(5, 12, 7)",stages:[{id:"f",op:"filter(n -> n > 6)"},{id:"m",op:"map(n -> n * 2)"}],output:"forEach(println)",items:items.map(function(x){return {id:x[0],value:x[1],at:x[2],dropped:!!x[3]}})}}
function P3(pulled,kept,printed){return [{label:"Pulled",value:pulled},{label:"Kept",value:kept},{label:"Printed",value:printed}]}
function LOG(rows){return {kind:"queue",title:"Printed lines",items:rows.map(function(v,i){return {id:"log"+i,value:v,label:"line "+(i+1)}})}}
function STACK(status,at){var c={kind:"unwind",frames:[{id:"main",method:"main()",line:4,status:status[0]},{id:"load",method:"load()",line:8,status:status[1]},{id:"parse",method:"parse()",line:11,status:status[2]}]};if(at)c.exception={cls:"NumberFormatException",at:at};return c}
function CALLS(list){return {kind:"stack",title:"Frames still on the stack",items:list.map(function(x){return {id:x,value:x}})}}
function EX(thrown,live,caught){return [{label:"Thrown in",value:thrown},{label:"Live frames",value:live},{label:"Caught in",value:caught}]}
APP.registerTopic("fixture",{
 name:"Engine fixture: references, pipelines and question types",
 tagline:"Follow each arrow before you predict the output.",
 story:"Two variables can point to **one** object. Before you can say what a program prints, you need to know which arrows share a box.",
 mindmap:{center:"Arrows",branches:[{t:"References",kids:["copy the arrow","new makes a box"]},{t:"Casting",kids:["static type","dynamic type"]},{t:"Pipelines",kids:["filter keeps","map changes"]},{t:"Signatures",kids:["erasure","name clash"]}]},
 connect:[["reference","casting","a cast changes how the arrow may be used, not the object"],["casting","pipelines","both depend on the type the compiler sees"]],
 roadmap:[["Two arrows, one object","fx-refs"],["Keep or change","fx-pipes"],["Same signature twice","fx-signatures"]],
 prereqs:["rf-fixture"],
 prereqCheck:[
  Q({id:"fx-pre-1",concept:"ref-copy",type:"MCQ",stem:"How many objects does `Badge a = new Badge(1); Badge b = a;` create?",options:["Two","One","None"],key:"B",diff:"easy",hints:["Look for `new`.","Assignment copies an arrow."],explain:"`new` appears once.",optionNotes:{A:{why:"Assignment makes no object.",cause:"Reading `=` as copy."},B:{why:"One `new`, one object."},C:{why:"`new` does create one.",cause:"Reading too fast."}}}),
  Q({id:"fx-pre-2",concept:"filter-vs-map",type:"TF",stem:"`filter` can change the value of an element.",key:"False",diff:"easy",hints:["What does its lambda return?","A `boolean` only decides."],explain:"`filter` keeps or drops; it never changes."}),
  Q({id:"fx-pre-3",concept:"name-clash",type:"MCQ",stem:"Which part of a method is **not** in its signature?",options:["Name","Parameter types","Return type"],key:"C",diff:"easy",hints:["Think about overloading.","Two methods cannot differ only in this."],explain:"A signature is the name and the parameter types.",optionNotes:{A:{why:"The name is part of it.",cause:"Mixing up terms."},B:{why:"Parameter types are part of it.",cause:"Mixing up terms."},C:{why:"The return type is left out."}}})
 ],
 concepts:{
  "ref-copy":{name:"A copy of a reference",sub:"fx-casting",ease:1,repair:"Draw one box for every `new`. Draw one arrow for every variable. An assignment between variables moves an arrow and never draws a box."},
  "downcast-iface":{name:"Casting before a call",sub:"fx-casting",ease:2,repair:"The compiler looks only at the type written beside the variable. If that type has no such method, the call does not compile. A cast changes the type the compiler sees, and the object is checked when the line runs."},
  "filter-vs-map":{name:"filter or map",sub:"fx-pipelines",ease:2,repair:"Write the type of the element after each step. `filter` leaves the type alone. `map` replaces each element with whatever its lambda returns."},
  "name-clash":{name:"Name clash after erasure",sub:"fx-signatures",ease:3,repair:"Replace every type parameter by its first bound. Compare the names and parameter types that remain. Two equal ones cannot live in one class."}
 },
 sections:[
 {id:"fx-refs",title:"Two arrows, one object",studying:"what a variable of a class type holds",why:"every output question depends on it",plain:"Some variables share an object; some own their own.",concepts:["ref-copy","downcast-iface"],needs:["rf-fixture"],
  invariant:"Only `new` (or a method that calls it) makes an object. Assignment copies an arrow.",
  levers:["Replace an alias with a `new` object","Compare with `==` instead of reading a field","Cast the variable before calling a method"],
  terms:[["reference","an arrow to an object"],["alias","a second arrow to the same object"]],
  diagnostic:Q({id:"fx-diag-1",concept:"ref-copy",type:"NUM",stem:"`int[] p = {4}; int[] q = p; q[0] = 9;` What is `p[0]`?",key:9,diff:"easy",hints:["How many arrays exist?","`q` is an alias."],explain:"Both names point to one array."}),
  core:[
   {t:"p",text:"Think of a variable as a luggage tag tied to a suitcase. Tying a second tag to the same suitcase does not buy a second suitcase. The analogy stops at `null`: a tag tied to nothing."},
   {t:"co",kind:"analogy",title:"Luggage tags",text:"Two tags, one case."},
   {t:"player",title:"Watch the arrows",frames:[
    {canvas:SH({a:"->b1"},[B("b1",3)]),active:["b1"],actionEdge:{from:"main.a",to:"b1",label:"new"},metrics:M(1,1,"`3`"),caption:"`new Badge(3)` makes one object and `a` points to it.",sync:REFS([["main.a","a","b1"]])},
    {canvas:SH({a:"->b1",b:"->b1"},[B("b1",3)]),active:["main.b","b1"],actionEdge:{from:"main.b",to:"b1",label:"copy arrow"},metrics:M(1,2,"`3`"),caption:"`Badge b = a;` adds an arrow, not an object.",sync:REFS([["main.a","a","b1"],["main.b","b","b1"]])},
    {canvas:SH({a:"->b1",b:"->b1",c:"->b2"},[B("b1",3),B("b2",3)]),active:["main.c","b2"],actionEdge:{from:"main.c",to:"b2",label:"new"},metrics:M(2,3,"`3`"),caption:"The second `new` makes a second object for `c`.",sync:REFS([["main.a","a","b1"],["main.b","b","b1"],["main.c","c","b2"]])},
    {canvas:SH({a:"->b1",b:"->b1",c:"->b2"},[B("b1",8),B("b2",3)]),active:["b1.level","main.b"],actionEdge:{from:"main.b",to:"b1.level",label:"write 8"},metrics:M(2,3,"`8`"),caption:"`b.level = 8;` writes into the shared object, so `a` sees 8 too.",asserts:["Tfixture-01"],sync:REFS([["main.a","a","b1"],["main.b","b","b1"],["main.c","c","b2"]])}
   ]},
   {t:"ex",level:"foundation",title:"Which badge changed?",problem:"Read the `Badge` program and say what it prints.",code:BADGE,lang:"java",asked:"The printed line.",idea:"Count the objects, then follow the arrow that is written through.",steps:["`a` and `b` point to the first object.","`c` points to a second object that starts at level 3.","Writing through `b` changes the first object only."],answer:"`8 3`",mistake:"Thinking `b` has its own object.",asserts:["Tfixture-01"]},
   {t:"whatIf",base:"The `Badge` program prints `8 3`.",twists:[
    {change:"Line 8 becomes `Badge b = new Badge(a.level);`",predict:"What prints now?",answer:"It prints `3 3`.",why:"`b` now has its own object, so writing through it leaves `a` alone.",asserts:["Tfixture-02"]},
    {change:"The last line prints `a == b` instead.",predict:"`true` or `false`?",answer:"It prints `true`.",why:"`==` compares the arrows, and both reach one object.",asserts:["Tfixture-03"]}
   ]},
   {t:"ex",level:"exam",title:"A cast before a call",problem:"`Object o = new Robot();` where `Robot` implements `Greeter`. Which line calls `greet()`?",asked:"A line that compiles and runs.",idea:"The compiler checks the written type first.",steps:["The written type of `o` is `Object`.","`Object` has no `greet()`.","Casting to `Greeter` lets the compiler find it, and the object really is a `Greeter`."],answer:"`((Greeter) o).greet()`",mistake:"Expecting the compiler to look at the object.",asserts:["Tfixture-04","Tfixture-05"]},
   {t:"contrast",title:"With and without the cast",lang:"java",left:{label:"No cast",code:"Object o = new Robot();\nString s = o.greet();"},right:{label:"Cast first",code:"Object o = new Robot();\nString s = ((Greeter) o).greet();"},diff:"Only the cast to `Greeter` is new.",rule:"The written type decides what may be called."},
   {t:"co",kind:"breaks",title:"When this breaks",text:"A cast to the wrong class compiles from `Object`, then throws `ClassCastException` when it runs."},
   {t:"yourMove",title:"Next step",id:"fx-ym-1",state:{vars:{a:"b1",b:"b1"}},prompt:"The next line is `b = new Badge(5);`. What changes?",choices:["The object `a` points to","Only the arrow of `b`","Both variables"],key:1,why:["Nothing is written into the old object.","Yes: `b` is tied to a new object.","`a` is not mentioned on that line."]},
   {t:"handTrace",title:"Fill the arrows",prompt:"Give the level seen through each name after the program ends. Then name the class.",cols:["Name","Level or class"],given:[["a","8"],["c","3"],["class","Badge"]],blanks:[[0,1],[1,1],[2,1]],key:["8","3","Badge"]},
   {t:"table",title:"Four tools",head:["Written","Meaning"],rows:[["`=`","copy the arrow"],["`new`","make an object"],["`==`","same object?"],["`List<? extends T>`","some subtype of `T`"]]},
   {t:"fig",caption:"Two names, one node.",graph:{id:"fx",alt:"a and b point to one object",W:320,H:150,directed:true,nodes:{a:[40,40],b:[40,110],obj:[240,75]},edges:[["a","obj"],["b","obj"]]}}
  ],
  deep:[
   {t:"code",lang:"java",title:"Badge.java",src:BADGE,lines:[[7,"one object, arrow `a`"],[8,"a second arrow"],[9,"a second object"],[10,"write through `b`"]]},
   {t:"player",title:"An exception walks down the stack",frames:[
    {canvas:STACK(["waiting","waiting","throwing"],"parse"),active:["parse","exception"],metrics:EX("`parse`",3,"not yet"),caption:"`parse()` cannot read the text, so an exception is thrown there.",sync:CALLS(["main","load","parse"])},
    {canvas:STACK(["waiting","throwing","unwound"],"load"),active:["load","exception"],actionEdge:{from:"parse",to:"load",label:"no catch"},metrics:EX("`parse`",2,"not yet"),caption:"`parse()` has no `catch`, so its frame is removed.",sync:CALLS(["main","load"])},
    {canvas:STACK(["catching","unwound","unwound"],"main"),active:["main","exception"],actionEdge:{from:"load",to:"main",label:"catch"},metrics:EX("`parse`",1,"`main`"),caption:"`main()` has the matching `catch`, so it prints `bad input`.",asserts:["Tfixture-36"],sync:CALLS(["main"])}
   ]},
   {t:"trace",title:"Line by line",cols:["Line","a.level","c.level"],rows:[["7","3","-"],["9","3","3"],["10","8","3"]],notes:["one object","two objects","shared object changes"]},
   {t:"flow",caption:"Deciding whether a call compiles.",W:420,H:200,nodes:[{id:"s",text:"Read the written type",x:210,y:30,w:220,kind:"start"},{id:"d",text:"Has the method?",x:210,y:100,kind:"decision",w:180,h:50},{id:"e",text:"Compiles",x:210,y:170,kind:"end"}],edges:[["s","d"],["d","e","yes"]]}
  ],
  remember:["`new` makes objects; `=` copies arrows.","The written type decides what may be called.","A wrong cast fails only when it runs."],
  teachBack:{prompt:"Why can changing `b.level` change what `a.level` prints?",model:"Because `a` and `b` are two arrows to one object."},
  quiz:[
   Q({id:"fx-q1",concept:"ref-copy",type:"NUM",stem:"`Badge x = new Badge(2); Badge y = x; y.level = 6;` What is `x.level`?",key:6,diff:"easy",hints:["One `new`.","`y` is an alias."],explain:"One object, changed through `y`.",asserts:["Tfixture-06"]}),
   Q({id:"fx-q2",concept:"downcast-iface",type:"MCQ",stem:"`Object o = \"hi\";` Which line compiles?",options:["`int n = o.length();`","`int n = ((String) o).length();`","`int n = o.size();`"],key:"B",diff:"easy",hints:["What does `Object` offer?","Cast to the class that has the method."],explain:"Only the cast gives the compiler a type with `length()`.",optionNotes:{A:{why:"`Object` has no `length()`.",cause:"Looking at the object."},B:{why:"The cast makes `length()` visible."},C:{why:"`Object` has no `size()`.",cause:"Guessing a name."}}}),
   Q({id:"fx-q3",concept:"ref-copy",type:"MSQ",stem:"Which lines create a new object?",options:["`Badge a = new Badge(1);`","`Badge b = a;`","`Badge c = new Badge(a.level);`","`a = null;`"],key:["A","C"],diff:"medium",hints:["Search for one keyword.","`null` creates nothing."],explain:"Only the two lines with `new` create objects.",optionNotes:{A:{why:"Uses `new`."},B:{why:"Copies an arrow.",cause:"Reading `=` as copy."},C:{why:"Uses `new`."},D:{why:"Removes an arrow.",cause:"Thinking null is an object."}}})
  ]
 },
 {id:"fx-pipes",title:"Keep or change",studying:"what `filter` and `map` do to a stream",why:"pipeline questions mix them up on purpose",plain:"One step chooses elements; the other rewrites them.",concepts:["filter-vs-map"],
  invariant:"`filter` never changes an element; `map` never drops one.",
  levers:["Swap `filter` and `map`","Reorder two steps","Start from an empty list"],
  core:[
   {t:"p",text:"Picture a sieve and a stamping machine. The sieve lets some items through unchanged. The machine stamps every item into something else."},
   {t:"player",title:"One element at a time",frames:[
    {canvas:PIPE([["e5",5,"f",true],["e12",12,"source"],["e7",7,"source"]]),active:["e5"],actionEdge:{from:"source",to:"f",label:"pull 5"},metrics:P3(1,0,0),caption:"5 is pulled first. It fails the test and stops there.",sync:LOG([])},
    {canvas:PIPE([["e5",5,"f",true],["e12",24,"out"],["e7",7,"source"]]),active:["e12","log0"],actionEdge:{from:"m",to:"out",label:"print"},metrics:P3(2,1,1),caption:"12 passes, becomes 24 and prints before 7 is touched.",sync:LOG([24])},
    {canvas:PIPE([["e5",5,"f",true],["e12",24,"out"],["e7",14,"out"]]),active:["e7","log1"],actionEdge:{from:"m",to:"out",label:"print"},metrics:P3(3,2,2),caption:"7 passes, becomes 14 and prints last.",asserts:["Tfixture-07"],sync:LOG([24,14])}
   ]},
   {t:"ex",level:"foundation",title:"Keep, then double",problem:"`List.of(5, 12, 7).stream().filter(n -> n > 6).map(n -> n * 2).forEach(System.out::println);`",asked:"The output.",idea:"Send one element at a time through both steps.",steps:["5 fails the test and stops.","12 passes and becomes 24.","7 passes and becomes 14."],answer:"`24` then `14`",mistake:"Doubling before testing.",asserts:["Tfixture-07"]},
   {t:"whatIf",base:"The pipeline prints `24` and `14`.",twists:[
    {change:"The two steps swap places.",predict:"What prints?",answer:"It prints `10`, `24`, `14`.",why:"Every doubled value is now above 6.",asserts:["Tfixture-08"]},
    {change:"The list is empty.",predict:"How many lines print?",answer:"It prints nothing.",why:"No element reaches any step.",asserts:["Tfixture-09"]},
    {change:"The test becomes `n > 20`.",predict:"What prints?",answer:"Nothing is printed.",why:"All three values fail.",asserts:["Tfixture-10"]}
   ]},
   {t:"ex",level:"exam",title:"A boolean in disguise",problem:"`Stream.of(\"pea\", \"plum\").map(w -> w.length() > 3).forEach(System.out::println);`",asked:"The output.",idea:"`map` replaces each element with the lambda's value.",steps:["The lambda returns a `boolean`.","The stream now carries booleans.","`pea` becomes `false`, `plum` becomes `true`."],answer:"`false` then `true`",mistake:"Expecting `map` to filter.",asserts:["Tfixture-11"]},
   {t:"contrast",title:"Same lambda, different step",lang:"java",left:{label:"filter",code:"words.stream().filter(w -> w.length() > 3)"},right:{label:"map",code:"words.stream().map(w -> w.length() > 3)"},diff:"One word: the name of the step.",rule:"`filter` keeps the element; `map` keeps the lambda's result."},
   {t:"compare",cols:["Step","Changes values?","Drops values?"],rows:[["`filter`","no","yes"],["`map`","yes","no"]]},
   {t:"co",kind:"warn",text:"Reading a field after `map` to a `boolean` does not compile."},
   {t:"co",kind:"breaks",text:"With `map` first, a later `filter` sees the new values, not the old ones."}
  ],
  deep:[{t:"p",text:"A stream starts working only when the last step asks for elements."}],
  remember:["`filter` chooses.","`map` rewrites.","The element type after `map` is the lambda's type."],
  quiz:[
   Q({id:"fx-q4",concept:"filter-vs-map",type:"SA",stem:"What does `Stream.of(\"ab\").map(String::toUpperCase).forEach(System.out::println);` print?",key:"AB",diff:"easy",hints:["Apply the method.","Capital letters matter."],explain:"`map` upper-cases the one element.",asserts:["Tfixture-12"]}),
   Q({id:"fx-q5",concept:"filter-vs-map",type:"NUM",stem:"`Stream.of(1, 2, 3, 4).filter(n -> n % 2 == 0).count()` gives what?",key:2,diff:"easy",hints:["Which values are even?","Count them."],explain:"2 and 4 pass.",asserts:["Tfixture-13"]}),
   Q({id:"fx-q6",concept:"filter-vs-map",type:"MCQ",stem:"Which step can make a stream shorter?",options:["`map`","`filter`","`forEach`"],key:"B",diff:"easy",hints:["Which one takes a test?","A test can say no."],explain:"Only `filter` drops elements.",optionNotes:{A:{why:"One in, one out.",cause:"Mixing the two."},B:{why:"A false test drops the element."},C:{why:"It consumes; it is not a middle step.",cause:"Mixing step kinds."}}})
  ]
 }
 ],
 practice:[
  Q({id:"fx-p1",concept:"ref-copy",type:"NUM",stem:"`double d = 3.0; double e = d; e = 0.6;` Enter the value of `e`.",key:0.6,diff:"easy",hints:["Primitives copy values.","`e` was reassigned."],explain:"`e` holds 0.6.",asserts:["Tfixture-14"]}),
  Q({id:"fx-p2",concept:"ref-copy",type:"SA",stem:"Type exactly what `System.out.println(34f);` prints.",key:"34.0",diff:"medium",twist:"BOUNDARY",hints:["The literal is a `float`.","A decimal part is always shown."],explain:"A `float` prints with a decimal point.",asserts:["Tfixture-15"]}),
  Q({id:"fx-p3",concept:"downcast-iface",type:"TF",stem:"A cast changes the class of the object.",key:"False",diff:"easy",twist:"FLIP",hints:["The object was made by `new`.","A cast is about the written type."],explain:"The object keeps its class."}),
  Q({id:"fx-p4",concept:"downcast-iface",type:"COMP",childType:"MCQ",parent:{id:"fx-parent",text:"`Object o = Integer.valueOf(5);`"},stem:"What does `((String) o).length();` do?",options:["Does not compile","Throws when it runs","Gives 1"],key:"B",diff:"medium",twist:"REP-SHIFT",hints:["`Object` can be cast to `String`.","The object is not a `String`."],explain:"The cast compiles and fails at run time.",optionNotes:{A:{why:"A cast from `Object` compiles.",cause:"Mixing the two failures.",outcome:"RUN_THROWS"},B:{why:"The object is an `Integer`.",outcome:"RUN_THROWS"},C:{why:"No conversion happens.",cause:"Reading a cast as a conversion.",outcome:"RUN_THROWS"}},asserts:["Tfixture-16"]}),
  Q({id:"fx-p5",concept:"filter-vs-map",type:"MSQ",stem:"Which pipelines over `Stream.of(1, 2, 3)` print only `3`?",options:["`filter(n -> n > 2).forEach(System.out::println)`","`skip(2).forEach(System.out::println)`","`map(n -> n > 2).forEach(System.out::println)`","`limit(2).forEach(System.out::println)`"],key:["A","B"],diff:"medium",twist:"REVERSE",hints:["Check each output.","`map` prints booleans."],explain:"Two pipelines leave only the last element.",optionNotes:{A:{why:"Only 3 passes.",outcome:"RUN_OK"},B:{why:"The first two are skipped.",outcome:"RUN_OK"},C:{why:"Prints three booleans.",cause:"Mixing `map` and `filter`.",outcome:"RUN_OK"},D:{why:"Prints 1 and 2.",cause:"Reading `limit` backwards.",outcome:"RUN_OK"}},asserts:["Tfixture-17"]}),
  Q({id:"fx-p6",concept:"filter-vs-map",type:"MCQ",stem:"Which call needs no lambda at all?",options:["`filter`","`map`","`count`"],key:"C",diff:"easy",hints:["Which one takes no argument?","It ends the pipeline."],explain:"`count()` takes nothing.",optionNotes:{A:{why:"Needs a test.",cause:"Forgetting arguments."},B:{why:"Needs a function.",cause:"Forgetting arguments."},C:{why:"Takes no argument."}}}),
  Q({id:"fx-p7",concept:"name-clash",type:"MCQ",stem:"What does an unbounded `T` erase to?",options:["`Object`","`T`","`Number`"],key:"A",altKey:"B",tagNote:"Fixture only: the second choice is also accepted, to test the review colours.",tag:"[FLAG]",diff:"easy",hints:["Think of the root class.","It has no bound."],explain:"An unbounded parameter becomes `Object`.",optionNotes:{A:{why:"The root class."},B:{why:"Accepted only for this test.",cause:"Source names vanish."},C:{why:"That needs a bound.",cause:"Inventing a bound."}}}),
  Q({id:"fx-p8",concept:"name-clash",type:"MCQ",stem:"A flagged question with no valid choice.",options:["First","Second","Third"],key:null,tag:"[FLAG]",tagNote:"Fixture only: no choice is correct, so it is not scored.",diff:"easy",hints:["Read the flag.","Nothing is correct."],explain:"Not scored."}),
  Q({id:"fx-p9",concept:"name-clash",type:"SA",stem:"Type the two lines printed by `System.out.println(\"Aa\\nbB\");`.",key:"Aa\nbB",diff:"medium",twist:"REP-SHIFT",hints:["There is a line break.","Case matters."],explain:"Two lines, with capitals as written.",asserts:["Tfixture-18"]}),
  Q({id:"fx-p10",concept:"name-clash",type:"MCQ",stem:"Which pair may live in one class? Generic markup such as <img src=x onerror=window.__xss=1> must stay text.",options:["`void f(List<String> a)` and `void f(List<Integer> a)`","`void f(String a)` and `void f(Integer a)`","`<T> void f(T a)` and `void f(Object a)`"],key:"B",diff:"medium",twist:"FLIP",hints:["Erase each pair.","Equal erasures clash."],explain:"Only the second pair differs after erasure.",optionNotes:{A:{why:"Both erase to `f(List)`.",cause:"Keeping type arguments.",outcome:"COMPILE_ERROR"},B:{why:"Different parameter classes.",outcome:"RUN_OK"},C:{why:"`T` erases to `Object`.",cause:"Keeping `T`.",outcome:"COMPILE_ERROR"}},asserts:["Tfixture-19"]}),
  Q({id:"fx-p11",concept:"ref-copy",type:"MCQ",stem:"A loop `while (true) { }` runs. Which word describes it?",options:["It ends at once","It never ends"],key:"B",diff:"easy",twist:"BOUNDARY",hints:["Look at the condition.","It stays true."],explain:"The condition is always true and nothing leaves the loop.",optionNotes:{A:{why:"The condition never turns false.",cause:"Skipping the condition.",outcome:"NO_END"},B:{why:"Nothing breaks out.",outcome:"NO_END"}},asserts:["Tfixture-20"]})
 ],
 remember:{facts:["`new` makes objects.","`map` rewrites."],traps:[{text:"Thinking `=` copies an object",cause:"Everyday meaning of copy"}],
  formulas:[{tex:"`b = a` shares one object",means:"two arrows, one box",when:"both are class types",breaksWhen:"the type is primitive: the value is copied"}],
  cues:[["which line fails","write the type beside each variable"]],selector:[["`filter`","`map`","keeping elements"]],examMoves:[["output","draw boxes first","60 s","count the `new`s"]],hooks:["Arrow, not box."]},
 methodCards:[{qType:"Output",recipe:"Count objects, then follow each write."}],
 flash:[{front:"What does `=` copy for class types?",back:"The arrow.",kind:"idea"},{front:"What makes an object?",back:"`new`.",kind:"idea"},{front:"What does `filter` return?",back:"The same elements, fewer of them.",kind:"idea"},{front:"What does `map` return?",back:"The lambda's results.",kind:"idea"},{front:"Which decides a call compiles?",back:"The written type.",kind:"move"},{front:"Wrong downcast?",back:"Throws when it runs.",kind:"breaks"},{front:"Unbounded `T` erases to?",back:"`Object`.",kind:"idea"},{front:"First move for output questions?",back:"Draw the boxes.",kind:"move"}],
 test:[
  Q({id:"fx-t1",concept:"ref-copy",type:"NUM",stem:"`int m = 4; int k = m; k = 10;` What is `m`?",key:4,diff:"easy",twist:"FLIP",hints:["`int` is primitive.","The value was copied."],explain:"Primitives are copied by value.",asserts:["Tfixture-21"]}),
  Q({id:"fx-t2",concept:"ref-copy",type:"TF",stem:"`new Badge(1) == new Badge(1)` is `true`.",key:"False",diff:"medium",twist:"BOUNDARY",hints:["Count the objects.","Two objects, two arrows."],explain:"Two different objects.",asserts:["Tfixture-22"]}),
  Q({id:"fx-t3",concept:"downcast-iface",type:"MCQ",stem:"Fixture altKey check: pick the written type of `o` in `Object o = \"x\";`.",options:["`Object`","`String`","`char`","`Number`"],key:"A",altKey:"B",tag:"[FLAG]",tagNote:"Fixture only: tests that an also-accepted answer is coloured only when chosen.",diff:"easy",hints:["Read the left side.","It is written first."],explain:"The declared type is `Object`.",optionNotes:{A:{why:"Declared type."},B:{why:"Class of the object.",cause:"Static and dynamic mixed."},C:{why:"Not mentioned.",cause:"Guessing."},D:{why:"Not mentioned.",cause:"Guessing."}}}),
  Q({id:"fx-t4",concept:"downcast-iface",type:"MCQ",stem:"Which line gives a compilation error for `Object o = \"x\";`?",options:["`o.hashCode();`","`o.charAt(0);`","`o.toString();`"],key:"B",diff:"medium",twist:"REVERSE",hints:["Which is not in `Object`?","`charAt` belongs to `String`."],explain:"`Object` has no `charAt`.",optionNotes:{A:{why:"In `Object`.",cause:"Not knowing `Object`.",outcome:"RUN_OK"},B:{why:"Not in `Object`.",outcome:"COMPILE_ERROR"},C:{why:"In `Object`.",cause:"Not knowing `Object`.",outcome:"RUN_OK"}},asserts:["Tfixture-23"]}),
  Q({id:"fx-t5",concept:"filter-vs-map",type:"NUM",stem:"How many lines does `Stream.<Integer>empty().map(n -> n + 1).forEach(System.out::println);` print?",key:0,diff:"easy",twist:"BOUNDARY",hints:["How many elements enter?","None."],explain:"An empty stream prints nothing.",asserts:["Tfixture-24"]}),
  Q({id:"fx-t6",concept:"filter-vs-map",type:"MCQ",stem:"The output is `true` then `false`. Which step produced booleans?",options:["`filter`","`map`","`skip`"],key:"B",diff:"medium",twist:"REVERSE",hints:["Which step changes values?","A test result became the element."],explain:"Only `map` can turn elements into booleans.",optionNotes:{A:{why:"Keeps elements as they are.",cause:"Mixing the two."},B:{why:"Replaces elements."},C:{why:"Drops from the front.",cause:"Guessing."}}}),
  Q({id:"fx-t7",concept:"name-clash",type:"TF",stem:"Two methods that differ only in return type may share a class.",key:"False",diff:"easy",hints:["What is in a signature?","The return type is not."],explain:"Their signatures are equal."}),
  Q({id:"fx-t8",concept:"name-clash",type:"MCQ",stem:"`T extends Number` erases to what?",options:["`Object`","`T`","`Number`"],key:"C",diff:"easy",hints:["Look at the bound.","The first bound replaces it."],explain:"A bounded parameter becomes its first bound.",optionNotes:{A:{why:"That is for no bound.",cause:"Ignoring the bound."},B:{why:"Names vanish.",cause:"Keeping the name."},C:{why:"The first bound."}}})
 ],
 checklist:["I can draw the boxes for a short program","I can say whether a call compiles"],
 cheat:{methods:["Boxes first, output second."],traps:["`map` is not `filter`."]}
});
})();
