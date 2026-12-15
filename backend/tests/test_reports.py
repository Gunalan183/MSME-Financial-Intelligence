from datetime import date, timedelta

TODAY = date.today()


def test_reports_catalog(client, auth_headers):
    r = client.get("/api/reports", headers=auth_headers)
    assert r.status_code == 200
    ids = {x["id"] for x in r.json()}
    assert {"monthly-summary", "cash-flow-statement", "receivables",
            "payables", "working-capital", "financial-health", "forecast"} <= ids


def test_report_export_all_types_csv(client, auth_headers):
    for t in ("monthly-summary", "income-expense", "cash-flow-statement",
              "receivables", "payables", "working-capital",
              "financial-health", "forecast"):
        r = client.get(f"/api/reports/export?type={t}&format=csv", headers=auth_headers)
        assert r.status_code == 200, f"{t}: {r.status_code} {r.text[:200]}"
        assert "attachment" in r.headers.get("content-disposition", "")


def test_report_export_pdf_and_xlsx(client, auth_headers):
    for fmt in ("pdf", "xlsx"):
        r = client.get(f"/api/reports/export?type=monthly-summary&format={fmt}",
                       headers=auth_headers)
        assert r.status_code == 200, fmt


def test_report_bad_type_rejected(client, auth_headers):
    r = client.get("/api/reports/export?type=bogus&format=csv", headers=auth_headers)
    assert r.status_code == 400


def test_powerbi_pack(client, auth_headers):
    r = client.get("/api/reports/powerbi", headers=auth_headers)
    assert r.status_code == 200
    assert r.headers["content-type"] == "application/zip"
    assert len(r.content) > 100


def test_transaction_csv_export(client, auth_headers):
    r = client.get("/api/transactions/export/csv", headers=auth_headers)
    assert r.status_code == 200
    assert "Date,Description,Type" in r.text
