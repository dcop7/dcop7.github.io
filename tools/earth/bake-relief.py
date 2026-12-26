"""Relevo da Terra para os globos do Explorar.
Entrada: ETOPO1 (NOAA NCEI, dominio publico), 5' por celula (4321x2161, inteiros em metros), descarregado de
  https://coastwatch.pfeg.noaa.gov/erddap/griddap/etopo180.nc?altitude[(-90):5:(90)][(-180):5:(180)]
Saida: assets/planets/earth-relief-{4k,2k}.jpg  (4:4:4)
  R = inclinacao para leste, G = inclinacao para norte (0.5 = plano), B = terra 1.0 / mar 0..0.8 (0 = fossa, 0.8 = costa)
Uso: python -I tools/earth/bake-relief.py etopo.nc assets/planets
"""
import sys
import numpy as np
from PIL import Image

src, out = sys.argv[1], sys.argv[2]
# NetCDF classico: a altitude e a ultima variavel, int16 big-endian, sul em cima, alinhada a 4 bytes
NY, NX = 2161, 4321
raw = open(src, 'rb').read()
assert raw[:3] == b'CDF'
n = NY * NX * 2
h = np.frombuffer(raw[len(raw) - (n + 3) // 4 * 4:][:n], '>i2').reshape(NY, NX).astype(np.float32)[::-1]


def bilinear(a, y, x):
    y0 = np.clip(y.astype(int), 0, a.shape[0] - 2); x0 = np.clip(x.astype(int), 0, a.shape[1] - 2)
    fy = (y - y0)[:, None]; fx = (x - x0)[None, :]
    g = lambda i, j: a[np.ix_(y0 + i, x0 + j)]
    return (g(0, 0) * (1 - fx) + g(0, 1) * fx) * (1 - fy) + (g(1, 0) * (1 - fx) + g(1, 1) * fx) * fy


def blur(a):
    a = (np.roll(a, 1, 1) + 2 * a + np.roll(a, -1, 1)) / 4
    p = np.pad(a, ((1, 1), (0, 0)), 'edge')
    return (p[:-2] + 2 * p[1:-1] + p[2:]) / 4


R = 6371000.0
for W, name in ((4096, '4k'), (2048, '2k')):
    H = W // 2
    y = (np.arange(H) + .5) / H * (h.shape[0] - 1)
    x = (np.arange(W) + .5) / W * (h.shape[1] - 1)
    src_h = h if W == 4096 else blur(h)
    z = bilinear(src_h, y, x).astype(np.float32)
    lat = np.pi / 2 - (np.arange(H) + .5) / H * np.pi
    dy = np.pi * R / H
    dx = np.maximum(2 * np.pi * R / W * np.cos(lat), dy * .12)[:, None]
    # no mar o relevo conta pouco: le-se como profundidade, nao como serra
    s = np.where(z > 0, z, z * .28)
    gx = (np.roll(s, -1, 1) - np.roll(s, 1, 1)) / (2 * dx)
    gy = (np.pad(s, ((1, 0), (0, 0)), 'edge')[:-1] - np.pad(s, ((0, 1), (0, 0)), 'edge')[1:]) / (2 * dy)
    c = lambda g: np.clip(.5 - .5 * np.tanh(g * 22), 0, 1)
    b = np.where(z > 0, 1.0, .8 * (1 - np.sqrt(np.clip(-z, 0, 9000) / 9000)))
    img = np.stack([c(gx), c(gy), b], -1)
    Image.fromarray((img * 255 + .5).astype(np.uint8)).save(f'{out}/earth-relief-{name}.jpg', quality=84, subsampling=0, optimize=True, progressive=True)
    print(name, z.min(), z.max(), 'terra', round(float((z > 0).mean()), 3))
