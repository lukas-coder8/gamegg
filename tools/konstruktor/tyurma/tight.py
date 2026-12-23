import sys
f=sys.argv[1];m=[list(r) for r in open(f).read().split()];pl=open(f+'.plan').read()
D={'U':(0,-1),'D':(0,1),'L':(-1,0),'R':(1,0)}
o={};u=set()
for y,r in enumerate(m):
    for x,c in enumerate(r):
        if c=='@':hx,hy=x,y
        if c in 'cdbIJ':o[(x,y)]=c;u.add((x,y))
for c in pl:
    if c not in D: continue
    dx,dy=D[c];hx+=dx;hy+=dy;u.add((hx,hy))
    if (hx,hy) in o:
        k=o.pop((hx,hy));o[(hx+dx,hy+dy)]=k;u.add((hx+dx,hy+dy))
for y,r in enumerate(m):
    for x,c in enumerate(r):
        if c=='.' and (x,y) not in u:m[y][x]='#'
        if c==',':m[y][x]='.'
print('\n'.join(''.join(r) for r in m))
