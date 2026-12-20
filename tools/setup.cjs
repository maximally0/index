#!/usr/bin/env node
'use strict';
const fs=require('node:fs'), path=require('node:path'), crypto=require('node:crypto');
const db=require('../index.json'),files=require('../catalog/files.json');
const roots={codex:'.agents','claude-code':'.claude',cursor:'.cursor','github-copilot':'.github'};
const ids=new Map([...db.skills,...db.external].map(x=>[x.id,x]));
function safe(name){
 if(!name||name.split('/').some(n=>!n||n.startsWith('.')||/[<>:"|?*\\\x00-\x1f]|[. ]$/.test(n)||/^(con|aux|prn|nul|com\d|lpt\d)(\.|$)/i.test(n)))throw Error('Nonportable file: '+name);
}
function hash(buf){return crypto.createHash('sha1').update('blob '+buf.length+'\0').update(buf).digest('hex')}
async function remote(s){
 const base=s.sourceUrl.replace('https://github.com/','https://raw.githubusercontent.com/').replace('/blob/','/').slice(0,-8);
 if(!/^https:\/\/raw\.githubusercontent\.com\/[\w.-]+\/[\w.-]+\/[a-f0-9]{40}\//.test(base))throw Error('Unpinned URL');
 const output=new Map();
 for(const [file,digest,size] of files[s.id]){
  safe(file);
  const res=await fetch(base+file.split('/').map(encodeURIComponent).join('/'),{signal:AbortSignal.timeout(45000),redirect:'error'});
  if(!res.ok)throw Error('Could not fetch '+file+' ('+res.status+')');
  const b=Buffer.from(await res.arrayBuffer());
  if(b.length!==size||hash(b)!==digest)throw Error('File mismatch: '+file);
  output.set(file,b);
 }
 const raw=output.get('SKILL.md').toString('utf8').replace(/^\uFEFF/,'').replace(/^---[ \t]*\r?\n[\s\S]*?\r?\n---[ \t]*\r?\n/,'');
 output.set('SKILL.md',Buffer.from('---\nname: '+s.id+'\ndescription: '+JSON.stringify(s.name+' — '+s.category+' / '+s.subcategory+'. Review external requirements before use.')+'\n---\n\n'+raw));
 return output;
}
function checkPath(p){
 try{const stat=fs.lstatSync(p);if(stat.isSymbolicLink()||!stat.isDirectory())throw Error('Unsafe destination '+p);return true}
 catch(e){if(e.code==='ENOENT')return false;throw e}
}
async function run(){
 const args=process.argv.slice(2);
 const ui=require('node:readline/promises').createInterface({input:process.stdin,output:process.stdout});
 try{
  console.log('\n  index v1 by paramam.    /    Project setup\n');
  let agent='',name='',dry=false;
  while(args.length){
   const a=args.shift();
   if(a==='--agent')agent=args.shift();
   else if(a==='--dry-run')dry=true;
   else if(a==='--help'){console.log('index-skill [pack or skill ID] --agent codex|claude-code|cursor|github-copilot [--dry-run]');return}
   else if(!name&&!a.startsWith('-'))name=a;else throw Error('Unknown option '+a);
  }
  if(!agent){
   console.log(Object.keys(roots).map((x,i)=>(i+1)+'. '+x).join('    '));
   const v=await ui.question('Choose an assistant [1]: ');
   agent=Object.keys(roots)[Number(v||1)-1];
  }
  if(!Object.hasOwn(roots,agent))throw Error('Unknown assistant');
  if(!name){
   db.packs.forEach((x,i)=>console.log(String(i+1).padStart(2)+'  '+x.name));
   const v=(await ui.question('Pick a pack number or type a skill ID [1]: ')).trim()||'1';
   name=db.packs[Number(v)-1]?.id||v;
  }
  const pack=db.packs.find(p=>p.id===name);
  const selected=(pack?.skills||[name]).map(id=>ids.get(id));
  if(selected.some(s=>!s))throw Error('Unknown ID. Browse https://paramam.works/index/');
  const project=process.cwd(),parent=path.join(project,roots[agent]),dir=path.join(parent,'skills');
  checkPath(parent);checkPath(dir);
  console.log('\nDestination: '+dir);
  for(const s of selected){
   safe(s.id);
   if(checkPath(path.join(dir,s.id)))throw Error(s.id+' already exists. No files changed.');
   console.log('  + '+s.id+'   '+s.name);
   if(s.sourceUrl){
    console.log('External source: '+s.sourceUrl+'\nReview: '+s.reason+'. Check the source and terms before installing. Host tools or files may be required.');
    console.log('Files: '+files[s.id].map(([p])=>p).join(', '));
   }
  }
  console.log('Project only. No scripts will run and no existing skills will be replaced.');
  if(dry)return;
  if((await ui.question('Install these skills? [y/N] ')).toLowerCase()!=='y'){console.log('No changes.');return}
  const received=new Map();
  for(const s of selected)if(s.sourceUrl)received.set(s.id,await remote(s));
  checkPath(parent);checkPath(dir);fs.mkdirSync(dir,{recursive:true});
  for(const s of selected){
   const dest=path.join(dir,s.id);
   const temp=fs.mkdtempSync(path.join(dir,'.index-'));
   try{
    if(received.has(s.id)){
     for(const [rel,b] of received.get(s.id)){
      const file=path.join(temp,rel);
      fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,b,{flag:'wx'});
     }
    }else fs.cpSync(path.join(__dirname,'../skills',s.id),temp,{recursive:true,errorOnExist:true,force:false});
    if(checkPath(dest))throw Error('Already installed');
    fs.renameSync(temp,dest);
   }catch(err){fs.rmSync(temp,{recursive:true,force:true});throw err}
  }
  console.log('\nInstalled. Reopen '+agent+' in this project. Try:\nUse '+selected[0].id+'. '+(pack?.start||selected[0].prompts[0]));
 }finally{ui.close()}
}
run().catch(e=>{console.error(e.message);process.exitCode=1});

