#!/usr/bin/env python3
import http.server
import socketserver
import socket
import os
import mimetypes
from urllib.parse import urlparse

class MobileHTTPRequestHandler(http.server.SimpleHTTPRequestHandler):
    def do_GET(self):
        # Handle root path
        if self.path == '/' or self.path == '/index.html':
            self.path = '/react-app.html'
        
        # Add CORS headers for mobile access
        self.send_response(200)
        
        # Determine content type
        content_type, _ = mimetypes.guess_type(self.path)
        if content_type is None:
            content_type = 'text/plain'
        
        self.send_header('Content-Type', content_type)
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type, Authorization')
        self.end_headers()
        
        # Serve the file
        try:
            file_path = self.path.lstrip('/')
            if not file_path:
                file_path = 'react-app.html'
            
            with open(file_path, 'rb') as f:
                content = f.read()
                self.wfile.write(content)
        except FileNotFoundError:
            self.send_error(404, f"File not found: {self.path}")
        except Exception as e:
            self.send_error(500, f"Server error: {str(e)}")

def get_local_ip():
    """Get the local IP address for mobile access"""
    try:
        # Connect to a remote address to determine local IP
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("8.8.8.8", 80))
        local_ip = s.getsockname()[0]
        s.close()
        return local_ip
    except:
        return "localhost"

def main():
    PORT = 8000
    local_ip = get_local_ip()
    
    # Change to the script directory
    os.chdir(os.path.dirname(os.path.abspath(__file__)))
    
    with socketserver.TCPServer(("", PORT), MobileHTTPRequestHandler) as httpd:
        print("\033[32m🚀 Voice Command Shopping Assistant Server Started!\033[0m")
        print(f"\033[36m📱 Local access: http://localhost:{PORT}/\033[0m")
        print(f"\033[33m📱 Mobile access: http://{local_ip}:{PORT}/\033[0m")
        print("\033[32m💡 Use the mobile URL to access from your phone on the same network\033[0m")
        print("\033[90mPress Ctrl+C to stop the server\033[0m")
        
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\n\033[33m🛑 Server stopped by user\033[0m")
            httpd.shutdown()

if __name__ == "__main__":
    main()