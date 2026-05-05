import io
from pathlib import Path

from fastapi import FastAPI, File, Form, UploadFile
from fastapi.responses import FileResponse, Response
from fastapi.staticfiles import StaticFiles
from PIL import Image
from rembg import new_session, remove

MODELS = {
    "fast": "u2net",
    "quality": "isnet-general-use",
}

ROOT = Path(__file__).parent
STATIC = ROOT / "static"

app = FastAPI(title="Background Remover")

_sessions: dict[str, object] = {}


def get_session(key: str):
    name = MODELS.get(key, MODELS["fast"])
    if name not in _sessions:
        _sessions[name] = new_session(name)
    return _sessions[name]


@app.post("/api/remove")
async def api_remove(image: UploadFile = File(...), model: str = Form("fast")):
    raw = await image.read()
    img = Image.open(io.BytesIO(raw)).convert("RGBA")
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    out = remove(buf.getvalue(), session=get_session(model))
    return Response(content=out, media_type="image/png")


@app.get("/")
def index():
    return FileResponse(STATIC / "index.html")


app.mount("/static", StaticFiles(directory=STATIC), name="static")


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="127.0.0.1", port=8000)
