# app/utils.py
from datetime import datetime, date, time
from app.exceptions import BusinessValidationError

def parse_from_date(value: str, field_name: str) -> datetime:
    """Парсит 'YYYY-MM-DD' в datetime (начало дня: 00:00:00)"""
    try:
        return datetime.combine(date.fromisoformat(value), time.min)
    except ValueError:
        raise BusinessValidationError(field_name, f"Invalid date format: {value}. Expected YYYY-MM-DD")

def parse_to_date(value: str, field_name: str) -> datetime:
    """Парсит 'YYYY-MM-DD' в datetime (конец дня: 23:59:59)"""
    try:
        return datetime.combine(date.fromisoformat(value), time.max)
    except ValueError:
        raise BusinessValidationError(field_name, f"Invalid date format: {value}. Expected YYYY-MM-DD")