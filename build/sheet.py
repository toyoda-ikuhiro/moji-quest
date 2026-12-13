# 確認用：図版を 1枚に ならべる → 引数の場所に c1.png c2.png
import sys
from PIL import Image
o=sys.argv[1]+'/'; d='図版/png/'
im=Image.new('RGB',(1500,1000),'#cfe0c8')
for i,n in enumerate(['hero','enemy1','enemy2','enemy3','enemy4','enemy5']):
    p=Image.open(d+n+'.png').convert('RGBA').resize((480,480)); im.paste(p,(10+(i%3)*495,10+(i//3)*490),p)
im.save(o+'c1.png')
im=Image.new('RGB',(1640,1400),'#ddd')
for i in range(5):
    p=Image.open(d+'zu%d.png'%(i+1)).convert('RGBA').resize((800,450)); im.paste(p,(10+(i%2)*815,10+(i//2)*460),p)
for i,n in enumerate(['sum','average','max','min','count','counta']):
    p=Image.open(d+'fn_%s.png'%n).convert('RGBA').resize((200,200)); im.paste(p,(830+(i%4)*200,935+(i//4)*205),p)
p=Image.open(d+'logo.png').convert('RGBA').resize((360,110)); im.paste(p,(1250,1180),p)
im.save(o+'c2.png')
