def test_overview_shape(client, auth_headers):
    r = client.get("/api/analytics/overview", headers=auth_headers)
    assert r.status_code == 200
    d = r.json()
    for key in ("total_revenue", "total_expenses", "net_cash_flow", "closing_balance",
                "receivables_outstanding", "payables_outstanding"):
        assert key in d


def test_cash_flow_series(client, auth_headers):
    r = client.get("/api/analytics/cash-flow", headers=auth_headers)
    assert r.status_code == 200
    series = r.json()["series"]
    assert len(series) >= 1
    assert {"month", "income", "expenses"} <= set(series[0].keys())


def test_expenses_breakdown(client, auth_headers):
    r = client.get("/api/analytics/expenses", headers=auth_headers)
    assert r.status_code == 200
    cats = r.json()["categories"]
    assert isinstance(cats, list)
    if cats:
        assert {"name", "value"} <= set(cats[0].keys())


def test_analytics_requires_auth(client):
    assert client.get("/api/analytics/overview").status_code == 401
