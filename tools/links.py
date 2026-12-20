"""Read-only external reference audit. Do not run against unreviewed PRs."""
import concurrent.futures,ipaddress,socket,re,urllib.parse,urllib.request,urllib.error,collections
from pathlib import Path
from threading import BoundedSemaphore
import os
os.chdir(Path(__file__).resolve().parents[1])
class Direct(urllib.request.HTTPRedirectHandler):
 def redirect_request(self,*args):return None
def check(url):
 u=urllib.parse.urlsplit(url)
 if u.scheme!='https' or u.username or u.port or not u.hostname:return 'review'
 try:
  with slots[u.hostname]:
   if not all(ipaddress.ip_address(a[4][0]).is_global for a in socket.getaddrinfo(u.hostname,443)):return 'blocked'
   for method in ['HEAD','GET']:
    try:
     req=urllib.request.Request(url,method=method,headers={'User-Agent':'Index-reference-check/1.0'})
     with urllib.request.build_opener(Direct).open(req,timeout=7) as r:return r.status
    except urllib.error.HTTPError as e:
     if e.code not in (404,405,410) or method=='GET':return e.code
 except Exception:return 'unverified'
slots=collections.defaultdict(lambda:BoundedSemaphore(3))
links=sorted(set(l for f in Path('.').rglob('*.md') if f.name!='ORIGIN.md' for l in re.findall(r'\]\((https?://[^ )\n]+)',f.read_text(encoding='utf8'))))
with concurrent.futures.ThreadPoolExecutor(12) as pool:
 codes=list(pool.map(check,links))
for url,code in zip(links,codes):
 if code!=200:print(code,url)
print(collections.Counter(codes))
if any(c in [404,410] for c in codes):raise SystemExit(1)
