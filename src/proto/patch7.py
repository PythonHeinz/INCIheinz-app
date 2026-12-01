# Setzt die Quelle zusammen und erzeugt die Daten (seit Phase 3c-2a, 01.12.2026). Früher: patch7 (3c-1), patch6 (Symbole), patch4 (Sprache);
# die Textersetzungen stehen jetzt in den Quelldateien. Erzeugt werden nur noch: Symboltabelle SY und Sprachtabellen LANGS; Ergebnis tpl6.html.
import re,glob,os,json,sys,csv
sys.path.insert(0,'.')
rd=lambda n:open(n,encoding='utf-8',newline='').read()
# --- Symbole (aus src/symbole, vom Build nach /mnt/user-data/outputs/symbole kopiert)
SYM='/mnt/user-data/outputs/symbole'
SY={}
for f in sorted(glob.glob(SYM+'/*.svg')):
    s=open(f,encoding='utf-8').read()
    s=re.sub(r'<metadata>.*?</metadata>','',s,flags=re.S)
    inner=re.search(r'<svg[^>]*>(.*)</svg>',s,re.S).group(1)
    inner=re.sub(r'<circle cx="50" cy="50" r="42"[^>]*/>','',inner)       # Hintergrundkreis entfernen
    inner=inner.replace('#2c5e3b','currentColor')
    inner=re.sub(r'stroke-width="([\d.]+)"',lambda m:'stroke-width="%s"'%round(float(m.group(1))*2.2,1),inner)
    inner=re.sub(r'\s+',' ',inner).strip()
    SY[os.path.basename(f)[:-4]]=inner
# --- Sprachtabellen
import i18n_es as X
from i18n_es import EN,ES,PATS,PES
EN.pop('Noch',None);ES.pop('Noch',None)
cv=lambda P:[[a,re.sub(r'\\(\d)',r'$\1',b)] for a,b in P]
pats=cv(PATS);pes=cv(PES)
LANGS='{en:{dict:%s,pats:%s},es:{dict:%s,pats:%s}}'%(json.dumps(EN,ensure_ascii=False),json.dumps(pats,ensure_ascii=False),json.dumps(ES,ensure_ascii=False),json.dumps(pes,ensure_ascii=False))
# --- Zusammensetzen
t=rd('tpl7_quelle.html')
names=[l for l in rd('js_reihenfolge.txt').split('\n') if l]
# Reihenfolge wie bisher: katalog-daten, kern-a, sprache, kern-b, symbole, kern-c, qr + kern-q, js7…js56 (+Testdaten), kern-d
gen={'katalog-daten':'const CAT=__CAT__;\n','sprache':'const LANGS=%s;\n'%LANGS,'symbole':'const SY=%s;\n'%json.dumps(SY,ensure_ascii=False)}
fest=['katalog-daten','kern-a','aktionen','sprache','kern-b','symbole','kern-c','qr-kern']
namen_set={n[:-3] for n in names}
folge=fest+[n[:-3] for n in names]+['kern-d']
js=''.join('/*@@TEIL %s@@*/\n'%(n if n!='qr-kern' else 'qr')+(gen[n] if n in gen else (rd('qr.js')+rd('kern-q.js') if n=='qr-kern' else rd(n+'.js')+('\n' if n in namen_set else ''))) for n in folge)
css=rd('css_zusatz.css')+rd('css18.css')+rd('css23.css')
for k,v in (('/*@@INCLUDE_JS@@*/',js),('/*@@INCLUDE_CSS@@*/',css)):
    assert t.count(k)==1,k
    t=t.replace(k,v)
# Teile für die Aufteilung in Einzeldateien (build_netlify.py); die Einzeldatei tpl6.html bleibt wie bisher
M=re.compile(r'/\*@@TEIL ([\w-]+)@@\*/\n')
p=M.split(t)
kopf=p[0];teile=[[p[i],p[i+1]] for i in range(1,len(p),2)]
ende=teile[-1][1].index('</script>');fuss=teile[-1][1][ende:];teile[-1][1]=teile[-1][1][:ende]
json.dump({'kopf':kopf,'teile':teile,'fuss':fuss},open('teile.json','w',encoding='utf-8'),ensure_ascii=False)
t=M.sub('',t)
open('tpl6.html','w',encoding='utf-8',newline='').write(t)
print('ok',len(t),len(SY),'Symbole',len(EN),'Texte')
rows=[('de','en','es')]+[(k,EN[k],ES.get(k,'')) for k in sorted(EN)]
with open('/mnt/user-data/outputs/textbausteine.csv','w',encoding='utf-8-sig',newline='') as f:
    csv.writer(f,delimiter=';').writerows(rows)
