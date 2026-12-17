#!/usr/bin/env python3
"""Static safety and integrity checks for the Vitrine GitHub Pages site."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit
import re
import subprocess
import tempfile

ROOT = Path(__file__).resolve().parents[1]
PAGES = ("index.html", "admin.html", "client.html", "client-demo.html", "client-dashboard-demo.html", "intelligence.html", "projects.html", "privacy.html", "terms.html", "404.html")
SCRIPT_REQUIRED = {"index.html", "admin.html", "client.html", "intelligence.html"}

class PageParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=False)
        self.scripts = []
        self.current_script = None
        self.ids = set()
        self.duplicates = set()
        self.references = []
        self.errors = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        element_id = attrs.get("id")
        if element_id:
            if element_id in self.ids:
                self.duplicates.add(element_id)
            self.ids.add(element_id)

        for attr in ("href", "src"):
            value = attrs.get(attr)
            if value:
                self.references.append((tag, attr, value, attrs))

        if tag.lower() == "script":
            script_type = (attrs.get("type") or "").lower().strip()
            executable_types = ("", "text/javascript", "application/javascript", "module")
            self.current_script = [] if "src" not in attrs and script_type in executable_types else None

    def handle_data(self, data):
        if self.current_script is not None:
            self.current_script.append(data)

    def handle_endtag(self, tag):
        if tag.lower() == "script" and self.current_script is not None:
            self.scripts.append("".join(self.current_script))
            self.current_script = None

def parse_page(path):
    parser = PageParser()
    parser.feed(path.read_text(encoding="utf-8"))
    parser.close()
    return parser

def main():
    failures = []
    parsed = {}

    for filename in PAGES:
        path = ROOT / filename
        if not path.is_file():
            failures.append(f"{filename}: arquivo ausente")
            continue
        source = path.read_text(encoding="utf-8")
        parser = parse_page(path)
        parsed[filename] = parser

        if not re.search(r"<html\b[^>]*\blang\s*=", source, re.I):
            failures.append(f"{filename}: atributo lang ausente no elemento html")
        if not re.search(r"<title\b[^>]*>.*?</title>", source, re.I | re.S):
            failures.append(f"{filename}: título ausente")
        if not re.search(r'<meta\b[^>]*name=["\']viewport["\']', source, re.I):
            failures.append(f"{filename}: meta viewport ausente")
        if parser.duplicates:
            failures.append(f"{filename}: IDs duplicados: {', '.join(sorted(parser.duplicates))}")

        if filename in SCRIPT_REQUIRED and not parser.scripts:
            failures.append(f"{filename}: nenhum script inline encontrado")
        for number, script in enumerate(parser.scripts, 1):
            with tempfile.NamedTemporaryFile("w", suffix=".js", encoding="utf-8") as temp:
                temp.write(script)
                temp.flush()
                result = subprocess.run(
                    ["node", "--check", temp.name],
                    text=True, capture_output=True
                )
            if result.returncode:
                failures.append(f"{filename}, script {number}:\n{result.stderr.strip()}")

        if re.search(r"\bservice_role\b|sb_secret_[A-Za-z0-9_-]+", source, re.I):
            failures.append(f"{filename}: possível chave privilegiada/segredo no front-end")
        if re.search(r"localStorage\.setItem\s*\([^)]*(?:password|senha)", source, re.I):
            failures.append(f"{filename}: possível armazenamento de senha no navegador")

        if filename == "client-dashboard-demo.html":
            for marker in ('id="atendimento"', 'id="ticketList"', 'id="newTicket"', 'id="supportForm"', 'id="chatMessages"'):
                if marker not in source:
                    failures.append(f"{filename}: central de atendimento sem {marker}")
            if re.search(r"\bXMLHttpRequest\b|localStorage\.|sessionStorage\.", source):
                failures.append(f"{filename}: a demonstração não pode persistir conversas no navegador")
            if 'fetch("/api/assistant"' not in source:
                failures.append(f"{filename}: chamada ao endpoint próprio do assistente ausente")
            if "a IA generativa está desligada" not in source:
                failures.append(f"{filename}: aviso sobre o estado da IA ausente")

    for filename, parser in parsed.items():
        for tag, attr, value, attrs in parser.references:
            parts = urlsplit(value.strip())
            if parts.scheme or parts.netloc or value.startswith("//"):
                if parts.scheme.lower() == "javascript":
                    failures.append(f"{filename}: URL javascript: não permitida ({value})")
                continue
            if value.strip().startswith("data:"):
                continue

            target_name = filename
            if parts.path:
                target = (ROOT / Path(filename).parent / unquote(parts.path)).resolve()
                if target.is_dir():
                    target = target / "index.html"
                if not target.is_file():
                    failures.append(f"{filename}: referência local inexistente em {attr}: {value}")
                    continue
                try:
                    target_name = target.relative_to(ROOT.resolve()).as_posix()
                except ValueError:
                    failures.append(f"{filename}: referência sai da pasta do site: {value}")
                    continue

            if parts.fragment and target_name in parsed:
                fragment = unquote(parts.fragment)
                if fragment and fragment not in parsed[target_name].ids:
                    failures.append(f"{filename}: âncora #{fragment} não existe em {target_name}")

            if tag.lower() == "a" and attrs.get("target", "").lower() == "_blank":
                rel = set((attrs.get("rel") or "").lower().split())
                if not {"noopener", "noreferrer"}.issubset(rel):
                    failures.append(f"{filename}: link target=_blank sem rel=noopener noreferrer: {value}")

    guard_path = ROOT / "access-guard.js"
    if not guard_path.is_file():
        failures.append("access-guard.js: arquivo ausente")
    else:
        guard_source = guard_path.read_text(encoding="utf-8")
        result = subprocess.run(["node", "--check", str(guard_path)], text=True, capture_output=True)
        if result.returncode:
            failures.append(f"access-guard.js:\n{result.stderr.strip()}")
        if "function showGate(){showGate();" in guard_source:
            failures.append("access-guard.js: showGate não pode chamar a si mesma recursivamente")

    if failures:
        print("\n".join(failures))
        raise SystemExit(1)

    for filename, parser in parsed.items():
        print(f"Verificado: {filename} ({len(parser.scripts)} scripts inline, {len(parser.ids)} IDs)")
    print("Todos os testes estáticos de HTML, JavaScript, links e verificações básicas de segurança passaram.")

if __name__ == "__main__":
    main()
