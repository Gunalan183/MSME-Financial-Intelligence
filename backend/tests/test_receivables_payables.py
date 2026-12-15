from datetime import date, timedelta

TODAY = date.today()


def test_customer_invoice_payment_flow(client, auth_headers):
    h = auth_headers
    # customer
    r = client.post("/api/customers", headers=h, json={
        "customer_name": "Test Customer", "email": "c@test.com", "phone": "999"})
    assert r.status_code == 201, r.text
    cust = r.json()
    assert cust["name"] == "Test Customer"

    # invoice
    r = client.post("/api/receivables", headers=h, json={
        "customer_id": cust["id"], "invoice_number": "INV-T1",
        "invoice_date": TODAY.isoformat(),
        "due_date": (TODAY + timedelta(days=30)).isoformat(),
        "total_amount": "10000",
    })
    assert r.status_code == 201, r.text
    inv = r.json()
    assert inv["status"] in ("sent", "pending", "unpaid", "open", "partial")

    # record partial payment
    r = client.post("/api/payments", headers=h, json={
        "invoice_id": inv["id"], "amount": "4000",
        "payment_date": TODAY.isoformat(), "method": "UPI",
    })
    assert r.status_code == 201, r.text

    invs = client.get("/api/receivables", headers=h).json()
    row = next(i for i in invs if i["id"] == inv["id"])
    assert float(row["paid_amount"]) == 4000.0
    assert float(row["pending_amount"]) == 6000.0


def test_supplier_payable_pay_flow(client, auth_headers):
    h = auth_headers
    r = client.post("/api/suppliers", headers=h, json={
        "supplier_name": "Test Supplier", "email": "", "phone": ""})
    assert r.status_code == 201, r.text
    sup = r.json()

    r = client.post("/api/payables", headers=h, json={
        "supplier_id": sup["id"], "reference": "BILL-1",
        "description": "Goods", "amount": "5000",
        "due_date": (TODAY + timedelta(days=15)).isoformat(),
    })
    assert r.status_code == 201, r.text
    pay = r.json()

    # Partial payment keeps the payable in the outstanding list
    r = client.post(f"/api/payables/{pay['id']}/pay", headers=h, json={
        "amount": "2000", "payment_date": TODAY.isoformat(), "method": "Cash",
    })
    assert r.status_code == 201, r.text

    pays = client.get("/api/payables", headers=h).json()
    row = next(p for p in pays if p["id"] == pay["id"])
    assert row["payment_status"] == "partial"
    assert float(row["paid_amount"]) == 2000.0
    assert float(row["pending_amount"]) == 3000.0

    # Pay the rest -> fully paid payables drop out of the outstanding list
    r = client.post(f"/api/payables/{pay['id']}/pay", headers=h, json={
        "amount": "3000", "payment_date": TODAY.isoformat(), "method": "Cash",
    })
    assert r.status_code == 201
    pays = client.get("/api/payables", headers=h).json()
    assert all(p["id"] != pay["id"] for p in pays)


def test_payables_list_shape(client, auth_headers):
    r = client.get("/api/payables", headers=auth_headers)
    assert r.status_code == 200
    assert isinstance(r.json(), list)
