import trimesh as t,numpy as np,math
from pathlib import Path
folder=Path("android/app/src/main/assets")
gold='ffad36';red='ed5747';sea='2bb6b1';white='fff0c8';wood='994b36';green='65b863';navy='223857'
def model(i):
 s=t.Scene()
 def add(k,col,x,y,z,w,h,d,angle=0):
  if k=='b':m=t.creation.box()
  elif k=='o':m=t.creation.icosphere(subdivisions=2,radius=.5)
  elif k=='r':m=t.creation.torus(major_radius=.4,minor_radius=.085,major_sections=24,minor_sections=8)
  else:
   m=(t.creation.cone if k=='t' else t.creation.cylinder)(radius=.5,height=1,sections=24)
   if k=='t':m.apply_translation([0,0,-.5])
   m.apply_transform(t.transformations.rotation_matrix(-np.pi/2,[1,0,0]))
  m.apply_scale([w,h,d]);m.apply_transform(t.transformations.rotation_matrix(angle,[0,0,1]));m.apply_translation([x,y,z])
  m.visual=t.visual.texture.TextureVisuals(material=t.visual.material.PBRMaterial(baseColorFactor=list(bytes.fromhex(col))+[255],metallicFactor=.03,roughnessFactor=.72))
  s.add_geometry(m)
 A=add
 if i==0:
  A('c',wood,0,.05,0,.8,.1,.8);A('c',gold,0,.5,0,.09,1,.09);A('t',gold,0,1,0,1.3,.77,1.3);A('o',white,0,.63,0,.32,.31,.32)
 if i==1:
  for y,c in [(0,red),(.27,sea)]:
   for v in [0,.22]:A('b',c,0,y+v,0,1.35,.06,.92)
   A('b',white,0,y+.11,0,1.3,.19,.88)
  A('b',gold,.3,.53,0,.1,.03,.94)
 if i==2:
  A('c',red,0,.3,0,.72,.6,.72)
  for j in range(-2,3):A('o',green if j%2 else '34946a',j*.18,.95-abs(j)*.08,j%2*.15,.32,.94,.29,-j*.51)
 if i==3:
  A('o',sea,0,.63,0,1.3,1.3,.5);A('o',white,0,.63,.11,1.12,1.12,.4)
  for j in [-1,1]:A('o',gold,.39*j,1.18,0,.45,.24,.3,-j*.4);A('b',navy,j*.12,.77,.32,.04,.39,.05,-j*.72)
 if i==4:A('c',sea,0,.45,0,.9,.9,.9);A('r',sea,.49,.46,0,.62,.65,.65);A('c',wood,0,.91,0,.77,.02,.77)
 if i==5:A('b',gold,0,.15,0,1.4,.19,.19);A('t',white,.86,.15,0,.25,.33,.25,-1.571);A('b',red,-.8,.15,0,.2,.2,.2)
 if i==6:
  for j in [-1,1]:A('o',red,.17*j,.48,0,.82,1,.94)
  A('b',wood,0,1,0,.06,.29,.06);A('o',green,.16,1.1,0,.41,.16,.2,.5)
 if i==7:
  A('o','d47c34',0,.38,0,1.6,.86,.88)
  for j in range(-1,2):A('o',white,j*.32,.77-j*j*.04,0,.11,.1,.41,-.3)
 if i==8:A('c',sea,0,.45,0,.68,.9,.68);A('o',sea,0,.88,0,.68,.45,.68);A('c',sea,0,1.11,0,.32,.44,.32);A('c',white,0,1.36,0,.39,.14,.39)
 if i==9:A('c',navy,0,.1,0,1.1,.2,1.1);A('b',wood,.8,.16,0,.81,.13,.17);A('o',white,0,.21,0,.76,.07,.71);A('o',gold,0,.25,0,.31,.16,.31)
 if i==10:A('o',red,0,.35,0,1.3,.83,1.3);A('c',gold,0,.54,0,1.2,.18,1.2);A('c',red,0,.5,0,1.34,.13,1.34)
 if i==11:
  A('t','ff791c',0,.56,0,.52,1.16,.52,3.14159)
  for j in range(-1,2):A('o',green,j*.13,1.28,0,.16,.55,.15,-j*.5)
 if i==12:
  for j in [-1,1]:A('b',gold,j*.33,.52,0,.12,1.32,1,-0+j*.56)
  A('b',wood,0,0,0,1.4,.09,1)
 if i==13:
  A('c',wood,0,.29,0,.24,.58,.24)
  for j in range(3):A('t',[green,'339364','207954'][j],0,.75+j*.34,0,1.3-.22*j,.84,1.3-.22*j)
 if i==14:A('t','6974a8',0,.65,0,1.6,1.3,1.6);A('t',white,0,1.11,0,.54,.42,.54)
 if i==15:A('o',wood,0,.2,0,1.56,.39,.65);A('b',wood,0,.87,0,.06,1.23,.06);A('t',white,.21,.91,0,.58,.92,.11,.4)
 if i==16:
  for j in [-1,1]:A('b',wood,0,.18,0,1.24,.18,.25,j*.22);A('t',red,j*.2,.64,0,.68,.96,.55,-j*.35)
  A('t',gold,0,.78,.15,.63,1.44,.59)
 if i==17:
  for j in range(5):
   a=j*2*math.pi/5;A('t',gold,-.4*math.sin(a),.7+.4*math.cos(a),0,.64,.72,.28,a)
  A('c',gold,0,.7,0,.7,.6,.25)
 s.apply_scale(.15);s.apply_translation(-s.bounds.mean(axis=0))
 s.export(str(folder/f'{i}.glb'))
for i in range(18):model(i)
