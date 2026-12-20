/* Synchronized visualizer stage for python-fund. Fresh code; output checked in tests/assertions_stages.py (Tstages-04). */
APP.registerStages("python-fund",[
{sec:"decorate",stage:{id:"py-registry",title:"A decorator that files functions in a table, as a route does",asserts:["Tstages-04"],H:236,
 nodes:[
  {id:"code",title:"The program",x:8,y:4,w:324,h:56,lines:["ROUTES = {}","def menu(path): returns register(func)"]},
  {id:"deco",title:"Running now",x:8,y:96,w:324,h:42,lines:["nothing yet"]},
  {id:"table",title:"ROUTES",x:8,y:174,w:324,h:58,lines:["empty"]}],
 links:[["code","deco"],["deco","table"]],
 frames:[
  {caption:"Python reaches @menu(\"/soup\"). The call to menu runs now, before soup is ever called.",on:["deco"],
   set:{deco:["menu(\"/soup\") returns register"]},edge:{from:"code",to:"deco",label:"@menu(\"/soup\")",dir:"req"},
   metrics:[["Moment","definition"],["Entries","0"],["Bodies run","0"]],
   strip:{title:"Terminal output",rows:["menu /soup"],mark:[0]}},
  {caption:"register receives the new function and files it under the path.",on:["deco","table"],
   set:{deco:["register(soup)"],table:["/soup points to soup"]},edge:{from:"deco",to:"table",label:"ROUTES[path] = func",dir:"req"},
   metrics:[["Moment","definition"],["Entries","1"],["Bodies run","0"]],
   strip:{title:"Terminal output",rows:["menu /soup","filed soup"],mark:[1]}},
  {caption:"register returns the same function, so the name soup is unchanged. Nothing wraps it.",on:["deco"],
   set:{deco:["returns func: soup is still soup"],table:["/soup points to soup"]},edge:{from:"deco",to:"code",label:"return func",dir:"res"},
   metrics:[["Moment","definition"],["Entries","1"],["Bodies run","0"]],
   strip:{title:"Terminal output",rows:["menu /soup","filed soup"]}},
  {caption:"The second decorator does the same for tea. Still no function body has run.",on:["table"],
   set:{deco:["register(tea)"],table:["/soup points to soup","/tea points to tea"]},edge:{from:"deco",to:"table",label:"ROUTES[path] = func",dir:"req"},
   metrics:[["Moment","definition"],["Entries","2"],["Bodies run","0"]],
   strip:{title:"Terminal output",rows:["menu /soup","filed soup","menu /tea","filed tea"],mark:[2,3]}},
  {caption:"Now the program looks up \"/tea\" and calls what it finds. This is the first time a body runs.",on:["table","deco"],
   set:{deco:["ROUTES[\"/tea\"]() runs tea"],table:["/soup points to soup","/tea points to tea"]},edge:{from:"table",to:"deco",label:"look up /tea, then call",dir:"res"},
   metrics:[["Moment","call"],["Entries","2"],["Bodies run","1"]],
   strip:{title:"Terminal output",rows:["menu /soup","filed soup","menu /tea","filed tea","mint tea"],mark:[4]}},
  {caption:"A path that was never filed is not in the table. A web framework answers this case with 404.",on:["table"],
   set:{deco:["ROUTES.get(\"/pie\") is None"],table:["/soup points to soup","/tea points to tea"]},edge:{from:"table",to:"deco",label:"no entry for /pie",dir:"res"},
   metrics:[["Moment","call"],["Entries","2"],["Bodies run","1"]],
   strip:{title:"Terminal output",rows:["menu /soup","filed soup","menu /tea","filed tea","mint tea","None"],mark:[5]}}
 ]}}
]);
