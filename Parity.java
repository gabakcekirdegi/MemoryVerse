import dev.gabak.memory.Review;
import java.util.Random;
class Parity{
 public static void main(String[] args){
  Random rand=new Random(94);
  long now=1800000000000L;
  Review r=new Review("");
  for(int i=0;i<50000;i++){
   now+=rand.nextInt(360000000);
   boolean ok=rand.nextInt(8)>0, aid=rand.nextInt(10)==0, retry=rand.nextInt(7)==0,v=rand.nextBoolean();
   r.answer(ok,now,aid,retry,v);
   System.out.println(now+" "+ok+" "+aid+" "+retry+" "+v+" "+r);
  }
 }
}
