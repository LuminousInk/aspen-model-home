import json, glob
S="/home/claude/aspen/site/frames"; K=8
def seg(id,d,t0,t1,fw,fh):
    n=len(glob.glob(f"{S}/{d}/s*.webp")); last=json.load(open('/tmp/counts.json'))[d]
    return {"id":id,"dir":"frames/"+d,"n":last,"sheet":K,"fw":fw,"fh":fh,"t0":t0,"t1":t1}
def man(b,f,fw,fh,name):
    m={"duration":54,"segments":[seg("build",b,0,26,fw,fh),{"id":"hold","t0":26,"t1":40},seg("fly",f,40,54,fw,fh)],
       "stills":{k:f"frames/hold/{k}.webp" for k in ("coastal","farmhouse","midcentury")}}
    json.dump(m,open(f"{S}/{name}","w"),indent=1)
man("build","fly",1280,720,"manifest.json"); man("buildm","flym",960,540,"manifest.m.json")
