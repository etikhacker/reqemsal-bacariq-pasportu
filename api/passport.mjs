import { createHash } from 'node:crypto';
import { get, put, del } from '@vercel/blob';

const lifetime=7*24*60*60*1000;
const limit=1024*1024;
const path=id=>'passports/v1/'+id+'.json';
const keyPattern=/^[A-Za-z0-9_-]{43}$/;
const writes=new Map();

// Each management secret maps to just one document. The read URL contains
// only its opaque id and a client-side decryption key in the fragment.
function throttled(ip){
  const now=Date.now();
  for(const [key,bucket] of writes)if(bucket.until<=now)writes.delete(key);
  if(!writes.has(ip))writes.set(ip,{until:now+60000,count:0});
  return ++writes.get(ip).count>15;
}

export default async function handler(req,res){
  res.setHeader('Cache-Control','private, no-store, max-age=0');
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('X-Robots-Tag','noindex, nofollow');
  const fail=code=>res.status(code).json({error:code});
  try{
    if(req.method==='GET'){
      const id=req.query.id;
      if(typeof id!=='string'||!/^[A-Za-z0-9_-]{24}$/.test(id))return fail(400);
      const result=await get(path(id),{access:'private',useCache:false});
      if(!result||result.statusCode!==200)return fail(404);
      const data=await new Response(result.stream).json();
      if(!(data.expiresAt>Date.now()))return fail(404);
      return res.status(200).json(data);
    }
    if(!['PUT','DELETE'].includes(req.method)){
      res.setHeader('Allow','GET, PUT, DELETE');
      return fail(405);
    }
    if(req.headers.origin && req.headers.origin!=='https://'+req.headers.host)return fail(403);
    const secret=req.headers['x-share-owner'];
    if(typeof secret!=='string'||!keyPattern.test(secret))return fail(403);
    const id=createHash('sha256').update(secret).digest('base64url').slice(0,24);
    if(req.method==='DELETE'){
      await del(path(id));
      return res.status(204).end();
    }
    if(!req.headers['content-type']?.startsWith('application/json'))return fail(415);
    if(Number(req.headers['content-length'])>limit+100)return fail(413);
    const payload=req.body?.payload;
    if(typeof payload!=='string'||payload.length<80||payload.length>limit||!/^[A-Za-z0-9_-]+$/.test(payload))return fail(400);
    if(throttled(req.headers['x-real-ip']||req.socket.remoteAddress))return fail(429);
    const expiresAt=Date.now()+lifetime;
    await put(path(id),JSON.stringify({payload,expiresAt}),{
      access:'private',allowOverwrite:true,addRandomSuffix:false,
      contentType:'application/json',ttlDays:7
    });
    return res.status(200).json({id,expiresAt});
  }catch(error){
    if(error.name==='BlobNotFoundError')return fail(404);
    console.error('Passport store operation failed',req.method,error.name);
    return fail(503);
  }
}
