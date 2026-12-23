import json,sys;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
import proverka as cpp;from proverka import conv,s
cpp.T.update({'Ж':'Z','P':'P','U':'U','и':'z','m':'m','R':'R'})
W,H=21,16
def new(): return [['/']*W for _ in range(H)]
def mk(g):
    def rect(x0,y0,x1,y1,c='.'):
        for y in range(y0,y1+1):
            for x in range(x0,x1+1): g[y][x]=c
    def put(c,*ps):
        for x,y in ps: g[y][x]=c
    return rect,put
def A():
    g=new();rect,put=mk(g)
    rect(1,3,7,13);rect(8,13,19,14);rect(14,3,19,14);rect(12,3,14,8)
    rect(8,10,12,12,'f');rect(10,3,12,12,'f');rect(8,11,10,11,'>');rect(11,6,11,11,'^');put('p',(11,5));put('A',(10,5),(11,4));rect(12,3,13,5);put('f',(12,6),(12,7),(12,8))
    rect(13,13,13,14,'C');rect(13,6,13,9);rect(13,10,13,12,'/')
    rect(1,5,3,5,'C');rect(4,3,4,5,'f');put('x',(2,3));put('@',(0,9));put('ы',(5,14));put('T',(12,2));put('.',(12,3));put('%',(12,4));put('/',(13,3));put('.',(13,4),(13,5))
    put('c',(4,7));put('d',(6,8));return g
def B():
    g=new();rect,put=mk(g)
    rect(1,2,15,6);put('.',(3,7));rect(4,7,10,7,'R');put('m',(4,7));put('Ж',(11,7));put('p',(12,7))
    rect(1,8,19,13);rect(1,8,9,8,'f');rect(11,8,13,8,'f');rect(11,6,15,6,'f');put('f',(13,7))
    rect(14,8,14,13,'C');put('T',(20,11));put('@',(0,4));put('d',(7,4),(8,3));put('b',(3,7))
    put('A',(1,11),(18,9));rect(2,10,7,10,'f');rect(2,12,7,12,'f');put('f',(1,10),(1,12));put('/',(1,8),(1,9),(1,13));rect(2,11,7,11,'<')
    rect(12,2,12,5,'f');rect(12,4,13,4,'<');put('ы',(4,1));put('x',(15,3))
    rect(5,5,9,6,'/');rect(1,6,2,6,'/');rect(6,2,8,2,'/');rect(1,2,2,2,'/');rect(2,13,8,13,'/');rect(2,9,7,9,'/');put('/',(15,8),(16,8),(15,13),(19,13),(18,13),(17,10),(14,2),(14,5))
    return g
def C():
    g=new();rect,put=mk(g)
    rect(1,3,9,6);rect(1,3,1,10);rect(1,10,5,12);put('.',(5,9),(5,8))
    rect(2,4,2,9,'/');rect(5,4,5,7,'f');rect(3,5,3,9,'f');rect(4,4,4,7,'v');rect(4,3,7,3,'<');put('v',(4,3));put('p',(4,8));put('A',(3,8),(4,9));put('f',(3,4))
    put('m',(6,8));rect(7,8,12,8,'R');rect(6,7,11,7,'f');rect(6,9,11,9,'f')
    rect(10,3,10,6,'C');rect(11,3,18,6);put('.',(12,7));put('^',(12,9));put('Ж',(13,8));put('P',(14,8));rect(13,7,15,7,'f');rect(13,9,15,9,'f');put('f',(15,8))
    rect(7,10,19,14);put('U',(15,12));rect(15,10,15,11,'f');rect(15,13,15,14,'f');put('T',(20,12));put('ы',(8,2),(9,15));put('x',(17,4))
    put('@',(0,5));put('c',(8,4));put('d',(7,5));put('b',(5,8));rect(6,10,6,14,'/')
    return g
if __name__=='__main__':
    for n in sys.argv[1]:
        m=[''.join(q) for q in globals()[n]()];print(n);print('\n'.join(m));json.dump([{"id":"tok-9"+n,"name":n,"chapter":"Электростанция","ground":["."*W]*H,"map":m}],open('/tmp/L%s.json'%n,'w'),ensure_ascii=False)
        r=s(conv(m));print(r[0],'\n',r[1])
