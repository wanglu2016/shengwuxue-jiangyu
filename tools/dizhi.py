"""地质年代与五次大灭绝：data/dizhi.txt、data/mieju.txt → assets/d-dizhi.js。用法：python3 tools/dizhi.py"""
import os,json
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
rd=lambda f:[l.split('|') for l in open(R+'/data/'+f,encoding='utf8').read().strip().split('\n')]
P=[[float(a),float(b),*r] for a,b,*r in rd('dizhi.txt')];M=[[float(a),*r] for a,*r in rd('mieju.txt')]
open(R+'/assets/d-dizhi.js','w',encoding='utf8').write('window.DZ='+json.dumps({'p':P,'m':M},ensure_ascii=False,separators=(',',':'))+';\n');print(len(P),len(M))
