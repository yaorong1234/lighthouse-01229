"""Validate the exhibit package, scoring schema and screenshot dimensions."""
import csv
import re
import struct
from pathlib import Path

root = Path(__file__).resolve().parents[1]

def check(test, message):
    if not test:
        raise ValueError(message)

for name in (
    'brief.md README.md SOURCES.md rubric.csv inputs/player.svg inputs/drone.svg '
    'inputs/pod.svg inputs/palette.md inputs/scenario.js inputs/trajectory.json '
    'reference/index.html reference/styles.css reference/game.js reference/engine.js '
    'reference/view.js tests/engine.cjs tests/browser.html tests/package.py'
).split():
    check((root/name).stat().st_size > 0, name)

with (root/'rubric.csv').open(encoding='utf-8', newline='') as file:
    header, *rows = csv.reader(file)
check(header == '编号 需求 类别 输入 操作 通过条件 判定 核验证据'.split(), header)
ids = [f'{k}{i:02}' for k, n in [('V',5),('F',7),('Q',6)] for i in range(1,n+1)]
check([row[0] for row in rows] == ids, 'rubric IDs')
for row in rows:
    check(len(row) == len(header) and all(s.strip() for s in row), row)
    check('「是」' in row[6] and '「否」' in row[6], row)
    for rel in re.findall(r'(?:tests|reference|inputs|evidence)/[a-z0-9.-]+', row[7]):
        check((root/rel).is_file(), rel)
print(f'PASS rubric: {len(rows)} rows, {len(header)} columns, evidence paths present')

for name in 'desktop running yield wave2 result mobile mobile-hot pause'.split():
    data = (root/'evidence'/f'{name}.png').read_bytes()
    check(data[:8] == bytes.fromhex('89504e470d0a1a0a'), name)
    dims = (390,844) if name in ('mobile','mobile-hot','pause') else (1280,720)
    check(struct.unpack('>II', data[16:24]) == dims, name)
print('PASS screenshots: 5 at 1280x720, 3 at 390x844')
