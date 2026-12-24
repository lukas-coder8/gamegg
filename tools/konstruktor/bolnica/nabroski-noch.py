import json,sys
W,H=27,19
def new():
    g=[['.']*W for _ in range(H)]
    for x in range(W): g[0][x]=g[H-1][x]='w'
    for y in range(H): g[y][0]=g[y][W-1]='w'
    return g
def rect(g,x,y,w,h,c='w'):
    for j in range(y,y+h):
        for i in range(x,x+w): g[j][i]=c
def put(g,s):
    for x,y,c in s: g[y][x]=c
def lvl(id,name,g): return dict(id=id,name=name,chapter='Больница',look='Ночная тюрьма',map=[''.join(r) for r in g])
SW={'И':'Л','Л':'И'}
half=["wwwwwwwwwwwww",
"wY..F...A..Yw",
"w.......d...w",
"П........Л..w",
"wwww.www.F..w",
"w*...wYw....w",
"w.P..w*w..www",
"w.c..www...*w",
"w.F.....F...w",
"w..И.....И..w",
"w.....ww....w",
"ww....ww.F..w",
"wY..F.......w",
"w.....wwwwwww",
"w..Л.......Эw",
"w.....F...www",
"wA.....wwДwww",
"wd.Ш.F.w.dA*w",
"wwwwwwwwwwwww"]
half=[list(r) for r in half]
half[4][9]='.'; half[4][11]='F'; half[11][9]='.'; half[11][10]='F'
half[16][9]='.'; half[17][9]='Ш'; half[17][8]='.'; half[13][9]='.'
half[14]=list("w..Л....w..Эw"); half[14][8]='.'
half=[''.join(r) for r in half]
right=[[SW.get(c,c) for c in reversed(r)] for r in half]
def R(x,y,c): right[y][x]=c
for y in range(H):
    for x in range(13):
        if right[y][x] in 'ИЛcd': right[y][x]='.'
put(right,[(6,3,'И'),(5,8,'Л'),(7,12,'Л'),(4,11,'И'),(8,7,'c'),(5,2,'d'),(3,5,'d'),(8,12,'@'),(2,1,'T'),(10,10,'Б'),(3,8,'Б')])
right=[['Q' if c=='P' else c for c in r] for r in right]
A=[list(half[y])+['w']+right[y] for y in range(H)]
B=new()
rect(B,1,3,5,2);rect(B,10,3,5,2);rect(B,19,3,3,2);rect(B,1,7,2,1);rect(B,10,7,3,3-1);rect(B,18,7,5,3);rect(B,22,11,3,3);rect(B,10,12,5,2);rect(B,5,11,2,3);rect(B,5,16,9,1);rect(B,18,16,1,2);rect(B,22,16,3,1)
put(B,[(2,4,'*'),(12,4,'Y'),(20,4,'*'),(20,8,'Y'),(23,12,'*'),(12,12,'Y'),(9,16,'*')])
pts=[(0,2),(24,2),(24,6),(8,6),(8,11),(20,11),(20,15),(3,15),(3,10),(16,10),(16,18)]
def d(a,b): return ((b[0]>a[0])-(b[0]<a[0]),(b[1]>a[1])-(b[1]<a[1]))
B[2][0]='П'
for i in range(1,len(pts)-1):
    a=d(pts[i-1],pts[i]);b=d(pts[i],pts[i+1])
    B[pts[i][1]][pts[i][0]]='Л' if (a[0]and b[1]==a[0]) or (a[1] and b[0]==a[1]) else 'И'
B[18][16]='Э'
put(B,[(2,17,'@'),(4,13,'c'),(6,8,'c'),(14,16,'w'),(14,17,'Д'),(6,17,'d'),(11,14,'d'),(23,9,'.'),(25,17,'A'),(25,1,'A'),(1,1,'A'),(1,8,'A'),(22,14,'d'),(11,1,'d'),(22,17,'T'),(13,8,'d'),(17,13,'Б'),(5,9,'Б'),(16,4,'Б')])
C=new()
for x,y,w,h in [(1,1,4,3),(22,1,4,3),(1,15,4,3),(22,15,4,3),(7,3,4,4),(16,3,4,4),(7,12,4,4),(16,12,4,4)]: rect(C,x,y,w,h)
put(C,[(13,0,'П'),(13,18,'П'),(0,9,'П'),(26,9,'П'),(13,9,'Ш')])
put(C,[(13,7,'c'),(13,11,'b'),(10,9,'c'),(16,9,'b')])
put(C,[(6,9,'P'),(20,9,'Q'),(12,3,'И'),(5,13,'Л')])
for x,y in [(12,8),(14,8),(12,10),(14,10),(11,6),(15,12),(5,7),(21,11),(3,8),(23,10),(12,15),(14,2)]: C[y][x]='Б'
for x,y,c in [(8,4,'Y'),(9,5,'*'),(17,4,'*'),(18,5,'Y'),(8,13,'*'),(17,14,'Y'),(2,2,'*'),(24,2,'Y'),(2,16,'Y'),(24,16,'*')]: C[y][x]=c
put(C,[(5,3,'A'),(21,3,'A'),(5,15,'A'),(21,15,'A'),(1,5,'@'),(25,5,'T'),(4,5,'d'),(22,6,'d'),(4,12,'d'),(22,12,'d'),(1,13,'F'),(25,13,'F'),(9,2,'%'),(17,16,'%')])
json.dump([lvl('nab-1','Зазеркалье',A),lvl('nab-2','Одна нитка',B),lvl('nab-3','Короткое одеяло',C)],open(sys.argv[1],'w'),ensure_ascii=False)
