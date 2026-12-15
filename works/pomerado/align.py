import json,difflib,io,re,sys
sys.stdout.reconfigure(encoding='utf-8')
w=json.load(open('words_11.json',encoding='utf-8'))
H=[];T=[]
for x in w:
    s=x['w'].lower()
    for i,c in enumerate(s):
        if re.match(r'[\w]',c): H.append(c);T.append(x['s']+(x['e']-x['s'])*i/len(s))
rep=[('pomerado','pomerado'),('mcp','ncp')]
L=[l.rstrip('\n') for l in io.open('subs.txt',encoding='utf-8') if l.strip()]
S=[];own=[]
for k,l in enumerate(L):
    s=l.lower().replace('*','').replace('|','')
    for a,b in rep:s=s.replace(a,b)
    for c in s:
        if re.match(r'\w',c): S.append(c);own.append(k)
sm=difflib.SequenceMatcher(None,''.join(H),''.join(S),autojunk=False)
m={}
for a,b,n in sm.get_matching_blocks():
    for i in range(n): m[b+i]=T[a+i]
import numpy as np
ks=sorted(m);t=np.interp(range(len(S)),ks,[m[k] for k in ks])
for k,l in enumerate(L):
    i=own.index(k);print(f"  [{t[i]:.2f}, {json.dumps(l.split('|'),ensure_ascii=False)}],")
