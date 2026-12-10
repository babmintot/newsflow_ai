from fastapi import FastAPI
from app.database import engine, Base
from app.models import *

# Создаём все таблицы в БД
Base.metadata.create_all(bind=engine)

app = FastAPI(title="NewsFlow AI API", version="1.0.0")

@app.get("/")
def read_root():
    return {"message": "Welcome to NewsFlow AI API"}

@app.get("/health")
def health_check():
    return {"status": "ok"}