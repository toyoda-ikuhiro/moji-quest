import sys,glob
from PIL import Image
fs=sys.argv[2:]; w,h=845,475
im=Image.new('RGB',(1700,480*((len(fs)+1)//2)))
for i,f in enumerate(fs): im.paste(Image.open(f).convert('RGB').resize((w,h)),((i%2)*852,(i//2)*480))
im.save(sys.argv[1])
