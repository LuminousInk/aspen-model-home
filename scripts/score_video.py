"""Score a candidate build film against the de-stuttered master.
temporal: mean flow-compensated warp error between consecutive frames (lower = less flicker/morphing)
bg_temporal: same, bottom 35% of frame only (terrain/foliage band)
jerk: mean abs change of camera speed per frame (lower = smoother)
path: correlation of camera motion with the master (1.0 = same camera path)
sharp: mean Laplacian variance (higher = more detail)
Usage: python3 score_video.py candidate.mp4 [master.mp4]"""
import cv2, numpy as np, sys, json

def load(p, w=640, h=360):
    cap = cv2.VideoCapture(p); fr = []
    while True:
        ok, f = cap.read()
        if not ok: break
        fr.append(cv2.cvtColor(cv2.resize(f, (w, h)), cv2.COLOR_BGR2GRAY))
    return fr

def stats(fr):
    dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
    h, w = fr[0].shape; gx, gy = np.meshgrid(np.arange(w, dtype=np.float32), np.arange(h, dtype=np.float32))
    err, bg, cam, sharp = [], [], [], []
    for a, b in zip(fr[:-1], fr[1:]):
        f = dis.calc(a, b, None)
        warped = cv2.remap(b, gx + f[..., 0], gy + f[..., 1], cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
        e = np.abs(warped.astype(np.float32) - a.astype(np.float32))
        err.append(e.mean()); bg.append(e[int(h * .65):].mean())
        cam.append((np.median(f[..., 0]), np.median(f[..., 1])))
        sharp.append(cv2.Laplacian(a, cv2.CV_32F).var())
    cam = np.array(cam); spd = np.hypot(cam[:, 0], cam[:, 1])
    return dict(temporal=float(np.mean(err)), bg_temporal=float(np.mean(bg)), bg_p99=float(np.percentile(bg, 99)),
                jerk=float(np.abs(np.diff(spd)).mean()), sharp=float(np.mean(sharp)), frames=len(fr)), cam

cand = load(sys.argv[1]); s, cam = stats(cand)
if len(sys.argv) > 2:
    m = load(sys.argv[2]); _, mcam = stats(m)
    n = min(len(cam), len(mcam)); idx = np.linspace(0, len(mcam) - 1, len(cam)).astype(int) if len(cam) != len(mcam) else np.arange(n)
    mc = mcam[idx[:len(cam)]]
    s['path'] = float(np.corrcoef(cam[:, 0], mc[:, 0])[0, 1])
print(json.dumps({k: round(v, 3) if isinstance(v, float) else v for k, v in s.items()}))
