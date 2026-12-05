import io,time,tempfile
from pathlib import Path
import cv2,numpy as np
from PIL import Image,UnidentifiedImageError
from fastapi import FastAPI,UploadFile,File,HTTPException
from fastapi.middleware.cors import CORSMiddleware
from .config import FRONTEND_ORIGINS,MAX_UPLOAD_MB
from .model_service import model_service,ModelNotReady
from .logic import format_detections,alerts_for

app=FastAPI(title="VisionAssist API",version="1.0.0",description="Context-aware visual assistance prototype")
app.add_middleware(CORSMiddleware,allow_origins=FRONTEND_ORIGINS,allow_credentials=False,allow_methods=["GET","POST"],allow_headers=["*"])
MAX_BYTES=MAX_UPLOAD_MB*1024*1024

@app.get("/")
def root(): return {"service":"VisionAssist API","docs":"/docs"}
@app.get("/health")
def health(): return {"status":"healthy","model_loaded":model_service.ready}
@app.get("/api/v1/config")
def config(): return {"languages":["en","hi","ta"],"inputs":["image","frame","video"],"model_loaded":model_service.ready}

async def decode(file):
    if file.content_type not in {"image/jpeg","image/png","image/webp"}: raise HTTPException(415,"Use JPG, PNG or WEBP.")
    data=await file.read(MAX_BYTES+1)
    if not data: raise HTTPException(400,"Empty upload.")
    if len(data)>MAX_BYTES: raise HTTPException(413,f"File exceeds {MAX_UPLOAD_MB} MB.")
    try: return np.asarray(Image.open(io.BytesIO(data)).convert("RGB"))
    except (UnidentifiedImageError,OSError): raise HTTPException(400,"Invalid image.")

def infer(rgb):
    start=time.perf_counter()
    try: raw=model_service.predict_rgb(rgb)
    except ModelNotReady as e: raise HTTPException(503,str(e))
    h,w=rgb.shape[:2]; detections=format_detections(raw,w)
    return {"success":True,"model_loaded":True,"detections":detections,"alerts":alerts_for(detections),"processing_time_ms":round((time.perf_counter()-start)*1000,2),"note":"Position is relative to the image frame; physical distance and collision risk are not estimated."}

@app.post("/api/v1/detect/image")
async def detect_image(file:UploadFile=File(...)): return infer(await decode(file))
@app.post("/api/v1/detect/frame")
async def detect_frame(file:UploadFile=File(...)): return infer(await decode(file))

@app.post("/api/v1/detect/video")
async def detect_video(file:UploadFile=File(...)):
    if file.content_type not in {"video/mp4","video/webm","video/quicktime","application/octet-stream"}: raise HTTPException(415,"Use MP4, WEBM or MOV.")
    data=await file.read(MAX_BYTES*4+1)
    if len(data)>MAX_BYTES*4: raise HTTPException(413,"Video exceeds upload limit.")
    tmpname=None; cap=None
    try:
        with tempfile.NamedTemporaryFile(suffix=Path(file.filename or "video.mp4").suffix,delete=False) as tmp:
            tmp.write(data);tmpname=tmp.name
        cap=cv2.VideoCapture(tmpname)
        if not cap.isOpened(): raise HTTPException(400,"Cannot decode video.")
        fps=cap.get(cv2.CAP_PROP_FPS) or 25; total=int(cap.get(cv2.CAP_PROP_FRAME_COUNT) or 0)
        stride=max(1,int(fps*1.5));frames=[];idx=0
        while len(frames)<20:
            ok,frame=cap.read()
            if not ok: break
            if idx%stride==0:
                rgb=cv2.cvtColor(frame,cv2.COLOR_BGR2RGB);r=infer(rgb)
                frames.append({"time_seconds":round(idx/fps,2),"detections":r["detections"],"alerts":r["alerts"],"processing_time_ms":r["processing_time_ms"]})
            idx+=1
        unique={}
        for fr in frames:
            for a in fr["alerts"]: unique[a["message"]]=a
        return {"success":True,"sampled_frames":len(frames),"duration_seconds":round(total/fps,2),"frames":frames,"alerts_summary":list(unique.values()),"summary":"Video sampling complete. This is not a navigation safety assessment."}
    finally:
        if cap: cap.release()
        if tmpname and Path(tmpname).exists(): Path(tmpname).unlink()
