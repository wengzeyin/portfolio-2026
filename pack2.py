from pathlib import Path
import base64,re,json
p=Path('dist')
html=(p/'index.html').read_text(encoding='utf-8')
js=(p/re.search('src="./(assets/.*?js)"',html)[1]).read_text(encoding='utf-8')
css=(p/re.search('href="./(assets/.*?css)"',html)[1]).read_text(encoding='utf-8')
html=re.sub('<script type="module".*?</script>','',html)
html=re.sub('<link rel="stylesheet".*?>',lambda m:'<style>'+css+'</style>',html)
pattern=r'assets/[\w.-]+\.(?:webp|mp4|png|jpg|pdf)'
assets=sorted(set(re.findall(pattern,js)))
print('assets:',len(assets))
print('missing:',[a for a in assets if not (p/a).is_file()])
print('excluded:',[a.name for a in (p/'assets').glob('*') if 'assets/'+a.name not in assets][:32])
print('size',sum((p/a).stat().st_size for a in assets if (p/a).is_file()))
assert all((p/a).is_file() for a in assets)
def blobtag(name):
 path=p/name
 if path.suffix=='.mp4':path=Path('clips')/path.name
 smaller=path.with_stem(path.stem+'-sm')
 if path.suffix=='.webp' and smaller.exists():path=smaller

 return '<script type="application/octet-stream" id="'+name+'">'+base64.b64encode(path.read_bytes()).decode()+'</script>'
# Resolve URLs directly in literal asset fields. Deduplicate full-size srcsets in the standalone edition.
js=re.sub(r'assets/[\w.-]+-sm\.webp \d+w, (assets/[\w.-]+\.webp) \d+w',r'\1',js)
assets=sorted(set(re.findall(pattern,js)))
dynamic=r'''const files = Object.create(null);
function localFile(name) {
 if(files[name])return files[name];
 const el=document.getElementById('media-files').content.getElementById(name);
 const data=atob(el.textContent),bytes=new Uint8Array(data.length);
 for(let i=0;i<data.length;i++)bytes[i]=data.charCodeAt(i);
 el.remove();
 return files[name]=URL.createObjectURL(new Blob([bytes],{type:({mp4:"video/mp4",pdf:"application/pdf",jpg:"image/jpeg",png:"image/png"})[name.split(".").pop()]||"image/webp"}))
}
'''
start=js.index("JSON.parse('[{\"id\":\"trail\"")
end=js.index("}]')", start)+4
blob=js[start+12:end-2].replace(chr(92)+"'","'")
data=json.loads(blob)
print([x['name'] for x in data])
js=js[:start]+json.dumps(data,ensure_ascii=False,separators=(',',':'))+js[end:]
# keep video and detail files lazy
for asset in assets:
 for mark in ['"',"'","'PLACEHOLDER'"]:
  if mark=="'PLACEHOLDER'":mark=chr(96)
  js=js.replace(mark+asset+mark,'localFile('+json.dumps(asset)+')')
left=re.findall(r'(?<!localFile\(")'+pattern,js)
print('unprocessed',len(left),left[:14])
assert not left
out=Path('1yin-studio-v6.html')
with out.open('w',encoding='utf-8') as f:
 f.write(html.split('</body>')[0])
 f.write('<template id="media-files">')
 for name in assets:f.write(blobtag(name))
 f.write('</template>')
 f.write('<script type="module">'+dynamic+js.replace('</script',r'<\/script')+'</script></body></html>')
print(out.stat().st_size)
import shutil
shutil.copyfile(out,p/'offline.html')



