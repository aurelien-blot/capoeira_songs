"""Layout-aware extraction from supplied documents. Never downloads source material."""
from pathlib import Path
import argparse, hashlib, json, re, unicodedata
import pdfplumber
from collections import Counter

VERSION = 1
PROFILES = {
    'Carnet-chants-Angoleiros-do-Mar-Cherbourg.pdf': ('cherbourg', 'Angoleiros do Mar Cherbourg', 9, 43),
    'capoeira_songbook.pdf': ('songbook', 'Capoeira Songbook (attribution non précisée)', 2, 51),
    'basic_list_of_songs.pdf': ('basic', 'Basic List of Songs (attribution non précisée)', 1, 6),
    'Cançao-de-Capoeira.pdf': ('ginga', 'Ginga Mundo Var — Canção de Capoeira', 4, 18),
    'capoeira_lyrics.pdf': ('lyrics', 'Capoeira Lyrics (attribution non précisée)', 4, 60),
    'Capoeira_Song_Compendium_Version_1.0_International.pdf': ('compendium', 'Mathew Brigham (Espaguete), mai 2006 © — Capoeira Song Compendium v1.0', 6, 65),
}
def key(text):
    return re.sub(r'[^\w]+', ' ', ''.join(c for c in unicodedata.normalize('NFD', text.lower()) if not unicodedata.combining(c)), flags=re.U).strip()
def digest(text):
    return hashlib.sha256(text.encode()).hexdigest()
def lines(words, split_gap=None):
    rows=[]
    for w in sorted(words, key=lambda w:(w['top'],w['x0'])):
        if not rows or abs(rows[-1][0]['top']-w['top'])>2.5: rows.append([w])
        else: rows[-1].append(w)
    result=[]
    for row in rows:
        chunks=[[]]
        for w in sorted(row,key=lambda w:w['x0']):
            if split_gap and chunks[-1] and w['x0']-chunks[-1][-1]['x1']>split_gap: chunks.append([])
            chunks[-1].append(w)
        for ws in chunks:
            result.append({'text':' '.join(w['text'] for w in ws), 'x':ws[0]['x0'], 'y':ws[0]['top'],
                           'size':Counter({size:sum(len(w['text']) for w in ws if round(w['size'],1)==size) for size in {round(w['size'],1) for w in ws}}).most_common(1)[0][0], 'bold':sum(len(w['text']) for w in ws if 'Bold' in w['fontname'])>sum(len(w['text']) for w in ws)/2,
                           'italic':all('Italic' in w['fontname'] or 'Oblique' in w['fontname'] for w in ws),
                           'font':ws[0]['fontname']})
    return result

