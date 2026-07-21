#!/usr/bin/env python3
"""
Blog Build Script
Scans Blog/ directory for markdown files, converts to HTML,
and generates posts.json for the blog website.

Usage: python build.py
"""

import os
import sys
import json
import re
from datetime import datetime
from pathlib import Path

# ============================================================
# Configuration
# ============================================================
BASE_DIR = Path(__file__).parent
BLOG_DIR = BASE_DIR / 'Blog'
DATA_DIR = BASE_DIR / 'Data'

# Files/dirs in Blog/ that are NOT blog posts
SITE_FILES = {'index.html', 'style.css', 'app.js', 'build.py',
              'requirements.txt', 'server.py', '.gitignore', 'README.md'}

# ============================================================
# Optional dependencies (graceful fallback)
# ============================================================
try:
    import markdown as md_lib
    HAS_MARKDOWN = True
except ImportError:
    HAS_MARKDOWN = False

try:
    import yaml as yaml_lib
    HAS_YAML = True
except ImportError:
    HAS_YAML = False


# ============================================================
# Frontmatter Parser
# ============================================================
def parse_frontmatter(text):
    """Extract YAML front matter and markdown body from text."""
    pattern = r'^---\s*\n(.*?)\n---\s*\n(.*)$'
    match = re.match(pattern, text, re.DOTALL)
    if match:
        fm_str = match.group(1)
        body = match.group(2).strip()
        if HAS_YAML:
            fm = yaml_lib.safe_load(fm_str) or {}
        else:
            fm = _simple_yaml(fm_str)
        return fm, body
    return {}, text.strip()


def _simple_unquote(s):
    """Remove surrounding quotes from a string."""
    s = s.strip()
    if len(s) >= 2:
        if (s[0] == '"' and s[-1] == '"') or (s[0] == "'" and s[-1] == "'"):
            return s[1:-1]
    return s


def _simple_yaml(text):
    """Minimal YAML-subset parser (handles scalars and simple lists)."""
    result = {}
    current_key = None
    current_list = None

    for line in text.split('\n'):
        stripped = line.strip()
        if not stripped or stripped.startswith('#'):
            continue

        # List item under a key
        if stripped.startswith('- ') and current_key is not None:
            if current_list is None:
                current_list = []
                result[current_key] = current_list
            current_list.append(stripped[2:].strip().strip('"').strip("'"))
            continue

        # Key: value pair
        if ':' in stripped:
            key, _, val = stripped.partition(':')
            key = key.strip()
            val = val.strip()

            if not val:
                # Could be start of a list
                current_key = key
                current_list = None
            else:
                # Inline YAML array: [item1, item2, ...]
                if val.startswith('[') and val.endswith(']'):
                    inner = val[1:-1]
                    items = [_simple_unquote(x.strip()) for x in inner.split(',') if x.strip()]
                    result[key] = items
                    current_key = key
                    current_list = None
                    continue

                # Strip quotes
                if (val.startswith('"') and val.endswith('"')) or \
                   (val.startswith("'") and val.endswith("'")):
                    val = val[1:-1]
                # Try to parse as number (but not dates like 2026-07-20)
                elif re.match(r'^-?\d+$', val):
                    val = int(val)
                elif re.match(r'^-?\d+\.\d+$', val):
                    val = float(val)
                elif val.lower() == 'true':
                    val = True
                elif val.lower() == 'false':
                    val = False

                result[key] = val
                current_key = key
                current_list = None

    return result


# ============================================================
# Markdown → HTML
# ============================================================
def convert_markdown(text):
    """Convert markdown text to HTML."""
    if HAS_MARKDOWN:
        extensions = ['codehilite', 'tables', 'fenced_code', 'toc', 'footnotes']
        available = []
        for ext in extensions:
            try:
                md_lib.markdown('', extensions=[ext])
                available.append(ext)
            except Exception:
                pass
        return md_lib.markdown(text, extensions=available)
    else:
        return _basic_markdown(text)


