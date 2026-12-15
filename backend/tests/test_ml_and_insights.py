def test_forecast_train_and_get(client, auth_headers):
    r = client.post("/api/forecast/train", headers=auth_headers,
                    json={"horizon_months": 3})
    assert r.status_code == 200, r.text
    d = r.json()
    assert d.get("status") in ("ok", "insufficient_data", "baseline")

    r = client.get("/api/forecast", headers=auth_headers)
    assert r.status_code == 200


def test_forecast_metrics(client, auth_headers):
    client.post("/api/forecast/train", headers=auth_headers, json={"horizon_months": 3})
    r = client.get("/api/forecast/metrics", headers=auth_headers)
    assert r.status_code == 200


def test_insights_generate_and_list(client, auth_headers):
    r = client.post("/api/insights/generate", headers=auth_headers)
    assert r.status_code == 200
    assert isinstance(r.json(), list)
    r = client.get("/api/insights", headers=auth_headers)
    assert r.status_code == 200
    if r.json():
        i = r.json()[0]
        for key in ("title", "explanation", "priority", "suggested_action"):
            assert key in i


def test_anomalies_detect_and_list(client, auth_headers):
    r = client.post("/api/anomalies/detect", headers=auth_headers)
    assert r.status_code == 200
    r = client.get("/api/anomalies", headers=auth_headers)
    assert r.status_code == 200
    assert isinstance(r.json(), list)


def test_notifications(client, auth_headers):
    r = client.get("/api/notifications", headers=auth_headers)
    assert r.status_code == 200
    assert isinstance(r.json(), list)
    r = client.get("/api/notifications/unread-count", headers=auth_headers)
    assert "unread" in r.json()