def extract(path, profile):
    mode,attribution,start,end=profile
    records=[]; current=None; genre='other'; exclusions=[]; orphan=[]
    sha=hashlib.sha256(path.read_bytes()).hexdigest()
    cache_path=path.parent/'.layout-cache'/(sha+'.json')
    cache=json.loads(cache_path.read_text(encoding='utf-8')) if cache_path.exists() else {}
    def finish():
        nonlocal current
        if current and current['sections']:
            if re.search(r'parabens|anniversaire|happy birthday',key(current['title'])):
                exclusions.append({'title':current['title'],'pages':current['pages'],'reason':'anniversaire'})
            else:
                current['sourceText']='\n'.join(current.pop('_source'))
                current['sources']=[{'name':attribution,'file':path.name,'sha256':sha,'pages':current.pop('pages')}]
                current['id']='local-'+mode+'-'+digest(current['title']+'\n'+current['sourceText'])[:20]
                current['sections']=[dict(s,id='p'+str(i+1),translations={}) for i,s in enumerate(current['sections'])]
                records.append(current)
        current=None
    def title(text,page):
        nonlocal current
        if current and not current['sections'] and current['pages']==[page]:
            current['title']+=' '+text
            return
        finish()
        current={'title':text,'type':genre,'tags':['Recueils personnels'], 'author':'', 'source':attribution,
                 'rights':'Droits des compositions non vérifiés ; aucune qualification automatique de domaine public. Attribution du recueil conservée.',
                 'editable':False,'demo':False,'reference':False,'localCatalog':True,'sections':[],
                 'pages':[page], '_source':[], 'attribution':attribution,
                 'extractionNote':'Texte source conservé ; découpage musical issu de la mise en page, non relu intégralement.',
                 'translationNote':'Traductions du recueil exclues ; aucune traduction ajoutée automatiquement.'}
    def lyric(line,page,force=None):
        if not current:
            orphan.append({'page':page,'text':line['text']});return
        text=line['text']; current['_source'].append(text)
        if page not in current['pages']:current['pages'].append(page)
        marker=re.match(r'^c[oô]ro\s*:?\s*(.*)$',text,re.I)
        kind=force or ('chorus' if line['bold'] else 'verse')
        if marker:
            text=marker.group(1)
            if not text:
                # Preserve repeat instructions without inventing missing response lyrics.
                current.setdefault('chorusInstructions',[]).append({'page':page,'afterSection':len(current['sections']),'text':line['text']})
                return
            kind='chorus'
        if not text.strip():return
        sections=current['sections']
        if sections and sections[-1]['type']==kind and not marker:
            sections[-1]['text']+='\n'+text
        else:sections.append({'type':kind,'text':text})
    with pdfplumber.open(path) as pdf:
        for page in pdf.pages[start-1:min(end,len(pdf.pages))]:
            n=page.page_number
            words=cache.get(str(n))
            if words is None:
                words=page.extract_words(extra_attrs=['fontname','size']);cache[str(n)]=words
            if mode=='lyrics':
                genre='ladainha' if n>=53 and n<60 else 'maculele' if n==60 else 'other'
                for left,right in [(0,421),(421,842)]:
                    for l in lines([w for w in words if left<=w['x0']<right and 35<w['top']<540]):
                        if l['size']>=13:continue
                        if l['size']>=10.8:title(l['text'],n)
                        elif l['size']>=9.5:lyric(l,n)
            elif mode=='compendium':
                genre='samba' if n==63 else 'maculele' if n>=64 else 'other'
                # Two exceptional pages place Portuguese in both left-hand columns,
                # and the English translation across the entire right half.
                columns=[(30,227),(229,421)] if n==15 else [(30,227),(621,820)] if n==11 else [(30,227),(425,621)]
                for left,right in columns:
                    if n==31 and left==425:title('Iaiaioio — variante du recueil',n)
                    for l in lines([w for w in words if left<=w['x0']<right and w['top']<530]):
                        if n==22 and left==425 and l['y']>220:continue
                        if l['size']>=12.5 and not (n==31 and l['y']>500):
                            if key(l['text']) not in ('capoeira songs','samba songs','maculele songs'):title(l['text'],n)
                        elif l['size']>=10.5 and not l['italic']:lyric(l,n)
            elif mode=='basic':
                genre='other'
                for l in lines([w for w in words if w['x0']<298 and w['top']<790]):
                    if l['size']<10:continue
                    if l['x']>90:title(l['text'],n)
                    else:lyric(l,n)
            elif mode=='songbook':
                genre='other'
                ls=lines(words)
                headings=[l['text'] for l in ls if l['size']>=30]
                if headings:title(' '.join(headings),n)
                body=lines([w for w in words if w['top']>285 and 13<=w['size']<30],28)
                two_columns=max((l['size'] for l in body),default=26)<=22
                for l in sorted(body,key=lambda l:((l['x']>=298) if two_columns else 0,l['y'])):lyric(l,n)
            elif mode=='ginga':
                genre='other'
                ls=lines([w for w in words if w['top']<800])
                headings=[l for l in ls if l['size']>=23]
                # Titles/subtitles use Cooper Black; French uses 11pt italic.
                ws=[w for w in words if w['top']>110 and w['top']<800 and w['size']>=13 and 'Cooper' not in w['fontname'] and 'Italic' not in w['fontname']]
                body=lines(ws,28)
                for i,h in enumerate(headings):
                    title(h['text'],n)
                    end_y=headings[i+1]['y'] if i+1<len(headings) else 800
                    for l in sorted([l for l in body if h['y']<l['y']<end_y],key=lambda l:(l['x']>=300,l['y'])):
                        if key(l['text']).startswith('coro'):continue
                        lyric(l,n)
            else:
                genre='ladainha' if n<=12 else 'chula' if n==13 else 'corrido' if n<34 else 'quadra'
                ls=lines([w for w in words if w['top']<780],28)
                headings=[l for l in ls if 15.5<=l['size']<17]
                if n==13:
                    title('Chulas — séquence du recueil',n)
                    for l in sorted(ls,key=lambda l:(l['x']>=280,l['y'])):
                        if l['text'].startswith('Iê') or l['text'].startswith('Ie'):lyric(l,n)
                    continue
                # Full-width titles delimit bands; read each band's left column before right.
                bands=[-1]+[h['y'] for h in headings]+[780]
                for a,b in zip(bands,bands[1:]):
                    h=next((h for h in headings if h['y']==a),None)
                    if h:title(h['text'],n)
                    body=[l for l in ls if a<l['y']<b and 11<=l['size']<14 and not re.search(r'https?://|www\.',l['text'])]
                    for l in sorted(body,key=lambda l:(l['x']>=280,l['y'])):lyric(l,n,force='verse')
        finish()
    cache_path.parent.mkdir(parents=True,exist_ok=True)
    cache_path.write_text(json.dumps(cache,ensure_ascii=False),encoding='utf-8')
    return records,{'file':path.name,'sha256':sha,'pages':len(pdf.pages),'records':len(records),'excluded':exclusions,'unassignedLines':orphan}

