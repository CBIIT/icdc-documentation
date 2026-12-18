#!/usr/bin/env python3
"""Check that relative Markdown links and backticked repo paths in this repo resolve.

Usage: python3 tools/check-links/check_links.py [repo_root]
Exits 1 if any link is broken. External URLs are not checked.
"""
import os
import re
import sys

ROOT = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), "..", ".."))
TOP = ("jira-templates/", "workflows/", "architecture/", "decisions/", "epic-summaries/",
       "tools/", "archive/", "claude/SKILL.md")
SKIP_FILES = {"CHANGELOG.md"}  # records old paths on purpose
LINK = re.compile(r"\]\(([^)\s]+)\)")
TICK = re.compile(r"`([A-Za-z0-9_./-]+)`")


def placeholder(p):
    return any(s in p for s in ("<", "*", "XXXX", "YYYY", "NN", "{"))


def main():
    bad = []
    for dp, dn, fn in os.walk(ROOT):
        dn[:] = [d for d in dn if d not in (".git", "node_modules")]
        for f in fn:
            if not f.endswith(".md"):
                continue
            path = os.path.join(dp, f)
            rel = os.path.relpath(path, ROOT)
            if rel in SKIP_FILES:
                continue
            text = open(path, encoding="utf-8").read()
            for m in LINK.finditer(text):
                url = m.group(1).split("#")[0]
                if not url or url.startswith(("http:", "https:", "mailto:")) or url == "url" or placeholder(url):
                    continue
                if not os.path.exists(os.path.normpath(os.path.join(dp, url))):
                    bad.append((rel, url))
            for m in TICK.finditer(text):
                p = m.group(1).rstrip("/")
                if not p.startswith(TOP) or placeholder(p):
                    continue
                if not os.path.exists(os.path.join(ROOT, p)):
                    bad.append((rel, "`" + p + "`"))
    for rel, url in sorted(set(bad)):
        print(f"{rel}: broken link -> {url}")
    print(f"{len(set(bad))} broken link(s)")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
