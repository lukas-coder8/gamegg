def grid(w,h): return [['/']*w for _ in range(h)]
def room(g,x0,y0,x1,y1):
    for y in range(y0,y1+1):
        for x in range(x0,x1+1): g[y][x]='.'
def put(g,x,y,s):
    for i,c in enumerate(s): g[y][x+i]=c
def save(n,g): open(n,'w').write('\n'.join(''.join(r) for r in g)+'\n')
def up(g,x,s='1'): put(g,x,1,'f'+s+'f');put(g,x,2,'fGf' if len(s)==1 else 'fGff');put(g,x+1,3,',')
def dn(g,x,h=15,s='2'): put(g,x,h-2,'f'+s+'f');put(g,x,h-3,'fGf' if len(s)==1 else 'fGff');put(g,x+1,h-4,',')
def P(g,d):
    for k,l in d.items():
        for x,y in l: g[y][x]=k
def H(g,y,a,b):
    for x in range(a,b+1):
        if g[y][x]=='.': g[y][x]=','
def V(g,x,a,b):
    for y in range(a,b+1):
        if g[y][x]=='.': g[y][x]=','

g=grid(21,15);room(g,1,2,9,11);room(g,11,3,14,8);room(g,16,3,18,6);room(g,16,8,19,13);dn(g,16,15,'12')
g[12][2]=g[13][2]='.'
for x,y in [(9,2),(8,2),(7,2),(9,3),(9,10),(9,11),(9,3),(9,4),(8,11),(7,11)]: g[y][x]='/'
P(g,{'>':[(0,6)],'e':[(9,6)],',':[(10,6)],'g':[(15,6)],'x':[(3,11)],'c':[(4,8)],'J':[(5,3)],'&':[(2,14)],'P':[(8,10)],'D':[(15,4)],'U':[(17,7)],'d':[(6,9)],'T':[(14,2)],'@':[(0,11)]})
H(g,6,1,14);V(g,2,7,13);V(g,14,3,3);H(g,4,14,16);V(g,17,6,8);save('n14c',g)
