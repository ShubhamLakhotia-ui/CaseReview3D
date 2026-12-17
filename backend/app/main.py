from fastapi import FastAPI

app = FastAPI(title="CaseReview 3D API")


# simple check to see if the server is running
@app.get("/api/v1/health")
def health():
    return {"status": "ok"}