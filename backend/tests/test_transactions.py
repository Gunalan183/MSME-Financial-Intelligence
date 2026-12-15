from datetime import date, timedelta

TODAY = date.today()


def _tx(**over):
    body = {
        "transaction_date": TODAY.isoformat(),
        "transaction_type": "expense",
        "description": "Test expense",
        "amount": "100.00",
        "payment_method": "Cash",
        "payment_status": "completed",
    }
    body.update(over)
    return body


def test_create_and_list_transaction(client, registered):
    headers, _, _ = registered
    r = client.post("/api/transactions", headers=headers, json=_tx())
    assert r.status_code == 201, r.text
    tx_id = r.json()["id"]

    r = client.get("/api/transactions", headers=headers)
    assert r.status_code == 200
    items = r.json()["items"]
    assert any(t["id"] == tx_id for t in items)

    r = client.get(f"/api/transactions/{tx_id}", headers=headers)
    assert r.status_code == 200
    assert r.json()["amount"] == "100.00" or float(r.json()["amount"]) == 100.0


def test_update_and_delete_transaction(client, registered):
    headers, _, _ = registered
    tx_id = client.post("/api/transactions", headers=headers, json=_tx()).json()["id"]

    r = client.put(f"/api/transactions/{tx_id}", headers=headers,
                   json=_tx(amount="250.00", description="Updated"))
    assert r.status_code == 200

    r = client.delete(f"/api/transactions/{tx_id}", headers=headers)
    assert r.status_code == 204
    assert client.get(f"/api/transactions/{tx_id}", headers=headers).status_code == 404


def test_transaction_filters(client, registered):
    headers, _, _ = registered
    client.post("/api/transactions", headers=headers,
                json=_tx(transaction_type="income", description="Salary income", amount="5000"))
    r = client.get("/api/transactions?type=income", headers=headers)
    assert all(t["transaction_type"] == "income" for t in r.json()["items"])
    r = client.get("/api/transactions?search=Salary", headers=headers)
    assert any("Salary" in t["description"] for t in r.json()["items"])


def test_invalid_amount_rejected(client, registered):
    headers, _, _ = registered
    r = client.post("/api/transactions", headers=headers, json=_tx(amount="-50"))
    assert r.status_code == 422


def test_business_isolation(client, registered, auth_headers):
    """A transaction created by user A is invisible to user B."""
    headers_a, _, _ = registered
    tx = client.post("/api/transactions", headers=headers_a, json=_tx(description="Private A")).json()

    r = client.get("/api/transactions", headers=auth_headers)  # demo business
    assert all(t["id"] != tx["id"] for t in r.json()["items"])
    assert client.get(f"/api/transactions/{tx['id']}", headers=auth_headers).status_code == 404
