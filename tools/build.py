"""Build the registry, pack guide and directory. Python 3.11+, standard library."""
from pathlib import Path
from hashlib import sha256
from collections import Counter,defaultdict
from urllib.parse import unquote
import json, re, sys, ast, posixpath, os
ROOT=Path(__file__).resolve().parents[1]
os.chdir(ROOT)
def read(p):return Path(p).read_text(encoding='utf8')
def save(p,v):
 if '--check' in sys.argv:
  if read(p)!=v:raise ValueError(f'{p} is stale. Run python tools/build.py')
 else:Path(p).write_text(v,encoding='utf8',newline='\n')
def encode(data):return json.dumps(data,ensure_ascii=False,indent=2)+'\n'
def slug(s):return re.sub('[^a-z0-9]+','-',s.lower()).strip('-')
def digest(folder):
 h=sha256()
 for f in sorted(folder.rglob('*'),key=lambda f:f.relative_to(folder).as_posix()):
  if f.is_symlink():raise ValueError(f)
  if f.is_file() and '__pycache__' not in f.parts:
   h.update(f.relative_to(folder).as_posix().encode()+b'\0'+sha256(f.read_bytes()).digest())
 return h.hexdigest()
def command(ids):return 'npx skills add maximally0/index --skill '+' '.join(ids)
cats='Analytics|Brand|Commerce|Conversion|Lifecycle|Operations|Paid media|Research|Sales|Search|Social|Strategy|Writing'.split('|')
risks=re.compile(r'(?i)ignore (?:all |any )?(?:prior|previous|system)|bypass (?:security|rate limits|captcha)|reveal (?:your |the )?system|rm -rf|curl[^\n]*\|\s*(?:ba)?sh|powershell -enc|(?:eval|exec)\(|os\.system\(|shell=True|\.ssh/|\.aws/|base64\.b64decode|gh[pousr]_[\w]{23}|AKIA[A-Z0-9]{16}|sk-[\w-]{20}|BEGIN [A-Z ]*PRIVATE KEY|xox[baprs]-[\w-]{15}|(?:password|token|api_key)\s*[:=]\s*["\x27][a-z0-9/+_=.-]{30,}["\x27]')
def validate(d,m,body):
 id=d.name
 assert id==slug(id) and len(id)<=63 and len(body)>=500,id
 for key in 'category subcategory name description author difficulty mode cost'.split():
  assert isinstance(m[key],str) and m[key].strip(),(id,key)
 for key in ['inputs','outputs','prompts','dependencies']:
  assert type(m[key])==list and (key=='dependencies' or m[key]) and all(isinstance(i,str) and i.strip() for i in m[key]),(id,key)
 assert m['category'] in cats and m['difficulty'] in ['Beginner','Intermediate','Advanced','Expert'],id
 assert m['mode'] in ['Instructions','Scripts','Check tools'],id
 assert bool(m['dependencies'])==(m['mode']!='Instructions'),id
 if m.get('source'):
  u=m['source']
  assert re.fullmatch('[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+',u['repository']) and re.fullmatch('[a-f0-9]{40}',u['revision']),id
  assert (d/'ORIGIN.md').is_file() and u['path'].endswith('SKILL.md'),id
  assert {'MIT':'permission is hereby granted','Apache-2.0':'apache license','CC0-1.0':'cc0'}[u['license']] in read(d/'LICENSE').lower(),id
 else:assert read(d/'LICENSE')==read('LICENSE'),id
 for f in d.rglob('*'):
  assert not f.is_symlink() and not f.name.startswith('.'),f
  if not f.is_file() or '__pycache__' in f.parts:continue
  t=read(f)
  assert not risks.search(t),f
  if f.suffix in ['.py','.js','.mjs','.ts','.sh']:
   assert m['mode']=='Scripts' and m['dependencies'],f
  if f.suffix=='.py':
   for node in ast.walk(ast.parse(t)):
    mods=[a.name for a in node.names] if isinstance(node,ast.Import) else [node.module] if isinstance(node,ast.ImportFrom) else []
    for mod in mods:assert mod.split('.')[0] in sys.stdlib_module_names,f
  if f.suffix=='.md':
   for link in re.findall(r'\]\(([^ )\n]+)',t):
    if re.match('https?://|mailto:|#',link):continue
    ref=(f.parent/unquote(re.split('[?#]',link)[0])).resolve()
    assert ref.is_relative_to(d.resolve()) and ref.exists(),(f,link)
 for rel in re.findall(r'(?<![\w/.-])((?:scripts|references|assets|templates)/[\w./-]+\.(?:md|py|js|csv|ts|json|sh|txt))\b',body):
  assert (d/rel).is_file(),(id,rel)
 if re.search(r'(^|-)aso(-|$)',id):assert m['category']=='Search',id
 if re.search(r'^cold-email',id):assert m['category']=='Sales',id
