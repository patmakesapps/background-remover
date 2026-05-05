# Background Remover

A small web app that strips the background from any image and gives you back a transparent PNG. FastAPI backend, vanilla JS frontend, [rembg](https://github.com/danielgatis/rembg) under the hood.

## Features

- Drag-drop, click-to-browse, or paste-from-clipboard
- Two models: **Fast** (u2net) and **High quality** (isnet-general-use)
- Side-by-side original vs. transparent result with checker preview
- One-click PNG download, retry on the same image, clear to reset

## Setup

```bash
pip install rembg onnxruntime fastapi uvicorn python-multipart pillow
```

The first run downloads the segmentation model (~180 MB, cached in `~/.u2net/`).

## Run

```bash
python server.py
```

Open <http://127.0.0.1:8000>.

## API

`POST /api/remove`

| field | type | notes |
|-------|------|-------|
| `image` | file | any common image format |
| `model` | string | `fast` (default) or `quality` |

Returns: `image/png` (RGBA, transparent background).

```bash
curl -F "image=@photo.jpg" -F "model=quality" \
  http://127.0.0.1:8000/api/remove -o cutout.png
```

## Project layout

```
server.py           FastAPI app + /api/remove endpoint
static/
  index.html        UI
  style.css         styling
  app.js            upload / preview / download logic
```
