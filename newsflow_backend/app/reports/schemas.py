from pydantic import BaseModel

class KPISummary(BaseModel):
    total_users: int
    total_articles: int
    active_sources: int
    interactions_period: int
    avg_interest_weight: float
    blocked_articles: int
    period: str