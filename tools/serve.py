"""Serves the repo folder for development: python tools/serve.py [port]

Same as `python -m http.server`, except that it tells the browser to cache nothing. Without that a
reload can keep running an older brush.js or paint.js for minutes after the file changed, because
the browser only asks again for the page itself, not for the modules it imports.

It also takes pictures: the page sends its canvas with `PW.shot('bison-seed8')` (main.js), and the file
is written as bison-seed8.jpg in the folder named by SHOTS, or in <temp>/painted-world-shots. Not in the
repo: a picture is for showing the owner, not for keeping.
"""
import http.server
import os
import re
import sys
import tempfile

SHOTS = os.environ.get('SHOTS') or os.path.join(tempfile.gettempdir(), 'painted-world-shots')


class Handler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()

    def do_POST(self):
        size = int(self.headers.get('Content-Length', 0))
        if not self.path.startswith('/shot?name=') or not 0 < size < 20_000_000:
            self.send_error(400)
            return
        name = re.sub(r'[^a-z0-9_-]', '', self.path.split('name=', 1)[1].lower())[:60] or 'shot'
        os.makedirs(SHOTS, exist_ok=True)
        path = os.path.join(SHOTS, name + '.jpg')
        with open(path, 'wb') as f:
            f.write(self.rfile.read(size))
        body = path.encode()
        self.send_response(200)
        self.send_header('Content-Type', 'text/plain; charset=utf-8')
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)


if __name__ == '__main__':
    # The preview pane hands out another port through PORT when 8765 is taken (a second session, say).
    port = int(sys.argv[1]) if len(sys.argv) > 1 else int(os.environ.get('PORT', 8765))
    print(f'http://localhost:{port}/')
    http.server.ThreadingHTTPServer(('127.0.0.1', port), Handler).serve_forever()
