"""Optional local AI tutor. Only serves the bundled app and known words."""
import json,os,urllib.request
from pathlib import Path
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
base=Path(__file__).resolve().parent
words={}
for row in (base/'android/app/src/main/assets/words.txt').read_text(encoding='utf-8').splitlines():
 for pair in row.split('|'):
  en,tr=pair.split(':')
  words[en]=(tr,row.split(':')[0])
model=None
def clue(word,turkish):
 tr,obj=words[word]
 prompt=f"Create one short visual memory cue in {'Turkish' if turkish else 'English'} for a learner connecting {word} ({tr}) with a {obj}. Maximum 16 words. No commentary."
 if model is not None:
  import threading
  if not lock.acquire(blocking=False):raise OSError()
  try:
   return model.create_chat_completion(messages=[{'role':'user','content':prompt}],temperature=0,max_tokens=55)['choices'][0]['message']['content'].strip()[:220]
  finally:lock.release()
 payload={'model' :os.getenv('MV_MODEL','qwen2.5:3b'),'prompt':prompt,'stream':False,'options':{'temperature':0.4,'num_predict':72}}
 req=urllib.request.Request('http://127.0.0.1:11434/api/generate',json.dumps(payload).encode(),{'Content-Type':'application/json'})
 with urllib.request.build_opener(urllib.request.ProxyHandler({})).open(req,timeout=16) as r:
  return json.load(r)['response'].strip()[:220]
import re
scenes=(base/'android/app/src/main/assets/scenes.txt').read_text(encoding='utf8').splitlines()
anchors=list(dict.fromkeys(v[1] for v in words.values()))
def checked(w,tr,s):
 a=words[w][1]
 tokens=set(re.findall(r"\w+",s.lower()))
 if 3<=len(s.split())<=16 and all(k in tokens or words[k][0].lower() in tokens for k in (w,a)) and not any(x in s for x in '<>{}'):
  return s
 return ('Hazır ipucu · ' if tr else 'Built-in · ')+scenes[anchors.index(a)].split('|')[int(tr)]
class Handler(BaseHTTPRequestHandler):
 def send(self,code,body,mime='text/plain'):
  data=body.encode()
  self.send_response(code);self.send_header('Content-Type',mime+'; charset=UTF-8')
  self.send_header('Content-Length',str(len(data)));self.end_headers();self.wfile.write(data)
 def do_GET(self):
  if self.path!='/':return self.send(404,'')
  self.send(200,(base/'index.html').read_text(encoding='utf-8'),'text/html')
 def do_POST(self):
  if self.path!='/hint' or self.headers.get('Origin')!='http://127.0.0.1:8732' or self.headers.get('Host')!='127.0.0.1:8732':return self.send(403,'')
  try:
   n=int(self.headers.get('Content-Length','0'))
   if not 0<n<256:return self.send(400,'')
   d=json.loads(self.rfile.read(n));word=d['word']
   if word not in words:return self.send(400,'')
  except (ValueError,KeyError,TypeError):return self.send(400,'')
  try:
   tr=d.get("tr") is True
   self.send(200,checked(word,tr,clue(word,tr)))
  except (OSError,KeyError,ValueError,RuntimeError,IndexError,TypeError):self.send(503,'')
if __name__=='__main__':
 if os.getenv('MV_GGUF'):
  import threading
  from llama_cpp import Llama
  lock=threading.Lock()
  model=Llama(model_path=os.environ['MV_GGUF'],n_ctx=512,n_threads=4,verbose=False)
 print('http://127.0.0.1:8732')
 ThreadingHTTPServer(('127.0.0.1',8732),Handler).serve_forever()
