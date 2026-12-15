import os
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv("CHROME"),args=['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
 p=b.new_page(viewport={'width':1200,'height':850})
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto(Path('index.html').resolve().as_uri())
 print(errors)
 p.wait_for_function('buttons.length===6',timeout=5000)
 assert p.evaluate("cards.length===50&&new Set(cards.map(c=>c.en)).size===50")
 p.click('#sound')
 for z in range(3):
  p.locator('#tabs button').nth(z).click()
  p.screenshot(path='room%d.png'%z)
  p.locator('#options button').first.click()
  p.evaluate('pick((queue[0].i+1)%6)')
  p.evaluate('pick(queue[0].i%6);finish(false)')
  p.evaluate('''()=>{let n=0;while(queue.length&&++n<21){let w=queue[0];buttons[w.i%6].click();if(!meaning)throw Error();document.querySelectorAll('#options button')[opts.indexOf(w)].click()}if(queue.length)throw Error()}''')
  print(p.inner_text('#q'))
 assert p.evaluate("cards.every(c=>record(c).hits===1)&&cards.reduce((a,c)=>a+record(c).miss,0)===6")
 p.reload()
 p.wait_for_function('buttons.length===6')
 assert p.evaluate('cards.every(c=>record(c).due>Date.now())')
 p.click('#lang')
 assert p.inner_text('#q')=='Study'
 p.set_viewport_size({'width':390,'height':844})
 p.screenshot(path='/tmp/mvphone.png')
 assert p.evaluate('document.documentElement.scrollWidth<=390')
 p.click('#swap')
 p.evaluate('buttons[5].click()')
 p.reload()
 p.wait_for_function('buttons.length===6')
 assert p.evaluate('layout.join()==="5,1,2,3,4,0"')
 p.evaluate("""()=>{
 on=false;
 for(let i=0;i<60;i++){
  showRoom(i%3);
  if(groups.some((g,j)=>g.children[0]!==models[zone*6+layout[j]]))throw Error('mesh');
 }
 showRoom(0);
 let old=JSON.stringify(cards.map(c=>[record(c).due,record(c).clean]));
 start(pool().slice(0,5),true);
 for(let i=0;i<5;i++){
  if(groups.some(g=>g.visible))throw Error('leak');
  let w=queue[0];if(!i)document.querySelector('#options button').click();
  pick(layout.indexOf(w.i%6));
  if(!meaning)throw Error('position');
  document.querySelectorAll('#options button')[opts.indexOf(w)].click();
 }
 if(queue.length||wrong.size!==1||old!==JSON.stringify(cards.map(c=>[record(c).due,record(c).clean])))throw Error('early credit');
 localStorage.mvOrder0='[1,1,1,1,1,1]';localStorage.mv02='{';
 }""")
 p.reload()
 p.wait_for_function('buttons.length===6')
 assert p.evaluate("layout.join()==='0,1,2,3,4,5'&&cards.every(c=>!record(c).hits)")
 p.locator('#options button').nth(1).click()
 assert p.evaluate("queue.length===5")
 assert not errors,errors
 print('PASS mobile width, persistence, 60 room changes, blind, early, assisted, corrupt data, focus')
