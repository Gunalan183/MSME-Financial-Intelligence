import os
import tempfile

# Point the app at a throwaway SQLite file BEFORE any app module is imported.
_tmp = tempfile.mkdtemp(prefix="msme_test_")
os.environ["DATABASE_URL"] = f"sqlite:///{_tmp}/test.db"
os.environ["SECRET_KEY"] = "test-secret-key"
os.environ["ACCESS_TOKEN_EXPIRE_MINUTES"] = "60"

import pytest  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

from app.database.session import Base, SessionLocal, engine  # noqa: E402
from app.main import app  # noqa: E402
from app.models import models  # noqa: E402,F401


@pytest.fixture(scope="session", autouse=True)
def _create_schema():
    Base.metadata.create_all(bind=engine)
    yield
    Base.metadata.drop_all(bind=engine)


@pytest.fixture(scope="session")
def client():
    with TestClient(app) as c:
        # Disable rate limiting so tests don't trip the auth throttle.
        c.app.state.limiter.enabled = False
        yield c


@pytest.fixture(scope="session")
def db():
    s = SessionLocal()
    yield s
    s.close()


@pytest.fixture(scope="session")
def auth_headers(client):
    """Log in as the seeded demo user and return auth headers."""
    r = client.post("/api/auth/login", json={
        "email": "demo@abctraders.in", "password": "demo1234",
    })
    assert r.status_code == 200, r.text
    return {"Authorization": f"Bearer {r.json()['access_token']}"}


@pytest.fixture(scope="session")
def registered(client):
    """Register a brand-new user/business; returns (headers, ids)."""
    email = "pytest-new@example.com"
    r = client.post("/api/auth/register", json={
        "full_name": "Test Owner", "email": email, "password": "testpass123",
        "business_name": "PyTest Retail", "business_type": "Retail",
    })
    assert r.status_code == 201, r.text
    token = r.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}
    me = client.get("/api/auth/me", headers=headers).json()
    return headers, me["user"]["id"], me["business"]["id"]
