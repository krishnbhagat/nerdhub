/* Topic: java-core (Weeks 1 and 2). All teaching text is [ADDED]; every program is fresh (no past-question code).
 * Programs shown here are compiled and run by tests/assertions_java_core.py, which reads them from this file. */
(function(){
function A(){return [].slice.call(arguments).map(function(n){return "Tjava_core-"+n})}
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
function STK(rows){return {kind:"stack",title:"Activation records",items:rows.map(function(r){return {id:r[0],value:r[1]}})}}

/* ================= programs ================= */
var ONCE=`public class Main {
    public static void main(String[] args) {
        int n = 5;
        while (n < 5) {
            System.out.println("while body " + n);
            n++;
        }
        do {
            System.out.println("do body " + n);
            n++;
        } while (n < 5);
        System.out.println("end " + n);
    }
}`;
var ROWS=`public class Main {
    public static void main(String[] args) {
        int k = 0;
        for (int row = 0; row < 3; row++) {
            while (k < row * 2) {
                System.out.print(k);
                k++;
            }
            System.out.print("|");
        }
    }
}`;
var PASS=`public class Main {
    static void bump(int[] data) {
        data[0] = data[0] + 10;
    }
    static void swapOut(int[] data) {
        data = new int[] {99};
        data[0]++;
    }
    public static void main(String[] args) {
        int[] v = {1, 2};
        bump(v);
        System.out.println(v[0]);
        swapOut(v);
        System.out.println(v[0] + " of " + v.length);
    }
}`;
var COPY=`public class Main {
    static void raise(int x) {
        x = x + 1;
    }
    public static void main(String[] args) {
        int score = 4;
        raise(score);
        int[] p = {4};
        int[] q = p;
        q[0] = 7;
        q = new int[] {0};
        System.out.println(score + " " + p[0] + " " + q[0]);
    }
}`;
var GRID=`public class Main {
    public static void main(String[] args) {
        int[][] g = { {1, 2}, {3} };
        int[][] h = g.clone();
        h[0][0] = 50;
        h[1] = new int[] {60};
        System.out.println(g[0][0] + " " + g[1][0]);
    }
}`;
var CALLS=`public class Main {
    static int add(int a, int b) {
        return a + b;
    }
    static int twice(int n) {
        int r = add(n, n);
        return r;
    }
    public static void main(String[] args) {
        System.out.println(twice(6));
    }
}`;
var DOWN=`public class Main {
    static int sumTo(int n) {
        if (n == 0) {
            return 0;
        }
        int below = sumTo(n - 1);
        System.out.println("back in " + n);
        return below + n;
    }
    public static void main(String[] args) {
        System.out.println("total " + sumTo(3));
    }
}`;
var TEXT=`public class Main {
    public static void main(String[] args) {
        String a = "tea";
        String b = "tea";
        String c = new String("tea");
        String half = "te";
        String d = half + "a";
        System.out.println(a == b);
        System.out.println(a == c);
        System.out.println(a == d);
        System.out.println(a.equals(d));
    }
}`;
var BOXES=`public class Main {
    public static void main(String[] args) {
        Integer x = 100, y = 100;
        Integer p = 500, q = 500;
        int raw = 500;
        System.out.println(x == y);
        System.out.println(p == q);
        System.out.println(p.equals(q));
        System.out.println(p == raw);
    }
}`;

/* ================= players ================= */
var P_PASS=(function(){
  var main=["main",{v:"->o1"},{v:"int[]"}];
  function one(first){return ["o1","int[]",{"0":first,"1":"2"}]}
  var two=function(first){return ["o2","int[]",{"0":first}]};
  function strip(a,b){return PAIRS("Which array each name reaches",[["m","`main.v`",a],["d","`data`",b]])}
  return {t:"player",title:"Passing an array to a method",frames:[
    {canvas:SH([main],[one("1")]),active:["main.v","o1"],actionEdge:{from:"main.v",to:"o1",label:"v refers to the array"},metrics:MT("Arrays",1,"`v[0]`",1,"Frames",1),caption:"`v` holds a reference to one array object on the heap.",sync:strip("o1","none")},
    {canvas:SH([main,["bump",{data:"->o1"},{data:"int[]"}]],[one("1")]),active:["bump.data","d"],actionEdge:{from:"bump.data",to:"o1",label:"reference copied"},metrics:MT("Arrays",1,"`v[0]`",1,"Frames",2),caption:"The call copies the reference into `data`. Now two names reach one array.",sync:strip("o1","o1")},
    {canvas:SH([main,["bump",{data:"->o1"},{data:"int[]"}]],[one("11")]),active:["o1.0"],actionEdge:{from:"bump.data",to:"o1.0",label:"data[0] = data[0] + 10"},metrics:MT("Arrays",1,"`v[0]`",11,"Frames",2),caption:"Writing through `data` changes the shared array, so the caller sees 11.",sync:strip("o1","o1"),asserts:A(121)},
    {canvas:SH([main,["swapOut",{data:"->o2"},{data:"int[]"}]],[one("11"),two("99")]),active:["swapOut.data","o2","d"],actionEdge:{from:"swapOut.data",to:"o2",label:"data = new int[]"},metrics:MT("Arrays",2,"`v[0]`",11,"Frames",2),caption:"Assigning to `data` moves only that local arrow to a new array. `v` is not touched.",sync:strip("o1","o2"),asserts:A(121)},
    {canvas:SH([main,["swapOut",{data:"->o2"},{data:"int[]"}]],[one("11"),two("100")]),active:["o2.0"],actionEdge:{from:"swapOut.data",to:"o2.0",label:"data[0]++"},metrics:MT("Arrays",2,"`v[0]`",11,"Frames",2),caption:"This write lands in the new array only.",sync:strip("o1","o2")},
    {canvas:SH([main],[one("11"),two("100")]),active:["main.v","m"],metrics:MT("Arrays",2,"`v[0]`",11,"Frames",1),caption:"The method's record is gone. `v` still reaches the first array, which holds 11 and 2.",sync:strip("o1","gone"),asserts:A(121)}
  ]};
})();
var P_CALLS=(function(){
  var m=["main",{}];
  return {t:"player",title:"Records push and pop",frames:[
    {canvas:SH([m],[]),active:["main"],metrics:MT("Records",1,"Running","`main`","Returned","none"),caption:"`main` has the only record. It is about to call `twice(6)`.",sync:STK([["s1","main"]])},
    {canvas:SH([m,["twice",{n:"6",r:"?"}]],[]),active:["twice","s2"],actionEdge:{from:"main",to:"twice",label:"call twice(6)"},metrics:MT("Records",2,"Running","`twice`","Returned","none"),caption:"A new record holds the parameter `n`, the local `r` and the way back to `main`.",sync:STK([["s1","main"],["s2","twice"]])},
    {canvas:SH([m,["twice",{n:"6",r:"?"}],["add",{a:"6",b:"6"}]],[]),active:["add","s3"],actionEdge:{from:"twice",to:"add",label:"call add(6, 6)"},metrics:MT("Records",3,"Running","`add`","Returned","none"),caption:"`add` gets its own record on top. `twice` is paused below it.",sync:STK([["s1","main"],["s2","twice"],["s3","add"]])},
    {canvas:SH([m,["twice",{n:"6",r:"12"}]],[]),active:["twice.r","s2"],metrics:MT("Records",2,"Running","`twice`","Returned","12"),caption:"`add` returns 12. Its record is popped and the value is stored in `r`.",sync:STK([["s1","main"],["s2","twice"]]),asserts:A(131)},
    {canvas:SH([m],[]),active:["main","s1"],metrics:MT("Records",1,"Running","`main`","Returned","12"),caption:"`twice` returns 12 to `main`, which prints it. One record remains.",sync:STK([["s1","main"]]),asserts:A(131)}
  ]};
})();

APP.registerTopic("java-core",{
 name:"Core Java and the Runtime Memory Model",
 tagline:"Know what is copied, what is shared and what is on the stack.",
 story:"A running program keeps **method calls** on a stack and **objects** on a heap. A variable holds either a plain value or an arrow to an object. Once you can draw that picture, loops, array questions and `==` questions become tracing.",
 mindmap:{center:"What is where?",branches:[
  {t:"Loops",kids:["test first","test last","nested counters"]},
  {t:"References",kids:["copy the arrow","write through it"]},
  {t:"Stack",kids:["one record per call","last in, first out"]},
  {t:"Equality",kids:["==","equals","interned text","cached boxes"]}]},
 connect:[
  ["loops","arrays","loops walk arrays one index at a time"],
  ["arrays","stack","a parameter lives in a record and may point into the heap"],
  ["references","equality","`==` compares the arrows, not what they point at"]],
 roadmap:[["Loops, step by step","jc-loops"],["Arrays and references","jc-arrays"],["Activation records","jc-stack"],["Same object or same value","jc-equals"]],
 prereqs:["r-run","r-class"],
 prereqCheck:[
  T("NUM","jc-pre-1","loops","easy",null,"`int s = 0; for (int i = 1; i <= 3; i++) { s += i; }` What is `s`?",6,["List the values of `i`.","Add them."],"1, 2 and 3 are added.",A(101)),
  T("SA","jc-pre-2","array-refs","easy",null,"`int[] a = new int[2];` What does `System.out.println(a[1]);` print?","0",["The array is new.","Numbers start at a default."],"A new `int` array is filled with zeros, so it prints `0`.",A(102)),
  T("TF","jc-pre-3","activation","easy",null,"A local variable of a method can be read by name from the method that called it.","False",["Where does the local live?","Who may name it?"],"A local belongs to its own method call.")
 ],
 concepts:{
  "loops":{name:"Tracing loops",sub:"loops-arrays-refs",ease:1,repair:"Make one row per test of the condition. Write every counter in that row before you run the body. A counter that is declared outside an inner loop keeps its value between rounds."},
  "array-refs":{name:"Arrays and reference passing",sub:"loops-arrays-refs",ease:2,repair:"Draw one box for every array that is created and an arrow from each variable. A method call copies the arrow. Writing into the box is seen by everyone; moving a copied arrow is seen only by its owner."},
  "activation":{name:"Activation records",sub:"activation-records",ease:2,repair:"Imagine a pile of trays, one tray for each call that has not finished. A tray holds that call's parameters and locals and the note saying where to go back. Only the top tray is running, and it is removed when its call returns."},
  "ref-equality":{name:"`==` on objects and text",sub:"loops-arrays-refs",ease:2,repair:"For objects, `==` asks whether two arrows end at the same box. Equal letters in two boxes still give `false`. Use `equals` to compare contents."},
  "boxing-cache":{name:"Boxed numbers and `==`",sub:"loops-arrays-refs",ease:3,repair:"A boxed number is an object. Java guarantees shared boxes only for small values, from -128 to 127. If one side of `==` is a plain `int`, the box is opened and the numbers are compared."}
 },
 sections:[
 /* ---------------- loops ---------------- */
 {id:"jc-loops",title:"Loops, step by step",studying:"when a loop body runs, and how nested counters carry over",why:"an output question can hide in two loops that share a counter",plain:"Some loops look before they leap, and one leaps first.",concepts:["loops"],
  invariant:"`while` and `for` test before each round; `do`-`while` runs its body and only then tests.",
  levers:["Swap `while` for `do`-`while`","Declare the counter inside the outer loop","Change `<` to `<=`","Start with the condition already false"],
  terms:[["condition","the `boolean` expression that decides another round"],["nested loop","a loop inside the body of another loop"]],
  core:[
   {t:"p",text:"A ticket gate can check your ticket **before** you walk through, or let you through and check at the exit. With an invalid ticket the first gate lets nobody in; the second has already let you in once."},
   {t:"p",text:"A `while` loop is the first gate: test, then body. A `do`-`while` loop is the second: body, then test. A `for` loop is a `while` loop with the start value and the step written in its header. The gate picture stops at counting: the loop keeps whatever the body changed."},
   {t:"p",text:"**Why does it matter?** When the condition is true at the start, both kinds behave alike. They differ exactly when it is false at the start, which is the case a question likes to set up in an inner loop."},
   {t:"ex",level:"foundation",title:"A false start",problem:"`n` starts at 5 and both loops test `n < 5`. What prints?",code:ONCE,lang:"java",asked:"All lines.",idea:"Test before the first loop, run the body of the second before testing.",steps:["`while (n < 5)`: 5 is not below 5, so the body is skipped.","`do`: the body runs, printing `do body 5`, and `n` becomes 6.","The test `6 < 5` is false, so the loop stops.","The last line prints `end 6`."],answer:"`do body 5`, then `end 6`",mistake:"Skipping the `do` body because the condition is already false.",asserts:A(111)},
   {t:"whatIf",base:"The program prints `do body 5` and `end 6`.",twists:[
    {change:"`n` starts at 4.",predict:"What prints?",answer:"It prints `while body 4`, `do body 5`, `end 6`.",why:"The `while` runs once and leaves `n` at 5; the `do` body still runs once.",asserts:A(112)},
    {change:"`n` starts at 9.",predict:"How many lines, and what is the last?",answer:"It prints `do body 9` and `end 10`.",why:"The `do` body does not look at the condition first.",asserts:A(113)}
   ]},
   {t:"ex",level:"exam",title:"A counter that remembers",problem:"`k` is declared outside both loops. What prints on one line?",code:ROWS,lang:"java",asked:"The line.",idea:"Keep one row per outer round and carry `k` forward.",steps:["`row = 0`: the inner test `0 < 0` is false, so only `|` is printed.","`row = 1`: `k` runs while below 2, printing `01`, then `|`.","`row = 2`: `k` is already 2 and runs while below 4, printing `23`, then `|`."],answer:"`|01|23|`",mistake:"Restarting `k` at 0 in every outer round.",asserts:A(114)},
   {t:"contrast",title:"Where the counter lives",lang:"java",left:{label:"Outside",code:"int k = 0;\nfor (int r = 0; r < 3; r++) {\n    while (k < r) k++;\n}"},right:{label:"Inside",code:"for (int r = 0; r < 3; r++) {\n    int k = 0;\n    while (k < r) k++;\n}"},diff:"The line that declares `k` has moved.",rule:"A variable declared inside a loop body is new in every round; one declared outside keeps its value."},
   {t:"co",kind:"breaks",title:"When this breaks",text:"\"A `for` loop body runs at least once\" is false. If the condition fails at the start, the body never runs and the step expression never runs either."},
   {t:"handTrace",title:"Carry the counter",prompt:"For the `|01|23|` program, give `k` after each outer round.",cols:["row","k after the round"],given:[["0","0"],["1","2"],["2","4"]],blanks:[[0,1],[1,1],[2,1]],key:["0","2","4"]}
  ],
  deep:[
   {t:"trace",title:"The nested loop, test by test",cols:["row","k at test","limit","printed"],rows:[["0","0","0","|"],["1","0","2","0"],["1","1","2","1"],["1","2","2","|"],["2","2","4","2"],["2","3","4","3"],["2","4","4","|"]],notes:["false at once","true","true","false, then the bar","true","true","false, then the bar"]}
  ],
  remember:["`while` and `for` test first.","`do`-`while` runs once before its first test.","A counter declared outside an inner loop is not reset."],
  teachBack:{prompt:"In which single situation do `while` and `do`-`while` give different output?",model:"When the condition is false the first time: only the `do`-`while` body runs."},
  quiz:[
   T("NUM","jc-lp-q1","loops","easy",null,"How many lines print?\n"+J(`public class Main {
    public static void main(String[] args) {
        int i = 10;
        do {
            System.out.println(i);
            i += 3;
        } while (i < 10);
    }
}`),1,["Does the body run before the test?","What is `i` at the test?"],"The body prints once, and `13 < 10` is false.",A(115)),
   T("SA","jc-lp-q2","loops","medium","BOUNDARY","Type the printed line.\n"+J(`public class Main {
    public static void main(String[] args) {
        for (int i = 0; i < 3; i++) {
            for (int j = i; j < 2; j++) {
                System.out.print(i + "" + j + " ");
            }
        }
    }
}`),"00 01 11",["Where does `j` start?","What happens when `i` is 2?"],"For `i = 2` the inner test fails at once, so it prints `00 01 11`.",A(116)),
   M("jc-lp-q3","loops","medium","REVERSE","The loop must print nothing. `int n = 8;` Which loop does that?",[
    ["`while (n < 8) { System.out.println(n); }`","The test is false before the first round."],
    ["`do { System.out.println(n); } while (n < 8);`","The body runs once.","Testing a `do` loop first"],
    ["`for (int i = n; i <= 8; i++) { System.out.println(i); }`","The test is true once.","Reading `<=` as `<`"]],["Which loops test first?","Check the test with the starting value."],"Only a test-first loop with a false condition stays silent.",A(117))
  ]
 },
 /* ---------------- arrays ---------------- */
 {id:"jc-arrays",title:"Arrays and references",studying:"what a method receives when you pass an array or a number",why:"output depends on whether a change is seen by the caller",plain:"Methods get copies; sometimes the copy is an arrow.",concepts:["array-refs"],needs:["r-class"],
  invariant:"Java always passes a copy of the variable's content; for an array or object that content is a reference.",
  levers:["Reassign the parameter instead of writing into it","Pass a plain `int`","Copy with `clone()`","Use a two-dimensional array"],
  terms:[["reference","an arrow to an object on the heap"],["alias","a second arrow to the same object"],["heap","the memory area where objects live"]],
  diagnostic:T("NUM","jc-arr-d","array-refs","medium",null,"`int[] a = {3}; int[] b = a; b[0] = 8;` What is `a[0]`?",8,["How many arrays are there?","`b` is an alias."],"One array, two names.",A(103)),
  core:[
   {t:"p",text:"Give a friend a **copy of your house key**. If they paint the wall, your wall is painted. If they throw their key away and cut a key to another house, your key still opens your house."},
   {t:"p",text:"An array variable is such a key. Passing it to a method copies the key, not the house. The analogy stops at plain numbers: an `int` variable holds the number itself, so the method gets a separate number."},
   {t:"p",text:"**Why is there no way to move the caller's arrow?** The parameter is a new variable inside the method's own memory. Assigning to it changes that variable only."},
   {t:"ex",level:"foundation",title:"Write, then replace",problem:"What do the two print lines show?",code:PASS,lang:"java",asked:"Two lines.",idea:"Separate writes into the array from assignments to the parameter.",steps:["`bump` writes into the shared array, so `v[0]` becomes 11.","`swapOut` assigns a new array to its parameter `data`.","The increment changes the new array only.","`v` still refers to the first array: element 11, length 2."],answer:"`11`, then `11 of 2`",mistake:"Believing `swapOut` replaces `v`.",asserts:A(121)},
   P_PASS,
   {t:"whatIf",base:"The program prints `11` and `11 of 2`.",twists:[
    {change:"`swapOut` returns the new array and `main` writes `v = swapOut(v);`.",predict:"What is the second line?",answer:"It prints `100 of 1`.",why:"Now the caller itself moves its arrow to the returned array.",asserts:A(122)},
    {change:"`main` calls `bump(v.clone());` instead of `bump(v);`.",predict:"What prints?",answer:"It prints `1` and `1 of 2`.",why:"`bump` writes into a separate copy.",asserts:A(123)}
   ]},
   {t:"ex",level:"exam",title:"A number, an alias, a new arrow",problem:"What are the three values?",code:COPY,lang:"java",asked:"One line.",idea:"A number is copied; an array arrow is shared until one side moves.",steps:["`raise` changes its own copy of 4, so `score` stays 4.","`q` is an alias of `p`; writing `q[0] = 7` changes the shared array.","`q` then moves to a new array holding 0.","`p` still sees 7."],answer:"`4 7 0`",mistake:"Letting the last assignment to `q` affect `p`.",asserts:A(124)},
   {t:"contrast",title:"Into the box or move the arrow",lang:"java",left:{label:"Write into it",code:"static void f(int[] d) {\n    d[0] = 5;\n}"},right:{label:"Reassign",code:"static void f(int[] d) {\n    d = new int[] {5};\n}"},diff:"An index on the left of `=` against the bare name.",rule:"The caller sees writes into the shared object, never a reassigned parameter."},
   {t:"co",kind:"breaks",title:"When this breaks",text:"\"`clone()` gives an independent array\" fails for an array of arrays. The copy is only one level deep: both outer arrays still point at the same rows until one is replaced."},
   {t:"code",lang:"java",title:"A shallow grid copy",src:GRID,lines:[[4,"copies the outer array: two arrows to the same rows"],[5,"writes into a shared row"],[6,"replaces a row in the copy only"],[7,"prints `50 3` [assert:Tjava_core-125]"]]}
  ],
  deep:[
   {t:"trace",title:"The grid program",cols:["After line","g[0][0]","h[1][0]"],rows:[["4","1","3"],["5","50","3"],["6","50","60"]],notes:["rows shared","shared row changed","only the copy's slot moved"]},
   {t:"co",kind:"notice",text:"`a.length` is a field of the array, written without parentheses. A `String` uses `length()`."}
  ],
  remember:["A parameter is a copy of the caller's value.","For arrays that value is a reference.","Writes through a reference are shared; reassignment is local.","`clone()` of a 2-D array shares the rows."],
  teachBack:{prompt:"Why can a method change an array element but not make the caller's variable point elsewhere?",model:"It holds a copy of the arrow: the arrow reaches the same array, but moving the copy leaves the original arrow alone."},
  quiz:[
   T("SA","jc-arr-q1","array-refs","medium",null,"Type the printed line.\n"+J(`public class Main {
    static void clear(int[] x) {
        x[1] = 0;
        x = new int[] {7, 7};
    }
    public static void main(String[] args) {
        int[] d = {5, 6};
        clear(d);
        System.out.println(d[0] + d[1]);
    }
}`),"5",["Which line changes the shared array?","`+` adds two numbers here."],"Only `d[1]` becomes 0, so the sum printed is `5`.",A(126)),
   M("jc-arr-q2","array-refs","medium","REVERSE","`int[] a = {1};` After the line, `a[0]` must still be 1 while `b[0]` is 2. Which lines achieve this?",[
    ["`int[] b = a.clone(); b[0] = 2;`","The write goes into a copy."],
    ["`int[] b = {2};`","A separate array."],
    ["`int[] b = a; b[0] = 2;`","`b` is an alias, so `a[0]` changes.","Treating `=` as a copy"]],["How many arrays exist after the line?","An alias shares writes."],"Only lines that end with a second array keep `a` unchanged.",A(127)),
   T("TF","jc-arr-q3","array-refs","easy","FLIP","A method that receives an `int` can change the caller's `int` variable by assigning to the parameter.","False",["What is copied?","Which variable is assigned?"],"The parameter is a separate variable.",A(124))
  ]
 },
 /* ---------------- stack ---------------- */
 {id:"jc-stack",title:"Activation records",studying:"the memory each method call gets, and the order calls finish",why:"theory questions list what a record holds and when it disappears",plain:"Every unfinished call keeps its own notes.",concepts:["activation"],
  invariant:"Each call gets one new record on top of the stack, and that record is removed only when its call ends.",
  levers:["Make the call recursive or not","Move a print before or after the call","Remove the stopping case","Ask what the record holds"],
  terms:[["activation record","the block of memory for one method call; also called a stack frame"],["control link","the record's pointer to the caller's record"],["return address","where the caller continues afterwards"],["return-value link","where the result must be put"]],
  core:[
   {t:"p",text:"You are reading a book, stop to look up a word, and while reading the entry stop again to check a symbol. You finish the **newest** task first and then go back to the one under it. Each paused task needs a bookmark."},
   {t:"p",text:"A method call is a task and its bookmark is the **activation record**. The course lists what it holds: parameters, local variables, a control link, a return address and a return-value link. The bookmark picture stops at one point: a record also holds the task's own variables, not only the place."},
   {t:"p",text:"**Why a stack?** A caller cannot continue until its callee returns, so the call made last always ends first. That last-in, first-out order is exactly what a stack gives."},
   {t:"table",title:"Inside one record",head:["Part","Answers"],rows:[["parameters","what was passed in?"],["local variables","what has this call computed?"],["control link","whose record is below mine?"],["return address","where does the caller continue?"],["return-value link","where does my result go?"]]},
   {t:"ex",level:"foundation",title:"Two calls deep",problem:"What prints, and how many records exist at the deepest point?",code:CALLS,lang:"java",asked:"The number and the depth.",idea:"Push at each call, pop at each return.",steps:["`main` calls `twice(6)`: two records.","`twice` calls `add(6, 6)`: three records.","`add` returns 12 and its record is removed.","`twice` returns `r`, and `main` prints 12."],answer:"`12`, with at most three records",mistake:"Counting only recursive calls as new records.",asserts:A(131)},
   P_CALLS,
   {t:"yourMove",title:"Who goes next?",id:"jc-ym-1",state:{mem:{stack:[{frame:"main",vars:{}},{frame:"twice",vars:{n:"6",r:"?"}},{frame:"add",vars:{a:"6",b:"6"}}],heap:[]}},prompt:"`add` is about to return. What happens next?",choices:["The record of `main` is removed","The record of `add` is removed and `twice` continues","The record of `twice` is removed first"],key:1,why:["`main` is at the bottom and is still unfinished.","The top record ends, and its caller resumes at the return address.","`twice` is still paused below `add`; it cannot finish first."]},
   {t:"ex",level:"exam",title:"Work on the way back",problem:"`sumTo` prints **after** its recursive call. What is the output?",code:DOWN,lang:"java",asked:"All lines.",idea:"Go down until the stopping case, then print while popping.",steps:["`sumTo(3)` calls `sumTo(2)`, then `sumTo(1)`, then `sumTo(0)`, each in a new record with its own `n`.","`sumTo(0)` returns 0 without printing.","The record for 1 resumes: it prints `back in 1` and returns 1.","Then 2 prints and returns 3; then 3 prints and returns 6.","`main` prints `total 6`."],answer:"`back in 1`, `back in 2`, `back in 3`, `total 6`",mistake:"Printing 3 first because it was called first.",asserts:A(132)},
   {t:"whatIf",base:"`sumTo(3)` prints `back in 1`, `back in 2`, `back in 3`, `total 6`.",twists:[
    {change:"The print moves above the line with the recursive call.",predict:"In what order do the three lines print?",answer:"It prints `back in 3`, `back in 2`, `back in 1`, `total 6`.",why:"Each call now speaks while the stack is growing.",asserts:A(133)},
    {change:"The `if` that returns 0 is deleted.",predict:"How does the program end?",answer:"It compiles, then fails with `StackOverflowError`.",why:"Records are pushed with no call ever returning, until the stack is full.",asserts:A(134)}
   ]},
   {t:"co",kind:"breaks",title:"When this breaks",text:"\"A record disappears when its variables are no longer used\" is false. It stays until the call returns or an exception leaves the method."}
  ],
  deep:[
   {t:"trace",title:"The stack during sumTo(3)",cols:["Moment","Records, bottom first"],rows:[["deepest point","main, 3, 2, 1, 0"],["after 0 returns","main, 3, 2, 1"],["after 1 returns","main, 3, 2"],["after 3 returns","main"]]},
   {t:"co",kind:"extra",text:"The Java Virtual Machine Specification, section 2.6, calls these records frames. The course adds the names of the links."}
  ],
  remember:["One record per unfinished call.","It holds parameters, locals and the links back.","Last called, first finished.","Recursion only means many records for the same method."],
  teachBack:{prompt:"Why does a print placed after a recursive call appear in reverse order of the calls?",model:"Each call reaches that print only after its callee has returned, so the newest call prints first."},
  quiz:[
   M("jc-st-q1","activation","easy",null,"Which items belong to an activation record?",[
    ["The parameters of the call","They live in the record."],
    ["The return address","It tells where the caller continues."],
    ["Every object the method creates","Objects live on the heap.","Putting objects on the stack"]],["What is private to one call?","Where do objects live?"],"Parameters and links are in the record; objects are on the heap."),
   T("SA","jc-st-q2","activation","medium","REVERSE","Type the printed text.\n"+J(`public class Main {
    static void count(int n) {
        if (n == 0) return;
        System.out.print(n);
        count(n - 1);
        System.out.print(n);
    }
    public static void main(String[] args) {
        count(3);
    }
}`),"321123",["What prints on the way down?","What prints on the way back?"],"Each call prints before and after the deeper call, giving `321123`.",A(135)),
   T("NUM","jc-st-q3","activation","medium","BOUNDARY","`static void count(int n) { if (n == 0) return; System.out.print(n); count(n - 1); System.out.print(n); }` How many characters does `count(0);` print?",0,["Is the stopping test true at once?","Which prints are reached?"],"The method returns before either print.",A(136))
  ]
 },
 /* ---------------- equality ---------------- */
 {id:"jc-equals",title:"Same object or same value",studying:"what `==` answers for text and boxed numbers",why:"collections and cloning questions rest on this difference",plain:"Two things can look alike without being one thing.",concepts:["ref-equality","boxing-cache"],
  invariant:"Between two references, `==` is true only when both reach the same object.",
  levers:["Build the text with `new` or at run time","Move a boxed value past 127","Make one side a plain `int`","Call `equals` instead"],
  terms:[["literal","a value written directly in the code, such as `\"tea\"`"],["interned","stored once in a shared pool and reused"],["boxing","wrapping a primitive value in an object such as `Integer`"],["unboxing","taking the primitive value out again"]],
  core:[
   {t:"p",text:"Two identical bus tickets say the same thing but are two pieces of paper. Two friends reading **one** poster look at the same piece of paper. \"Same words\" and \"same paper\" are different questions."},
   {t:"p",text:"`equals` asks about the words. `==` between objects asks about the paper. Java saves memory by sometimes handing out the **same** paper: equal string literals are interned. The analogy stops there, because you must know exactly when sharing is guaranteed."},
   {t:"p",text:"**Why only sometimes?** A literal is known to the compiler, so one pooled object can serve every use. `new String` asks for a fresh object. Text joined from a variable is built while the program runs, so it is a new object too."},
   {t:"ex",level:"foundation",title:"Four ways to ask about tea",problem:"Predict the four lines.",code:TEXT,lang:"java",asked:"Four boolean values.",idea:"Draw where each string object comes from.",steps:["`a` and `b` use one literal, so `a == b` is `true`.","`c` was made with `new`: another object, `false`.","`d` was joined at run time from a variable: another object, `false`.","`a.equals(d)` compares the letters: `true`."],answer:"`true`, `false`, `false`, `true`",mistake:"Answering from the letters alone.",asserts:A(141)},
   {t:"whatIf",base:"The program prints `true`, `false`, `false`, `true`.",twists:[
    {change:"`half` is declared `final`.",predict:"What is the third line?",answer:"It prints `true`.",why:"A `final` variable with a literal value makes `half + \"a\"` a constant the compiler can compute and intern.",asserts:A(142)},
    {change:"The third test becomes `a == d.intern()`.",predict:"What is the third line?",answer:"It prints `true`.",why:"`intern()` returns the pooled object with those letters.",asserts:A(143)}
   ]},
   {t:"ex",level:"exam",title:"Boxes small and large",problem:"Predict the four lines.",code:BOXES,lang:"java",asked:"Four boolean values.",idea:"Small boxes are shared; a plain `int` forces a number comparison.",steps:["100 lies between -128 and 127, so both variables get the shared box: `true`.","500 is outside that range; on this JDK two boxes are made: `false`.","`equals` compares the numbers: `true`.","`raw` is an `int`, so `p` is unboxed and the numbers match: `true`."],answer:"`true`, `false`, `true`, `true`",mistake:"Concluding from the small case that `==` compares boxed values.",asserts:A(144)},
   {t:"contrast",title:"One declaration, one answer",lang:"java",left:{label:"Two boxes",code:"Integer a = 900;\nInteger b = 900;\nboolean s = a == b;"},right:{label:"A box and a number",code:"Integer a = 900;\nint b = 900;\nboolean s = a == b;"},diff:"The declared type of `b`.",rule:"Two references compare identity; a reference and a primitive compare values."},
   {t:"co",kind:"breaks",title:"When this breaks",text:"A test with small numbers proves nothing about large ones. The language guarantees shared boxes from -128 to 127; outside that range it promises nothing, and the default on this JDK gives separate objects."}
  ],
  deep:[
   {t:"table",title:"When two names reach one object",head:["Written","Same object?"],rows:[["two equal string literals","yes"],["`new String(\"x\")` and a literal","no"],["text joined from a non-final variable","no"],["`Integer` 127 twice by boxing","yes"],["`Integer` 128 twice by boxing","no on this JDK, not guaranteed"],["`Character` boxes from 0 to 127","yes"]]},
   {t:"co",kind:"extra",text:"The Java Language Specification, section 5.1.7, states the boxing guarantee, and section 3.10.5 states string interning."}
  ],
  remember:["`==` on references asks \"one object?\".","Equal literals are one object; `new` and run-time joining make others.","Boxes from -128 to 127 are shared.","`Integer == int` compares numbers."],
  teachBack:{prompt:"Why does `==` between two `Integer` variables seem to work in a small test and fail later?",model:"Small values share one cached box, so identity and equality agree by accident; large values get separate boxes."},
  quiz:[
   M("jc-eq-q1","ref-equality","easy",null,"With `String s = new String(\"go\");`, which expressions are `true`?",[
    ["`s.equals(\"go\")`","The letters match."],
    ["`s.intern() == \"go\"`","`intern()` returns the pooled object."],
    ["`s == \"go\"`","`new` made a separate object.","Comparing letters with `==`"]],["Which one asks about letters?","What did `new` create?"],"Content checks and the pooled object match; the new object does not.",A(145)),
   M("jc-eq-q2","boxing-cache","medium","BOUNDARY","`Integer a = V, b = V;` For which value `V` is `a == b` guaranteed `true`?",[
    ["`128`","One past the upper end.","Moving the limit by one"],
    ["`-128`","It is the lower end of the shared range."],
    ["`-129`","One below the lower end.","Moving the limit by one"],
    ["`1000`","Far outside the range.","Assuming all boxes are shared"]],["What is the guaranteed range?","Check both ends."],"Only values from -128 to 127 are guaranteed.",A(146)),
   T("TF","jc-eq-q3","boxing-cache","medium","FLIP","`Integer big = 4000; int n = 4000; System.out.println(big == n);` prints `true`.","True",["One side is a primitive.","What happens to the box?"],"The box is unboxed and the numbers are compared.",A(147))
  ]
 }
 ],
 practice:[
  T("SA","jc-p1","loops","medium","BOUNDARY","Type the printed line.\n"+J(`public class Main {
    public static void main(String[] args) {
        int t = 0;
        for (int i = 4; i < 4; i++) {
            t += 10;
        }
        do {
            t++;
        } while (t < 1);
        System.out.println(t);
    }
}`),"1",["Does the `for` body run?","How often does the `do` body run?"],"The `for` loop is skipped and the `do` body runs once, so it prints `1`.",A(201)),
  M("jc-p2","loops","hard","REVERSE","`int c = 0; for (int i = 0; i < 3; i++) { /* INNER */ }` Which inner statement leaves `c` equal to 6?",[
    ["`for (int j = 0; j < i; j++) c++;`","Adds 0, 1 and 2, giving 3.","Reading `<` as `<=`"],
    ["`for (int j = 0; j <= i; j++) c++;`","Adds 1, 2 and 3."],
    ["`for (int j = 0; j < 3; j++) c++;`","Adds 3 each round, giving 9.","Ignoring the outer variable"]],["Count the inner rounds for each `i`.","They must add to 6."],"The inner loop must run 1, 2 and 3 times.",A(202)),
  T("SA","jc-p3","array-refs","medium",null,"Type the printed line.\n"+J(`public class Main {
    static int[] shift(int[] src) {
        int[] out = new int[src.length];
        for (int i = 0; i < src.length; i++) {
            out[i] = src[i] * 10;
        }
        return out;
    }
    public static void main(String[] args) {
        int[] a = {1, 2};
        int[] b = shift(a);
        System.out.println(a[1] + " " + b[1]);
    }
}`),"2 20",["Does `shift` write into `src`?","How many arrays exist?"],"A new array is filled and returned, so it prints `2 20`.",A(203)),
  T("SA","jc-p4","array-refs","hard","REP-SHIFT","A picture shows `x` and `y` both pointing at an array holding `{2, 5}`. Then `y[0] = x[1];` and `y = new int[] {0};` run. Type `x[0]`, a space, and `y[0]`.","5 0",["The first write goes into the shared box.","The second line moves one arrow."],"The shared array gets 5 at index 0, then only `y` moves, so the values are `5 0`.",A(204)),
  M("jc-p5","activation","medium","FLIP","Method `a` calls `b`, and `b` returns before `a` calls `c`. What is the largest number of records among `main`, `a`, `b` and `c`, when only `main` calls `a`?",[
    ["4","`b` is gone before `c` starts.","Keeping finished calls"],
    ["2","A callee adds its own record.","Forgetting the callee"],
    ["3","At most `main`, `a` and one of `b` or `c`."]],["When is the record of `b` removed?","Count the deepest moment."],"`b` and `c` are never on the stack together.",A(205)),
  M("jc-p6","activation","hard","REVERSE","A stack holds, from bottom to top: `main`, `p`, `q`. Which statements are true?",[
    ["The control link of `q` leads to the record of `p`","It points to the caller."],
    ["`q` must end before `p` can continue","The caller is paused."],
    ["The control link of `p` leads to the record of `q`","It points down to `main`.","Reading the link upwards"],
    ["All three calls must be recursive","Any call creates a record.","Linking the stack to recursion only"]],["Who called whom?","Links point to the caller."],"Each record links to the one below it."),
  T("TF","jc-p7","ref-equality","medium","FLIP","Two arrays created with `new int[] {1}` are equal under `==`.","False",["How many `new` calls are there?","`==` compares references."],"Two objects, so `==` is `false`.",A(206)),
  M("jc-p8","ref-equality","medium",null,"`String a = \"up\"; String b = \"u\" + \"p\";` What is `a == b`?",[
    ["`true`","Joining two literals is done by the compiler and the result is interned."],
    ["`false`","That would need a part held in a non-final variable.","Treating every join as run-time"],
    ["Compilation error","Comparing strings with `==` is legal.","Mixing compile time and run time"]],["Are both parts constants?","When is the join computed?"],"A constant expression is interned.",A(207)),
  M("jc-p9","ref-equality","hard","REVERSE","`String k = \"on\";` Which declarations make `k == m` false while `k.equals(m)` is true?",[
    ["`String m = new String(\"on\");`","A fresh object with equal letters."],
    ["`String o = \"o\"; String m = o + \"n\";`","Built at run time."],
    ["`String m = \"on\";`","The same interned literal.","Forgetting interning"],
    ["`String m = \"no\";`","The letters differ, so `equals` is false.","Checking only one condition"]],["Which declarations create a new object?","The letters must still match."],"A new object with the same letters satisfies both.",A(208)),
  T("SA","jc-p10","boxing-cache","hard","BOUNDARY","Type the two printed words separated by a space.\n"+J(`public class Main {
    public static void main(String[] args) {
        Integer a = 127, b = 127;
        Integer c = 128, d = 128;
        System.out.println((a == b) + " " + (c == d));
    }
}`),"true false",["Where does the shared range end?","On this JDK, what happens past it?"],"127 is cached and 128 is not on this JDK, so it prints `true false`.",A(209)),
  M("jc-p11","boxing-cache","medium","FLIP","`Integer m = 600, n = 600;` Which expressions are `true`?",[
    ["`m.equals(n)`","Compares the numbers."],
    ["`m.intValue() == n`","One side is primitive, so values are compared."],
    ["`m <= n && m >= n`","Ordering operators unbox both sides."],
    ["`m == n`","Two different boxes on this JDK.","Expecting `==` to compare values"]],["Which operators force unboxing?","Plain `==` on two boxes does not."],"Only the reference comparison is false.",A(210)),
  T("TF","jc-p12","boxing-cache","medium",null,"`Character x = 'q', y = 'q';` makes `x == y` `true`.","True",["What is the code of the letter?","Which characters are cached?"],"Characters up to 127 are shared boxes.",A(211))
 ],
 remember:{
  facts:["`do`-`while` tests after the body.","Arguments are copied; for arrays and objects the copy is a reference.","Each unfinished call has one activation record: parameters, locals, control link, return address, return-value link.","`==` on references compares identity.","Literals are interned; boxes from -128 to 127 are shared."],
  traps:[{text:"A method can replace the caller's array by assigning its parameter",cause:"Confusing the copied reference with the original variable"},
   {text:"Only recursive calls use the stack",cause:"Meeting the stack first through recursion"},
   {text:"`==` compares the letters of two strings",cause:"Interned literals make it look right"},
   {text:"An inner counter restarts by itself",cause:"Not checking where it is declared"}],
  formulas:[
   {tex:"`do { body } while (c);`",means:"the body runs, then `c` is tested",when:"a `do` loop",breaksWhen:"you read it as `while`: a false `c` still gives one round"},
   {tex:"`f(arr)` copies the reference",means:"writes inside `f` are visible outside",when:"arrays and objects",breaksWhen:"`f` assigns a new object to its parameter"},
   {tex:"`a == b` for references",means:"same object",when:"both sides are objects",breaksWhen:"one side is a primitive: the box is unboxed and values are compared"},
   {tex:"boxing cache `-128..127`",means:"equal values share a box",when:"boxing conversions",breaksWhen:"the value is outside the range: no guarantee"}],
  cues:[["output of nested loops","make a table of counters"],["array passed to a method","draw the heap box and the arrows"],["activation record statements","check each against the five parts"],["`==` on text or boxes","ask where each object came from"]],
  selector:[["`while`","`do`-`while`","must the body run once?"],["`==`","`equals`","identity or contents"],["alias","`clone()`","shared or separate"]],
  examMoves:[["loop output","table of counters",90,"the loop count matches the condition"],["reference passing","one box per `new`",60,"reassigned parameters ignored by the caller"],["record theory","judge each sentence alone",45,"objects are not in records"]],
  hooks:["Copy the arrow, not the box.","Last in, first out."]
 },
 methodCards:[
  {qType:"Loop output",recipe:"Write a row for every test; note whether the test comes before or after the body."},
  {qType:"Array through a method",recipe:"Draw arrows; apply writes to boxes and reassignments to one arrow only."},
  {qType:"Activation record statements",recipe:"Check the sentence against parameters, locals, control link, return address, return-value link."},
  {qType:"Equality questions",recipe:"For each side name the object's origin: literal, `new`, run-time join, cached box or primitive."}
 ],
 flash:[
  {front:"Which loop always runs its body once?",back:"`do`-`while`.",kind:"idea"},
  {front:"First move for nested loops?",back:"A table with every counter.",kind:"move"},
  {front:"What does passing an array copy?",back:"The reference.",kind:"idea"},
  {front:"Five parts of an activation record?",back:"Parameters, locals, control link, return address, return-value link.",kind:"idea"},
  {front:"Where does the control link point?",back:"To the caller's record.",kind:"idea"},
  {front:"Guaranteed boxed range?",back:"-128 to 127.",kind:"idea"},
  {front:"When does `==` with a box compare values?",back:"When the other side is a primitive.",kind:"breaks"},
  {front:"When does `clone()` still share data?",back:"When the elements are references, such as rows of a 2-D array.",kind:"breaks"},
  {front:"Missing stopping case in recursion?",back:"`StackOverflowError` at run time.",kind:"move"}
 ],
 test:[
  T("SA","jc-t1","loops","medium","FLIP","Type the printed line.\n"+J(`public class Main {
    public static void main(String[] args) {
        int w = 3;
        do {
            System.out.print(w);
        } while (--w > 3);
        System.out.print(" " + w);
    }
}`),"3 2",["The body runs before the test.","The test changes `w`."],"One round prints 3, the test lowers `w` to 2, so the output is `3 2`.",A(221)),
  T("NUM","jc-t2","loops","medium",null,"How many times is `x` printed?\n"+J(`public class Main {
    public static void main(String[] args) {
        int j = 0;
        for (int i = 0; i < 4; i++) {
            while (j < i) {
                System.out.println("x");
                j++;
            }
        }
    }
}`),3,["`j` is never reset.","How far does `j` travel in total?"],"`j` moves from 0 to 3 once.",A(222)),
  T("SA","jc-t3","array-refs","hard","BOUNDARY","Type the printed line.\n"+J(`public class Main {
    static void edit(int[] x, int[] y) {
        x[0] = y[0] + 1;
    }
    public static void main(String[] args) {
        int[] k = {5};
        edit(k, k);
        edit(k, k);
        System.out.println(k[0]);
    }
}`),"7",["Both parameters reach one array.","Apply the call twice."],"The same array is read and written, so it grows from 5 to `7`.",A(223)),
  M("jc-t4","array-refs","medium",null,"Which statements about arrays are true?",[
    ["Passing an array copies a reference","The array object is not copied."],
    ["A method can change an element seen by the caller","Both reach one object."],
    ["A new `int` array contains random values","It is filled with zeros.","Carrying over another language"]],["What is copied?","What are the default values?"],"References are copied and defaults are zero.",A(224)),
  T("TF","jc-t5","activation","easy",null,"An activation record is removed as soon as the method declares its first local variable.","False",["When does a call end?","Declaring a variable ends nothing."],"The record stays until the call ends."),
  T("SA","jc-t6","activation","hard","REVERSE","Type the printed text.\n"+J(`public class Main {
    static void dig(int n) {
        if (n > 2) return;
        dig(n + 1);
        System.out.print(n);
    }
    public static void main(String[] args) {
        dig(0);
    }
}`),"210",["Nothing prints on the way down.","The newest call prints first."],"Printing happens while popping, giving `210`.",A(225)),
  M("jc-t7","ref-equality","medium",null,"`StringBuilder a = new StringBuilder(\"z\"); StringBuilder b = a; a.append(\"z\");` What is true?",[
    ["`a == b`","Both names reach one object."],
    ["`b.toString().equals(\"zz\")`","The change is seen through `b`."],
    ["`b.toString() == \"zz\"`","`toString()` makes a new string.","Comparing letters with `==`"]],["How many builders exist?","What does `toString()` return?"],"One builder; its text is a fresh string.",A(226)),
  T("SA","jc-t8","boxing-cache","hard","BOUNDARY","Type the two printed words separated by a space.\n"+J(`public class Main {
    public static void main(String[] args) {
        Integer a = -128, b = -128;
        Integer c = -129, d = -129;
        System.out.println((a == b) + " " + (c == d));
    }
}`),"true false",["Where is the lower end?","One step below is outside."],"-128 is cached and -129 is not on this JDK, so it prints `true false`.",A(227))
 ],
 checklist:["I can trace nested loops with a counter table","I can say whether a caller sees a change made in a method","I can list the parts of an activation record","I can predict `==` for literals, `new` strings and boxed numbers"],
 cheat:{
  methods:["Table of counters for loops.","One heap box per `new`.","Push on call, pop on return.","Name each object's origin before using `==`."],
  traps:["`do` runs before testing.","Reassigned parameters stay local.","Objects are not stored in records.","Cache ends at 127."]
 }
});
})();