def build():
 data={};seen=set();packs=[];authors=defaultdict(list);manual=json.loads(read('catalog/tested.json'))
 for folder in sorted(Path('skills').iterdir()):
  if not folder.is_dir():raise ValueError(folder)
  id=folder.name
  m=json.loads(read(folder/'index-meta.json'))
  text=read(folder/'SKILL.md')
  a=re.fullmatch('---\nname: '+re.escape(id)+r'\ndescription: (.*?)\n---\n\n(.+)',text,re.S)
  assert a and 10<len(json.loads(a[1]))<=1024,id
  body=a[2].strip()
  validate(folder,m,body)
  key=' '.join(body.lower().split())
  assert key not in seen,id
  seen.add(key)
  src=m.get('source')
  authors[src['repository'] if src else m['author']].append(id)
  hash=digest(folder)
  chat=not src and m['mode']=='Instructions' and len(body)<6000
  platforms=['Claude Code','Codex','Cursor','GitHub Copilot']
  item=dict(**m,id=id,path=folder.as_posix(),sha256=hash,license=src['license'] if src else 'MIT',
   purpose=m['description'],whenToUse=json.loads(a[1]),capabilities=[m['category'],m['subcategory'],*id.split('-')],platforms=platforms,
   install=command([id]),validation='Execution tested' if manual.get(id)==hash else 'Structure checked',
   packs=[],complements=[],manualChat=chat)
  if chat:item['chatText']=body.split('## Try it')[0].strip()+'\n\nMy task\n'+m['prompts'][0]
  data[id]=item
 assert all(data[i]['sha256']==h for i,h in manual.items()),'Re-test changed skills or remove stale results'
 for line in read('catalog/packs.txt').strip().splitlines():
  code,title,who,goal,needs,ids,steps=line.split('|')
  ids=ids.split()
  assert 1<len(ids)==len(set(ids)) and all(i in data for i in ids) and code not in [p['id'] for p in packs]
  packs.append(dict(id=code,name=title+' Pack',audience=who,goal=goal,requires=needs,skills=ids,workflow=steps,start=data[ids[0]]['prompts'][0],install=command(ids)))
  for i in ids:data[i]['packs'].append(code)
 for id,m in data.items():
  ranked=sorted((i for i in data if i!=id),key=lambda i:(-len(set(m['packs'])&set(data[i]['packs']))*6-(data[i]['subcategory']==m['subcategory'])*3-(m['category']==data[i]['category'])-len(set(m['capabilities'][2:])&set(data[i]['capabilities'][2:])),i))
  m['complements']=ranked[:3]
 external=json.loads(read('catalog/external.json'))
 ledger=json.loads(read('catalog/import-report.json'))['entries']
 assert {x['key'] for x in external}=={k for k,v in ledger.items() if v[0]!='Included'}
 assert len({x['id'] for x in external})==len(external)==len({x['key'] for x in external})
 for x in external:
  assert (x['id'] not in data or data[x['id']]['alternativeFor']==x['key']) and re.fullmatch('source-[0-9a-f]{14}',x['id'])
  assert x['sourceUrl'].startswith('https://github.com/'+x['key'].rsplit('/',1)[0]) and x['category'] in cats
  assert x['reason']==ledger[x['key']][0] and 'install' not in x
 files=json.loads(read('catalog/files.json'))
 external=[x for x in external if x['id'] in files]
 assert set(files)=={x['id'] for x in external}
 assert {x['key'] for x in external}|{x['alternativeFor'] for x in data.values() if 'alternativeFor' in x}=={k for k,v in ledger.items() if v[0]!='Included'}
 for x in external:
  manifest=files[x['id']]
  assert any(f=='SKILL.md' for f,h,n in manifest)
  assert all(re.fullmatch('[0-9a-f]{40}',h) and n>=0 and not any(p.startswith('.') for p in f.split('/')) for f,h,n in manifest)
  x.update(mode='From GitHub',difficulty='Advanced',validation='Source files verified',install='npx https://codeload.github.com/maximally0/index/tar.gz/v1.2.0 '+x['id'],fileCount=len(manifest),scripts=[p for p,h,n in manifest if p.endswith(('.sh','.js','.mjs','.py','.ts','.cjs'))],prompts=['Use '+x['name']+' for my B2B SaaS team. Check prerequisites and ask for missing inputs before preparing a draft. Do not run scripts or access services without approval.'])
  x['description']=x['key'].rsplit('/',1)[0]+' · '+str(len(manifest))+' files · '+x['reason']
  for k in ['note','direct','available']:x.pop(k,None)
 jobs=[]
 book='# B2B marketing prompts\n\nReplace the sample context with your own details. Use anonymised information. [Open the interactive version](https://paramam.works/index/#start).\n\n'
 for row in read('catalog/jobs.txt').splitlines():
  group,title,pack,brief,prompt,out,follow=row.split('|')
  assert pack in {p['id'] for p in packs}
  jobs.append(dict(group=group,title=title,pack=pack,brief=brief,prompt=prompt,out=out,follow=follow))
  book+=f'## {title}\n\n{group} · [Open workflow](https://paramam.works/index/#job-{len(jobs)}) · [Install pack](https://paramam.works/index/#pack-{pack})\n\n```text\n{brief}\n\n{prompt}\n```\n\n**Expected result**  \n{out}\n\n**Follow up**\n\n```text\n{follow}\n```\n\n'
 save('docs/prompts.md',book)
 counts=Counter(s['category'] for s in [*data.values(),*external])
 stages=json.loads(read('catalog/learn.json'))
 assert all(s['pack'] in [p['id'] for p in packs] for s in stages)
 registry=dict(version='1.2.0',jobs=jobs,setup='npx https://codeload.github.com/maximally0/index/tar.gz/v1.2.0',repository='https://github.com/maximally0/index',count=len(data)+len(external),bundledCount=len(data),external=external,categories=dict(sorted(counts.items())),packs=packs,learning=stages,skills=list(data.values()))
 save('index.json',encode(registry))
 def link(i):return '['+data[i]['name'].replace('|','/')+(' (Paramam alternative)' if 'alternativeFor' in data[i] else '')+'](../skills/'+i+'/SKILL.md)'
 listing='# The skill directory\n\n[Search and filter online](https://paramam.works/index/#catalogue) · [Install a skill](install.md) · [All packs](packs.md)\n\n'
 listing+='Use the [guided installer](install.md) for any listing. External files are fetched from their original projects. Review them before use.\n\n'
 for cat in sorted(counts):
  listing+=f'## {cat}\n\n'
  for sub in sorted(set(m['subcategory'] for m in data.values() if m['category']==cat)):
   listing+=f'### {sub}\n\n'
   for i,m in data.items():
    if m['category']==cat and m['subcategory']==sub:listing+=f"- {link(i)} · {m['difficulty']} · {m['mode']}  \n  "+re.sub(r'[\[\]<>`*]','',m['description'])+'\n'
   listing+='\n'
  listing+='### More from original projects\\n\\n'.replace('\\n','\n')
  for x in external:
   if x['category']!=cat:continue
   name=re.sub(r'[<>\[\]]','',x['name'])
   repo=x['key'].rsplit('/',1)[0]
   ref=f"[{name}]({x['sourceUrl']})" 
   listing+=f"- {ref} · {repo} · [Install](https://paramam.works/index/#skill-{x['id']}) · {x['reason']}\n"
  listing+='\n'
 save('docs/catalogue.md',listing)
 guide='# Pick a pack\n\nUse the skills in order. Pass the reviewed output from each step to the next. All starter paths work with text alone. [Where to paste commands](install.md)\n\n'
 for p in packs:
  guide+=f"""## {p['name']}

**{p['audience']}** · {p['goal']}

Bring {p['requires'][:1].lower()+p['requires'][1:]}. Start with {link(p['skills'][0])}.

{' → '.join(map(link,p['skills']))}

{p['workflow']}

> {p['start']}

```sh
{p['install']}
```

"""
 save('docs/packs.md',guide)
 save('docs/learn.md','# Learn by doing\n\n'+'\n'.join(f"## {s['stage']}\n\n**{s['goal']}** {s['challenge']} [Open the {s['pack']} workflow](https://paramam.works/index/#pack-{s['pack']}).\n\n> {s['prompt']}\n\n{s['check']}\n" for s in stages)+'\n## Routes by role\n\n- Founder → Beginner → Founder-Led Growth → Launch\n- Writer → Marketing Research → Content and Copywriting → SEO and AEO\n- Analyst → Conversion Optimization → Marketing Analytics → Performance Marketing\n- Operator → Lead Generation → Revenue Operations → GTM Engineer\n')
 save('CREDITS.md','# Contributors and upstream authors\n\nThank you to the maintainers below. Inclusion implies no endorsement. Original notices and revision links travel with each import. Paramam created the starter workflows, packs and interface.\n\n'+'\n'.join('- '+('['+k+'](https://github.com/'+k+')' if '/' in k else k)+f' · {len(v)} skills' for k,v in sorted(authors.items()))+'\n')
 if Path('tools/readme.tpl').exists():
  save('README.md',read('tools/readme.tpl').replace('@COUNT@',str(registry['count'])).replace('@CATEGORIES@',' · '.join(f'[{c} ({n})](docs/catalogue.md#{slug(c)})' for c,n in sorted(counts.items()))))
 print(len(data),'skills',len(packs),'packs',dict(counts),Counter(s['mode'] for s in data.values()))
if __name__=='__main__':build()

