"""Rebuild the 26 s build film from the 8 source clips with a steady camera.
Per clip: measure camera motion (median optical flow), remap time so the camera
moves at an even pace (no ease-in/out at the seams), synthesise in-between
frames with flow, and morph-blend each seam over 8 frames."""
import cv2, numpy as np, subprocess, sys

SRC = '/home/claude/aspen/work/gen5/c0%d.mp4'
OUT = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/aspen/work/gen7/master_720.mp4'
FPS, PER, OV, ALPHA = 30, 97, 8, 0.8   # out fps, frames per clip, seam overlap, linearisation strength
dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
H, W = 720, 1280
gx, gy = np.meshgrid(np.arange(W, dtype=np.float32), np.arange(H, dtype=np.float32))

def read(p):
    cap = cv2.VideoCapture(p); fr = []
    while True:
        ok, f = cap.read()
        if not ok: break
        fr.append(f)
    return fr

def flow(a, b):
    return dis.calc(cv2.cvtColor(a, cv2.COLOR_BGR2GRAY), cv2.cvtColor(b, cv2.COLOR_BGR2GRAY), None)

def interp(a, b, f, t):  # frame at fraction t between a and b, f = flow a->b
    t = float(t)
    if t < 1e-3: return a
    if t > 1 - 1e-3: return b
    wa = cv2.remap(a, (gx - t * f[..., 0]).astype(np.float32), (gy - t * f[..., 1]).astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    wb = cv2.remap(b, (gx + (1 - t) * f[..., 0]).astype(np.float32), (gy + (1 - t) * f[..., 1]).astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    return cv2.addWeighted(wa, 1 - t, wb, t, 0)

def retime(fr, n_out):
    flows = [flow(fr[k], fr[k + 1]) for k in range(len(fr) - 1)]
    cam = np.array([np.hypot(np.median(f[..., 0]), np.median(f[..., 1])) for f in flows])
    cam = cv2.GaussianBlur(cam.reshape(1, -1).astype(np.float32), (1, 9), 0).ravel() + 0.05
    cum = np.concatenate([[0], np.cumsum(cam)]); cum /= cum[-1]
    lin = np.linspace(0, 1, len(fr))
    target = ALPHA * cum + (1 - ALPHA) * lin           # even camera pace, slightly anchored to time
    out = []
    for j in range(n_out):
        u = j / (n_out - 1)
        s = np.interp(u, target, np.arange(len(fr)))   # fractional source frame
        k = min(int(s), len(fr) - 2)
        out.append(interp(fr[k], fr[k + 1], flows[k], s - k))
    return out

enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(FPS),
                        '-i', '-', '-c:v', 'libx264', '-crf', '8', '-preset', 'slow', '-pix_fmt', 'yuv420p', OUT], stdin=subprocess.PIPE)
tail = None; total = 0
for i in range(1, 9):
    fr = read(SRC % i)
    n = PER + (OV if i > 1 else 0)                     # each later clip carries the overlap
    seq = retime(fr, n)
    if tail is not None:                               # morph seam: old tail -> new head
        for k in range(OV):
            w = (k + 0.5) / OV; w = w * w * (3 - 2 * w)
            a, b = tail[k], seq[k]; f = flow(a, b)
            enc.stdin.write(interp(a, b, f, w).tobytes()); total += 1
        seq = seq[OV:]
    body, tail = (seq[:-OV], seq[-OV:]) if i < 8 else (seq, None)
    for f in body: enc.stdin.write(f.tobytes()); total += 1
    print('clip', i, 'done', total, flush=True)
enc.stdin.close(); enc.wait()
print('frames', total, 'seconds', total / FPS)
