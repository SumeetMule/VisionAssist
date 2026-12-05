# VisionAssist Premium Starter

React/Vite frontend + FastAPI backend + TensorFlow model adapter.

## Important
This is a prototype starter, not a certified navigation or collision-avoidance aid. Image-relative left/centre/right is not physical direction or distance. The API will not fabricate detections: connect your trained TensorFlow model in `backend/app/model_service.py`.

## Local run
Backend:
```bash
cd backend
python -m venv .venv
# Windows: .venv\\Scripts\\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```
Frontend (second terminal):
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```
Open `http://localhost:5173`; API docs: `http://localhost:8000/docs`.

## Model integration
Place `visionassist_model.keras` in `backend/models/`. Edit `backend/app/model_service.py` to match the exact model preprocessing, output tensor layout, box decoding, NMS and class mapping from your training notebook. Return:
`[{"class_name":"car","confidence":0.91,"box":[x1,y1,x2,y2]}]`
Coordinates must be original-image pixel coordinates. A generic `.keras` model does not have a universal detection output format.

## Deploy
### Render backend
- New Web Service, repository root directory `backend`
- Build: `pip install -r requirements.txt`
- Start: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
- Environment: `FRONTEND_ORIGINS=https://YOUR-APP.vercel.app`, `MODEL_PATH=models/visionassist_model.keras`, `MODEL_REQUIRED=true`, `MAX_UPLOAD_MB=8`
- Verify `/health` and `/docs`. Ensure instance RAM can load TensorFlow/model; free instances may sleep.

### Vercel frontend
- Import same repository; root directory `frontend`
- Framework Vite; build `npm run build`; output `dist`
- Environment: `VITE_API_BASE_URL=https://YOUR-API.onrender.com`
- Deploy, then set the exact Vercel origin in Render's `FRONTEND_ORIGINS`.

`vercel.json` provides SPA fallback. HTTPS is required for camera use in production. Browser speech voices depend on the user's device; Hindi/Tamil voices may not be installed.

## API
`GET /health`, `GET /api/v1/config`, `POST /api/v1/detect/image`, `POST /api/v1/detect/frame`, `POST /api/v1/detect/video`.

Images are processed in memory and not stored. Video is temporarily written for decoding and deleted afterwards. Use only media you have permission to process. No login/database is included because the prototype does not need persistent personal data.
