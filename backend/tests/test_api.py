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


# --- profile ---

def test_profile(client):
    res = client.get("/api/v1/auth/me", headers=login(client, "bander@test.com"))
    assert res.json()["role"] == "Orthopedic surgeon"
    assert res.json()["email"] == "bander@test.com"


def test_edit_name(client):
    headers = login(client, "bander@test.com")

    res = client.patch("/api/v1/auth/me", json={"full_name": "Dr. Ravi Bander"}, headers=headers)
    assert res.status_code == 200
    assert client.get("/api/v1/auth/me", headers=headers).json()["full_name"] == "Dr. Ravi Bander"


def test_edit_name_empty(client):
    res = client.patch("/api/v1/auth/me", json={"full_name": "   "},
                       headers=login(client, "bander@test.com"))
    assert res.status_code == 422


# --- cases ---

def test_cases_no_token(client):
    res = client.get("/api/v1/cases")
    assert res.status_code == 401


def test_my_cases(client):
    res = client.get("/api/v1/cases", headers=login(client, "bander@test.com"))
    names = {c["patient_name"] for c in res.json()}
    assert names == {"Virat Kohli", "Lionel Messi", "MS Dhoni", "Rohit Sharma"}


def test_status_filter(client):
    res = client.get("/api/v1/cases?status=new", headers=login(client, "bander@test.com"))
    assert [c["patient_name"] for c in res.json()] == ["Virat Kohli"]


def test_status_filter_invalid(client):
    res = client.get("/api/v1/cases?status=banana", headers=login(client, "bander@test.com"))
    assert res.status_code == 422


# --- status ---

def test_change_status(client):
    headers = login(client, "bander@test.com")
    case = client.get("/api/v1/cases", headers=headers).json()[0]
    url = f"/api/v1/cases/{case['id']}"

    res = client.patch(url, json={"status": "completed"}, headers=headers)
    assert res.status_code == 200
    assert client.get(url, headers=headers).json()["status"] == "completed"


def test_change_status_invalid(client):
    headers = login(client, "bander@test.com")
    case = client.get("/api/v1/cases", headers=headers).json()[0]

    res = client.patch(f"/api/v1/cases/{case['id']}", json={"status": "done"}, headers=headers)
    assert res.status_code == 422


def test_change_status_other_doctor(client):
    lee_case = client.get("/api/v1/cases", headers=login(client, "lee@test.com")).json()[0]

    res = client.patch(f"/api/v1/cases/{lee_case['id']}", json={"status": "completed"},
                       headers=login(client, "bander@test.com"))
    assert res.status_code == 404


# --- notes ---

def test_add_note(client):
    headers = login(client, "bander@test.com")
    case = client.get("/api/v1/cases", headers=headers).json()[0]
    url = f"/api/v1/cases/{case['id']}/notes"

    res = client.post(url, json={"text": "Implant looks one size too big"}, headers=headers)
    assert res.status_code == 201
    assert res.json()["author_name"] == "Dr. Bander"

    notes = client.get(url, headers=headers).json()
    assert [n["text"] for n in notes] == ["Implant looks one size too big"]


def test_add_note_empty(client):
    headers = login(client, "bander@test.com")
    case = client.get("/api/v1/cases", headers=headers).json()[0]

    res = client.post(f"/api/v1/cases/{case['id']}/notes", json={"text": "   "}, headers=headers)
    assert res.status_code == 422


def test_other_doctors_notes(client):
    lee_case = client.get("/api/v1/cases", headers=login(client, "lee@test.com")).json()[0]

    url = f"/api/v1/cases/{lee_case['id']}/notes"
    res = client.get(url, headers=login(client, "bander@test.com"))
    assert res.status_code == 404


# --- history ---

def test_history_records_changes(client):
    headers = login(client, "bander@test.com")
    case = client.get("/api/v1/cases", headers=headers).json()[0]
    url = f"/api/v1/cases/{case['id']}"

    client.patch(url, json={"status": "completed"}, headers=headers)
    client.post(f"{url}/notes", json={"text": "Looks fine"}, headers=headers)

    actions = [h["action"] for h in client.get(f"{url}/history", headers=headers).json()]
    assert actions == ["added a note", "changed status from New to Completed", "created the case"]


def test_other_doctors_history(client):
    lee_case = client.get("/api/v1/cases", headers=login(client, "lee@test.com")).json()[0]

    url = f"/api/v1/cases/{lee_case['id']}/history"
    res = client.get(url, headers=login(client, "bander@test.com"))
    assert res.status_code == 404


# --- markers ---

def test_case_starts_with_a_marker(client):
    headers = login(client, "bander@test.com")
    case = client.get("/api/v1/cases", headers=headers).json()[0]

    res = client.get(f"/api/v1/cases/{case['id']}/markers", headers=headers)
    assert res.status_code == 200
    assert len(res.json()) == 1


def test_add_rename_and_delete_marker(client):
    headers = login(client, "bander@test.com")
    case = client.get("/api/v1/cases", headers=headers).json()[0]
    url = f"/api/v1/cases/{case['id']}/markers"

    marker = {"label": "Crack", "part": "femur", "severity": "high", "x": 1, "y": 2, "z": 3}
    res = client.post(url, json=marker, headers=headers)
    assert res.status_code == 201
    assert res.json()["part"] == "femur"
    assert res.json()["severity"] == "high"
    marker_id = res.json()["id"]
    assert len(client.get(url, headers=headers).json()) == 2

    res = client.patch(f"{url}/{marker_id}", json={"label": "Hairline crack"}, headers=headers)
    assert res.json()["label"] == "Hairline crack"

    res = client.delete(f"{url}/{marker_id}", headers=headers)
    assert res.status_code == 204
    assert len(client.get(url, headers=headers).json()) == 1


def test_marker_bad_severity(client):
    headers = login(client, "bander@test.com")
    case = client.get("/api/v1/cases", headers=headers).json()[0]

    marker = {"label": "Crack", "severity": "extreme", "x": 1, "y": 2, "z": 3}
    res = client.post(f"/api/v1/cases/{case['id']}/markers", json=marker, headers=headers)
    assert res.status_code == 422


def test_marker_blank_label(client):
    headers = login(client, "bander@test.com")
    case = client.get("/api/v1/cases", headers=headers).json()[0]
    url = f"/api/v1/cases/{case['id']}/markers"

    res = client.post(url, json={"label": "   ", "x": 1, "y": 2, "z": 3}, headers=headers)
    assert res.status_code == 422

    marker_id = client.get(url, headers=headers).json()[0]["id"]
    res = client.patch(f"{url}/{marker_id}", json={"label": "   "}, headers=headers)
    assert res.status_code == 422


def test_other_doctors_markers(client):
    lee_case = client.get("/api/v1/cases", headers=login(client, "lee@test.com")).json()[0]
    url = f"/api/v1/cases/{lee_case['id']}/markers"
    headers = login(client, "bander@test.com")

    assert client.get(url, headers=headers).status_code == 404
    res = client.post(url, json={"label": "Crack", "x": 1, "y": 2, "z": 3}, headers=headers)
    assert res.status_code == 404


# --- access control ---

def test_other_doctors_case(client):
    # take a case that belongs to Dr. Lee
    lee_case = client.get("/api/v1/cases", headers=login(client, "lee@test.com")).json()[0]

    # Dr. Bander should not be able to open it
    res = client.get(f"/api/v1/cases/{lee_case['id']}", headers=login(client, "bander@test.com"))
    assert res.status_code == 404
    
