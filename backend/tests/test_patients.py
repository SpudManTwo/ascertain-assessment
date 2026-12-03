from tests.conftest import patient_payload


def test_health(client):
    assert client.get("/health").json() == {"status": "ok"}


def test_request_id_header(client):
    assert client.get("/health").headers["x-request-id"]
    assert client.get("/health", headers={"x-request-id": "abc"}).headers["x-request-id"] == "abc"


def test_create_and_get(client, make_patient):
    p = make_patient()
    assert p["age"] >= 0 and p["id"] == 1
    got = client.get(f"/patients/{p['id']}")
    assert got.status_code == 200
    assert got.json()["email"] == "jane.doe@example.com"


def test_create_normalizes_lists(client):
    res = client.post("/patients", json=patient_payload(allergies=[" Latex ", "latex", ""]))
    assert res.json()["allergies"] == ["Latex"]


def test_validation_errors(client):
    res = client.post(
        "/patients",
        json=patient_payload(email="nope", phone="abc", date_of_birth="2999-01-01", blood_type="Z"),
    )
    assert res.status_code == 422
    fields = {e["loc"][-1] for e in res.json()["detail"]}
    assert {"email", "phone", "date_of_birth", "blood_type"} <= fields


def test_duplicate_email_conflict(client, make_patient):
    make_patient()
    res = client.post("/patients", json=patient_payload())
    assert res.status_code == 409


def test_update(client, make_patient):
    p = make_patient()
    res = client.put(f"/patients/{p['id']}", json=patient_payload(first_name="Janet", status="critical"))
    assert res.status_code == 200
    assert res.json()["first_name"] == "Janet" and res.json()["status"] == "critical"


def test_update_missing_is_404(client):
    assert client.put("/patients/99", json=patient_payload()).status_code == 404


def test_delete(client, make_patient):
    p = make_patient()
    assert client.delete(f"/patients/{p['id']}").status_code == 204
    assert client.get(f"/patients/{p['id']}").status_code == 404
    assert client.delete(f"/patients/{p['id']}").status_code == 404


def test_pagination(client, make_patient):
    for i in range(5):
        make_patient(email=f"p{i}@example.com", last_name=f"L{i}")
    res = client.get("/patients", params={"page": 2, "page_size": 2}).json()
    assert res["total"] == 5 and res["pages"] == 3 and len(res["items"]) == 2
    assert [p["last_name"] for p in res["items"]] == ["L2", "L3"]
    assert client.get("/patients", params={"page_size": 1000}).status_code == 422


def test_search_and_filters(client, make_patient):
    make_patient(email="a@x.com", first_name="Alice", conditions=["Diabetes"], status="critical", blood_type="A+")
    make_patient(email="b@x.com", first_name="Bob", date_of_birth="1950-01-01")
    assert client.get("/patients", params={"search": "alic"}).json()["total"] == 1
    assert client.get("/patients", params={"status": "critical"}).json()["total"] == 1
    assert client.get("/patients", params={"blood_type": "A+"}).json()["total"] == 1
    assert client.get("/patients", params={"condition": "diab"}).json()["total"] == 1
    assert client.get("/patients", params={"min_age": 60}).json()["items"][0]["first_name"] == "Bob"
    assert client.get("/patients", params={"min_age": 50, "max_age": 10}).status_code == 422


def test_sorting(client, make_patient):
    make_patient(email="a@x.com", first_name="Young", date_of_birth="2010-01-01", last_visit=None)
    make_patient(email="b@x.com", first_name="Old", date_of_birth="1940-01-01", last_visit="2024-01-01")

    def names(**p):
        return [x["first_name"] for x in client.get("/patients", params=p).json()["items"]]

    assert names(sort_by="age", order="desc") == ["Old", "Young"]
    assert names(sort_by="age", order="asc") == ["Young", "Old"]
    # Null last_visit sorts last in both directions.
    assert names(sort_by="last_visit", order="asc") == ["Old", "Young"]
    assert names(sort_by="last_visit", order="desc") == ["Old", "Young"]
    assert client.get("/patients", params={"sort_by": "bogus"}).status_code == 422


def test_stats(client, make_patient):
    make_patient(email="a@x.com", status="critical")
    make_patient(email="b@x.com")
    assert client.get("/patients/stats").json() == {
        "total": 2,
        "by_status": {"active": 1, "inactive": 0, "critical": 1, "discharged": 0},
    }
