#!/bin/bash
# XD プラグインを XD の開発フォルダにコピーする（絵・背景・色・文字・ステージの内容も一緒に入れる）
cd "$(dirname "$0")/.."
SRC="XDプラグイン/moji-quest"
DST="$HOME/Library/Application Support/Adobe/Adobe XD/develop/moji-quest"
mkdir -p "$DST/assets"/{zu,bg}
cp "$SRC/manifest.json" "$SRC/main.js" "$DST/"
python3 - "$DST" <<'PY'
import json,sys
dst=sys.argv[1]
tk=json.load(open('デザイン設定.json',encoding='utf-8'))
tk['data']=json.load(open('ゲームデータ.json',encoding='utf-8'))
s='module.exports = '+json.dumps(tk,ensure_ascii=False,indent=1)+';\n'
open(dst+'/tokens.js','w',encoding='utf-8').write(s); open('XDプラグイン/moji-quest/tokens.js','w',encoding='utf-8').write(s)
PY
rsync -a --delete --include='*.png' --exclude='*' 図版/png/ "$DST/assets/zu/"
rsync -a --delete --include='*.jpg' --exclude='*' 背景/ "$DST/assets/bg/"
echo "OK → $DST"; ls "$DST/assets"/* | wc -l
