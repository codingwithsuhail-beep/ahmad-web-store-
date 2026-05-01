import json, os

with open('data/templates.json') as f:
    templates = json.load(f)

errors = []
ok = []

for t in templates:
    img_path = 'client' + t['image']
    img_ok = os.path.exists(img_path)
    url = t.get('previewUrl', '')

    issues = []
    if not img_ok:
        issues.append('MISSING IMAGE: ' + img_path)
    if not url or url == '#':
        issues.append('NO PREVIEW URL')

    if issues:
        errors.append((t['id'], issues))
    else:
        ok.append(t['id'])

print('TOTAL:', len(templates), '| PASSING:', len(ok), '| ISSUES:', len(errors))
print()

for tid, issues in errors:
    print('[!!] ' + tid)
    for i in issues:
        print('      - ' + i)

if not errors:
    print('All templates are PERFECT!')

print()
print('--- FULL REPORT ---')
for t in templates:
    img_path = 'client' + t['image']
    img_ok = 'IMG OK     ' if os.path.exists(img_path) else 'IMG MISSING'
    url_ok = 'URL OK' if t.get('previewUrl') and t.get('previewUrl') != '#' else 'NO URL'
    tid = t['id']
    print('  [' + img_ok + '] [' + url_ok + '] ' + tid)
