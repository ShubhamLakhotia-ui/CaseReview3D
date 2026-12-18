import os

# tests use their own database 
#real data is never touched
# this has to run before the app is imported
os.environ["DATABASE_URL"] = "sqlite:///./test.db"

import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.seed import seed


@pytest.fixture
def client():
     # fresh demo data before every test
    seed() 
    return TestClient(app)