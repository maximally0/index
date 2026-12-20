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
let selected=0;
const groups=[...new Set(db.jobs.map(j=>j.group))];
const drafts=new Map();
function showJob(i){
 const job=db.jobs[i];if(!job)return;
 selected=i;
 $('#jobnav').innerHTML=groups.map(g=>'<button aria-pressed="'+(g===job.group)+'" data-group="'+g+'">'+g+'</button>').join('');
 $('#joblist').innerHTML=db.jobs.map((j,k)=>j.group!==job.group?'':'<button data-job="'+k+'" aria-pressed="'+(k===i)+'"><span>0'+(k%3+1)+'</span>'+esc(j.title)+'<span>→</span></button>').join('');
 $('#jobcard').innerHTML='<h3>'+esc(job.title)+'</h3><label for="brief">Edit the sample brief</label><textarea rows="3" id="brief"></textarea><p class="tasktext">'+esc(job.prompt)+'</p><div class="actions"><button class="btn primary" id="trycopy" data-copy="combined">Copy full prompt</button><a class="inline" href="#install" id="jobinstall">Install this pack →</a></div><textarea hidden id="combined" aria-label="Complete prompt"></textarea>'+field('What you should get',job.out)+'<details><summary>Ask a follow-up</summary>'+command(job.follow)+'</details>';
 $('#brief').value=drafts.get(i)??job.brief;
 function refresh(){drafts.set(i,$('#brief').value);$('#combined').value=$('#brief').value+'\n\n'+job.prompt+'\nUse verified evidence only. Flag unknowns. Do not publish, contact anyone or change accounts.'}
 $('#brief').oninput=refresh;refresh();
 $('#jobinstall').onclick=()=>{$('#kit').value=job.pack;setup()};
}
$('#jobnav').onclick=e=>{const b=e.target.closest('button');if(b){showJob(db.jobs.findIndex(x=>x.group===b.dataset.group));$('#jobnav [aria-pressed=true]').focus({preventScroll:true})}};
$('#joblist').onclick=e=>{const b=e.target.closest('button');if(b){showJob(Number(b.dataset.job));$('#joblist [aria-pressed=true]').focus({preventScroll:true});if(innerWidth<761)$('#jobcard').scrollIntoView()}};
const dirs={codex:'.agents','claude-code':'.claude',cursor:'.cursor','github-copilot':'.github'};
function cli(c){return navigator.platform.startsWith('Win')?c.replace(/^npx /,'npx.cmd '):c}
function delegate(id,agent=''){
 const cmd=db.setup+' '+id+(agent?' --agent '+agent:'');
 return '<details><summary>Let my agent install it</summary><p>Paste into a coding assistant with project access. It will ask before writing files.</p>'+command('Install '+id+' from Index by Paramam in this project. Use '+(agent||'the assistant I am using')+'. Check Node.js 20+ and npm first. Review https://github.com/maximally0/index/blob/v1.2.0/tools/setup.cjs and preview with '+cmd+(agent?'':' --agent <agent>')+' --dry-run. Replace <agent> with codex, claude-code, cursor or github-copilot as appropriate. Show the destination, files and any external sources. Ask before writing. After approval rerun without --dry-run and confirm interactively. Never overwrite a skill or run downloaded skill scripts. Verify SKILL.md exists and suggest my first prompt.')+'</details>'
}
function setup(){
 const a=$('#agent').value,p=packs.get($('#kit').value);
 const first=skills.get(p.skills[0]);
 const cue='<small>Included skills</small><div class="ixlinks">'+p.skills.map(link).join('')+'</div>';
 $('#setup').innerHTML=cue+(a==='chat'?'<small>3. Start in your chat</small><p>Copy this first skill and example. Paste into a fresh chat and send. Open the next skill above and repeat using your result. This applies to one conversation.</p>'+chat(first,'packchat'):'<small>3. Install into this project</small><p>With <a href="https://nodejs.org/en/download">Node.js 20+</a> installed, open a terminal in your project folder. Paste this command and press Enter. Check the file list and type y to confirm.</p>'+command(cli(db.setup+' '+p.id+' --agent '+a))+delegate(p.id,a)+field('Destination',dirs[a]+'/skills/ · '+p.skills.length+' folders. Existing skills are kept.')+'<small>4. Reopen your project and ask</small>'+command('Use '+first.id+'. '+p.start));
}
$('#kit').innerHTML=db.packs.map(p=>'<option value="'+p.id+'">'+esc(p.name)+'</option>').join('');
$('#agent').onchange=setup;$('#kit').onchange=setup;setup();showJob(0);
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
  if(src.hidden){src.hidden=false;src.rows=6}if(src.closest('details'))src.closest('details').open=true;
  if(src.select)src.select();else window.getSelection().selectAllChildren(src);
  b.textContent='Select & copy';
 }
 setTimeout(()=>b.textContent=old,2200);
});
$('#featured').innerHTML=['first-headline','buyer-words','ad-angles','funnel-math','agent-relay'].map(link).join('');
for(const [c,n] of Object.entries(db.categories))$('#cat').add(new Option(c+' ('+n+')',c));
for(const l of ['Beginner','Intermediate','Advanced','Expert'])$('#level').add(new Option(l));
const norm=s=>s.toLowerCase().replaceAll(/[^a-z0-9]+/g,' ').trim();
const hay=new Map(all.map(s=>[s.id,norm([s.key,s.alternativeFor,s.author,s.name,s.id,s.description,s.category,s.subcategory,...(s.dependencies||[]),...(s.capabilities||[]),s.whenToUse].join(' '))]));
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
$('#platforms').innerHTML=platforms.map(([title,body,id],i)=>'<details><summary>'+title+'</summary>'+(id?'<p>'+guide+'</p>'+command(id==='pack'?db.packs[0].install:skills.get('first-headline').install+' -a '+id):'')+'<p>'+esc(body)+'</p>'+(id==='pack'?'<a href="/static/data/index.json">Read index.json</a>':'')+'</details>').join('');
$('#stages').innerHTML=db.learning.map((s,i)=>'<details '+(!i?'open':'')+'><summary>'+esc(s.stage)+' · '+esc(s.goal)+'</summary><p>'+esc(s.challenge)+'</p>'+field('Try asking',s.prompt)+field('Check your work',s.check)+pack(s.pack)+'</details>').join('');
const modal=$('#preview');
let origin='';
function route(){
 const h=location.hash.slice(1);
 if(/^job-\d+$/.test(h)){showJob(Number(h.slice(4))-1);$('#start').scrollIntoView()}
 const s=h.startsWith('skill-')&&skills.get(h.slice(6)),p=h.startsWith('pack-')&&packs.get(h.slice(5));
 if(!s&&!p){modal.close();origin=location.hash;return}
 const html=s?.sourceUrl?
 '<small>'+esc(s.category)+' / From GitHub</small><h2 id="ixname">'+esc(s.name)+'</h2>'+
 field('Author and project',s.key)+field('Review before installing',s.reason+' · '+s.fileCount+' files. '+(s.scripts.length?s.scripts.length+' scripts included. ':'')+'Index verified the source files. Tool access, required services and runtime behaviour are unverified.')+
 '<a class="inline" href="'+esc(s.sourceUrl)+'">Review original file ↗</a><small>Install for your assistant</small><p>With Node.js 20 or newer, paste this into your project terminal. Choose your assistant and review the files before confirming.</p>'+command(cli(s.install))+delegate(s.id)+field('Try after setup',s.prompts[0])+
 '<small>Related Index skills</small><div class="ixlinks">'+db.skills.filter(x=>x.category===s.category).sort((a,b)=>Number(b.subcategory===s.subcategory)-Number(a.subcategory===s.subcategory)).slice(0,3).map(x=>link(x.id)).join('')+'</div>':s?'<small>'+esc(s.category+' / '+s.subcategory)+'</small><h2 id="ixname">'+esc(s.name)+'</h2><p>'+esc(s.description)+'</p>'+
 (s.alternativeFor?field('Paramam alternative','Original unavailable: '+s.alternativeFor+'. This independent text workflow covers the task without the original integration.'):'')+field('Level and checks',s.difficulty+' · '+s.validation+' · '+s.mode)+field('Bring',s.inputs.join(' · '))+field('Aim for',s.outputs.join(' · '))+
 field('Setup and cost',s.cost+'. '+(s.dependencies.length?'Check what your task needs. Tools or accounts mentioned include '+s.dependencies.join(', ')+'. Some may require payment or a private key.':'No additional tools identified. Your AI plan may have limits.'))+
 (s.manualChat?'<small>Paste into a fresh chat</small>'+chat(s,'chatcopy'):field('Example after installation',s.prompts[0]))+
 field('Install for '+esc(s.platforms.join(', ')),guide)+command(s.install)+delegate(s.id)+
 '<a class="inline" href="#install">Where to paste this →</a><br><a class="inline" href="'+repo+'/tree/main/'+s.path+'">Read skill and files on GitHub ↗</a>'+
 '<small>Try next</small><div class="ixlinks">'+s.complements.map(link).join('')+s.packs.map(pack).join('')+'</div>':
 '<small>'+p.skills.length+' skills · '+esc(p.audience)+'</small><h2 id="ixname">'+esc(p.name)+'</h2><p>'+esc(p.goal)+'</p>'+field('Bring',p.requires)+'<small>Open in this order</small><ol>'+p.skills.map(i=>'<li>'+link(i)+'</li>').join('')+'</ol>'+field('Workflow',p.workflow)+field('Start in chat',p.start)+'<div class="ixlinks">'+link(p.skills[0])+'</div>'+field('Install the pack','Select your assistant for a guided setup, or use this command in your project terminal with Node.js 20+.')+command(cli(db.setup+' '+p.id))+delegate(p.id)+'<a class="inline" href="#install" id="packselect">Select your assistant →</a>';
 $('#detail').innerHTML=html;if(p)$('#packselect').onclick=()=>{$('#kit').value=p.id;setup()};
 if(!modal.open)modal.showModal();
 modal.scrollTop=0;$('.dismiss').focus({preventScroll:true});
}
function close(){modal.close();history.replaceState(null,'',location.pathname+location.search+origin)}
$('.dismiss').onclick=close;
modal.oncancel=e=>{e.preventDefault();close()};
modal.onclick=e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()}};
window.addEventListener('hashchange',route);route();
})();