def build(source_dir,output):
    songs=[]; reports=[]; missing=[]
    for name,profile in PROFILES.items():
        path=source_dir/name
        if not path.exists():missing.append(name);continue
        records,report=extract(path,profile);songs.extend(records);reports.append(report)
    # Prefer the supplied JSON when available; the PDF is an explicit fallback.
    compendium=source_dir/'Capoeira_Compendium_Portugais.json'
    if compendium.exists():
        data=json.loads(compendium.read_text(encoding='utf-8-sig'))
        supplied=data['songs'] if isinstance(data,dict) else data
        songs=[s for s in songs if not s['id'].startswith('local-compendium-')]
        for s in supplied:
            if re.search('parabens|anniversaire',key(s['title'])):continue
            s=dict(s);s['localCatalog']=True;s['editable']=False;s['rights']='Droits des compositions non vérifiés. Attribution conservée.'
            s['sourceText']='\n'.join(p['text'] for p in s['sections'])
            s['sections']=[dict(p,translations={}) for p in s['sections']]
            songs.append(s)
    by_text={}; duplicates=0; variants=0; names={}
    for s in songs:
        # Exact Unicode/whitespace-normalized lyrics only: accents/punctuation variants survive.
        fp=' '.join(unicodedata.normalize('NFC','\n'.join(p['text'] for p in s['sections'])).split())
        if fp in by_text:
            old=by_text[fp];old.setdefault('sources',[]).extend(s.get('sources',[]))
            old.setdefault('aliases',[]).append(s['title']);duplicates+=1;continue
        title_key=key(s['title'])
        if title_key in names:
            variants+=1;s['variantOf']=names[title_key]
        else:names[title_key]=s['id']
        by_text[fp]=s
    collection={'format':'capoeira-songs-collection','version':1,'songs':list(by_text.values())}
    report={'extractorVersion':VERSION,'sources':reports,'missing':missing,'suppliedJson':compendium.exists(),
            'compendiumFallback':not compendium.exists(),'rawRecords':len(songs),'exactDuplicates':duplicates,
            'titleVariants':variants,'songs':len(collection['songs']),'sections':sum(len(s['sections']) for s in collection['songs']),
            'limits':['Découpage musical indicatif ; CORO sans paroles conservé en instruction, sans inventer de réponse.',
                      'Orthographe, accents, répétitions et coquilles du texte source conservés.',
                      'Attributions du recueil et des titres conservées ; droits des compositions non vérifiés.',
                      'Aucune traduction du recueil reprise.']}
    output.mkdir(parents=True,exist_ok=True)
    for name,data in [('catalog.json',collection),('report.json',report)]:
        temp=output/(name+'.tmp');temp.write_text(json.dumps(data,ensure_ascii=False,indent=2),encoding='utf-8');temp.replace(output/name)
    print(json.dumps({k:v for k,v in report.items() if k not in ('sources','limits')},ensure_ascii=False))
if __name__=='__main__':
    parser=argparse.ArgumentParser();parser.add_argument('--sources',type=Path,required=True);parser.add_argument('--output',type=Path,required=True)
    args=parser.parse_args();build(args.sources,args.output)
