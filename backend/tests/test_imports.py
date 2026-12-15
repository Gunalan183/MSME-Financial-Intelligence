CSV = """Date,Description,Debit,Credit,Balance
2025-01-05,Customer payment,,50000,150000
2025-01-06,Supplier payment,12000,,138000
2025-01-07,Rent paid,8000,,130000
"""


def _upload(client, headers, filename="stmt.csv", content=CSV):
    return client.post(
        "/api/imports/upload", headers=headers,
        files={"file": (filename, content.encode(), "text/csv")},
    )


def test_upload_preview_confirm_flow(client, registered):
    headers, _, _ = registered
    r = _upload(client, headers)
    assert r.status_code == 201, r.text
    imp_id = r.json()["import_id"]
    assert r.json()["rows_total"] == 3

    r = client.get(f"/api/imports/{imp_id}/preview", headers=headers)
    assert r.status_code == 200
    prev = r.json()
    assert prev["parsed_rows"] == 3
    assert prev["preview"]

    mapping = prev["suggested_mapping"]
    r = client.post(f"/api/imports/{imp_id}/confirm", headers=headers, json={
        "mapping": {k: (v or "") for k, v in mapping.items() if k in
                    ("date", "description", "debit", "credit", "amount", "reference", "balance")},
        "transaction_type": "auto", "default_category": "Bank Import",
    })
    assert r.status_code == 200, r.text
    assert r.json()["rows_imported"] == 3

    # Re-confirm same file -> duplicates skipped
    r2 = _upload(client, headers, filename="stmt2.csv")
    imp2 = r2.json()["import_id"]
    prev2 = client.get(f"/api/imports/{imp2}/preview", headers=headers).json()
    mapping2 = prev2["suggested_mapping"]
    r3 = client.post(f"/api/imports/{imp2}/confirm", headers=headers, json={
        "mapping": {k: (v or "") for k, v in mapping2.items() if k in
                    ("date", "description", "debit", "credit", "amount", "reference", "balance")},
        "transaction_type": "auto", "default_category": "Bank Import",
    })
    assert r3.json()["rows_duplicate"] == 3
    assert r3.json()["rows_imported"] == 0


def test_upload_rejects_bad_extension(client, registered):
    headers, _, _ = registered
    r = _upload(client, headers, filename="evil.exe", content="MZ")
    assert r.status_code == 400


def test_upload_rejects_empty(client, registered):
    headers, _, _ = registered
    r = _upload(client, headers, content="")
    assert r.status_code == 400


def test_imports_list(client, registered):
    headers, _, _ = registered
    r = client.get("/api/imports", headers=headers)
    assert r.status_code == 200
    assert isinstance(r.json(), list)
