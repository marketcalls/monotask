"""CRUD endpoints for the signed-in user's todos."""

from fastapi import APIRouter, HTTPException, Query, status
from sqlalchemy import or_

from app.deps import CurrentUser, DbSession
from app.models import Todo, TodoPriority, TodoStatus, to_naive_utc, utcnow
from app.schemas import TodoCreate, TodoOut, TodoUpdate

router = APIRouter(prefix="/todos", tags=["todos"])

SORT_FIELDS = {
    "created_at": Todo.created_at,
    "updated_at": Todo.updated_at,
    "due_date": Todo.due_date,
    "title": Todo.title,
}


def _get_owned_todo(todo_id: int, user_id: int, db) -> Todo:
    todo = db.get(Todo, todo_id)
    if todo is None or todo.owner_id != user_id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Todo not found")
    return todo


@router.get("", response_model=list[TodoOut])
def list_todos(
    current_user: CurrentUser,
    db: DbSession,
    status_filter: TodoStatus | None = Query(default=None, alias="status"),
    priority: TodoPriority | None = None,
    search: str | None = None,
    sort_by: str = Query(default="created_at"),
    order: str = Query(default="desc", pattern="^(asc|desc)$"),
) -> list[Todo]:
    query = db.query(Todo).filter(Todo.owner_id == current_user.id)

    if status_filter is not None:
        query = query.filter(Todo.status == status_filter.value)

    if priority is not None:
        query = query.filter(Todo.priority == priority.value)

    if search:
        pattern = f"%{search.strip()}%"
        query = query.filter(or_(Todo.title.ilike(pattern), Todo.description.ilike(pattern)))

    column = SORT_FIELDS.get(sort_by, Todo.created_at)
    query = query.order_by(column.asc() if order == "asc" else column.desc())

    return query.all()


@router.post("", response_model=TodoOut, status_code=status.HTTP_201_CREATED)
def create_todo(payload: TodoCreate, current_user: CurrentUser, db: DbSession) -> Todo:
    todo = Todo(
        title=payload.title.strip(),
        description=(payload.description or "").strip() or None,
        status=payload.status.value,
        priority=payload.priority.value,
        due_date=to_naive_utc(payload.due_date),
        owner_id=current_user.id,
    )
    if todo.status == TodoStatus.COMPLETED.value:
        todo.completed_at = utcnow()

    db.add(todo)
    db.commit()
    db.refresh(todo)
    return todo


@router.get("/{todo_id}", response_model=TodoOut)
def get_todo(todo_id: int, current_user: CurrentUser, db: DbSession) -> Todo:
    return _get_owned_todo(todo_id, current_user.id, db)


@router.patch("/{todo_id}", response_model=TodoOut)
def update_todo(todo_id: int, payload: TodoUpdate, current_user: CurrentUser, db: DbSession) -> Todo:
    todo = _get_owned_todo(todo_id, current_user.id, db)
    data = payload.model_dump(exclude_unset=True)

    if "title" in data and data["title"] is not None:
        todo.title = data["title"].strip()

    if "description" in data:
        description = (data["description"] or "").strip()
        todo.description = description or None

    if "priority" in data and data["priority"] is not None:
        todo.priority = data["priority"].value

    if "due_date" in data:
        todo.due_date = to_naive_utc(data["due_date"])

    if "status" in data and data["status"] is not None:
        new_status = data["status"].value
        if new_status == TodoStatus.COMPLETED.value and todo.status != TodoStatus.COMPLETED.value:
            todo.completed_at = utcnow()
        elif new_status != TodoStatus.COMPLETED.value:
            todo.completed_at = None
        todo.status = new_status

    db.commit()
    db.refresh(todo)
    return todo


@router.delete("/{todo_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_todo(todo_id: int, current_user: CurrentUser, db: DbSession) -> None:
    todo = _get_owned_todo(todo_id, current_user.id, db)
    db.delete(todo)
    db.commit()
