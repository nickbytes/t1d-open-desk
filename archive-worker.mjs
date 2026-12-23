import {archive, questions, manifest} from "./archive-data.mjs";
const headers = {"Content-Type":"application/json; charset=utf-8","X-Content-Type-Options":"nosniff","Referrer-Policy":"no-referrer","X-Frame-Options":"DENY","Content-Security-Policy":"default-src 'none'; frame-ancestors 'none'","Cache-Control":"public, max-age=300"};
function json(value,status=200,method="GET") {
  return new Response(method==="HEAD"?null:JSON.stringify(value),{status,headers:{...headers,...(status===200?{}:{"Cache-Control":"no-store"}),...(status===405?{Allow:"GET, HEAD"}:{})}});
}
export default {async fetch(request,env){
  const method=request.method;
  const url=new URL(request.url);
  if (!["GET","HEAD"].includes(method)) return json({error:"Read-only. Submissions are disabled."},405,method);
  const paths={
    "/api/v1":manifest,
    "/api/v1/archive":archive,
    "/api/v1/questions":{questions},
    "/api/forum":{threads:[],nextOffset:null,contribute:false,moderate:false,postingMode:"read-only"}
  };
  if (Object.hasOwn(paths,url.pathname)) return json(paths[url.pathname],200,method);
  if (url.pathname.startsWith("/api/")||url.pathname==="/api") return json({error:"Not found."},404,method);
  return env.ASSETS.fetch(request);
}};
