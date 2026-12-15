#!/usr/bin/env python3
"""Static checks for the Vitrine GitHub Pages site."""
from html.parser import HTMLParser
from pathlib import Path
import subprocess
import tempfile

ROOT = Path(__file__).resolve().parents[1]
PAGES = ("index.html", "admin.html", "client.html", "intelligence.html")

class InlineScripts(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=False)
        self.scripts = []
        self.current = None

    def handle_starttag(self, tag, attrs):
        if tag.lower() == "script":
            attrs = dict(attrs)
            self.current = [] if "src" not in attrs else None

    def handle_data(self, data):
        if self.current is not None:
            self.current.append(data)

    def handle_endtag(self, tag):
        if tag.lower() == "script" and self.current is not None:
            self.scripts.append("".join(self.current))
            self.current = None

def main():
    failures = []
    for filename in PAGES:
        path = ROOT / filename
        if not path.is_file():
            failures.append(f"{filename}: arquivo ausente")
            continue
        parser = InlineScripts()
        parser.feed(path.read_text(encoding="utf-8"))
        if not parser.scripts:
            failures.append(f"{filename}: nenhum script inline encontrado")
            continue
        for number, source in enumerate(parser.scripts, 1):
            with tempfile.NamedTemporaryFile("w", suffix=".js", encoding="utf-8") as temp:
                temp.write(source)
                temp.flush()
                result = subprocess.run(
                    ["node", "--check", temp.name],
                    text=True, capture_output=True
                )
            if result.returncode:
                failures.append(f"{filename}, script {number}:\n{result.stderr.strip()}")
        print(f"Verificado: {filename} ({len(parser.scripts)} scripts inline)")

    if failures:
        print("\n".join(failures))
        raise SystemExit(1)
    print("Todos os scripts inline passaram na verificação de sintaxe.")

if __name__ == "__main__":
    main()
