# v0.92 — génère src/assets/frame/tc-torn-*.png : python3 tools/frame-masks.py src/assets/frame
# Bords « papier déchiré » pré-rendus (contour de la fenêtre, section GW2).
# Images 9 morceaux : coins de C px, bords répétés ; le bruit des bords est périodique (période = longueur
# du morceau central) pour que la répétition ne fasse pas de marche.
import numpy as np, sys, os
from PIL import Image, ImageFilter
out = sys.argv[1]
K = 2                      # rendu à 2x (écrans à 200 %)
S = 640 * K                # taille de l'image
C = 96 * K                 # coins
P = S - 2 * C              # période du bruit = morceau central
SS = 3                     # sur-échantillonnage (anticrénelage)
rng = np.random.default_rng(7)

def noise(seed, amp_big, amp_fine):
    r = np.random.default_rng(seed)
    t = np.arange(S * SS) / SS
    v = np.zeros_like(t)
    for k in range(1, 60):
        a = (0.5 if k < 4 else amp_big if k < 22 else amp_fine) / k ** 0.6
        v += a * np.sin(2 * np.pi * k * t / P + r.uniform(0, 2 * np.pi))
    # fibres : petites dents irrégulières (fréquences hautes, toujours périodiques)
    for k in range(60, 220, 3):
        v += amp_fine * 0.5 / k ** 0.5 * np.sin(2 * np.pi * k * t / P + r.uniform(0, 2 * np.pi))
    v = v / np.abs(v).max()
    return v  # [-1, 1]

def shape(inset, depth, seed):
    """Masque (S*SS)² : intérieur d'un rectangle dont chaque bord est déchiré."""
    n = [noise(seed + i, 1.0, 0.35) for i in range(4)]
    th = [(inset + depth * (x + 1) / 2) * K for x in n]  # distance au bord de la fenêtre, en px image
    N = S * SS
    idx = np.arange(N) / SS
    X, Y = np.meshgrid(idx, idx)
    ix = np.arange(N)
    top = Y >= th[0][ix][None, :]
    bot = (S - Y) >= th[1][ix][None, :]
    left = X >= th[2][ix][:, None]
    right = (S - X) >= th[3][ix][:, None]
    m = (top & bot & left & right).astype(np.float32)
    return m

def down(m):
    N = m.shape[0] // SS
    return m.reshape(N, SS, N, SS).mean(axis=(1, 3))

def save_alpha(a, name, rgb=(255, 255, 255)):
    a8 = (np.clip(a, 0, 1) * 255).round().astype(np.uint8)
    img = np.zeros((S, S, 4), np.uint8)
    img[..., 0], img[..., 1], img[..., 2] = rgb
    img[..., 3] = a8
    Image.fromarray(img, 'RGBA').save(os.path.join(out, name), optimize=True)

# feuille (contenu) : bord entre 10 et 16 px du bord de la fenêtre
sheet = down(shape(10, 6, 10))
# bord de papier (plus épais, plus déchiré) : entre 0 et 9 px
rim = down(shape(0, 9, 20))
# dessous : ombre douce décalée vers le bas + liseré sombre du bord de papier
rim_img = Image.fromarray((rim * 255).astype(np.uint8), 'L')
sh = np.asarray(rim_img.filter(ImageFilter.GaussianBlur(4 * K)), np.float32) / 255
sh = np.roll(sh, 2 * K, axis=0)
edge = down(shape(-1, 9, 20)) # même déchirure que le bord, un peu plus large : liseré sombre
under = np.maximum(sh * 0.55, edge * 0.5)
save_alpha(sheet, 'tc-torn-sheet.png')
save_alpha(rim, 'tc-torn-rim.png')
save_alpha(under, 'tc-torn-under.png', (0, 0, 0))
print('ok', S, C)
