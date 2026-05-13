import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import products, checkout

app = FastAPI(
    title="Medicinsk Medicin API",
    version="1.0.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc",
)

FRONTEND_URL = os.environ.get("FRONTEND_URL", "http://localhost:3000")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[FRONTEND_URL],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(products.router)
app.include_router(checkout.router)


@app.get("/health")
def health():
    return {"status": "ok"}
