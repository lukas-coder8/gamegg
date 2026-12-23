import sys,json,subprocess;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)));import ochered as lv;from proverka import conv,s
W,H=21,16
def deco(g,lawn,y,):
    for c,ps in (('/',lawn),('Y',y)):
        for x,q in ps:
            
            if g[q][x]!='.':print('занято',x,q,g[q][x]);continue
            g[q][x]=c
R=lambda x0,y0,x1,y1:[(x,y) for y in range(y0,y1+1) for x in range(x0,x1+1)]
X={
'A':dict(id='tok-10',name='Очередь',lawn=R(5,3,7,4)+R(1,11,2,12)+R(4,10,6,10)+R(16,6,17,7)+R(16,12,17,12)+[(9,14),(10,14),(8,14)],Y=[(1,7),(6,6),(7,12),(14,4),(18,4),(14,11),(19,10),(16,9),(12,14),(17,14),(19,13),(2,10),(19,3)],
 put=[(3,4,'$'),(1,13,'o'),(19,4,'$'),(15,14,'$'),(6,13,'o'),(18,12,'$')],top=[(4,7,'o')]),
'B':dict(id='tok-11',name='Переезд',lawn=[],Y=[(3,2),(9,2),(1,3),(4,6),(9,9),(10,12) ,(16,10),(15,12),(19,8),(12,13),(2,5),(12,9),(17,12)],
 put=[(1,5,'$'),(11,5,'$'),(8,9,'$'),(17,8,'o'),(16,13,'o'),(13,12,'$'),(9,13,'$')],top=[(7,4,'o')]),
'C':dict(id='tok-12',name='Одним махом',lawn=R(3,11,4,12)+R(14,3,15,4)+R(10,11,11,12)+[(7,10),(7,11),(8,10),(18,10),(19,10),(16,14),(6,3)][:6],Y=[(2,12),(6,6),(9,6),(12,3),(18,6),(18,3),(14,6),(16,5),(13,14),(7,14),(17,11),(18,13),(13,10),(5,12),(8,13)],
 put=[(1,12,'$'),(5,11,'o'),(7,6,'$'),(18,5,'$'),(7,13,'$'),(16,10,'o'),(19,14,'$')],top=[(8,4,'o')]),
}
if __name__=='__main__':
    for k in sys.argv[1]:
        g=getattr(lv,k)();d=X[k];deco(g,d['lawn'],d['Y']);m=[''.join(r) for r in g];r=s(conv(m),4000000);print(k,r[0],r[1],flush=True)
        assert r[0].startswith('OK')
        for x,y,c in d['put']:
            if g[y][x]!='.':print('монетка мимо',x,y,g[y][x]);continue
            g[y][x]=c
        t=[['.']*W for _ in range(H)]
        for x,y,c in d['top']: t[y][x]=c
        L=dict(id=d['id'],name=d['name'],chapter='Электростанция',status='verified',solution=r[1],ground=['.'*W]*H,top=[''.join(q) for q in t],map=[''.join(q) for q in g])
        json.dump(L,open('/tmp/D%s.json'%k,'w'),ensure_ascii=False)
