"""Weekly read-only report. Never pulls or runs upstream code."""
from pathlib import Path
import os,json,urllib.request,re
db=json.loads(Path('index.json').read_text(encoding='utf8'))
repos={}
for skill in db['skills']:
 if s:=skill.get('source'):repos.setdefault(s['repository'],set()).add(s['revision'])
out=['# Upstream changes','']
for repo,old in sorted(repos.items()):
 assert re.fullmatch(r'[\w.-]+/[\w.-]+',repo)
 req=urllib.request.Request('https://api.github.com/repos/'+repo+'/commits/HEAD',headers={'Authorization':'Bearer '+os.environ['GH_TOKEN'],'Accept':'application/vnd.github+json'})
 try:
  with urllib.request.urlopen(req,timeout=15) as r:head=json.load(r)['sha']
 except Exception as e:
  out.append(f'- {repo} unavailable ({type(e).__name__})')
  continue
 for revision in sorted(old-{head}):
  out.append(f'- [{repo}](https://github.com/{repo}/compare/{revision}...{head})')
print('\n'.join(out))
if 'GITHUB_STEP_SUMMARY' in os.environ:
 with open(os.environ['GITHUB_STEP_SUMMARY'],'a',encoding='utf8') as f:f.write('\n'.join(out)+'\n')
