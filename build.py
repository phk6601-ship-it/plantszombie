import base64
R=lambda p:open('src/'+p,encoding='utf-8').read()
def out(name,src,js,font='jua.woff2',pre=''):
    h=R(src).replace('/*FONT*/',font).replace('/*JS*/',pre+'\n'.join(R(j) for j in js).replace('</script','<\\/script'))
    open(name,'w',encoding='utf-8').write(h);print(name,len(h))
C=['engine.js','art.js','net.js']
out('index.html','index.src.html',C+['play.js'])
import os
if os.path.exists('src/teacher.src.html'): out('teacher.html','teacher.src.html',['qrcode.js']+C+['teacher.js'])
os.makedirs('trial',exist_ok=True)
out('trial/index.html','index.src.html',C+['play.js'],'data:font/woff2;base64,'+base64.b64encode(open('jua.woff2','rb').read()).decode(),'window.SEED_TRIAL=1;\n')
