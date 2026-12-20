"""Copy only the Index route and pinned registry into a Paramam website checkout."""
from pathlib import Path
import sys,shutil
root=Path(__file__).resolve().parents[1]
dest=Path(sys.argv[1]).resolve()
assert (dest/'common.py').is_file() and 'https://paramam.works' in (dest/'common.py').read_text(encoding='utf8')
for src,target in [('site/index_page.py','content/index_page.py'),('site/index.css','static/index.css'),('site/index.js','static/scripts/index.js'),('index.json','static/data/index.json'),('art/drawer.svg','static/art/index-drawer.svg'),('art/share.jpg','static/share/index.jpg')]:
 (dest/target).parent.mkdir(parents=True,exist_ok=True)
 shutil.copyfile(root/src,dest/target)
for file,before,after in [('build.py','    add_home()\n','    add_home()\n    from content.index_page import add_index\n    add_index()\n'),('common.py','<h2>Explore</h2>','<h2>Explore</h2><a href="/index/">Index · Free skills</a>')]:
 f=dest/file
 text=f.read_text(encoding='utf8')
 if after not in text:
  assert before in text
  f.write_text(text.replace(before,after,1),encoding='utf8',newline='\n')
print('Synced Index page and registry. Run build.py and check.py in the website checkout.')
