#!/usr/bin/env python3
"""Photographic 'de-AI' pass: muted colour, matte tone curve, soft highlight shoulder,
global micro-softness, radial lens softness toward the corners, tiny chromatic aberration,
vignette and halation.  Grain is NOT baked (it is added at runtime on the canvas so the
WebP frames stay small and the grain animates).

usage: post.py in.png out.png [strength 0..1.5]
       post.py --dir srcdir dstdir [strength]     (png/jpg -> same name, png)
"""
import sys, os, glob
import numpy as np
import cv2

def process(im8, k=1.0, seed=0, grain=0.0):
    im = im8.astype(np.float32) / 255.0
    h, w = im.shape[:2]
    # colour: pull saturation down, lift blacks a touch, roll off highlights
    hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV)
    hsv[..., 1] *= 1 - 0.15 * k
    im = cv2.cvtColor(hsv, cv2.COLOR_HSV2BGR)
    im = 0.028 * k + im * (1 - 0.028 * k)
    sh = 0.80
    im = np.where(im > sh, sh + (im - sh) * (1 - 0.30 * k), im)
    # warm/cool split: faint cool shadows, faint warm highlights (reads as a real grade)
    lum = im.mean(axis=2, keepdims=True)
    im = im + (0.012 * k) * (np.array([1.0, 0.0, -1.0], np.float32) * (0.5 - lum) * 2) * 0  # neutral; kept for tuning
    # softness: whole-frame micro-softness, then lens softness growing toward the corners
    soft = cv2.GaussianBlur(im, (0, 0), 0.55 * k + 0.01)
    big = cv2.GaussianBlur(im, (0, 0), 1.9 * k + 0.01)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    r = np.sqrt(((xx - w / 2) / (w / 2)) ** 2 + ((yy - h / 2) / (h / 2)) ** 2) / 1.414
    m = (np.clip((r - 0.50) / 0.50, 0, 1) ** 1.7)[..., None]
    im = soft * (1 - m) + big * m
    # chromatic aberration (radial R/B scale)
    def sc(ch, s):
        s = 1 + s
        M = np.float32([[s, 0, (1 - s) * w / 2], [0, s, (1 - s) * h / 2]])
        return cv2.warpAffine(ch, M, (w, h), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    b, g, rr = cv2.split(im)
    im = cv2.merge([sc(b, 0.0008 * k), g, sc(rr, -0.0008 * k)])
    # vignette
    im = im * (1 - 0.22 * k * (m ** 1.15))
    # halation: faint warm bloom around the brightest areas
    hl = np.clip(im - 0.80, 0, 1)
    hl = cv2.GaussianBlur(hl, (0, 0), max(2.0, w / 160))
    im = im + hl * 0.45 * k * np.array([0.55, 0.78, 1.0], np.float32)
    if grain > 0:
        rng = np.random.default_rng(seed)
        n = rng.normal(0, 1, (h // 2, w // 2)).astype(np.float32)
        n = cv2.resize(n, (w, h), interpolation=cv2.INTER_CUBIC)
        lum = im.mean(axis=2, keepdims=True)
        im = im + n[..., None] * grain * (1 - 0.5 * np.abs(lum - 0.45))
    return (np.clip(im, 0, 1) * 255 + 0.5).astype(np.uint8)

def main():
    a = sys.argv[1:]
    if a and a[0] == "--dir":
        src, dst = a[1], a[2]
        k = float(a[3]) if len(a) > 3 else 1.0
        os.makedirs(dst, exist_ok=True)
        files = sorted(glob.glob(os.path.join(src, "*.png")) + glob.glob(os.path.join(src, "*.jpg")))
        for i, f in enumerate(files):
            out = os.path.join(dst, os.path.splitext(os.path.basename(f))[0] + ".png")
            cv2.imwrite(out, process(cv2.imread(f), k, seed=i))
        print(len(files), "files ->", dst)
    else:
        k = float(a[2]) if len(a) > 2 else 1.0
        cv2.imwrite(a[1], process(cv2.imread(a[0]), k))

if __name__ == "__main__":
    main()
