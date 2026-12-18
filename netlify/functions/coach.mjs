const CORS={"access-control-allow-origin":"*","access-control-allow-headers":"content-type","content-type":"application/json"};
const hits=new Map();
export default async (req)=>{
  if(req.method==="OPTIONS")return new Response("",{headers:CORS});
  const key=process.env.GEMINI_API_KEY;
  if(!key||req.method!=="POST")return new Response(JSON.stringify({}),{status:503,headers:CORS});
  const ip=req.headers.get("x-nf-client-connection-ip")||"x",now=Date.now(),a=(hits.get(ip)||[]).filter(t=>now-t<60000);
  if(a.length>=6)return new Response(JSON.stringify({}),{status:429,headers:CORS});a.push(now);hits.set(ip,a);
  let b;try{b=await req.json()}catch{return new Response("{}",{status:400,headers:CORS})}
  const role=String(b.role||"a habits coach").slice(0,200),q=String(b.q||"").slice(0,300),days=JSON.stringify(b.days||[]).slice(0,2000);
  const prompt=`You are ${role}. Be direct, under 80 words, plain text, no medical advice, no calorie or diet numbers. Recent days: ${days}. Question: ${q}`;
  try{
    const r=await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",{method:"POST",headers:{"content-type":"application/json","x-goog-api-key":key},body:JSON.stringify({contents:[{parts:[{text:prompt}]}]})});
    const j=await r.json(),text=j?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    return new Response(JSON.stringify(text?{text}:{}),{status:text?200:502,headers:CORS});
  }catch{return new Response("{}",{status:502,headers:CORS})}
};
