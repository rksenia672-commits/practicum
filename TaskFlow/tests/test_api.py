def test_health(client):
    assert client.get("/health").status_code == 200

def test_get_tasks(client):
    response = client.get("/api/tasks")
    assert response.status_code == 200
    assert response.json["total"] >= 2

def test_create_and_get_task(client):
    categories = client.get("/api/categories").json["items"]
    statuses = client.get("/api/statuses").json["items"]
    payload = {"title":"Проверить API","description":"Тестовая задача","priority":"high",
               "category_id":categories[0]["id"],"status_id":statuses[0]["id"]}
    created = client.post("/api/tasks", json=payload)
    assert created.status_code == 201
    task_id = created.json["id"]
    fetched = client.get(f"/api/tasks/{task_id}")
    assert fetched.status_code == 200
    assert fetched.json["title"] == "Проверить API"

def test_update_task(client):
    task_id = client.get("/api/tasks").json["items"][0]["id"]
    response = client.put(f"/api/tasks/{task_id}", json={"title":"Обновлённое название"})
    assert response.status_code == 200
    assert response.json["title"] == "Обновлённое название"

def test_delete_task(client):
    task_id = client.get("/api/tasks").json["items"][0]["id"]
    assert client.delete(f"/api/tasks/{task_id}").status_code == 200
    assert client.get(f"/api/tasks/{task_id}").status_code == 404

def test_validation(client):
    response = client.post("/api/tasks", json={"title":" "})
    assert response.status_code == 400
    assert "error" in response.json

def test_filter_by_status(client):
    response = client.get("/api/tasks?status=todo")
    assert response.status_code == 200
    assert all(t["status"]["slug"] == "todo" for t in response.json["items"])
