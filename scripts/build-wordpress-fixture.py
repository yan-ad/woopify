"""Build a local, unmodified WordPress admin CSS fixture from a pinned release ZIP."""
import hashlib
import json
from pathlib import Path, PurePosixPath
import re
import sys
import zipfile

archive = Path(sys.argv[1])
with zipfile.ZipFile(archive) as release:
    version = re.search(r"\$wp_version\s*=\s*'([^']+)'", release.read('wordpress/wp-includes/version.php').decode()).group(1)
if not re.fullmatch(r'\d+\.\d+(?:\.\d+)?', version):
    raise ValueError('Expected a stable WordPress release')
out = Path('public/wordpress-admin') / version
roots = [
    'wp-includes/css/dashicons.css', 'wp-includes/css/buttons.css',
    'wp-admin/css/wp-admin.css',
    'wp-includes/css/admin-bar.css', 'wp-includes/css/wp-auth-check.css',
    'wp-includes/css/editor.css', 'wp-includes/css/media-views.css',
    'wp-includes/css/wp-pointer.css', 'wp-includes/css/jquery-ui-dialog.css',
    'wp-includes/js/thickbox/thickbox.css', 'wp-admin/css/color-picker.css',
    'wp-includes/js/imgareaselect/imgareaselect.css',
    'wp-includes/js/mediaelement/mediaelementplayer-legacy.min.css',
    'wp-includes/js/mediaelement/wp-mediaelement.css',
    'wp-includes/css/dist/components/style.css',
]
seen = set()
missing = set()
with zipfile.ZipFile(archive) as z:
    def copy(path):
        path = str(PurePosixPath(path))
        # Normalize only paths inside this trusted archive, never extract arbitrary ZIP names.
        parts = []
        for part in path.split('/'):
            if part == '..':
                if not parts:
                    raise ValueError('Path escape')
                parts.pop()
            elif part not in ('', '.'):
                parts.append(part)
        path = '/'.join(parts)
        if path in seen:
            return
        try:
            data = z.read('wordpress/' + path)
        except KeyError:
            missing.add(path)
            return
        seen.add(path)
        target = out / path
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(data)
        if path.endswith('.css'):
            text = data.decode('utf-8')
            for match in re.finditer(r'url\(\s*[\"\']?([^\)\"\']+)', text):
                url = match.group(1).strip().split('#')[0].split('?')[0]
                if not url or re.match(r'^(data:|https?:|//)', url):
                    continue
                copy(str(PurePosixPath(path).parent / url))
    for root in roots:
        copy(root)
manifest = {'version': version, 'source': f'https://downloads.wordpress.org/release/wordpress-{version}.zip',
            'archive_sha256': hashlib.sha256(archive.read_bytes()).hexdigest(),
            'stylesheets': roots, 'files': sorted(seen), 'unavailable_assets': sorted(missing)}
(out / 'manifest.json').write_text(json.dumps(manifest, indent=2) + '\n')
(out / 'admin.css').write_text(f'/* WordPress {version} core admin compatibility fixture, GPL-2.0-or-later. */\n' + ''.join('@import url("./' + root + '");\n' for root in roots))
print(f'Copied {len(seen)} files; unavailable assets: {sorted(missing)}')
