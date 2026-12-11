/* NorthernStarUI import string decoder (!NSUI1! = LibDeflate print encoding + raw deflate + NSUI serializer). */
(function(){var A='abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789()';
function bytes(s){var o=[],c=0,b=0;for(var i=0;i<s.length;i++){var v=A.indexOf(s[i]);if(v<0)throw new Error('bad');c|=v<<b;b+=6;while(b>=8){o.push(c&255);c>>=8;b-=8}}return new Uint8Array(o)}
function parse(u8){var p=0,td=new TextDecoder();function rd(){var c=String.fromCharCode(u8[p]);
 if(c==='s'){var q=u8.indexOf(58,p);var n=+td.decode(u8.subarray(p+1,q));var v=td.decode(u8.subarray(q+1,q+1+n));p=q+1+n;return v}
 if(c==='n'){var e=u8.indexOf(59,p);var v2=parseFloat(td.decode(u8.subarray(p+1,e)));p=e+1;return v2}
 if(c==='T'){p++;return true}if(c==='F'){p++;return false}
 if(c==='{'){p++;var t={};while(u8[p]!==125){if(p>=u8.length)throw new Error('cut');var k=rd();t[k]=rd()}p++;return t}
 throw new Error('bad token')}return rd()}
window.NSUIDecode=function(str){str=(str||'').replace(/\s+/g,'');
 if(!str)throw new Error('Paste a NorthernStarUI export string.');
 if(!/^!NSUI1!/.test(str))throw new Error('This is not a NorthernStarUI string. It must start with !NSUI1! (copy it from the addon: Profiles > Export).');
 var raw;try{raw=pako.inflateRaw(bytes(str.slice(7)))}catch(e){throw new Error('This string is damaged or cut off. Copy it again from the addon and paste the whole thing.')}
 var p;try{p=parse(raw)}catch(e){throw new Error('This string could not be read. Copy it again from the addon.')}
 if(!p||typeof p!=='object'||!p.data)throw new Error('This string has no layout data in it.');
 if(p.kind!=='profile')throw new Error('This is a single-module string ('+(p.module||'module')+'). Share a whole profile: Profiles > Export profile.');
 return p};})();
