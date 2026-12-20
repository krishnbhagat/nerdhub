/* ENGINE FIXTURE patch (test only): one appended section, to test patches. */
(function(){
function ERASE(n){return {kind:"erasure",rows:[{id:"a",source:"<A> void add(A item)",erased:"void add(Object item)",sub:"descriptor (Ljava/lang/Object;)V"},{id:"b",source:"<B> void add(B item)",erased:"void add(Object item)",sub:"descriptor (Ljava/lang/Object;)V"}].slice(0,n)}}
function E3(methods,signatures,clash){return [{label:"Methods",value:methods},{label:"Signatures",value:signatures},{label:"Clash",value:clash}]}
function SIGS(list){return {kind:"table",title:"Erased signatures",head:["Method","After erasure"],items:list.map(function(x){return {id:x[0],cells:[x[0],"`"+x[1]+"`"]}})}}
APP.patchTopic("fixture",{
 sections:[{id:"fx-signatures",title:"Same signature twice",studying:"when two generic methods collide",why:"erasure questions ask it directly",plain:"Two methods that look different can end up identical.",concepts:["name-clash"],
  invariant:"After erasure, a class cannot hold two methods with the same name and parameter classes.",
  levers:["Change one bound","Change the parameter count"],
  core:[
   {t:"p",text:"Imagine two forms that differ only in pencilled notes. Once the notes are rubbed out, the forms are identical. Erasure rubs out type parameters."},
   {t:"player",title:"Rub out the type letters",frames:[
    {canvas:ERASE(1),active:["a"],actionEdge:{from:"a.src",to:"a.out",label:"erase A"},metrics:E3(1,1,"no"),caption:"The first header loses `A`; with no bound it becomes `Object`.",asserts:["Tfixture-37"],sync:SIGS([["a","add(Object)"]])},
    {canvas:ERASE(2),active:["a.out","b.out"],actionEdge:{from:"b.out",to:"a.out",label:"clash"},metrics:E3(2,1,"yes"),caption:"The second header erases to the same signature, so the class does not compile.",asserts:["Tfixture-25"],sync:SIGS([["a","add(Object)"],["b","add(Object)"]])}
   ]},
   {t:"ex",level:"foundation",title:"Two shelves",problem:"`class Shelf { <A> void add(A item) {} <B> void add(B item) {} }`",asked:"Does it compile?",idea:"Erase both and compare.",steps:["`A` has no bound, so it becomes `Object`.","`B` becomes `Object` too.","Two `add(Object)` methods remain."],answer:"It does not compile.",mistake:"Believing different letters make different methods.",asserts:["Tfixture-25"]},
   {t:"whatIf",base:"`Shelf` has two methods that both erase to `add(Object)`.",twists:[
    {change:"`<B extends CharSequence>` replaces `<B>`.",predict:"Does it compile now?",answer:"It compiles.",why:"The erasures are `add(Object)` and `add(CharSequence)`.",asserts:["Tfixture-26"]},
    {change:"The second method gets a second parameter `int n`.",predict:"Does it compile now?",answer:"It compiles.",why:"The parameter lists differ in length.",asserts:["Tfixture-27"]}
   ]},
   {t:"ex",level:"tricky",title:"A bound that collides",problem:"`class Rack { <A extends Comparable<A>> void put(A x) {} void put(Comparable<?> x) {} }`",asked:"Does it compile?",idea:"The first bound is the erasure.",steps:["`A` erases to `Comparable`.","The second method takes raw `Comparable` after erasure.","The two collide."],answer:"It does not compile.",mistake:"Comparing the generic text.",asserts:["Tfixture-28"]},
   {t:"co",kind:"breaks",text:"Overloads on `List<String>` and `List<Integer>` look distinct but erase to the same method."}
  ],
  remember:["Erase, then compare.","Letters do not count.","The first bound replaces the parameter."],
  quiz:[
   {id:"fx-q7",tag:"[ADDED]",concept:"name-clash",type:"TF",stem:"Renaming `T` to `U` removes a name clash.",key:"False",diff:"easy",hints:["What survives erasure?","The name does not."],explain:"Names vanish."},
   {id:"fx-q8",tag:"[ADDED]",concept:"name-clash",type:"MCQ",stem:"`<T extends String> void g(T t)` erases to which header?",options:["`void g(Object t)`","`void g(String t)`","`void g(T t)`"],key:"B",diff:"easy",hints:["Find the bound.","Use it."],explain:"The bound replaces `T`.",optionNotes:{A:{why:"There is a bound.",cause:"Ignoring the bound."},B:{why:"The bound."},C:{why:"`T` is erased.",cause:"Keeping the name."}}},
   {id:"fx-q9",tag:"[ADDED]",concept:"name-clash",type:"NUM",stem:"`Shelf` declares `<A> void add(A a)` and `<B> void add(B b)`. How many distinct erased signatures are there?",key:1,diff:"medium",hints:["Erase both.","Compare."],explain:"Both give `add(Object)`."}
  ]}],
 flash:[{front:"Two unbounded generic overloads?",back:"Name clash.",kind:"breaks"}]
});
})();
