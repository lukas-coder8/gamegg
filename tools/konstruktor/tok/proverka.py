import json,subprocess,sys,os
T={'ы':'z','щ':'h','ъ':'i','Щ':'B','Ъ':'F','C':'n','(':'k','p':'N',')':'K','>':'r','<':'l','v':'t','^':'u','ж':'a','з':'p','$':'.','o':'.'}
def conv(m): return [''.join(T.get(c,c) for c in r) for r in m]
def s(m,cap=6000000,env={}):
    r=subprocess.run(['/tmp/s',str(cap)],input='\n'.join(m)+'\n',capture_output=True,text=True,env={**os.environ,**env}).stdout.split('\n');return r
if __name__=='__main__':
    L=json.load(open(sys.argv[1]))[0];m=conv(L['map']);r=s(m);print('целиком',r[0]);print(r[1])
    for c,n in (('c','без ящика'),('b','без бочки'),('x','без одиночного'),('N','без плиты'),('d','без шашки')):
        if any(c in q for q in m): print(n,s([q.replace(c,'.') for q in m])[0])
    print('без удержания двери',s(m,env={'NOPROP':'1'})[0])
