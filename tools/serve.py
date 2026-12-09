"""Serves the repo folder for development: python tools/serve.py [port]

Same as `python -m http.server`, except that it tells the browser to cache nothing. Without that a
reload can keep running an older brush.js or paint.js for minutes after the file changed, because
the browser only asks again for the page itself, not for the modules it imports.
"""
import http.server
import os
import sys


class Handler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()


if __name__ == '__main__':
    # The preview pane hands out another port through PORT when 8765 is taken (a second session, say).
    port = int(sys.argv[1]) if len(sys.argv) > 1 else int(os.environ.get('PORT', 8765))
    print(f'http://localhost:{port}/game.html')
    http.server.ThreadingHTTPServer(('127.0.0.1', port), Handler).serve_forever()
