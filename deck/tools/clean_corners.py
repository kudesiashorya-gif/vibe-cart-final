"""Make the orange page background in the corners of phone screenshots transparent.
Usage: python3 deck/tools/clean_corners.py deck/img/p6-swipe.png ...  (writes *-clean.png)"""
import sys
from collections import deque
from PIL import Image

def is_bg(p):
    r, g, b, a = p
    return r > 180 and g < 150 and b < 80

for path in sys.argv[1:]:
    im = Image.open(path).convert("RGBA")
    w, h = im.size
    px = im.load()
    seen = set()
    q = deque([(0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1)])
    while q:
        x, y = q.popleft()
        if (x, y) in seen or not (0 <= x < w and 0 <= y < h):
            continue
        seen.add((x, y))
        if not is_bg(px[x, y]):
            continue
        px[x, y] = (0, 0, 0, 0)
        q.extend([(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)])
    out = path.replace(".png", "-clean.png")
    im.save(out)
    print(out, len(seen))
