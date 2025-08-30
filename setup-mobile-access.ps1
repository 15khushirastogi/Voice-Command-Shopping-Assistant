# Setup Mobile Access for Voice Command Shopping Assistant
# This script helps you access the app from your mobile phone

Write-Host "=== Voice Command Shopping Assistant - Mobile Setup ===" -ForegroundColor Cyan
Write-Host ""

# Get local IP address
$localIP = (Get-NetIPAddress -AddressFamily IPv4 | Where-Object {$_.IPAddress -like "192.168.*" -or $_.IPAddress -like "10.*" -or $_.IPAddress -like "172.*"} | Select-Object -First 1).IPAddress
if (-not $localIP) {
    $localIP = (Get-NetIPAddress -AddressFamily IPv4 | Where-Object {$_.IPAddress -ne "127.0.0.1"} | Select-Object -First 1).IPAddress
}

Write-Host "Your local IP address: $localIP" -ForegroundColor Green
Write-Host ""

# Check if running as administrator
$isAdmin = ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)

if ($isAdmin) {
    Write-Host "✅ Running as Administrator - Setting up mobile access..." -ForegroundColor Green
    
    # Add firewall rule for port 8000
    try {
        New-NetFirewallRule -DisplayName "Voice Shopping App" -Direction Inbound -Protocol TCP -LocalPort 8000 -Action Allow -ErrorAction SilentlyContinue
        Write-Host "✅ Firewall rule added for port 8000" -ForegroundColor Green
    } catch {
        Write-Host "⚠️  Firewall rule may already exist" -ForegroundColor Yellow
    }
    
    # Start the server with admin privileges
    Write-Host "🚀 Starting server with mobile access..." -ForegroundColor Cyan
    
    $port = 8000
    $url = "http://+:$port/"
    
    try {
        $listener = New-Object System.Net.HttpListener
        $listener.Prefixes.Add($url)
        $listener.Start()
        
        Write-Host "✅ Server running successfully!" -ForegroundColor Green
        Write-Host "📱 Local access: http://localhost:$port/" -ForegroundColor Cyan
        Write-Host "📱 Mobile access: http://$localIP`:$port/" -ForegroundColor Yellow
        Write-Host "" 
        Write-Host "📋 Instructions for mobile access:" -ForegroundColor White
        Write-Host "1. Make sure your phone is connected to the same WiFi network" -ForegroundColor Gray
        Write-Host "2. Open your phone's browser" -ForegroundColor Gray
        Write-Host "3. Navigate to: http://$localIP`:$port/" -ForegroundColor Gray
        Write-Host "4. Enjoy voice shopping on your mobile device!" -ForegroundColor Gray
        Write-Host ""
        Write-Host "Press Ctrl+C to stop the server" -ForegroundColor Red
        
        while ($listener.IsListening) {
            $context = $listener.GetContext()
            $request = $context.Request
            $response = $context.Response
            
            $requestPath = $request.Url.AbsolutePath
            Write-Host "📱 Mobile request: $requestPath from $($request.RemoteEndPoint.Address)" -ForegroundColor Gray
            
            # Default to react-app.html for root requests
            if ($requestPath -eq "/" -or $requestPath -eq "/index.html") {
                $filePath = Join-Path $PSScriptRoot "react-app.html"
            } else {
                $filePath = Join-Path $PSScriptRoot $requestPath.TrimStart('/')
            }
            
            if (Test-Path $filePath -PathType Leaf) {
                $content = Get-Content $filePath -Raw -Encoding UTF8
                $extension = [System.IO.Path]::GetExtension($filePath).ToLower()
                
                switch ($extension) {
                    ".html" { $response.ContentType = "text/html; charset=utf-8" }
                    ".css" { $response.ContentType = "text/css; charset=utf-8" }
                    ".js" { $response.ContentType = "application/javascript; charset=utf-8" }
                    ".json" { $response.ContentType = "application/json; charset=utf-8" }
                    default { $response.ContentType = "text/plain; charset=utf-8" }
                }
                
                # Add CORS headers for mobile access
                $response.Headers.Add("Access-Control-Allow-Origin", "*")
                $response.Headers.Add("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
                $response.Headers.Add("Access-Control-Allow-Headers", "Content-Type, Authorization")
                
                $buffer = [System.Text.Encoding]::UTF8.GetBytes($content)
                $response.ContentLength64 = $buffer.Length
                $response.StatusCode = 200
                $response.OutputStream.Write($buffer, 0, $buffer.Length)
            } else {
                $response.StatusCode = 404
                $errorContent = "<html><body><h1>404 - File Not Found</h1><p>The requested file '$requestPath' was not found.</p></body></html>"
                $buffer = [System.Text.Encoding]::UTF8.GetBytes($errorContent)
                $response.ContentLength64 = $buffer.Length
                $response.OutputStream.Write($buffer, 0, $buffer.Length)
            }
            
            $response.Close()
        }
    } catch {
        Write-Host "❌ Error: $($_.Exception.Message)" -ForegroundColor Red
    } finally {
        if ($listener -and $listener.IsListening) {
            $listener.Stop()
            Write-Host "🛑 Server stopped." -ForegroundColor Yellow
        }
    }
    
} else {
    Write-Host "⚠️  Not running as Administrator" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "📋 To enable mobile access, you have two options:" -ForegroundColor White
    Write-Host ""
    Write-Host "Option 1 - Run as Administrator (Recommended):" -ForegroundColor Cyan
    Write-Host "1. Right-click on PowerShell and select 'Run as Administrator'" -ForegroundColor Gray
    Write-Host "2. Navigate to this folder: $PSScriptRoot" -ForegroundColor Gray
    Write-Host "3. Run: .\setup-mobile-access.ps1" -ForegroundColor Gray
    Write-Host ""
    Write-Host "Option 2 - Manual Setup:" -ForegroundColor Cyan
    Write-Host "1. Start the regular server: .\server.ps1" -ForegroundColor Gray
    Write-Host "2. On your phone, try accessing: http://$localIP`:8000/" -ForegroundColor Gray
    Write-Host "3. If it doesn't work, you may need to configure Windows Firewall manually" -ForegroundColor Gray
    Write-Host ""
    Write-Host "Your mobile URL will be: http://$localIP`:8000/" -ForegroundColor Yellow
    Write-Host ""
    
    # Ask user if they want to try starting the regular server
    $choice = Read-Host "Would you like to start the regular server now? (y/n)"
    if ($choice -eq 'y' -or $choice -eq 'Y') {
        Write-Host "🚀 Starting regular server..." -ForegroundColor Cyan
        & "$PSScriptRoot\server.ps1"
    }
}
}