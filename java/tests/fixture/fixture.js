/* ENGINE FIXTURE (test only, loaded with ?fixture=1). Registers one extra topic; its files are fetched on demand like
 * any other topic: data/topic-fixture.js, data/patch-fixture-q2.js, data/pyqs/q2/fixture.js. counts.js beside this file
 * is generated (node tests/gen_counts.js --fixture). */
/* the fixture stands alone: it borrows real past-question ids, so the built topics are switched off while it runs */
APP.manifest.topics.forEach(function(m){m.status="planned";m.packs={}});
APP.manifest.topics.push({id:"fixture",name:"Engine fixture: references, pipelines and question types",short:"Fixture",mark:"FX",weeks:[3],status:"ready",fixture:true,base:"tests/fixture/data/",uses:["oop-dispatch"],
 why:"Test page for the engine: every block type and every question type, with three real past questions.",
 subs:[{id:"fx-casting",week:3,name:"References and casting",aliases:[]},{id:"fx-pipelines",week:3,name:"Pipelines",aliases:[]},{id:"fx-signatures",week:3,name:"Signatures",aliases:[]}],
 expected:{},packs:{q2:["fixture.js"]},patches:["patch-fixture-q2.js"]});
APP.registerRefreshers([{id:"rf-fixture",title:"What a reference is",summary:"A fixture refresher.",upgradesTo:"java-core",
 blocks:[{t:"p",text:"A variable of a class type holds a **reference**: an arrow to an object, not the object."}],
 quiz:[{id:"rf1",type:"TF",concept:"ref-copy",stem:"Assigning one object variable to another makes a second object.",key:"False",diff:"easy",hints:["Count the uses of `new`.","Only `new` makes an object."],explain:"Assignment copies the arrow, so both variables point to one object.",tag:"[ADDED]"}]}]);
if(!APP.glossary.some(function(g){return g.term==="reference"}))APP.registerGlossary([{term:"reference",def:"An arrow from a variable to an object."}]);
