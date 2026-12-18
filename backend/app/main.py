from fastapi import FastAPI

from app.routers import auth, cases

app = FastAPI(title="CaseReview 3D API")

app.include_router(auth.router)
app.include_router(cases.router)


# simple check to see if the server is running
@app.get("/api/v1/health")
def health():
    return {"status": "ok"}