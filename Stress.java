import dev.gabak.memory.Review;
import java.util.*;
class Stress {
 public static void main(String[] args){
  long start=System.nanoTime(),t=1800000000000L;
  Random rng=new Random(16); int hits=0,miss=0;
  Review[] words=new Review[50];Arrays.setAll(words,i->new Review(""));
  for(int i=0;i<1000000;i++){
   int j=rng.nextInt(50);Review r=words[j];boolean ok=rng.nextDouble()<.8,help=rng.nextInt(10)==0,retry=rng.nextInt(5)==0;
   t+=rng.nextInt(9000000);
   double a=r.recall(t),b=r.recall(t+Review.DAY);assert a>=b&&a<=1&&b>=0;
   assert r.priority(t)>=0&&r.priority(t)<=1;
   long old=r.due;
   r.answer(ok,t,help,retry,rng.nextBoolean());
   if(!ok){miss++;assert r.step==0&&r.due==t;}
   else{hits++;if(old>t)assert old==r.due;else{
    assert r.due>t&&r.due-t<=60*Review.DAY;
    if(help||retry)assert r.due-t==Review.DAY/8;
    else assert Math.abs(r.recall(r.due)-.8)<1e-6;
   }}
   words[j]=new Review(r.toString());assert words[j].toString().equals(r.toString());
  }
  for(String s:new String[]{"a,b","-1,2,1,0","0,0,7,1","1,0,1,0,1,NaN,0,0,0,0","1,0,0,0,1,0,2,0,0,0"})assert new Review(s).hits==0;
  assert new Review("7,2,3,4500").step==3;
  System.out.println("events=1000000 hits="+hits+" miss="+miss+" elapsed_ms="+(System.nanoTime()-start)/1000000);
 }
}
