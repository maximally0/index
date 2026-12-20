(async()=>{
'use strict';
const $=s=>document.querySelector(s), repo='https://github.com/maximally0/index';
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
let db;
try{
 const r=await fetch(document.querySelector('.ix').dataset.registry);
 if(!r.ok)throw Error();
 db=await r.json();
}catch{
 $('#count').innerHTML='Could not load the collection. <a href="'+repo+'/blob/main/docs/catalogue.md">Browse it on GitHub</a>.';
 $('#brief').innerHTML='<a href="'+repo+'">Try the example on GitHub</a>';return;
}
const all=[...db.skills,...db.external];
const skills=new Map(all.map(s=>[s.id,s])), packs=new Map(db.packs.map(p=>[p.id,p]));
const link=i=>'<a href="#skill-'+i+'">'+esc(skills.get(i).name)+'</a>';
const pack=i=>'<a href="#pack-'+i+'">'+esc(packs.get(i).name)+'</a>';
const command=s=>'<div class="command"><code>'+esc(s)+'</code><button class="copy">Copy</button></div>';
const field=(a,b)=>'<small>'+a+'</small><p>'+esc(b)+'</p>';
const chat=(s,id)=>'<textarea rows="7" id="'+id+'" aria-label="Editable chat example">'+esc(s.chatText)+'</textarea><button class="btn primary" data-copy="'+id+'">Copy skill + example</button>';
function demo(){
 const s=skills.get($('#demo').value);
 $('#brief').textContent=s.prompts[0];$('#expect').textContent='You should get '+s.outputs[0]+'.';
 $('#editable').value=s.chatText;$('#trycopy').disabled=false;$('#trycopy').dataset.copy='editable';
}
$('#demo').onchange=demo;demo();
document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-copy],.copy');
 if(!b)return;
 const src=b.dataset.copy?document.getElementById(b.dataset.copy):b.previousElementSibling;
 const value=src.value??src.textContent;
 if(!value.trim())return;
 const old=b.dataset.original||b.textContent;b.dataset.original=old;
 try{
  await navigator.clipboard.writeText(value);
  b.textContent='Copied ✓';b.setAttribute('aria-live','polite');
 }catch{
  if(src.closest('details'))src.closest('details').open=true;
  if(src.select)src.select();else window.getSelection().selectAllChildren(src);
  b.textContent='Select & copy';
 }
 setTimeout(()=>b.textContent=old,2200);
});
$('#featured').innerHTML=['first-headline','buyer-words','ad-angles','funnel-math','agent-relay'].map(link).join('');
for(const [c,n] of Object.entries(db.categories))$('#cat').add(new Option(c+' ('+n+')',c));
for(const l of ['Beginner','Intermediate','Advanced','Expert'])$('#level').add(new Option(l));
const norm=s=>s.toLowerCase().replaceAll(/[^a-z0-9]+/g,' ').trim();
const hay=new Map(all.map(s=>[s.id,norm([s.key,s.author,s.name,s.id,s.description,s.category,s.subcategory,...(s.dependencies||[]),...(s.capabilities||[]),s.whenToUse].join(' '))]));
let limit=12;
function search(){
 const words=norm($('#query').value).split(' '),mode=$('#mode').value;
 const hit=all.filter(s=>(!$('#cat').value||s.category===$('#cat').value)&&(!$('#level').value||s.difficulty===$('#level').value)&&(!mode||(mode==='Bundled'?!s.sourceUrl:mode==='Copy into chat'?s.manualChat:mode===s.mode))&&words.every(w=>hay.get(s.id).includes(w)));
 const q=words.join(' '),score=s=>Number(!!s.manualChat)+Number(!s.sourceUrl)+2*Number(norm(s.name).includes(q))+4*Number(norm(s.id)===q);
 hit.sort((a,b)=>score(b)-score(a)||a.name.localeCompare(b.name));
 $('#count').textContent='Showing '+Math.min(limit,hit.length)+' of '+hit.length+' entries';
 $('#results').innerHTML=hit.slice(0,limit).map(s=>'<a class="ixrow" href="#skill-'+s.id+'"><b>'+esc(s.name)+'</b><span>'+esc(s.description)+'</span><span>'+esc(s.category)+' · '+s.difficulty+' <br>'+esc(s.manualChat?'Copy into chat':s.mode)+'</span><strong aria-hidden="true">↗</strong></a>').join('')||'<p>Try fewer words or clear the filters.</p>';
 $('#more').hidden=limit>=hit.length;
}
for(const s of ['#query','#cat','#level','#mode'])$(s).oninput=()=>{limit=12;search()};
$('#reset').onclick=()=>{for(const s of ['#query','#cat','#level','#mode'])$(s).value='';limit=12;search();$('#query').focus()};
$('#more').onclick=()=>{const first=limit;limit+=24;search();$('#results').children[first]?.focus()};search();
$('#packlist').innerHTML=db.packs.map((p,i)=>'<a href="#pack-'+p.id+'"><span>'+String(i+1).padStart(2,'0')+'</span><b>'+esc(p.name)+'</b><strong>↗</strong></a>').join('');
const guide='If Node.js and Git are installed, open your project folder in a terminal (the window for typed commands). Paste the line below, press Enter and select only your agent and project scope. Review before confirming.';
const platforms=[
 ['ChatGPT or Claude in a browser','Use the first exercise above. Start a new conversation, paste the full instructions plus your example and press Send. Save a copy for later. This does not install files.'],
 ['Claude Code','Open Claude Code in the same folder after installing. Type /first-headline and describe your product. The manual project folder is .claude/skills/.','claude-code'],
 ['Codex','Reopen the project and type $first-headline in a new task. Describe the buyer and your offer. The project folder is .agents/skills/.','codex'],
 ['Cursor','Open the project in Cursor. In Agent chat, ask it to use first-headline and include your product details. For a manual install use .cursor/skills/.','cursor'],
 ['GitHub Copilot','Open the project in an editor with Copilot agent skills enabled. Ask in agent chat to use first-headline. For manual installation use .github/skills/.','github-copilot'],
 ['Advanced · packs and automation','Install the three-skill beginner pack below or open any pack for its command. Use the registry for discovery, file checksums and programmatic setup.','pack']
];
$('#platforms').innerHTML=platforms.map(([title,body,id],i)=>'<details '+(!i?'open':'')+'><summary>'+title+'</summary>'+(id?'<p>'+guide+'</p>'+command(id==='pack'?db.packs[0].install:skills.get('first-headline').install+' -a '+id):'')+'<p>'+esc(body)+'</p>'+(id==='pack'?'<a href="/static/data/index.json">Read index.json</a>':'')+'</details>').join('');
$('#stages').innerHTML=db.learning.map((s,i)=>'<details '+(!i?'open':'')+'><summary>'+esc(s.stage)+' · '+esc(s.goal)+'</summary><p>'+esc(s.challenge)+'</p>'+field('Try asking',s.prompt)+field('Check your work',s.check)+pack(s.pack)+'</details>').join('');
const modal=$('#preview');
let origin='';
function route(){
 const h=location.hash.slice(1);
 const s=h.startsWith('skill-')&&skills.get(h.slice(6)),p=h.startsWith('pack-')&&packs.get(h.slice(5));
 if(!s&&!p){modal.close();origin=location.hash;return}
 const html=s?.sourceUrl?
 '<small>'+esc(s.category)+' / Source only</small><h2 id="ixname">'+esc(s.name)+'</h2>'+
 field('Original project',s.key)+field('Availability',s.reason+'. '+s.note)+
 '<p>This entry is listed for discovery. Index does not bundle or validate this version.</p>'+
 (s.available?'<a class="btn primary" href="'+esc(s.sourceUrl)+'">View original '+(s.sourceUrl.includes('/blob/')?'file':'repository')+' ↗</a>':'')+
 (s.direct?'<small>Use the original instructions</small><p>Open the original file and check its license and requirements. If the method works with text alone, copy the instructions into a new chat and add your own brief. For a native install, follow the author’s setup guide.</p>':'')+
 '<small>Related Index skills</small><div class="ixlinks">'+db.skills.filter(x=>x.category===s.category).sort((a,b)=>Number(b.subcategory===s.subcategory)-Number(a.subcategory===s.subcategory)).slice(0,3).map(x=>link(x.id)).join('')+'</div>':s?'<small>'+esc(s.category+' / '+s.subcategory)+'</small><h2 id="ixname">'+esc(s.name)+'</h2><p>'+esc(s.description)+'</p>'+
 field('Level and checks',s.difficulty+' · '+s.validation+' · '+s.mode)+field('Bring',s.inputs.join(' · '))+field('Aim for',s.outputs.join(' · '))+
 field('Setup and cost',s.cost+'. '+(s.dependencies.length?'Check what your task needs. Tools or accounts mentioned include '+s.dependencies.join(', ')+'. Some may require payment or a private key.':'No additional tools identified. Your AI plan may have limits.'))+
 (s.manualChat?'<small>Paste into a fresh chat</small>'+chat(s,'chatcopy'):field('Example after installation',s.prompts[0]))+
 field('Install for '+esc(s.platforms.join(', ')),guide)+command(s.install)+
 '<a class="inline" href="#install">Where to paste this →</a><br><a class="inline" href="'+repo+'/tree/main/'+s.path+'">Read skill and files on GitHub ↗</a>'+
 '<small>Try next</small><div class="ixlinks">'+s.complements.map(link).join('')+s.packs.map(pack).join('')+'</div>':
 '<small>'+p.skills.length+' skills · '+esc(p.audience)+'</small><h2 id="ixname">'+esc(p.name)+'</h2><p>'+esc(p.goal)+'</p>'+field('Bring',p.requires)+'<small>Open in this order</small><ol>'+p.skills.map(i=>'<li>'+link(i)+'</li>').join('')+'</ol>'+field('Workflow',p.workflow)+field('Start in chat',p.start)+'<div class="ixlinks">'+link(p.skills[0])+'</div>'+field('Install the pack',guide)+command(p.install)+'<a class="inline" href="#install">Installation help →</a>';
 $('#detail').innerHTML=html;
 if(!modal.open)modal.showModal();
 modal.scrollTop=0;$('.dismiss').focus({preventScroll:true});
}
function close(){modal.close();history.replaceState(null,'',location.pathname+location.search+origin)}
$('.dismiss').onclick=close;
modal.oncancel=e=>{e.preventDefault();close()};
modal.onclick=e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()}};
window.addEventListener('hashchange',route);route();
})();

