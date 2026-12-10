from fpdf import FPDF
from io import BytesIO
from datetime import datetime
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.models.news_article import NewsArticle
from app.models.news_source import NewsSource
from app.models.user import User
from app.models.user_interaction import UserInteraction


class ActPDF(FPDF):
    def __init__(self):
        super().__init__()
        # Регистрируем ТОЛЬКО те стили, которые реально используем
        self.add_font("Arial", "", r"C:\Windows\Fonts\arial.ttf")
        self.add_font("Arial", "B", r"C:\Windows\Fonts\arialbd.ttf")

    def header(self):
        self.set_font("Arial", "B", 14)
        self.set_text_color(31, 78, 121)
        self.cell(0, 10, "АКТ МОДЕРАЦИИ СТАТЬИ", new_x="LMARGIN", new_y="NEXT", align="C")
        self.set_draw_color(31, 78, 121)
        self.line(10, self.get_y(), 200, self.get_y())
        self.ln(4)

    def footer(self):
        self.set_y(-15)
        self.set_font("Arial", "", 8)          # было "I" → стало ""
        self.set_text_color(128, 128, 128)
        self.cell(0, 10, f"Страница {self.page_no()}", align="C")

    def row(self, label: str, value: str):
        self.set_font("Arial", "", 10)
        self.set_text_color(0, 0, 0)
        self.cell(60, 6, label)
        self.set_font("Arial", "B", 10)
        self.cell(0, 6, str(value), new_x="LMARGIN", new_y="NEXT")


class DocumentService:
    def __init__(self, db: Session):
        self.db = db

    def generate_moderation_act_pdf(self, article_id) -> BytesIO:
        article = self.db.query(NewsArticle).filter(NewsArticle.id == article_id).first()
        if not article:
            raise ValueError(f"Article {article_id} not found")

        source = self.db.query(NewsSource).filter(NewsSource.id == article.source_id).first()
        moderator = None
        if article.blocked_by:
            moderator = self.db.query(User).filter(User.id == article.blocked_by).first()
        interactions = self.db.query(func.count(UserInteraction.id)).filter(
            UserInteraction.article_id == article.id
        ).scalar() or 0

        pdf = ActPDF()
        pdf.add_page()

        pdf.set_font("Arial", "", 9)            # было "I" → стало ""
        pdf.set_text_color(128, 128, 128)
        pdf.cell(0, 5, f"Дата формирования: {datetime.now().strftime('%d.%m.%Y %H:%M')}",
                 new_x="LMARGIN", new_y="NEXT")
        pdf.ln(4)

        pdf.row("ID статьи:", str(article.id))
        pdf.row("Заголовок:", (article.title or "")[:80])
        pdf.row("Категория:", article.category or "—")
        pdf.row("Источник:", source.name if source else "—")
        pdf.row("Опубликована:", article.published_at.strftime("%d.%m.%Y") if article.published_at else "—")
        pdf.ln(3)

        pdf.row("Статус:", "ЗАБЛОКИРОВАНА" if article.is_blocked else "Активна")
        pdf.row("Модератор:", moderator.username if moderator else "—")
        pdf.row("Дата блокировки:", article.blocked_at.strftime("%d.%m.%Y %H:%M") if article.blocked_at else "—")
        pdf.row("Взаимодействий:", str(interactions))
        pdf.ln(8)

        pdf.set_font("Arial", "", 9)            # было "I" → стало ""
        pdf.set_text_color(128, 128, 128)
        pdf.cell(0, 5, "Документ сформирован системой NewsFlow AI.", align="C")

        output = BytesIO()
        output.write(pdf.output())
        output.seek(0)
        return output