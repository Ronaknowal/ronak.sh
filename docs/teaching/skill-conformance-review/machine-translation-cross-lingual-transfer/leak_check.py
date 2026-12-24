import re,glob
R='C:/Personal Projects and files/Portfolio/Portfolio/'
page=open(R+'src/learn/data/topics/machine-translation.jsx',encoding='utf8').read()
i=page.index('data-lesson-ending="practice"'); body=page[:i]; prac=page[i:page.index('data-lesson-ending="further-learning"')]
other=body
for f in glob.glob(R+'public/learn-code/machine-translation/*')+glob.glob(R+'src/learn/components/lesson-labs/machine-translation-reading-flow/*')+glob.glob(R+'src/learn/data/machine-translation-*.js'): other+='\n@@'+f+'\n'+open(f,encoding='utf8').read()
for w in ['tinto','vino','3/5','tfrac35','4/7','pitchers','Wi-Fi','16:40','slip','red bag','54.0','31.7','65.9','92.4','0.371','-4.2','5.0/','Welsh','du”','Sie','50%','leaflet','dose','handbook','0.882']:
    for m in re.finditer(re.escape(w),other): print(w,'|',other[max(0,m.start()-50):m.end()+40].replace('\n',' '))
print('--process words')
for w in r'recorded|retained|original|\bnew\b|supplied|fixture|author|previous|next lesson|module|as mentioned|placeholder until|@@\w+'.split('|'):
    for m in re.finditer(w,page): print(w,'|',page[max(0,m.start()-40):m.end()+30].replace('\n',' '))
