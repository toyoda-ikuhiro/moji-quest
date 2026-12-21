# After Effects の コマ（動き/コマ/*.tif）を 1まいの シート（動き/シート/*.webp）に まとめ、道すじ（動き/道すじ.aepx の コメント）を 動き/道すじ.json に する
# キャラクター：72コマ → 9列×8行、効果：12コマ → 6列×2行
import glob, html, json, os, re, sys
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); IN = os.path.join(ROOT, '動き/コマ'); OUT = os.path.join(ROOT, '動き/シート'); os.makedirs(OUT, exist_ok=True)
Q = int(sys.argv[1]) if len(sys.argv) > 1 else 74
def tif(f):   # AE の TIFF は 4つめの チャンネル（アルファ）の しるしが ないので、生の データから 読む
    im = Image.open(f); w, h = im.size; o = im.tag_v2[273]; n = im.tag_v2[279]; raw = open(f, 'rb').read()
    b = b''.join(raw[a:a + c] for a, c in zip(o, n)); return Image.frombytes('RGBA', (w, h), b[:w*h*4])
def one(n):
    fs = sorted(glob.glob(f'{IN}/{n}_*.tif')); fx = n.startswith('fx_'); cols, rows = (6, 2) if fx else (9, 8)
    if len(fs) != cols * rows: return f'{n}: コマの 数が ちがう {len(fs)}'
    sh = None; edge = 0
    for k, f in enumerate(fs):
        im = tif(f); w, h = im.size; sh = sh or Image.new('RGBA', (w * cols, h * rows), (0, 0, 0, 0)); sh.paste(im, (k % cols * w, k // cols * h))
        a = im.getchannel('A'); edge = max(edge, *[max(a.crop(b).getdata()) for b in ((0, 0, w, 1), (0, h - 1, w, h), (0, 0, 1, h), (w - 1, 0, w, h))])
    p = f'{OUT}/{n}.webp'; sh.save(p, 'WEBP', quality=Q, method=4); return f'{n} {len(fs)} {sh.size} {os.path.getsize(p) // 1024}KB' + (' 端が 切れて いる' if edge > 40 and not fx else '')
if __name__ == '__main__':
    x = open(os.path.join(ROOT, '動き/道すじ.aepx'), encoding='utf-8').read(); m = re.search(r'\{(?:"|&quot;)heroAtk.*?\]\]\}', html.unescape(x), re.S); d = json.loads(m.group(0)); open(os.path.join(ROOT, '動き/道すじ.json'), 'w').write(json.dumps(d, separators=(',', ':'))); print('道すじ', {k: len(v) for k, v in d.items()})
    names = sorted({re.sub(r'_\d+\.tif$', '', os.path.basename(f)) for f in glob.glob(IN + '/*.tif')})
    with ProcessPoolExecutor(4) as ex: print('\n'.join(ex.map(one, names)))
