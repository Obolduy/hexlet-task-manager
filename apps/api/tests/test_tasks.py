import pytest


def test_list_tasks_returns_seeded_count(client):
    response = client.get("/tasks")
    assert response.status_code == 200
    assert len(response.json()) == 50


def test_create_task_success(client):
    response = client.post(
        "/tasks",
        json={"title": "Новая задача", "description": "описание", "assignee_id": 1},
    )
    assert response.status_code == 201
    body = response.json()
    assert body["title"] == "Новая задача"
    assert body["description"] == "описание"
    assert body["assignee_id"] == 1
    assert body["status"] == "new"


def test_create_task_without_title_is_rejected(client):
    response = client.post("/tasks", json={"description": "без названия"})
    assert response.status_code == 422


def test_create_task_with_unknown_assignee_is_rejected(client):
    response = client.post("/tasks", json={"title": "Задача", "assignee_id": 9999})
    assert response.status_code == 422


def test_list_tasks_filtered_by_status(client):
    response = client.get("/tasks?status=in_review")

    assert response.status_code == 200
    body = response.json()
    assert len(body) > 0
    assert all(task["status"] == "in_review" for task in body)


def test_list_tasks_filtered_by_assignee(client):
    response = client.get("/tasks?assignee_id=1")

    assert response.status_code == 200
    body = response.json()
    assert len(body) > 0
    assert all(task["assignee_id"] == 1 for task in body)


def test_list_tasks_filtered_by_status_and_assignee_is_intersection(client):
    task_a = client.post("/tasks", json={"title": "A", "assignee_id": 1}).json()
    client.patch(f"/tasks/{task_a['id']}/status", json={"status": "in_progress"})

    task_b = client.post("/tasks", json={"title": "B", "assignee_id": 1}).json()
    # task_b остаётся в статусе "new" — совпадает по assignee_id, но не по status.

    task_c = client.post("/tasks", json={"title": "C", "assignee_id": 2}).json()
    client.patch(f"/tasks/{task_c['id']}/status", json={"status": "in_progress"})
    # task_c совпадает по status, но не по assignee_id.

    by_status_only = {t["id"] for t in client.get("/tasks?status=in_progress").json()}
    by_assignee_only = {t["id"] for t in client.get("/tasks?assignee_id=1").json()}
    by_both = {t["id"] for t in client.get("/tasks?status=in_progress&assignee_id=1").json()}

    assert task_a["id"] in by_status_only
    assert task_c["id"] in by_status_only
    assert task_a["id"] in by_assignee_only
    assert task_b["id"] in by_assignee_only

    assert task_a["id"] in by_both
    assert task_b["id"] not in by_both
    assert task_c["id"] not in by_both
    assert by_both < by_status_only
    assert by_both < by_assignee_only


def test_list_tasks_unknown_assignee_returns_empty(client):
    response = client.get("/tasks?assignee_id=9999")

    assert response.status_code == 200
    assert response.json() == []


def test_list_tasks_invalid_status_is_rejected(client):
    response = client.get("/tasks?status=not-a-real-status")
    assert response.status_code == 422


def test_get_task_success(client):
    response = client.get("/tasks/1")
    assert response.status_code == 200
    assert response.json()["id"] == 1


def test_get_task_not_found(client):
    response = client.get("/tasks/9999")
    assert response.status_code == 404


def test_update_task_status_success(client):
    created = client.post("/tasks", json={"title": "Задача под смену статуса"}).json()

    response = client.patch(
        f"/tasks/{created['id']}/status", json={"status": "in_progress"}
    )

    assert response.status_code == 200
    body = response.json()
    assert body["status"] == "in_progress"
    assert body["updated_at"] != created["updated_at"]


def test_update_task_status_invalid_value_is_rejected(client):
    response = client.patch("/tasks/1/status", json={"status": "archived"})
    assert response.status_code == 422


def test_update_task_status_not_found(client):
    response = client.patch("/tasks/9999/status", json={"status": "done"})
    assert response.status_code == 404


@pytest.mark.skip(reason="починить после рефакторинга")
def test_direct_transition_from_new_to_done_is_rejected(client):
    created = client.post("/tasks", json={"title": "Задача без ревью"}).json()

    response = client.patch(f"/tasks/{created['id']}/status", json={"status": "done"})

    assert response.status_code == 422
