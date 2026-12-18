from app.seed import DEMO_PASSWORD


def login(client, email):
    res = client.post("/api/v1/auth/login", json={"email": email, "password": DEMO_PASSWORD})
    return {"Authorization": f"Bearer {res.json()['access_token']}"}


def test_health(client):
    res = client.get("/api/v1/health")
    assert res.status_code == 200


# --- login ---

def test_login(client):
    res = client.post("/api/v1/auth/login",
                      json={"email": "bander@test.com", "password": DEMO_PASSWORD})
    assert res.status_code == 200
    assert res.json()["user"]["full_name"] == "Dr. Bander"
    assert "password_hash" not in res.json()["user"]


def test_login_bad_password(client):
    res = client.post("/api/v1/auth/login",
                      json={"email": "bander@test.com", "password": "wrong"})
    assert res.status_code == 401


# --- cases ---

def test_cases_no_token(client):
    res = client.get("/api/v1/cases")
    assert res.status_code == 401


def test_my_cases(client):
    res = client.get("/api/v1/cases", headers=login(client, "bander@test.com"))
    names = {c["patient_name"] for c in res.json()}
    assert names == {"Virat Kohli", "Lionel Messi", "MS Dhoni"}


def test_status_filter(client):
    res = client.get("/api/v1/cases?status=new", headers=login(client, "bander@test.com"))
    assert [c["patient_name"] for c in res.json()] == ["Virat Kohli"]


# --- access control ---

def test_other_doctors_case(client):
    # take a case that belongs to Dr. Lee
    lee_case = client.get("/api/v1/cases", headers=login(client, "lee@test.com")).json()[0]

    # Dr. Bander should not be able to open it
    res = client.get(f"/api/v1/cases/{lee_case['id']}", headers=login(client, "bander@test.com"))
    assert res.status_code == 404
    