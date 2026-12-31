import asyncio
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .config import settings
from .db import pool
from .routers import admin, public, telegram


@asynccontextmanager
async def lifespan(_app: FastAPI):
    pool.open()
    poll_task = None
    if settings.telegram_bot_token.strip() and not settings.telegram_use_webhook:
        poll_task = asyncio.create_task(telegram.run_telegram_polling())
    try:
        yield
    finally:
        if poll_task:
            poll_task.cancel()
            try:
                await poll_task
            except asyncio.CancelledError:
                pass
        pool.close()


app = FastAPI(
    title="Motorcycle Catalog API",
    version="1.0.0",
    lifespan=lifespan,
)

origins = [o.strip() for o in settings.cors_origins.split(",") if o.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(public.router)
app.include_router(admin.router)
app.include_router(telegram.router)
