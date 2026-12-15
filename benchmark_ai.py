import tutor,os,threading,time,json,statistics
from llama_cpp import Llama
tutor.lock=threading.Lock()
tutor.model=Llama(model_path=os.environ['MV_GGUF'],n_ctx=512,n_threads=4,verbose=False)
rows=[]
for w,(tr,obj) in tutor.words.items():
 t=time.monotonic()
 s=tutor.clue(w,False)
 rows.append(dict(word=w,anchor=obj,output=s,elapsed=round(time.monotonic()-t,3),mentions=w in s.lower() and obj in s.lower(),length=len(s.split())))
print('Median seconds:',statistics.median(x['elapsed'] for x in rows),'Mentions:',sum(x['mentions'] for x in rows),'Within limit:',sum(0<x['length']<=16 for x in rows))
json.dump(rows,open('model-results.json','w'),ensure_ascii=False,indent=2)
