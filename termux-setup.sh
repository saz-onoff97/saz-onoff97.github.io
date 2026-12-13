#!/data/data/com.termux/files/usr/bin/bash
pkg update -y && pkg install -y python quickjs
mkdir -p $HOME/.config/yt-dlp && echo "--js-runtimes quickjs:$PREFIX/bin/qjs" > $HOME/.config/yt-dlp/config
pip install -U "yt-dlp[default]"
cat > ~/yt_server.py <<'PY'
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
import urllib.request
from urllib.parse import urlparse,parse_qs
import subprocess,json
CACHE={}
class H(BaseHTTPRequestHandler):
    def do_GET(self):
        q=parse_qs(urlparse(self.path).query)
        vid=(q.get('id') or [''])[0]
        out={'url':CACHE.get(vid)}
        if vid and not out['url']:
            try:
                r=subprocess.run(['yt-dlp','--extractor-args','youtube:player_client=android_vr','-f','95/94/93/18/best','-g','https://www.youtube.com/watch?v='+vid],capture_output=True,text=True,timeout=60)
                lines=r.stdout.strip().splitlines()
                if lines: out['url']=lines[0]; CACHE[vid]=lines[0]
            except Exception as e: out['error']=str(e)
        if q.get('play'):
            if out.get('url'):
                hdrs={'User-Agent':'com.google.android.youtube/19.09.37 (Linux; U; Android 11) gzip'}
                if self.headers.get('Range'): hdrs['Range']=self.headers['Range']
                req=urllib.request.Request(out['url'],headers=hdrs)
                try:
                    with urllib.request.urlopen(req,timeout=30) as resp:
                        self.send_response(resp.status)
                        self.send_header('Content-Type','video/mp4')
                        self.send_header('Accept-Ranges','bytes')
                        if resp.headers.get('Content-Length'): self.send_header('Content-Length',resp.headers['Content-Length'])
                        if resp.headers.get('Content-Range'): self.send_header('Content-Range',resp.headers['Content-Range'])
                        self.end_headers()
                        while True:
                            chunk=resp.read(65536)
                            if not chunk: break
                            self.wfile.write(chunk)
                except Exception: pass
                return
        body=json.dumps(out).encode()
        self.send_response(200)
        self.send_header('Content-Type','application/json')
        self.send_header('Access-Control-Allow-Origin','*')
        self.end_headers()
        self.wfile.write(body)
    def log_message(self,*a): pass
ThreadingHTTPServer(('0.0.0.0',8899),H).serve_forever()
PY
echo "Готово. Запуск: python ~/yt_server.py"