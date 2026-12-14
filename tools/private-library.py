"""Open a loopback-only study copy. Only known editions can be read, in slices."""
import argparse
import json
import mimetypes
import re
import secrets
import threading
import webbrowser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit

p = argparse.ArgumentParser()
p.add_argument('site', type=Path, help='웹앱 출력 폴더')
p.add_argument('shelves', type=Path, nargs='+', help='소장 교재 폴더')
p.add_argument('--no-open', action='store_true')
p.add_argument('--port', type=int, default=55972)
args = p.parse_args()
root = args.site.resolve()
source = (root/'library.js').read_text()
editions = {int(size): k for k, size in re.findall(r"(\w+):\{name:'[^']*',\s*size:(\d+)\}", source)}
authors = {'thomas':'thomas','phys':'halliday','epp':'epp','camp':'campbell','chem':'mcmurry','ser':'serway'}
found = {}
for shelf in args.shelves:
    for f in shelf.rglob('*.pdf'):
        if f.is_symlink() or shelf.resolve() not in f.resolve().parents or not f.is_file():
            continue
        size = f.stat().st_size
        if size in editions and authors[editions[size]] in f.name.lower():
            found.setdefault(editions[size], []).append((f, size))
books = {k: rows[0] for k, rows in found.items() if len(rows) == 1}
assets = {'study.html','library.js','library.css','records.js','practice.js','course.js','study.js','study.css'}
for d in ('math','pdfjs','img'):
    assets.update(f.relative_to(root).as_posix() for f in (root/d).rglob('*') if f.is_file() and not f.is_symlink())
token = secrets.token_urlsafe(32)
def shelf_info():
    catalog = {k: (n if f.stat().st_blocks else 0) for k, (f, n) in books.items()}
    return '<script>window.localShelf='+json.dumps(catalog)+';window.localKey="'+token+'";</script>'

class ShelfServer(ThreadingHTTPServer):
    request_queue_size = 64

class Reader(BaseHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'
    def handle(self):
        try:
            super().handle()
        except (ConnectionResetError, BrokenPipeError):
            pass

    def log_message(self, *args):
        pass

    def do_GET(self):
        if self.headers.get('Host') != address:
            return self.send_error(403)
        path = urlsplit(self.path).path.lstrip('/') or 'study.html'
        if path.startswith('books/'):
            if self.headers.get('X-Study-Key') != token or self.headers.get('Sec-Fetch-Site') != 'same-origin':
                return self.send_error(403)
            info = books.get(path[6:])
            m = re.fullmatch(r'bytes=(\d+)-(\d+)', self.headers.get('Range',''))
            if not info or not m:
                return self.send_error(404)
            a, z = map(int,m.groups())
            f, n = info
            if not (0 <= a <= z < n and z-a < 4194304) or f.is_symlink() or f.stat().st_size != n:
                return self.send_error(416)
            if not f.stat().st_blocks:
                return self.send_error(503)
            with f.open('rb') as stream:
                stream.seek(a)
                data = stream.read(z-a+1)
            self.send_response(206)
            self.send_header('Content-Range', f'bytes {a}-{z}/{n}')
            mime = 'application/octet-stream'
        elif path in assets and root in (root/path).resolve().parents:
            data = (root/path).read_bytes()
            if path == 'study.html':
                data = data.replace(b'<script src="library.js">',shelf_info().encode()+b'<script src="library.js">')
            self.send_response(200)
            mime = 'text/javascript' if path.endswith(('.js','.mjs')) else mimetypes.guess_type(path)[0] or 'application/octet-stream'
        else:
            return self.send_error(404)
        self.send_header('Content-Type',mime)
        self.send_header('Content-Length',str(len(data)))
        self.send_header('Cache-Control','no-store')
        self.send_header('Cross-Origin-Resource-Policy','same-origin')
        self.send_header('Content-Security-Policy',"frame-ancestors 'none'; connect-src 'self'; base-uri 'none'")
        self.end_headers()
        self.wfile.write(data)

with ShelfServer(('127.0.0.1', args.port), Reader) as server:
    address = f'127.0.0.1:{server.server_port}'
    url = 'http://'+address+'/study.html'
    ready = sum(bool(f.stat().st_blocks) for f, _ in books.values())
    print(f'등록 {len(books)}권 중 {ready}권 바로 열기 가능 · 이 컴퓨터에서만 열려. {url}',flush=True)
    if not args.no_open:
        threading.Timer(.5, lambda: webbrowser.open(url)).start()
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