def _basic_markdown(text):
    """Fallback markdown converter with basic support."""
    lines = text.split('\n')
    html = []
    in_code = False
    in_list = False
    in_paragraph = False

    for line in lines:
        # Fenced code blocks
        if line.strip().startswith('```'):
            if in_code:
                html.append('</code></pre>')
                in_code = False
            else:
                lang = line.strip()[3:].strip()
                cls = f' class="language-{lang}"' if lang else ''
                html.append(f'<pre><code{cls}>')
                in_code = True
            continue

        if in_code:
            html.append(_esc(line))
            continue

        stripped = line.strip()

        # Empty line
        if not stripped:
            if in_paragraph:
                html.append('</p>')
                in_paragraph = False
            if in_list:
                html.append('</ul>')
                in_list = False
            continue

        # Headings
        heading = re.match(r'^(#{1,6})\s+(.+)$', stripped)
        if heading:
            if in_paragraph:
                html.append('</p>')
                in_paragraph = False
            level = len(heading.group(1))
            content = _inline(heading.group(2))
            html.append(f'<h{level}>{content}</h{level}>')
            continue

        # Horizontal rule
        if re.match(r'^(-{3,}|\*{3,}|_{3,})$', stripped):
            html.append('<hr>')
            continue

        # Blockquote
        if stripped.startswith('>'):
            content = _inline(stripped.lstrip('> '))
            html.append(f'<blockquote><p>{content}</p></blockquote>')
            continue

        # Unordered list
        if re.match(r'^[\-\*]\s+', stripped):
            if not in_list:
                html.append('<ul>')
                in_list = True
            content = _inline(re.sub(r'^[\-\*]\s+', '', stripped))
            html.append(f'<li>{content}</li>')
            continue

        # Ordered list
        ol_match = re.match(r'^(\d+)\.\s+', stripped)
        if ol_match:
            if not in_list:
                html.append('<ol>')
                in_list = True
            content = _inline(re.sub(r'^\d+\.\s+', '', stripped))
            html.append(f'<li>{content}</li>')
            continue

        # Paragraph
        if not in_paragraph:
            html.append('<p>')
            in_paragraph = True
        html.append(_inline(stripped) + ' ')

    if in_paragraph:
        html.append('</p>')
    if in_list:
        html.append('</ul>')
    if in_code:
        html.append('</code></pre>')

    return '\n'.join(html)


def _esc(text):
    return text.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')


def _inline(text):
    """Process inline markdown elements."""
    # Images
    text = re.sub(r'!\[([^\]]*)\]\(([^)]+)\)', r'<img src="\2" alt="\1">', text)
    # Links
    text = re.sub(r'\[([^\]]+)\]\(([^)]+)\)', r'<a href="\2">\1</a>', text)
    # Bold + italic
    text = re.sub(r'\*\*\*(.+?)\*\*\*', r'<strong><em>\1</em></strong>', text)
    # Bold
    text = re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', text)
    # Italic
    text = re.sub(r'\*(.+?)\*', r'<em>\1</em>', text)
    # Inline code
    text = re.sub(r'`([^`]+)`', r'<code>\1</code>', text)
    # Strikethrough
    text = re.sub(r'~~(.+?)~~', r'<del>\1</del>', text)
    return text


# ============================================================
# Category Tree Builder
# ============================================================
def build_category_tree(categories):
    """Build a nested category tree from a flat set of category paths."""
    root = {'name': 'root', 'path': '', 'children': []}
    nodes = {'': root}

    for cat_path in sorted(categories):
        parts = cat_path.split('/')
        for i in range(len(parts)):
            path = '/'.join(parts[:i + 1])
            if path not in nodes:
                node = {'name': parts[i], 'path': path, 'children': []}
                nodes[path] = node
                parent_path = '/'.join(parts[:i]) if i > 0 else ''
                nodes[parent_path]['children'].append(node)

    return root['children']


# ============================================================
# Date Helpers
# ============================================================
def parse_date(date_str):
    """Try to parse a date string in common formats."""
    for fmt in ('%Y-%m-%d', '%Y/%m/%d', '%Y%m%d', '%Y-%m-%d %H:%M:%S',
                '%Y-%m-%dT%H:%M:%S'):
        try:
            return datetime.strptime(str(date_str), fmt)
        except (ValueError, TypeError):
            continue
    return None


def extract_date_from_filename(filename):
    """Extract date from filename like 2026-07-20-title.md."""
    match = re.match(r'(\d{4}-\d{2}-\d{2})', filename)
    if match:
        return match.group(1)
    match = re.match(r'(\d{8})', filename)
    if match:
        d = match.group(1)
        return f'{d[:4]}-{d[4:6]}-{d[6:8]}'
    return None


