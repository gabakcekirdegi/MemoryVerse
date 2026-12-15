package dev.gabak.memory;

/** Online logistic recall model. A vocabulary item carries its own memory strength.
 * Short retries do not generate evidence of long-term retention. */
public final class Review {
 public static final long DAY=86400000L;
 public int hits,misses,step,clean,location,meaning,helps;
 public long due,last;
 public double bias;
 public Review(String s) {
  try {
   String[] t=s.split(",",-1);
   if(t.length!=4&&t.length!=10)return;
   int h=count(t[0]),m=count(t[1]),n=count(t[2]);long d=time(t[3]);
   if(n>6)return;
   if(t.length==10){
    long l=time(t[4]);double b=Double.parseDouble(t[5]);
    int c=count(t[6]),a=count(t[7]),f=count(t[8]),p=count(t[9]);
    if(!Double.isFinite(b)||Math.abs(b)>2||c>h||a+f>m||p>h)return;
    clean=c;location=a;meaning=f;helps=p;last=l;bias=b;
   }
   hits=h;misses=m;step=n;due=d;
  } catch(RuntimeException ignored){}
 }
 static int count(String s){int n=Integer.parseInt(s);if(n<0||n>100000000)throw new IllegalArgumentException();return n;}
 static long time(String s){long n=Long.parseLong(s);if(n<0||n>32503680000000L)throw new IllegalArgumentException();return n;}
 public double span(){return Math.min(60,Math.max(.125,Math.pow(2,Math.max(0,step-1))*Math.exp(bias)));}
 public double recall(long now){
  if(last==0||step==0)return 0;
  return 1/(1+Math.max(0,now-last)/(4.0*DAY*span()));
 }
 public double priority(long now){
  return .65*(1-recall(now))+.35*(misses+1.0)/(hits+misses+2);
 }
 public void answer(boolean ok,long now){answer(ok,now,false,false,false);}
 public void answer(boolean ok,long now,boolean assisted,boolean retry,boolean vocab){
  if(last>0&&step>0&&now-last>=DAY/24&&!retry&&!assisted){
   bias=Math.max(-2,Math.min(2,bias+.55*((ok?1:0)-recall(now))));
  }
  if(!ok){misses++;if(vocab)meaning++;else location++;step=0;due=now;last=now;return;}
  hits++;
  if(assisted)helps++;
  if(!assisted&&!retry&&now>=due)clean++;
  if(due>now&&last<=now)return;
  step=assisted||retry?1:Math.min(6,step+1);
  last=now;due=now+Math.round(DAY*(assisted||retry?.125:span()));
 }
 public String toString(){return hits+","+misses+","+step+","+due+","+last+","+bias+","+clean+","+location+","+meaning+","+helps;}
}
