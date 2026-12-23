"""Write Skill/musign_hd.glb: the game master's mark with its own texture at 512 px and clean edges.

python3 tools/sharpenGmMark.py public/game-assets/Skill/musign.glb public/game-assets/Skill/musign_hd.glb
"""
import io
import json
import struct
import sys

import numpy as np
from PIL import Image, ImageFilter

data = open(sys.argv[1], 'rb').read()
size = struct.unpack('<I', data[12:16])[0]
doc = json.loads(data[20:20 + size])
blob = data[28 + size:]
view = doc['images'][0]['bufferView']


def part(i):
    v = doc['bufferViews'][i]
    start = v.get('byteOffset', 0)
    return blob[start:start + v['byteLength']]


art = Image.open(io.BytesIO(part(view))).convert('RGB')

big = art.resize((512, 512), Image.BICUBIC).filter(ImageFilter.GaussianBlur(3))
# A blurred edge is a ramp; pushing each pixel to the nearer end of its neighbourhood makes it a line again.
low = np.asarray(big.filter(ImageFilter.MinFilter(17)).filter(ImageFilter.GaussianBlur(4)), float)
high = np.asarray(big.filter(ImageFilter.MaxFilter(17)).filter(ImageFilter.GaussianBlur(4)), float)
at = np.clip((np.asarray(big, float) - low) / np.maximum(high - low, 1), 0, 1)
steep = 1 / (1 + np.exp(-(at - 0.5) * 9))
sharp = np.where(high - low > 24, low + (high - low) * steep, np.asarray(big, float))
out = io.BytesIO()
Image.fromarray(np.clip(sharp, 0, 255).astype('uint8')).save(out, 'WEBP', quality=92)

body = b''
views = [part(i) for i in range(len(doc['bufferViews']))]
views[view] = out.getvalue()
for v, raw in zip(doc['bufferViews'], views):
    body += b'\0' * (-len(body) % 4)
    v['byteOffset'], v['byteLength'] = len(body), len(raw)
    body += raw
body += b'\0' * (-len(body) % 4)
doc['buffers'][0]['byteLength'] = len(body)
doc['images'][0]['name'] = 'Skill/musign_hd'
text = json.dumps(doc, separators=(',', ':')).encode()
text += b' ' * (-len(text) % 4)
head = struct.pack('<III', 0x46546C67, 2, 28 + len(text) + len(body))
open(sys.argv[2], 'wb').write(head + struct.pack('<II', len(text), 0x4E4F534A) + text + struct.pack('<II', len(body), 0x004E4942) + body)
if len(sys.argv) > 3 and sys.argv[3].endswith('.png'):
    Image.fromarray(np.hstack([np.asarray(art.resize((512, 512), Image.BICUBIC)), np.clip(sharp, 0, 255).astype('uint8')])).save(sys.argv[3])
