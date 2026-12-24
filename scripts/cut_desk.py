import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
src, out, prev = sys.argv[1:4]
rgb = np.asarray(Image.open(src).convert('RGB')).astype(float)
bg = np.array([189, 206, 250.])
H0, W0 = rgb.shape[:2]
def border_flood(mask):
    lab, _ = nd.label(mask)
    e = np.unique(np.r_[lab[0], lab[-1], lab[:, 0], lab[:, -1]]); e = e[e > 0]
    return np.isin(lab, e)
d = np.sqrt(((rgb - bg) ** 2).sum(-1))
base = border_flood(d < 14)
# 바닥 그림자: 책상 윗면보다 아래(y > 700)에서만, 배경색을 어둡게 한 색으로 이어진 곳
r = rgb / bg; m = r.mean(-1); spread = r.max(-1) - r.min(-1)
yy = np.arange(H0)[:, None] * np.ones((1, W0))
shadowlike = (r[...,0] <= r[...,1] + 0.012) & (r[...,2] >= r[...,1] - 0.01) & (m < 1.01) & (m > 0.7) & (yy > 740)
lab, _ = nd.label(shadowlike | base)
keep = np.unique(lab[base]); keep = keep[keep > 0]
bgmask = np.isin(lab, keep)
bgmask = nd.binary_opening(bgmask, iterations=1)
# 그림자 안의 작은 점(남은 불투명 조각)은 메움
holes = ~bgmask; lab2, n2 = nd.label(holes); sz = nd.sum(holes, lab2, range(1, n2 + 1))
bgmask |= np.isin(lab2, 1 + np.where(sz < 400)[0])
sh = np.clip((1 - nd.gaussian_filter(m, 3)) / 0.2, 0, 1); sh = np.where(sh < 0.1, 0, sh) * 0.5
alpha = np.where(bgmask, sh, 1.0)
alpha = nd.gaussian_filter(alpha, 0.9)
col = np.where(bgmask[..., None], np.array([60, 70, 140.]), rgb)
im = Image.fromarray(np.dstack([col, alpha * 255]).clip(0, 255).astype(np.uint8), 'RGBA')
a = np.asarray(im)[..., 3]; ys, xs = np.where(a > 10)
im = im.crop((max(xs.min()-4,0), max(ys.min()-4,0), xs.max() + 5, ys.max() + 5)); print("box", max(xs.min()-4,0), max(ys.min()-4,0), im.size)
im.save(out, 'WEBP', quality=88, method=6, exact=True)
W, H = im.size
chk = Image.new('RGB', (W * 2, H), (238, 241, 252)); chk.paste(im, (0, 0), im)
g = Image.new('RGB', (W, H), (40, 44, 60)); g.paste(im, (0, 0), im); chk.paste(g, (W, 0))
chk.resize((W, H // 2)).save(prev)
