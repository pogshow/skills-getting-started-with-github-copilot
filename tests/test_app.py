from fastapi.testclient import TestClient
from src.app import app

client = TestClient(app)


def test_get_activities():
    response = client.get("/activities")
    assert response.status_code == 200
    assert "Chess Club" in response.json()


def test_signup_and_duplicate():
    email = "new.student@mergington.edu"
    r = client.post("/activities/Art Club/signup", params={"email": email})
    assert r.status_code == 200
    r = client.post("/activities/Art Club/signup", params={"email": email})
    assert r.status_code == 400


def test_unregister():
    email = "temp.student@mergington.edu"
    client.post("/activities/Math Club/signup", params={"email": email})
    r = client.delete("/activities/Math Club/unregister", params={"email": email})
    assert r.status_code == 200
    r = client.delete("/activities/Math Club/unregister", params={"email": email})
    assert r.status_code == 400


def test_unknown_activity():
    r = client.post("/activities/Nope/signup", params={"email": "a@b.c"})
    assert r.status_code == 404
