# Setzt die Quelle zusammen (seit Phase 3c-1, 01.12.2026). Früher: Vorlage tpl5_pre6.html plus 118 Textersetzungen (patch7.py, p7b.py);
# diese stehen jetzt in den Quelldateien selbst. Ergebnis ist byte-gleich zum früheren tpl5_pre7.html.
t=open('tpl7_quelle.html',encoding='utf-8',newline='').read()
rd=lambda n:open(n,encoding='utf-8',newline='').read()
names=[l for l in rd('js_reihenfolge.txt').split('\n') if l]
js='\n'.join(rd(n) for n in names)
css=rd('css_zusatz.css')+rd('css18.css')+rd('css23.css')
for k,v in (('/*@@INCLUDE_QR@@*/',rd('qr.js')),('/*@@INCLUDE_JS@@*/',js),('/*@@INCLUDE_CSS@@*/',css)):
    assert t.count(k)==1,k
    t=t.replace(k,v)
open('tpl5_pre7.html','w',encoding='utf-8',newline='').write(t)
print('ok',len(t))
