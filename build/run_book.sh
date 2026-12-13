#!/bin/bash
# InDesign 組版 → InCopy 原稿 → 校正 → 反映・PDF を つづけて 実行
cd "$(dirname "$0")/.."
osascript run_indesign.applescript "$PWD/ガイド組版_InDesign.jsx"
osascript run_indesign.applescript "$PWD/InCopy原稿書き出し_InDesign.jsx"
osascript run_incopy.applescript "$PWD/表記統一_InCopy.jsx"
osascript run_indesign.applescript "$PWD/反映と書き出し_InDesign.jsx"
