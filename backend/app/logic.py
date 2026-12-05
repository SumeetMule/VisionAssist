from .model_service import ModelNotReady
HIGH={"car","bus","truck","motorcycle","roadblock"}
MEDIUM={"bicycle","dog","tricycle","pedestrian","warning_column"}
def position(box,width):
    x=(box[0]+box[2])/2/max(width,1)
    return "left" if x<1/3 else "right" if x>2/3 else "centre"
def format_detections(raw,width,threshold=.35):
    out=[]
    for d in raw:
        if float(d["confidence"])<threshold: continue
        b=[float(v) for v in d["box"]]
        if len(b)!=4: continue
        out.append({"class_name":str(d["class_name"]),"confidence":max(0,min(1,float(d["confidence"]))),"position":position(b,width),"box":b})
    return out
def alerts_for(detections):
    out=[]
    for d in sorted(detections,key=lambda x:x["confidence"],reverse=True)[:3]:
        n=d["class_name"].lower()
        level="high" if n in HIGH else "medium" if n in MEDIUM else "info"
        out.append({"priority":level,"message":f'{d["class_name"]} detected in the {d["position"]} part of the camera view.'})
    return out