# ============================================================
# Main Build
# ============================================================
def main():
    print('=' * 50)
    print('  Blog Build Script')
    print('=' * 50)
    print()

    if not BLOG_DIR.exists():
        print(f'[ERROR] Blog directory not found: {BLOG_DIR}')
        sys.exit(1)

    # --- Scan markdown files ---
    md_files = []
    for root, dirs, files in os.walk(BLOG_DIR):
        # Skip hidden directories
        dirs[:] = [d for d in dirs if not d.startswith('.')]
        for f in files:
            if f.endswith('.md'):
                full_path = Path(root) / f
                md_files.append(full_path)

    if not md_files:
        print('[INFO] No markdown files found in Blog/')
        print('[INFO] Create markdown files to build your blog!')

    print(f'[INFO] Found {len(md_files)} markdown file(s)')
    print()

    # --- Parse and convert ---
    posts = []
    categories = set()

    for md_path in md_files:
        rel_path = md_path.relative_to(BLOG_DIR)
        parts = list(rel_path.parts)
        filename = parts[-1]

        # Skip site files
        if filename in SITE_FILES or filename.startswith('.'):
            continue

        # Category from parent directories
        category_parts = parts[:-1]
        category = '/'.join(category_parts) if category_parts else ''
        if category:
            categories.add(category)

        # Read and parse
        try:
            text = md_path.read_text(encoding='utf-8')
        except UnicodeDecodeError:
            text = md_path.read_text(encoding='gbk', errors='replace')

        fm, body = parse_frontmatter(text)
        html_content = convert_markdown(body)

        # Extract date
        date_str = fm.get('date')
        if date_str:
            date_str = str(date_str)
        else:
            date_str = extract_date_from_filename(filename)

        if not date_str:
            date_str = '1970-01-01'

        # Title
        title = fm.get('title', '')
        if not title:
            title = re.sub(r'.md$', '', filename)
            # Also try removing date prefix
            title = re.sub(r'^\d{4}-?\d{2}-?\d{2}-?', '', title)
            title = title.replace('-', ' ').replace('_', ' ').title()

        # Summary
        summary = fm.get('summary', '')
        if not summary:
            # Extract first paragraph as summary
            first_para = re.split(r'\n\n+', body.strip())
            if first_para:
                summary = first_para[0][:200]
                if len(first_para[0]) > 200:
                    summary += '...'

        # Tags
        tags = fm.get('tags', [])
        if isinstance(tags, str):
            tags = [t.strip() for t in tags.split(',')]

        post = {
            'title': title,
            'date': date_str,
            'category': category,
            'category_path': category,
            'tags': tags,
            'summary': summary,
            'content': html_content,
            'filename': filename,
        }
        posts.append(post)
        print(f'  [OK] {rel_path}')

    # Sort by date (newest first)
    posts.sort(key=lambda p: p['date'], reverse=True)

    # Build category tree
    cat_tree = build_category_tree(categories)

    # --- Write posts-data.js to project root ---
    posts_data = {
        'posts': posts,
        'categories': cat_tree,
        'generated_at': datetime.now().isoformat(),
        'total': len(posts),
    }
    js_content = 'window.__BLOG_DATA__ = ' + \
        json.dumps(posts_data, ensure_ascii=False, indent=2) + ';'
    posts_js_path = BASE_DIR / 'posts-data.js'
    posts_js_path.write_text(js_content, encoding='utf-8')

    # --- Summary ---
    print()
    print('=' * 50)
    print(f'  Build complete!')
    print(f'  Posts: {len(posts)}')
    print(f'  Categories: {len(categories)}')
    print(f'  Output: {posts_js_path}')
    print('=' * 50)

    if not HAS_MARKDOWN:
        print()
        print('  [WARNING] "markdown" library not installed.')
        print('  Install with: pip install markdown')
        print('  Using basic markdown converter (limited features).')

    if not HAS_YAML:
        print()
        print('  [WARNING] "PyYAML" library not installed.')
        print('  Install with: pip install PyYAML')
        print('  Using basic YAML parser (limited features).')


if __name__ == '__main__':
    main()
