def test_working_capital_get(client, auth_headers):
    r = client.get("/api/working-capital", headers=auth_headers)
    assert r.status_code == 200
    d = r.json()
    for key in ("working_capital", "current_assets", "current_liabilities",
                "current_ratio", "quick_ratio"):
        assert key in d


def test_working_capital_adjustments(client, auth_headers):
    r = client.post("/api/working-capital/adjustments", headers=auth_headers, json={
        "current_assets": 500000, "current_liabilities": 200000,
        "inventory": 50000, "short_term_debt": 25000,
    })
    assert r.status_code == 200
    d = r.json()
    assert d["current_assets"] == 500000
    assert d["current_liabilities"] == 200000


def test_financial_health_calculate(client, auth_headers):
    r = client.post("/api/financial-health/calculate", headers=auth_headers, json={})
    assert r.status_code == 200
    d = r.json()
    assert d["status"] == "complete"
    assert 0 <= d["score"] <= 100
    assert d["classification"] in ("Healthy", "Moderate", "Needs Improvement", "High Risk")


def test_financial_health_get(client, auth_headers):
    r = client.get("/api/financial-health", headers=auth_headers)
    assert r.status_code == 200
    assert "score" in r.json()
