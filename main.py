from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from database import Base, engine
from routers import management


Base.metadata.create_all(bind=engine)

app = FastAPI(title="College Canteen - Management Module")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(management.router)


@app.get("/")
def health_check():
    return {"status": "Management Module API running"}
