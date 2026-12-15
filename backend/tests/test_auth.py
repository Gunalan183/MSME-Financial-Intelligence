def test_health(client):
    r = client.get("/api/health")
    assert r.status_code == 200
    assert r.json()["status"] == "ok"


def test_register_creates_user_business_and_token(client):
    r = client.post("/api/auth/register", json={
        "full_name": "Auth Test", "email": "auth-test@example.com",
        "password": "secret123", "business_name": "Auth Biz",
        "business_type": "Services",
    })
    assert r.status_code == 201
    assert r.json()["access_token"]


def test_register_duplicate_email_rejected(client):
    r = client.post("/api/auth/register", json={
        "full_name": "Dup", "email": "demo@abctraders.in",
        "password": "secret123", "business_name": "Dup Biz",
    })
    assert r.status_code == 409


def test_login_wrong_password(client):
    r = client.post("/api/auth/login", json={
        "email": "demo@abctraders.in", "password": "wrong",
    })
    assert r.status_code == 401


def test_me_requires_auth(client):
    assert client.get("/api/auth/me").status_code == 401


def test_me_returns_user_and_business(client, auth_headers):
    r = client.get("/api/auth/me", headers=auth_headers)
    assert r.status_code == 200
    body = r.json()
    assert body["user"]["email"] == "demo@abctraders.in"
    assert body["business"]["business_name"]


def test_forgot_password_does_not_leak(client):
    r = client.post("/api/auth/forgot-password", json={"email": "nobody@example.com"})
    assert r.status_code == 200
    assert "reset_token" not in r.json()


def test_change_password_flow(client, registered):
    headers, _, _ = registered
    r = client.post("/api/auth/change-password", headers=headers, json={
        "current_password": "testpass123", "new_password": "newpass456",
    })
    assert r.status_code == 200
    # Old password no longer works; new one does.
    assert client.post("/api/auth/login", json={
        "email": "pytest-new@example.com", "password": "testpass123",
    }).status_code == 401
    assert client.post("/api/auth/login", json={
        "email": "pytest-new@example.com", "password": "newpass456",
    }).status_code == 200
