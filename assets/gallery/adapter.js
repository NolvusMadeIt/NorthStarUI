/* Gallery data layer. One interface, two backends: Supabase (live) and the local test server (npm run gallery). */
(function(){var C=window.NSUI_GALLERY_CONFIG||{};
function Local(base){var tk=localStorage.getItem('nsui_gallery_token');var m=location.hash.match(/nsui_token=(\w+)/);if(m){tk=m[1];localStorage.setItem('nsui_gallery_token',tk);history.replaceState(null,'',location.pathname+location.search)}
 function call(method,p,body,raw){return fetch(base+p,{method:method,headers:Object.assign(tk?{Authorization:'Bearer '+tk}:{},raw?{'Content-Type':raw}:body?{'Content-Type':'application/json'}:{}),body:raw?body:body?JSON.stringify(body):undefined})
  .then(function(r){return r.json().then(function(j){if(!r.ok)throw new Error(j.error||('Request failed ('+r.status+')'));return j})})}
 return {kind:'local',
  me:function(){return call('GET','/api/me').then(function(j){return j.user})},
  signIn:function(){location.href=base+'/auth/signin?redirect='+encodeURIComponent(location.href.split('#')[0])},
  signOut:function(){return call('POST','/api/signout').then(function(){localStorage.removeItem('nsui_gallery_token');tk=null})},
  list:function(q){var s=new URLSearchParams({q:q.q||'',tags:(q.tags||[]).join(','),sort:q.sort||'downloads',offset:q.offset||0,limit:q.limit||24,mine:q.mine?'1':''});return call('GET','/api/layouts?'+s)},
  get:function(id){return call('GET','/api/layouts/'+encodeURIComponent(id))},
  create:function(d){return call('POST','/api/layouts',d)},update:function(id,d){return call('PUT','/api/layouts/'+id,d)},remove:function(id){return call('DELETE','/api/layouts/'+id)},
  upload:function(blob){return call('POST','/api/images',blob,blob.type).then(function(j){return j.path})},
  imageUrl:function(p){return base+'/images/'+p},
  like:function(id,on){return call('POST','/api/layouts/'+id+'/like',{on:on})},copy:function(id){return call('POST','/api/layouts/'+id+'/copy',{})},
  comments:function(id){return call('GET','/api/layouts/'+id+'/comments')},comment:function(id,b){return call('POST','/api/layouts/'+id+'/comments',{body:b})},
  deleteComment:function(cid){return call('DELETE','/api/comments/'+cid)},report:function(d){return call('POST','/api/reports',d)},
  modOverview:function(){return call('GET','/api/mod/overview')},modResolve:function(id){return call('POST','/api/mod/reports/'+id+'/resolve')},
  modHide:function(id,hide){return call('POST','/api/mod/layouts/'+id+'/'+(hide?'hide':'restore'))},modSuspend:function(uid,days){return call('POST','/api/mod/users/'+uid+'/'+(days?'suspend':'lift'),{days:days})}}}
function Supa(url,key){var sb;function c(){if(sb)return Promise.resolve(sb);return new Promise(function(res,rej){var s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/dist/umd/supabase.js';s.onload=function(){sb=supabase.createClient(url,key);res(sb)};s.onerror=function(){rej(new Error('Could not load the sign-in library.'))};document.head.appendChild(s)})}
 function rpc(fn,args){return c().then(function(s){return s.rpc(fn,args||{})}).then(function(r){if(r.error)throw new Error(r.error.message);return r.data})}
 return {kind:'supabase',
  me:function(){return c().then(function(s){return s.auth.getSession()}).then(function(r){return r.data.session?rpc('gallery_me'):null})},
  signIn:function(){return c().then(function(s){return s.auth.signInWithOAuth({provider:'discord',options:{redirectTo:location.href.split('#')[0]}})})},
  signOut:function(){return c().then(function(s){return s.auth.signOut()})},
  list:function(q){return rpc('gallery_list',{p_q:q.q||'',p_tags:q.tags||[],p_sort:q.sort||'downloads',p_offset:q.offset||0,p_limit:q.limit||24,p_mine:!!q.mine})},
  get:function(id){return rpc('gallery_get',{p_key:id}).then(function(r){if(!r)throw new Error('This layout does not exist or was removed.');return r})},
  create:function(d){return rpc('gallery_save',{p_id:null,p_data:d})},update:function(id,d){return rpc('gallery_save',{p_id:id,p_data:d})},remove:function(id){return rpc('gallery_get',{p_key:id}).then(function(l){var im=(l&&l.images)||[];return im.length?c().then(function(s){return s.storage.from('layout-images').remove(im)}).catch(function(){}):null}).then(function(){return rpc('gallery_delete',{p_id:id})})},
  upload:function(blob){return c().then(function(s){return s.auth.getUser().then(function(u){var p=u.data.user.id+'/'+crypto.randomUUID()+(blob.type==='image/webp'?'.webp':'.jpg');
   return s.storage.from('layout-images').upload(p,blob,{contentType:blob.type}).then(function(r){if(r.error)throw new Error(r.error.message);return p})})})},
  imageUrl:function(p){return url+'/storage/v1/object/public/layout-images/'+p},
  like:function(id,on){return rpc('gallery_like',{p_id:id,p_on:on})},copy:function(id){return rpc('gallery_copy',{p_id:id})},
  comments:function(id){return rpc('gallery_comments',{p_id:id})},comment:function(id,b){return rpc('gallery_comment_add',{p_id:id,p_body:b})},
  deleteComment:function(cid){return rpc('gallery_comment_delete',{p_id:cid})},report:function(d){return rpc('gallery_report',{p_layout:d.layout_id,p_comment:d.comment_id||null,p_reason:d.reason})},
  modOverview:function(){return rpc('gallery_mod_overview')},modResolve:function(id){return rpc('gallery_mod_resolve',{p_id:id})},
  modHide:function(id,hide){return rpc('gallery_mod_hide',{p_id:id,p_hide:hide})},modSuspend:function(uid,days){return rpc('gallery_mod_suspend',{p_user:uid,p_days:days||0})}}}
var local=/^(localhost|127\.0\.0\.1)$/.test(location.hostname);
// On this computer, localStorage nsui_backend='local' (run it once in the browser console) switches to the local test backend.
var forceLocal=local&&localStorage.getItem('nsui_backend')==='local';
window.NSUIGallery=!forceLocal&&C.supabaseUrl&&C.supabaseAnonKey?Supa(C.supabaseUrl.replace(/\/+$/,''),C.supabaseAnonKey):local?Local(C.localUrl||'http://localhost:2397'):null;
})();
