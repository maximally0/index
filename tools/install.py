"""Offline installer. Copies approved skill folders, never runs their contents."""
from pathlib import Path
import argparse,json,shutil,os
from hashlib import sha256
root=Path(__file__).resolve().parents[1]
def digest(folder):
 h=sha256()
 for f in sorted(folder.rglob('*'),key=lambda f:f.relative_to(folder).as_posix()):
  if f.is_symlink() or getattr(f,'is_junction',lambda:False)():raise ValueError(f)
  if f.is_file() and '__pycache__' not in f.parts:
   h.update(f.relative_to(folder).as_posix().encode()+b'\0'+sha256(f.read_bytes()).digest())
 return h.hexdigest()
dirs={'codex':'.agents','cursor':'.cursor','claude-code':'.claude','github-copilot':'.github'}
p=argparse.ArgumentParser(description=__doc__)
p.add_argument('skills',nargs='+',help='skill IDs or pack IDs')
p.add_argument('--agent',choices=dirs,required=True)
p.add_argument('--project',type=Path,required=True)
p.add_argument('--dry-run',action='store_true')
args=p.parse_args()
db=json.loads((root/'index.json').read_text(encoding='utf8'))
skills={s['id']:s for s in db['skills']}
packs={s['id']:s['skills'] for s in db['packs']}
project=args.project.resolve(strict=True)
out=project/dirs[args.agent]/'skills'
if out.resolve()!=out or not project.is_dir():p.error('Use a real project directory without symlinked skill paths')
todo=[]
for id in dict.fromkeys(i for k in args.skills for i in packs.get(k,[k])):
 if id not in skills or Path(id).name!=id or id in ['.','..']:p.error('Unknown skill or pack')
 src=root/'skills'/id;dest=out/id
 if src.resolve()!=src or digest(src)!=skills[id]['sha256']:p.error('Source changed for '+id)
 if dest.exists() or dest.is_symlink():p.error('Destination already exists: '+str(dest))
 todo.append((src,dest))
for src,dest in todo:
 print(src.name,'->',dest)
 if not args.dry_run:
  shutil.copytree(src,dest,ignore=shutil.ignore_patterns('__pycache__'))
  if digest(dest)!=skills[src.name]['sha256']:raise ValueError(dest)

