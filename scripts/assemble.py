import subprocess, os, glob, json, sys
from PIL import Image
G="/home/claude/aspen/work/gen5"; S="/home/claude/aspen/site/frames"
clips=sorted(glob.glob(f"{G}/c0[1-8].mp4"))
def build(outdir, total, width, q):
    os.makedirs(outdir, exist_ok=True)
    for f in glob.glob(outdir+"/*.webp"): os.remove(f)
    per=total//len(clips); idx=0
    for ci,c in enumerate(clips):
        n=per if ci<len(clips)-1 else total-idx
        # evenly spaced frames; for all but the last clip drop the final frame (it equals the next clip's first)
        fr=int(float(subprocess.check_output(["ffprobe","-v","error","-select_streams","v:0","-count_frames","-show_entries","stream=nb_read_frames","-of","csv=p=0",c]).split()[0]))
        last = fr-1 if ci==len(clips)-1 else fr-2
        sel="+".join(f"eq(n\\,{round(k*last/(n-1 if ci==len(clips)-1 else n))})" for k in range(n))
        tmp=f"/tmp/seg{ci}"; os.makedirs(tmp,exist_ok=True)
        for f in glob.glob(tmp+"/*"): os.remove(f)
        subprocess.check_call(["ffmpeg","-v","error","-y","-i",c,"-vf",f"select='{sel}',scale={width}:-2","-vsync","0",f"{tmp}/%03d.png"])
        for p in sorted(glob.glob(tmp+"/*.png")):
            Image.open(p).convert("RGB").save(f"{outdir}/{idx:03d}.webp","WEBP",quality=q,method=4); idx+=1
    print(outdir, idx, "frames")
    return idx
if __name__=="__main__":
    n=build(S+"/build", 160, 1280, 72); m=build(S+"/buildm", 96, 960, 70)
