<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Streaming response with inline tool calls</title>
<style>
:root{color-scheme:light dark;--bg:#f5f6f4;--text:#16181a;--muted:#667073;--accent:#0f5f66;--code:#eaedeb;--line:#d9dedc;
--serif:Georgia,"Iowan Old Style","Palatino Linotype",serif;--sans:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;--mono:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}
@media(prefers-color-scheme:dark){:root{--bg:#101314;--text:#e7eaea;--muted:#8f9a9d;--accent:#6cc4c8;--code:#181c1e;--line:#262c2f}}
*{box-sizing:border-box;margin:0}
html{background:var(--bg)}
body{background:var(--bg);color:var(--text);font:17px/1.8 var(--serif);padding:48px 20px 120px;-webkit-text-size-adjust:100%}
#app{max-width:66ch;margin:0 auto;transition:opacity .45s ease}
#app.fade{opacity:0}
#app>div:first-child>:first-child{margin-top:0}
h1,h2,h3,h4{font-family:var(--sans);font-weight:600;line-height:1.3;margin:1.7em 0 .5em;letter-spacing:-.01em}
h1{font-size:1.7em}h2{font-size:1.35em}h3{font-size:1.15em}h4{font-size:1em}
p{margin:0 0 1.15em}
ul,ol{margin:0 0 1.15em;padding-left:1.4em}
li{margin:.25em 0}
strong{font-weight:700}
blockquote{margin:1.4em 0;padding:0 0 0 1.5em;color:var(--muted);font-style:italic}
a{color:var(--accent);text-underline-offset:3px}
hr{border:0;height:1px;background:var(--line);margin:2em 0}
code{font-family:var(--mono);font-size:.88em;background:var(--code);padding:.15em .35em;border-radius:4px}
pre{position:relative;background:var(--code);border:1px solid var(--line);border-radius:8px;padding:16px;margin:1.4em 0;overflow-x:auto}
pre code{display:block;background:none;padding:0;font-size:.85em;line-height:1.6;white-space:pre}
.copy{position:absolute;top:8px;right:8px;font:12px var(--sans);color:var(--muted);background:var(--bg);border:1px solid var(--line);border-radius:5px;padding:3px 9px;cursor:pointer}
.copy:hover{color:var(--text)}
.copy:focus-visible{outline:2px solid var(--accent);outline-offset:2px}

/* tool calls: plain text in the flow, no box, no line */
.tool{display:flex;align-items:center;gap:10px;margin:1.2em 0;font:14px/1.5 var(--sans);color:var(--muted)}
.t-ico{flex:none;width:16px;height:16px;color:var(--muted)}
.t-ico svg{display:block;width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.tool.run .t-ico{color:var(--accent);animation:pulse 1.3s ease-in-out infinite}
.tool.done .t-ico{color:var(--accent)}
.tool.done .t-ico path{stroke-dasharray:26;stroke-dashoffset:26;animation:draw .3s ease-out forwards}
.t-label{flex:none;white-space:nowrap;color:var(--text)}
.tool.run .t-label{--p:0;filter:blur(calc((1 - var(--p)) * .6px));opacity:calc(.7 + .3 * var(--p))}
.t-detail{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.t-time{margin-left:auto;padding-left:12px;font-variant-numeric:tabular-nums}
@keyframes pulse{0%,100%{opacity:.35;transform:scale(.92)}50%{opacity:1;transform:scale(1)}}
@keyframes draw{to{stroke-dashoffset:0}}
@media(prefers-reduced-motion:reduce){
  .tool.run .t-ico{animation:none}
  .tool.run .t-label{filter:none;opacity:1}
  .tool.done .t-ico path{animation:none;stroke-dashoffset:0}
  #app{transition:none}
}
</style>
</head>
<body>
<main id="app" aria-live="polite"></main>
<script>
(function(){
'use strict';

var SCRIPT=[
 {t:'text',s:"I'll look at current guidance first, then compare it with the project's own settings.\n\n"},
 {t:'tool',icon:'search',run:'Searching the web',done:'Searched the web',detail:'streaming response patterns',ms:2400},
 {t:'text',s:"The pattern is simple: **render in small steps**, and touch only the block that is still changing. Long answers stay smooth and nothing flickers.\n\nNext I'll read the *current* settings.\n\n"},
 {t:'tool',icon:'file',run:'Reading a file',done:'Read a file',detail:'stream.config.json',ms:1100},
 {t:'text',s:"The file sets a chunk size of `24` and no pause after punctuation. Three things to change:\n\n- Group words into tokens, not single characters\n- Pause briefly after commas and full stops\n- Update the screen once per frame\n\n"},
 {t:'tool',icon:'save',run:'Writing a file',done:'Wrote a file',detail:'stream.config.json',ms:1800},
 {t:'text',s:"## What changed\n\n1. Tokens now arrive in adaptive chunks.\n2. Only the last block is redrawn while it streams.\n3. Tool calls sit in the text, where the action happened.\n\n> Good interfaces feel quiet because the work happens out of sight.\n\nHere is the saved setting:\n\n```json\n{\n  \"chunk\": \"adaptive\",\n  \"pauseAfterPunctuation\": true,\n  \"updatesPerFrame\": 1\n}\n```\n\nFor background, see the [MDN guide to requestAnimationFrame](https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame).\n"}
];

var ICONS={
 search:'<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
 file:'<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
 save:'<path d="M5 3h11l4 4v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 1-2z"/><path d="M8 3v5h7M8 21v-7h8v7"/>'
};
var CHECK='<path d="M5 12.5l4.5 4.5L19 7.5"/>';

/*parser*/
function esc(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function inline(s){
  s=esc(s);var codes=[];
  s=s.replace(/`([^`\n]+)`/g,function(m,c){codes.push(c);return '\u0000'+(codes.length-1)+'\u0000'});
  s=s.replace(/\[([^\]\n]+)\]\(((?:https?:\/\/|mailto:)[^\s)]+)\)/g,function(m,t,u){return '<a href="'+u+'" target="_blank" rel="noopener noreferrer">'+t+'</a>'});
  s=s.replace(/\*\*([^*\n]+?)\*\*/g,'<strong>$1</strong>');
  s=s.replace(/(^|[^*\w])\*([^*\n]+?)\*(?!\w)/g,'$1<em>$2</em>');
  s=s.replace(/(^|[^\w])_([^_\n]+?)_(?!\w)/g,'$1<em>$2</em>');
  return s.replace(/\u0000(\d+)\u0000/g,function(m,i){return '<code>'+codes[i]+'</code>'});
}
function heal(s){
  if(/^[*_`#>\-\s]*$/.test(s))return s;
  if((s.match(/`/g)||[]).length%2)s+='`';
  var t=s.replace(/`[^`]*`/g,'');
  if((t.match(/\*\*/g)||[]).length%2)s+='**';
  else if((t.replace(/\*\*/g,'').match(/\*/g)||[]).length%2)s+='*';
  return s;
}
function inl(s,live){return inline(live?heal(s):s)}
function parseBlocks(src){
  var lines=src.split('\n'),out=[],cur=null,m,ul,ol;
  for(var i=0;i<lines.length;i++){
    var ln=lines[i];
    if(cur&&cur.type==='code'&&!cur.closed){
      if(/^```\s*$/.test(ln)){cur.closed=true;cur=null}else cur.lines.push(ln);
      continue;
    }
    if(/^\s*$/.test(ln)){cur=null;continue}
    if((m=ln.match(/^```\s*([\w-]*)/))){cur={type:'code',lang:m[1],lines:[],closed:false};out.push(cur);continue}
    if((m=ln.match(/^(#{1,4})\s+(.*)$/))){out.push({type:'h',level:m[1].length,text:m[2]});cur=null;continue}
    if(/^(-{3,}|\*{3,})\s*$/.test(ln)){out.push({type:'hr'});cur=null;continue}
    if((m=ln.match(/^>\s?(.*)$/))){
      if(cur&&cur.type==='quote')cur.lines.push(m[1]);else{cur={type:'quote',lines:[m[1]]};out.push(cur)}
      continue;
    }
    ul=ln.match(/^\s*[-*+]\s+(.*)$/);ol=ul?null:ln.match(/^\s*\d+[.)]\s+(.*)$/);
    if(ul||ol){
      var ty=ul?'ul':'ol',tx=(ul||ol)[1];
      if(cur&&cur.type===ty)cur.items.push(tx);else{cur={type:ty,items:[tx]};out.push(cur)}
      continue;
    }
    if(cur&&(cur.type==='ul'||cur.type==='ol')&&/^\s{2,}\S/.test(ln)){cur.items[cur.items.length-1]+=' '+ln.trim();continue}
    if(cur&&cur.type==='p')cur.lines.push(ln.trim());else{cur={type:'p',lines:[ln.trim()]};out.push(cur)}
  }
  return out;
}
function spec(b,live){
  switch(b.type){
    case 'h':return{tag:'h'+b.level,html:inl(b.text,live)};
    case 'quote':return{tag:'blockquote',html:inl(b.lines.join(' '),live)};
    case 'ul':case 'ol':return{tag:b.type,html:b.items.map(function(t,k){return '<li>'+inl(t,live&&k===b.items.length-1)+'</li>'}).join('')};
    case 'hr':return{tag:'hr',html:''};
    case 'code':return{tag:'pre',code:b.lines.join('\n')};
    default:return{tag:'p',html:inl(b.lines.join(' '),live)};
  }
}
/*end parser*/

var app=document.getElementById('app');
var reduce=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
var st=null,timer=0;

function Seg(){this.el=document.createElement('div');app.appendChild(this.el);this.src='';this.nodes=[]}
Seg.prototype.render=function(live){
  var bl=parseBlocks(this.src),n=this.nodes;
  for(var i=0;i<bl.length;i++){
    var sp=spec(bl[i],live&&i===bl.length-1),nd=n[i];
    if(!nd||nd.tagName.toLowerCase()!==sp.tag){
      var fresh=document.createElement(sp.tag);
      if(sp.tag==='pre'){
        var bt=document.createElement('button');bt.type='button';bt.className='copy';bt.textContent='Copy';
        fresh.appendChild(bt);fresh.appendChild(document.createElement('code'));
      }
      if(nd)this.el.replaceChild(fresh,nd);else this.el.appendChild(fresh);
      nd=n[i]=fresh;
    }
    if(sp.tag==='pre'){var c=nd.lastChild;if(c.textContent!==sp.code)c.textContent=sp.code}
    else if(nd._h!==sp.html){nd.innerHTML=sp.html;nd._h=sp.html}
  }
  while(n.length>bl.length)this.el.removeChild(n.pop());
};

app.addEventListener('click',function(e){
  var b=e.target.closest&&e.target.closest('.copy');if(!b)return;
  var txt=b.parentNode.lastChild.textContent;
  function ok(){b.textContent='Copied';clearTimeout(b._t);b._t=setTimeout(function(){b.textContent='Copy'},1500)}
  function fb(){
    var t=document.createElement('textarea');t.value=txt;t.style.cssText='position:fixed;opacity:0';
    document.body.appendChild(t);t.select();
    try{document.execCommand('copy');ok()}catch(_){}
    document.body.removeChild(t);
  }
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(txt).then(ok,fb);else fb();
});

function makeTool(it){
  var el=document.createElement('div');
  el.className='tool run';el.setAttribute('role','group');
  el.innerHTML='<span class="t-ico"><svg viewBox="0 0 24 24" aria-hidden="true">'+ICONS[it.icon]+'</svg></span><span class="t-label"></span><span class="t-detail"></span><span class="t-time" aria-hidden="true">0.0s</span>';
  el.children[1].textContent=it.run;
  el.children[2].textContent=it.detail||'';
  app.appendChild(el);
  return el;
}
function toolTick(el,it,ms){
  var p=Math.min(1,ms/it.ms),lab=el.children[1],tm=el.children[3];
  lab.style.setProperty('--p',p.toFixed(3));
  var txt=(Math.min(ms,it.ms)/1000).toFixed(1)+'s';
  if(tm.textContent!==txt)tm.textContent=txt;
}
function toolDone(el,it){
  el.className='tool done';
  var lab=el.children[1];lab.style.removeProperty('--p');lab.textContent=it.done;
  el.children[0].firstChild.innerHTML=CHECK;
  var tm=el.children[3];tm.textContent=(it.ms/1000).toFixed(1)+'s';tm.removeAttribute('aria-hidden');
}

function advance(){
  st.i++;var it=SCRIPT[st.i];
  if(!it){st.fin=true;return}
  st.it=it;
  if(it.t==='text'){st.seg=new Seg();st.tok=it.s.match(/\S+\s*|\s+/g)||[];st.ti=0;st.tool=null}
  else{st.tool=makeTool(it);st.tt=0;st.seg=null}
}

function step(dt){
  var de=document.documentElement,stick=window.innerHeight+window.scrollY>=de.scrollHeight-80;
  var s=st.seg,T=st.tool;
  if(st.wait>0){st.wait-=dt}
  else if(s){
    st.budget+=dt;var n=0;
    while(st.ti<st.tok.length&&n<14){
      var t=st.tok[st.ti];
      var cost=18+(/[,;:]\s*$/.test(t)?70:0)+(/[.!?]["')]*\s*$/.test(t)?150:0)+(/\n\n/.test(t)?240:0);
      if(st.budget<cost)break;
      st.budget-=cost;s.src+=t;st.ti++;n++;
    }
    var more=st.ti<st.tok.length;
    if(n>0||!more)s.render(more);
    if(!more){st.seg=null;st.wait=140;advance()}
  }else if(T){
    st.tt+=dt;toolTick(T,st.it,st.tt);
    if(st.tt>=st.it.ms){toolDone(T,st.it);st.tool=null;st.wait=260;advance()}
  }
  if(stick)window.scrollTo(0,de.scrollHeight);
}

function frame(now){
  var dt=Math.min(now-st.last,48);st.last=now;
  step(dt);
  if(st.fin){
    clearTimeout(timer);
    timer=setTimeout(function(){app.classList.add('fade');timer=setTimeout(start,480)},8000);
    return;
  }
  requestAnimationFrame(frame);
}

function instant(){
  SCRIPT.forEach(function(it){
    if(it.t==='text'){var g=new Seg();g.src=it.s;g.render(false)}
    else{toolDone(makeTool(it),it)}
  });
}

function start(){
  app.textContent='';app.classList.remove('fade');window.scrollTo(0,0);
  st={i:-1,seg:null,tok:null,ti:0,tool:null,tt:0,budget:0,wait:0,last:performance.now(),fin:false,it:null};
  if(reduce){instant();return}
  advance();
  requestAnimationFrame(frame);
}
start();
})();
</script>
</body>
</html>
