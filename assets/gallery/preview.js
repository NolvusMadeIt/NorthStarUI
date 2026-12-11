/* Whole-UI preview drawn from a decoded NorthernStarUI profile, merged with the addon's defaults. */
(function(){
function merge(d,o){if(o===undefined)return d;if(d&&typeof d==='object'&&!Array.isArray(d)&&o&&typeof o==='object'){var r={};for(var k in d)r[k]=d[k];for(var k2 in o)r[k2]=merge(d[k2],o[k2]);return r}return o}
function get(o,path){return path.split('.').reduce(function(a,k){return a==null?a:a[k]},o)}
var SIT=/^(Bags_|QoLDurability|AB_extra|AB_zone|AB_vehicleExit|MythicPlus|AuraReminders|UF_boss|RB_class)/;var RES={'1080':[1920,1080],'1440':[2560,1440],'4k':[3840,2160],'uw':[3440,1440]};
var CLASS={player:'#3fc7eb',target:'#c41e3a',targettarget:'#fff468',focus:'#a330c9',focustarget:'#aad372',pet:'#33937f',boss:'#c41e3a'};
function rgb(c,a){if(!c)return'';return 'rgba('+Math.round(c.r*255)+','+Math.round(c.g*255)+','+Math.round(c.b*255)+','+(a==null?1:a)+')'}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
window.NSUIScene=function(payload){var D=(window.NSUI_DEFAULTS||{})[payload.client==='forever'?'forever':'retail'];var data=payload.data||{};
 var core=merge(D.core,data.core||{});var mods={};
 Object.keys(D.modules).forEach(function(k){var e=(data.modules||{})[k]||{};mods[k]={label:D.modules[k].label,enabled:e.enabled!==undefined?e.enabled:D.modules[k].enabledByDefault,settings:merge(D.modules[k].defaults,e.settings||{}),changed:e.settings||{}}});
 var pos=data.positions||{};var els=[];
 D.movers.forEach(function(m){var mod=mods[m.module];if(!mod||!mod.enabled)return;var w=m.w,h=m.h,s=mod.settings,keys=[],hidden=m.hidden;var sub=null;
  if(m.module==='UnitFrames'){var unit=m.key.slice(3);var u=get(s,'units.'+unit)||{};var du=get(D.modules.UnitFrames.defaults,'units.'+unit)||{};
   if(u.width&&du.width){w=m.w*u.width/du.width}if(u.height&&du.height){h=m.h+(u.height-du.height)*(unit==='boss'?5:1)}if(u.enabled===false)hidden=true;
   sub={kind:'uf',unit:unit,u:u};keys=[['Width',u.width],['Height',u.height],['Health colour',u.healthColor],['Power bar',u.powerPosition||(u.power===false?'off':'')],['Portrait',u.portraitStyle],['Border size',u.borderSize],['Scale',u.scale!=null?u.scale+'%':'']]}
  else if(m.module==='ActionBars'&&/^AB_(bar\d|pet|stance)$/.test(m.key)){var b=get(s,'bars.'+m.key.slice(3))||{};if(b.enabled===false)hidden=true;else if(b.enabled)hidden=false;
   var n=b.buttons||12,per=Math.max(1,Math.min(b.perRow||n,n)),sz=b.size||36,sp=b.spacing!=null?b.spacing:4,rows=Math.ceil(n/per);w=per*sz+(per-1)*sp;h=rows*sz+(rows-1)*sp;
   sub={kind:'ab',n:n,per:per,sz:sz,sp:sp,alpha:(b.alpha!=null?b.alpha:100)/100};keys=[['Buttons',n],['Per row',per],['Button size',sz],['Spacing',sp],['Opacity',(b.alpha!=null?b.alpha:100)+'%'],['Scale',(b.scale!=null?b.scale:100)+'%']]}
  else{var sc=Object.keys(s).filter(function(k){var v=s[k];return typeof v!=='object'});keys=sc.slice(0,7).map(function(k){return [k.replace(/([A-Z])/g,' $1').replace(/^./,function(c){return c.toUpperCase()}),s[k]]});
   if(m.key==='Chat_Main'){w=s.width||w;h=s.height||h}if(m.key==='Minimap_Main'&&s.size){w=h=s.size}}
  if(hidden||!w||!h)return;if(w>1400)w=Math.min(w,320);
  var p=pos[m.key],x,y;if(p&&typeof p[1]==='number'){x=p[1];y=p[2];if(x===undefined){x=p.x;y=p.y}}
  if(Array.isArray(p)){x=p[0];y=p[1]}
  els.push({key:m.key,label:m.label,group:m.group,module:m.module,moduleLabel:mod.label,w:w,h:h,saved:x!=null?[x,y]:null,def:m.default,sub:sub,keys:keys.filter(function(k){return k[1]!==''&&k[1]!=null})})});
 return {core:core,modules:mods,elements:els,accent:core.colors&&core.colors.accent,scale:core.scale&&core.scale.value||0.71,client:payload.client,name:payload.name}};
function place(e,W,H){if(e.saved)return [W/2+e.saved[0]-e.w/2,H/2-e.saved[1]-e.h/2];var d=e.def||{point:'CENTER',x:0,y:0};var pt=d.point||'CENTER';
 var ax=/LEFT/.test(pt)?0:/RIGHT/.test(pt)?W:W/2,ay=/TOP/.test(pt)?0:/BOTTOM/.test(pt)?H:H/2;ax+=d.x||0;ay-=d.y||0;
 var l=/LEFT/.test(pt)?ax:/RIGHT/.test(pt)?ax-e.w:ax-e.w/2,t=/TOP/.test(pt)?ay:/BOTTOM/.test(pt)?ay-e.h:ay-e.h/2;return [l,t]}
function inner(e,acc,font){var s=e.sub;if(s&&s.kind==='uf'){var u=s.u,col=u.healthColor==='custom'&&u.customColor?rgb(u.customColor):u.healthColor==='class'||!u.healthColor?CLASS[s.unit]:'#2ecc71';
  var n=s.unit==='boss'?5:1,out='';for(var i=0;i<n;i++)out+='<div class="nsp-uf" style="height:'+(100/n-(n>1?3:0))+'%"><div class="nsp-hp" style="background:'+col+';width:'+(s.unit==='target'?62:s.unit==='boss'?40+i*10:86)+'%"></div>'+(u.power===false?'':'<div class="nsp-pw" style="background:'+(s.unit==='player'?'#3d7eff':'#ffd34d')+'"></div>')+'<span class="nsp-name">'+(s.unit==='boss'?'Boss '+(i+1):e.label)+'</span></div>';return out}
 if(s&&s.kind==='ab'){var o='<div class="nsp-ab" style="grid-template-columns:repeat('+s.per+',1fr);gap:'+s.sp+'px;opacity:'+s.alpha+'">';for(var j=0;j<s.n;j++)o+='<i style="width:'+s.sz+'px;height:'+s.sz+'px"></i>';return o+'</div>'}
 if(e.key==='Minimap_Main')return '<div class="nsp-mm" style="border-color:'+acc+'"></div>';
 if(e.key==='Chat_Main')return '<div class="nsp-chat"><p><b style="color:'+acc+'">[Guild]</b> Nolvus: pull in 10</p><p><b>[Party]</b> Healer: ready</p><p>[General] Welcome to the city</p></div>';
 if(/^DataBar_/.test(e.key))return '<div class="nsp-bar" style="background:'+acc+';width:64%"></div>';
 if(/^RB_/.test(e.key))return '<div class="nsp-bar" style="background:'+(e.key==='RB_health'?'#2ecc71':e.key==='RB_class'?'#ffd34d':'#3d7eff')+';width:80%"></div>';
 if(e.key==='Quest_Tracker')return '<div class="nsp-qt"><b style="color:'+acc+'">Quests</b><p>Kill 8 Gnolls 3/8</p><p>Find the lost cargo</p></div>';
 return '<span class="nsp-tag">'+esc(e.label)+'</span>'}
window.NSUIPreview=function(host,payload,opt){opt=opt||{};var sc=NSUIScene(payload);var res=RES[opt.res||'1440']||RES['1440'];
 var H=768/sc.scale,W=H*res[0]/res[1];var acc=rgb(sc.accent)||'#3fe0c5';
 host.innerHTML='<div class="nsp-toolbar"><span class="nsp-meta">'+esc(sc.name||'Profile')+' · '+(sc.client==='forever'?'Forever':'Retail')+' · UI scale '+sc.scale+' · '+res[0]+'x'+res[1]+'</span><span><label class="nsp-check"><input type="checkbox" data-nsp-sit> Show situational frames</label> <label class="nsp-check"><input type="checkbox" data-nsp-labels> Show names</label></span></div><div class="nsp-wrap"><div class="nsp-screen" style="--acc:'+acc+'"><div class="nsp-world"></div></div><div class="nsp-tip" hidden></div><aside class="nsp-panel" hidden></aside></div>';
 var scr=host.querySelector('.nsp-screen'),world=scr.querySelector('.nsp-world'),tip=host.querySelector('.nsp-tip'),panel=host.querySelector('.nsp-panel');
 world.style.width=W+'px';world.style.height=H+'px';
 sc.elements.forEach(function(e,i){var xy=place(e,W,H);var d=document.createElement('div');d.className='nsp-el nsp-'+e.module+(SIT.test(e.key)?' is-sit':'');d.dataset.key=e.key;d.dataset.label=e.label;d.tabIndex=0;
  d.style.cssText='left:'+xy[0]+'px;top:'+xy[1]+'px;width:'+e.w+'px;height:'+e.h+'px';d.innerHTML=inner(e,acc)+'<em class="nsp-label">'+esc(e.label)+'</em>';d._e=e;world.appendChild(d)});
 function fit(){var k=scr.clientWidth/W;world.style.transform='scale('+k+')';scr.style.height=H*k+'px'}fit();var ro=new ResizeObserver(fit);ro.observe(scr);
 world.addEventListener('mouseover',function(ev){var el=ev.target.closest('.nsp-el');if(!el)return;tip.hidden=false;tip.textContent=el.dataset.label;var r=el.getBoundingClientRect(),hr=host.querySelector('.nsp-wrap').getBoundingClientRect();tip.style.left=Math.max(0,r.left-hr.left)+'px';tip.style.top=Math.max(0,r.top-hr.top-30)+'px'});
 world.addEventListener('mouseout',function(ev){if(!ev.relatedTarget||!ev.relatedTarget.closest||!ev.relatedTarget.closest('.nsp-el'))tip.hidden=true});
 function open(el){world.querySelectorAll('.is-sel').forEach(function(x){x.classList.remove('is-sel')});el.classList.add('is-sel');var e=el._e;
  var p=e.saved?e.saved:null;panel.hidden=false;panel.innerHTML='<header><strong>'+esc(e.label)+'</strong><button type="button" class="nsp-close" aria-label="Close">×</button></header><p class="nsp-sub">'+esc(e.moduleLabel)+' · '+esc(e.group)+'</p><dl>'+
   '<dt>Position</dt><dd>'+(p?'Moved: x '+Math.round(p[0])+', y '+Math.round(p[1]):'Default spot ('+esc((e.def||{}).point||'CENTER')+')')+'</dd><dt>Size</dt><dd>'+Math.round(e.w)+' x '+Math.round(e.h)+'</dd>'+
   e.keys.map(function(k){return '<dt>'+esc(k[0])+'</dt><dd>'+esc(typeof k[1]==='boolean'?(k[1]?'On':'Off'):k[1])+'</dd>'}).join('')+'</dl>';
  panel.querySelector('.nsp-close').onclick=function(){panel.hidden=true;el.classList.remove('is-sel')}}
 world.addEventListener('click',function(ev){var el=ev.target.closest('.nsp-el');if(el)open(el)});
 world.addEventListener('keydown',function(ev){if(ev.key==='Enter'){var el=ev.target.closest('.nsp-el');if(el)open(el)}});
 host.querySelector('[data-nsp-sit]').onchange=function(){scr.classList.toggle('show-sit',this.checked)};host.querySelector('[data-nsp-labels]').onchange=function(){scr.classList.toggle('show-labels',this.checked)};
 return sc};
})();
