"""Compile actual extracted baseline message expressions and candidate pure Kotlin helper.
Usage: python phase5-native-check.py BASE_REPO CANDIDATE_REPO (kotlinc + java required).
Does not build Android or test Toast lifecycle.
"""
from pathlib import Path
from tempfile import TemporaryDirectory
import re, subprocess, sys
base,new=map(Path,sys.argv[1:]); path='SystemRPG-Android-Project/SystemRPG-Android/app/src/main/java/com/systemrpg/productivity'
a=(base/path/'MainActivity.kt').read_text(); b=(new/path/'MainActivity.kt').read_text(); bodies=[]
for name,var in [('streak','message'),('backup','message'),('csv','text')]:
    pat=rf'(    private fun {name}Toast\(lang: String, success: Boolean\) \{{\n        val {var} = )(when[\s\S]*?\n        \}})(\n        android\.widget\.Toast)'
    m=re.search(pat,a); assert m
    bodies.append(f'fun {name}(lang: String, success: Boolean): String = '+m[2])
    a=a[:m.start(2)]+f'NativeExportMessages.{name}(lang, success)'+a[m.end(2):]
assert a==b,'Unexpected MainActivity change'
with TemporaryDirectory() as tmp:
    p=Path(tmp); t=p/'Check.kt'; t.write_text('package com.systemrpg.productivity\nobject Baseline {\n'+'\n'.join(bodies)+'''\n}
fun main() {
    var count=0
    for (lang in listOf("id", "en", "ja", "fr", "", "EN")) for (success in listOf(true,false)) {
        check(Baseline.streak(lang,success)==NativeExportMessages.streak(lang,success)); count++
        check(Baseline.backup(lang,success)==NativeExportMessages.backup(lang,success)); count++
        check(Baseline.csv(lang,success)==NativeExportMessages.csv(lang,success)); count++
    }
    println("PASS $count/36 native message comparisons; MainActivity remainder identical")
}
'''); jar=p/'check.jar'; subprocess.run(['kotlinc',str(t),str(new/path/'NativeExportMessages.kt'),'-include-runtime','-d',str(jar)],check=True);subprocess.run(['java','-jar',str(jar)],check=True)
