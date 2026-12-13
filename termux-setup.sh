#!/data/data/com.termux/files/usr/bin/bash
pkg update -y && pkg install -y python quickjs
mkdir -p $HOME/.config/yt-dlp && echo "--js-runtimes quickjs:$PREFIX/bin/qjs" > $HOME/.config/yt-dlp/config
pip install -U "yt-dlp[default]"
cat > ~/yt_server.py <<'PY'
from http.server import BaseHTTPRequestHandler,HTTPServer
from urllib.parse import urlparse,parse_qs
import subprocess,json
class H(BaseHTTPRequestHandler):
    def do_GET(self):
        q=parse_qs(urlparse(self.path).query)
        vid=(q.get('id') or [''])[0]
        out={'url':None}
        if vid:
            try:
                r=subprocess.run(['yt-dlp','--extractor-args','youtube:player_client=android_vr','-f','18/95/94/93/best','-g','https://www.youtube.com/watch?v='+vid],capture_output=True,text=True,timeout=60)
                lines=r.stdout.strip().splitlines()
                if lines: out['url']=lines[0]
            except Exception as e: out['error']=str(e)
        body=json.dumps(out).encode()
        self.send_response(200)
        self.send_header('Content-Type','application/json')
        self.send_header('Access-Control-Allow-Origin','*')
        self.end_headers()
        self.wfile.write(body)
    def log_message(self,*a): pass
HTTPServer(('0.0.0.0',8899),H).serve_forever()
PY
echo "Готово. Запуск: python ~/yt_server.py"