// MemoryVerse. PICO window entry adapted from SpatialUI Sample (Apache 2.0).
package dev.gabak.memory

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicText
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.pico.spatial.ui.design.PicoTheme
import com.pico.spatial.ui.foundation.effect3d.rotate3D
import com.pico.spatial.ui.foundation.geometry.*
import androidx.compose.animation.core.animateFloatAsState
import android.speech.tts.TextToSpeech
import com.pico.spatial.ui.foundation.dsl.DefaultWindowContainer
import com.pico.spatial.ui.foundation.dsl.SpatialAppScope

import com.pico.spatial.ui.foundation.content.*
import com.pico.spatial.ui.foundation.layout.requiredDepth
fun mainApp(scope: SpatialAppScope) = with(scope) {
    DefaultWindowContainer {
        PicoTheme {
            Studio(Modifier.windowConstraints(minWidth = 1120.dp, minHeight = 700.dp))
        }
    }
}

private lateinit var db: android.content.SharedPreferences
private data class Word(val place:Int,val en:String,val tr:String){
 val record get()=Review(db.getString(en,"")?:"")
}
private lateinit var words:List<Word>
private lateinit var scenes:List<String>
private var speech:TextToSpeech?=null
private var ready=false
private fun say(text:String){
 if(ready)speech?.speak(text,TextToSpeech.QUEUE_FLUSH,null,"word")
}
fun initStore(app:android.app.Application){
 scenes=app.assets.open("scenes.txt").bufferedReader().use { it.readLines() }
 speech=runCatching {TextToSpeech(app){status->
   if(status==TextToSpeech.SUCCESS)ready=(speech?.setLanguage(java.util.Locale.US)?:-1)>=0
 }}.getOrNull()
 db=app.getSharedPreferences("review",0)
 words=app.assets.open("words.txt").bufferedReader().use { it.readLines() }.flatMapIndexed { i,line ->
 line.split('|').map { Word(i,it.substringBefore(':'),it.substringAfter(':')) } }
}
private fun tutor(w:Word,tr:Boolean):String {
 return scenes[w.place].split('|')[if(tr)1 else 0]
}
@Composable private fun txt(s:String,n:Int=22) {
 BasicText(s,style=TextStyle(color=Color.White,fontSize=n.sp))
}
@Composable private fun chip(s:String,active:Boolean=false,click:()->Unit){
 Box(Modifier.background(Color(if(active) 0xff167565 else 0xff304366),RoundedCornerShape(16.dp))
 .clickable(onClick=click).padding(horizontal=16.dp,vertical=10.dp)){txt(s)}
}
@Composable private fun Studio(bounds:Modifier){
 var tr by remember{mutableStateOf(db.getBoolean("tr",false))}
 fun l(a:String,b:String)=if(tr)b else a
 var assisted by remember{mutableStateOf(false)}
 var angle by remember{mutableFloatStateOf(0f)}
 var large by remember{mutableStateOf(false)}
 var audio by remember{mutableStateOf(false)}
 val rotation by animateFloatAsState(angle)
 var room by remember{mutableIntStateOf(0)}
 var place by remember{mutableIntStateOf(0)}
 var queue by remember{mutableStateOf(listOf<Word>())}
 var meaning by remember{mutableStateOf(false)}
 var feedback by remember{mutableStateOf("")}
 var hint by remember{mutableStateOf(false)}
 var total by remember{mutableIntStateOf(0)}
 var missed by remember{mutableStateOf(setOf<String>())}
 var turn by remember{mutableIntStateOf(0)}
 var move by remember{mutableStateOf(false)}
 var dark by remember{mutableStateOf(false)}
 var layout by remember(room){
  val base=(0..5).map{it+room*6}
  val stored=db.getString("layout$room","")?.split(",")?.mapNotNull{it.toIntOrNull()}
  mutableStateOf(if(stored?.sorted()==base)stored else base)
 }
 val current=queue.firstOrNull()
 val set=words.filter{it.place/6==room}
 val now=System.currentTimeMillis()
 val due=set.filter{it.record.due<=System.currentTimeMillis()}
 val colors=listOf(0xff182441,0xff492d31,0xff123b40)
 val names=listOf(l("Study","Çalışma"),l("Kitchen","Mutfak"),l("Camp","Kamp"))
 val choices=remember(turn,current){if(current==null) emptyList() else (set.filter{it!=current}.shuffled().take(2)+current).shuffled()}
 fun start(items:List<Word>,hidden:Boolean=false){
  move=false;dark=hidden;
  assisted=false;large=false;angle=0f;queue=items.shuffled().sortedByDescending{ it.record.priority(now) };total=items.size;missed=emptySet();hint=false;feedback="";meaning=false;turn++
 }
 LaunchedEffect(current,turn,audio){if(current!=null&&audio)say(current.en)}
 fun answer(ok:Boolean){
  val w=current?:return
  if(ok&&!meaning){meaning=true;hint=false;feedback="";return}
  val r=w.record
  r.answer(ok,System.currentTimeMillis(),assisted,w.en in missed,meaning)
  if(assisted)missed=missed+w.en
  assisted=false
  db.edit().putString(w.en,r.toString()).apply()
  feedback=(if(ok)"✓ " else "↻ ")+w.en+" / "+w.tr
  if(!ok) missed=missed+w.en
  queue=if(ok)queue.drop(1) else queue.drop(1)+w
  meaning=false;hint=false;turn++
 }
 Column(bounds.fillMaxSize().background(Color(colors[room])).padding(18.dp),horizontalAlignment=Alignment.CenterHorizontally,verticalArrangement=Arrangement.SpaceEvenly){
  Row(horizontalArrangement=Arrangement.spacedBy(12.dp),verticalAlignment=Alignment.CenterVertically){
   txt("✦ MemoryVerse",27)
   names.forEachIndexed{i,n->chip(n,room==i){room=i;place=i*6;start(emptyList())}}
   chip(l("Audio","Ses"),audio){audio=!audio;if(!audio)speech?.stop() else if(!ready)feedback=l("No English voice","İngilizce ses bulunamadı")}
   chip(if(tr)"EN" else "TR"){tr=!tr;db.edit().putBoolean("tr",tr).apply();hint=false}
  }
  val records=words.map{it.record}
  val earned=records.count{it.clean>0}
  val xp=records.sumOf{minOf(it.clean,3)}*10
  val badges=listOf(5,20,50).count{earned>=it}
  txt("$xp XP     "+l("Independent","Yardımsız")+" $earned/50     "+l("Badges","Rozet")+" $badges/3     "+l("Due here","Bekleyen")+" "+due.size+"     "+l("Errors","Hata")+" "+records.sumOf{it.misses.toLong()},20)
  txt(if(move) l("Choose the destination","Yeni yeri seç") else if(current!=null) (if(meaning) l("Meaning","Anlam") else l("Locate","Yerini bul"))+"   "+current.en+"     ("+queue.size+")" else if(total>0) l("Unaided first try","Yardımsız ilk deneme")+" "+(total-missed.size)+"/"+total else l("Choose an object","Nesne seç"),28)
  for(row in 0..1)Row(horizontalArrangement=Arrangement.spacedBy(16.dp)){
   for(j in 0..2){
    val slot=row*3+j
    val i=layout[slot]
    key(i){
     Box(Modifier.size(292.dp,151.dp).background(Color(if(place==i&&current==null)0xff167565 else 0x44000000),RoundedCornerShape(18.dp)),contentAlignment=Alignment.Center){
      if(dark&&current!=null&&!meaning)txt("?",44)
      else SpatialModelView(source=Source.assets("$i.glb"),modifier=Modifier.rotate3D { Rotation3D(degree=if(current==null&&place==i)rotation else 0f,axis=RotationAxis3D(0f,1f,0f),pivot=NormalizedPoint3D.Center) }.size(if(current==null&&place==i&&large)150.dp else 119.dp).requiredDepth(if(slot<3)95.dp else 124.dp),resizability=Resizability.FitInside)
      Box(Modifier.matchParentSize().clickable{if(current==null&&move){
       val next=layout.toMutableList()
       val old=next.indexOf(place)
       next[old]=i;next[slot]=place
       layout=next
       db.edit().putString("layout$room",layout.joinToString(",")).apply()
       move=false
      }else if(current==null){place=i;feedback="";angle=0f;large=true;if(audio)say(words.first{it.place==i}.en)} else if(!meaning)answer(i==current.place)}.padding(9.dp)){txt((slot+1).toString())}
     }
    }
   }
  }
  if(current==null){
   txt(set.filter{it.place==place}.joinToString("     "){it.en+" / "+it.tr})
   Row(horizontalArrangement=Arrangement.spacedBy(14.dp)){
    chip(l("Swap","Taşı"),move){move=!move}
    chip(l("Rotate","Döndür")){angle+=45f}
    chip(if(large)"−" else "+"){large=!large}
    chip(l("Focus 5","Odak 5"),true){start(set.shuffled().sortedByDescending{it.record.priority(now)}.take(5))}
    chip(l("Blind 5","Gizli 5")){start(set.shuffled().take(5),true)}
    chip(l("Train all","Tümünü çalış"),true){start(set)}
    if(due.isNotEmpty())chip(l("Review due","Zamanı gelenler")){start(due)}
   }
  }else{
   Row(horizontalArrangement=Arrangement.spacedBy(12.dp)){
    if(meaning) choices.forEach{w->chip(w.tr){answer(w==current)}}
    else chip(l("Hint","İpucu")){hint=true;assisted=true}
    chip(l("Exit","Çık")){start(emptyList())}
   }
  }
  val focal=set.filter{it.place==place}.maxBy{it.record.priority(now)}
  val cue=if(focal.record.location>focal.record.meaning)l("Find the place first","Önce konumu hatırla") else l("Say the word","Kelimeyi söyle")
  txt(if(hint&&current!=null)tutor(current,tr) else if(feedback.isNotEmpty())feedback else if(current==null) "$cue · "+tutor(focal,tr) else l("Find the object, then translate.","Nesneyi bul, ardından çevir."),19)
 }
}
