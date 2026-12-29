"""Verify transfer encodings, HEAD, revalidation and byte-range playback."""
from entry4 import production
from views import root
import urllib.request as req,urllib.error,gzip
from pathlib import Path
with production() as url:
 def send(path,method='GET',status=200,**options):
    try:
        r=req.urlopen(req.Request(url+path,headers=options,method=method))
    except urllib.error.HTTPError as e:r=e
    with r:
        assert r.getcode()==status,(r.getcode(),status,path)
        return r.headers,r.read()
 js=(root/'viewer.js').read_bytes()
 plain,p=send('viewer.js')
 assert not plain.get('Content-Encoding') and p==js
 for use,t in [('gzip','gzip'),('gzip, br','br'),('gzip;q=0.9, br;q=0.35','gzip'),('br;q=0, gzip','gzip')]:
    opt={'Accept-Encoding':use}
    h,d=send('viewer.js',**opt)
    assert h.get('Content-Encoding')==t and d and len(d)<len(js)/2
    assert 'Accept-Encoding' in h['Vary'] and plain['ETag']!=h['ETag']
    head,s=send('viewer.js','HEAD',**opt)
    assert head['ETag']==h['ETag'] and int(head['Content-Length'])==len(d) and not s
    if t=='gzip':assert gzip.decompress(d)==js
    assert not send('viewer.js',status=304,**{**opt,'If-None-Match':h['ETag']})[1]
    assert send('viewer.js',status=206,**{**opt,'Range':'bytes=97-295'})[1]==js[97:296]
 audio='data/voice/courtyard.mp3'
 mp3=(root/audio).read_bytes()
 for range_,ref in [('12-535',mp3[12:536]),('-422',mp3[-422:]),('935-',mp3[935:])]:
    h,s=send(audio,status=206,**{'Accept-Encoding':'gzip, br','Range':'bytes='+range_})
    assert not h.get('Content-Encoding') and s==ref
 send(audio,status=416,**{'Range':'bytes=99999999-'})
 send('data/no_such_file.webp',status=404)
 print('Verified uncompressed and compressed transfers, server revalidation, HEAD and media ranges.')
