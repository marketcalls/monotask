"""Aggregate statistics for the dashboard."""

from datetime import date, timedelta

from fastapi import APIRouter
from sqlalchemy import func

from app.deps import CurrentUser, DbSession
from app.models import Todo, TodoPriority, TodoStatus, utcnow
from app.schemas import DayCount, Metrics, PriorityCount, StatusCount

router = APIRouter(prefix="/metrics", tags=["metrics"])


def _current_streak(completed_dates: set[date], today: date) -> int:
    """Count consecutive days ending today (or yesterday) that have a completion."""
    if not completed_dates:
        return 0

    # A day still in progress should not break yesterday's streak.
    cursor = today if today in completed_dates else today - timedelta(days=1)
    if cursor not in completed_dates:
        return 0

    streak = 0
    while cursor in completed_dates:
        streak += 1
        cursor -= timedelta(days=1)
    return streak


@router.get("", response_model=Metrics)
def get_metrics(current_user: CurrentUser, db: DbSession) -> Metrics:
    now = utcnow()
    today = now.date()

    status_rows = (
        db.query(Todo.status, func.count(Todo.id))
        .filter(Todo.owner_id == current_user.id)
        .group_by(Todo.status)
        .all()
    )
    status_counts = {value: 0 for value in (s.value for s in TodoStatus)}
    for value, count in status_rows:
        if value in status_counts:
            status_counts[value] = count

    priority_rows = (
        db.query(Todo.priority, func.count(Todo.id))
        .filter(Todo.owner_id == current_user.id)
        .group_by(Todo.priority)
        .all()
    )
    priority_counts = {value: 0 for value in (p.value for p in TodoPriority)}
    for value, count in priority_rows:
        if value in priority_counts:
            priority_counts[value] = count

    total = sum(status_counts.values())
    completed = status_counts[TodoStatus.COMPLETED.value]

    overdue = (
        db.query(func.count(Todo.id))
        .filter(
            Todo.owner_id == current_user.id,
            Todo.due_date.isnot(None),
            Todo.due_date < now,
            Todo.status != TodoStatus.COMPLETED.value,
        )
        .scalar()
        or 0
    )

    start_of_day = now.replace(hour=0, minute=0, second=0, microsecond=0)
    due_today = (
        db.query(func.count(Todo.id))
        .filter(
            Todo.owner_id == current_user.id,
            Todo.due_date >= start_of_day,
            Todo.due_date < start_of_day + timedelta(days=1),
            Todo.status != TodoStatus.COMPLETED.value,
        )
        .scalar()
        or 0
    )

    # Seven-day activity window, oldest first.
    window_start = start_of_day - timedelta(days=6)
    recent = (
        db.query(Todo.created_at, Todo.completed_at)
        .filter(Todo.owner_id == current_user.id)
        .all()
    )

    created_per_day: dict[date, int] = {}
    completed_per_day: dict[date, int] = {}
    all_completed_dates: set[date] = set()

    for created_at, completed_at in recent:
        if created_at is not None and created_at >= window_start:
            key = created_at.date()
            created_per_day[key] = created_per_day.get(key, 0) + 1
        if completed_at is not None:
            all_completed_dates.add(completed_at.date())
            if completed_at >= window_start:
                key = completed_at.date()
                completed_per_day[key] = completed_per_day.get(key, 0) + 1

    last_7_days = []
    for offset in range(6, -1, -1):
        day = today - timedelta(days=offset)
        last_7_days.append(
            DayCount(
                date=day.isoformat(),
                created=created_per_day.get(day, 0),
                completed=completed_per_day.get(day, 0),
            )
        )

    return Metrics(
        total=total,
        completed=completed,
        pending=status_counts[TodoStatus.PENDING.value],
        inprogress=status_counts[TodoStatus.INPROGRESS.value],
        unattended=status_counts[TodoStatus.UNATTENDED.value],
        overdue=overdue,
        due_today=due_today,
        completion_rate=round(completed / total * 100, 1) if total else 0.0,
        by_status=[StatusCount(status=TodoStatus(k), count=v) for k, v in status_counts.items()],
        by_priority=[PriorityCount(priority=TodoPriority(k), count=v) for k, v in priority_counts.items()],
        last_7_days=last_7_days,
        current_streak_days=_current_streak(all_completed_dates, today),
    )
