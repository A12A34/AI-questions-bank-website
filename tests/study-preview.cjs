 // Local-only Study Hub preview. Uses in-memory data and a simulated admin.
 const http=require("node:http"),fs=require("node:fs"),path=require("node:path");
 const root=path.resolve(".");
 const sql=fs.readFileSync("supabase/migrations/002_study_hub.sql","utf8");
 const markdown=sql.match(/\$lesson\$([\s\S]*?)\$lesson\$/)[1];
 const lessons=[{id:"dl-neural-networks",semester_id:"s1",subject:"Deep Learning",title:"Introduction to Neural Networks",summary:"Learn how inputs, weights, biases and activations work together.",markdown,status:"published",position:0}];
 const progress=[];
 const user={id:"preview-user",role:"admin",name:"Preview"};
 const fail=(status,message)=>{throw Object.assign(Error(message),{status});};
 const db=async(table,f={},o={})=>{
   if(table==="site_settings")return [{public_access:true}];
   if(table==="study_lessons"){
     if(o.method==="POST"){const row=JSON.parse(o.body);const i=lessons.findIndex(l=>l.id===row.id);if(i<0)lessons.push(row);else lessons[i]=row;return [];}
     return lessons.filter(l=>(!f.id||f.id==="eq."+l.id)&&(!f.status||f.status==="eq."+l.status));
   }
   if(table==="study_progress"){
     if(o.method==="POST"){const p=JSON.parse(o.body),i=progress.findIndex(x=>x.lesson_id===p.lesson_id);if(i<0)progress.push(p);else progress[i]=p;return [];}
     return progress.filter(p=>f.user_id==="eq."+p.user_id);
   }
   return [];
 };
 const route=require("../server/study.cjs").createStudyRoutes({db,fail,requireUser:u=>{if(!u)fail(401,"Sign in");},requireAdmin:u=>{if(u?.role!=="admin")fail(403,"Admin");},validateKey:k=>k});
 const mime={".html":"text/html",".js":"text/javascript",".mjs":"text/javascript",".css":"text/css",".svg":"image/svg+xml",".woff2":"font/woff2",".woff":"font/woff",".ttf":"font/ttf"};
 http.createServer(async(req,res)=>{
   try{
     const url=new URL(req.url,"http://localhost");
     if(url.pathname.startsWith("/api/")){
       const p=url.pathname.slice(5);let raw="";for await(const c of req)raw+=c;
       let result=p==="me"?{user,state:null}:p==="catalog"?{user,settings:{default_semester:"s1"},semesters:[{id:"s1",name:"Semester 1"},{id:"s2",name:"Semester 2"}],folders:[],quizzes:[]}:await route(p,req.method,JSON.parse(raw||"{}"),user);
       res.setHeader("Content-Type","application/json");res.end(JSON.stringify(result||{}));return;
     }
     const name=url.pathname==="/"?"index.html":decodeURIComponent(url.pathname.slice(1));
     if(!/^(index\.html$|(?:js|css|vendor|images)\/)/.test(name))throw Error("Not found");
     const file=path.resolve(root,name);if(!file.startsWith(root+path.sep))throw Error("Invalid path");
     res.setHeader("Content-Type",mime[path.extname(file)]||"application/octet-stream");fs.createReadStream(file).on("error",()=>res.writeHead(404).end()).pipe(res);
   }catch(e){res.writeHead(e.status||400,{"Content-Type":"application/json"});res.end(JSON.stringify({error:e.message}));}
 }).listen(3217,"127.0.0.1",()=>console.log("Study Hub preview http://127.0.0.1:3217"));
