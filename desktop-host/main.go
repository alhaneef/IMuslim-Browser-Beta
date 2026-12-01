// Bismillah Ar-Rahman Ar-Raheem.
// IMuslim Browser Alpha Preview - portable single-file host.
// Embeds the complete application (dist/) and serves it on 127.0.0.1 only,
// then opens the user's browser. No telemetry, no external listeners.
package main

import (
	"embed"
	"fmt"
	"net"
	"net/http"
	"os"
	"os/exec"
	"path"
	"runtime"
	"strconv"
)

//go:embed all:dist
var distFS embed.FS

var mimeByExt = map[string]string{
	".html": "text/html; charset=utf-8",
	".js":   "text/javascript; charset=utf-8",
	".css":  "text/css; charset=utf-8",
	".json": "application/json; charset=utf-8",
	".svg":  "image/svg+xml",
	".png":  "image/png",
	".ico":  "image/x-icon",
	".txt":  "text/plain; charset=utf-8",
	".woff": "font/woff",
	".woff2": "font/woff2",
}

func handler(w http.ResponseWriter, r *http.Request) {
	reqPath := path.Clean("/" + r.URL.Path)
	if reqPath == "/" || !hasExt(reqPath) {
		reqPath = "/index.html" // single-page app entry
	}
	data, err := distFS.ReadFile("dist" + reqPath)
	if err != nil {
		http.Error(w, "Not found", http.StatusNotFound)
		return
	}
	ext := path.Ext(reqPath)
	if ct, ok := mimeByExt[ext]; ok {
		w.Header().Set("Content-Type", ct)
	}
	w.Header().Set("X-Content-Type-Options", "nosniff")
	w.Header().Set("Cache-Control", "no-store")
	_, _ = w.Write(data)
}

func hasExt(p string) bool {
	return path.Ext(p) != ""
}

func openBrowser(url string) {
	if os.Getenv("IMUSLIM_NO_OPEN") == "1" {
		return
	}
	var cmd *exec.Cmd
	switch runtime.GOOS {
	case "windows":
		cmd = exec.Command("cmd", "/c", "start", "", url)
	case "darwin":
		cmd = exec.Command("open", url)
	default:
		cmd = exec.Command("xdg-open", url)
	}
	_ = cmd.Start()
}

func main() {
	port := 14210
	if raw := os.Getenv("IMUSLIM_PORT"); raw != "" {
		if n, err := strconv.Atoi(raw); err == nil && n >= 1024 && n <= 65535 {
			port = n
		}
	}
	var ln net.Listener
	var err error
	for attempts := 0; attempts < 20; attempts++ {
		ln, err = net.Listen("tcp", "127.0.0.1:"+strconv.Itoa(port))
		if err == nil {
			break
		}
		port++
	}
	if ln == nil {
		fmt.Fprintln(os.Stderr, "IMuslim Browser could not find a free localhost port.")
		os.Exit(1)
	}
	addr := ln.Addr().(*net.TCPAddr)
	url := fmt.Sprintf("http://127.0.0.1:%d/", addr.Port)
	fmt.Println()
	fmt.Println("  Bismillah Ar-Rahman Ar-Raheem")
	fmt.Println("  IMuslim Browser - Alpha Preview 0.00001")
	fmt.Printf("  Running locally at %s\n", url)
	fmt.Println("  Everything stays on this device. Press Ctrl+C to exit.")
	fmt.Println()
	openBrowser(url)
	if serveErr := http.Serve(ln, http.HandlerFunc(handler)); serveErr != nil {
		fmt.Fprintln(os.Stderr, serveErr)
		os.Exit(1)
	}
}
