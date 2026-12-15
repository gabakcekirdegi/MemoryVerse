import tutor,unittest.mock as m,io,threading,http.client,os,zipfile,sys,trimesh
from pathlib import Path
assert len(tutor.words)==50
class Local:
 def open(self,req,timeout):
  assert b'lamp' in req.data and b'Turkish' in req.data
  return io.BytesIO(b'{"response":"test clue"}')
with m.patch.object(tutor.urllib.request,'build_opener',return_value=Local()):assert tutor.clue('lamp',True)=='test clue'
server=tutor.ThreadingHTTPServer(('127.0.0.1',8732),tutor.Handler)
threading.Thread(target=server.serve_forever,daemon=True).start()
with m.patch.object(tutor,'clue',side_effect=OSError()):
 for origin,data,code in [('invalid','{}',403),('http://127.0.0.1:8732','{}',400),('http://127.0.0.1:8732','{"word":"lamp"}',503)]:
  c=http.client.HTTPConnection('127.0.0.1',8732);c.request('POST','/hint',data,{'Origin':origin});assert c.getresponse().status==code
server.shutdown()
with zipfile.ZipFile(sys.argv[1]) as z:
 assert z.testzip()==None
 for i in range(18):
  p=Path(f'android/app/src/main/assets/{i}.glb')
  assert z.read('assets/'+p.name)==p.read_bytes()
  scene=trimesh.load(str(p));assert min(scene.extents)>0 and max(scene.extents)<.5
 assert z.read('assets/words.txt')==Path('android/app/src/main/assets/words.txt').read_bytes()
 assert z.read("assets/scenes.txt")==Path("android/app/src/main/assets/scenes.txt").read_bytes()
print('PASS tutor and 18 GLBs + words')
