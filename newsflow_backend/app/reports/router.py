from typing import Optional
from fastapi import APIRouter, Depends, Query, HTTPException
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from datetime import datetime

from app.database import get_db
from .services.dashboard_service import DashboardService
from .services.analytics_service import AnalyticsService
from .services.document_service import DocumentService
from .generators.csv_generator import CSVGenerator
from .generators.excel_generator import ExcelGenerator
from .generators.pdf_generator import PDFGenerator

router = APIRouter(prefix='/reports', tags=['reports'])


# === KPI ===
@router.get('/dashboard/kpi')
def get_kpi(
    period: str = Query('month', pattern='^(week|month|year)$'),
    db: Session = Depends(get_db)
):
    return DashboardService(db).get_kpi_summary(period)


# === Аналитика (JSON) ===
@router.get('/analytics/articles-by-category')
def articles_by_category(
    date_from: Optional[str] = Query(None, description="Начальная дата (YYYY-MM-DD)"),
    date_to: Optional[str] = Query(None, description="Конечная дата (YYYY-MM-DD)"),
    db: Session = Depends(get_db)
):
    service = AnalyticsService(db)
    return service.articles_by_category(date_from, date_to)


@router.get('/analytics/interactions-by-action')
def interactions_by_action(db: Session = Depends(get_db)):
    return AnalyticsService(db).interactions_by_action()


@router.get('/analytics/users-by-role')
def users_by_role(db: Session = Depends(get_db)):
    return AnalyticsService(db).users_by_role()


@router.get('/analytics/top-sources')
def top_sources(
    limit: int = Query(10, ge=1, le=50),
    date_from: Optional[str] = Query(None),
    date_to: Optional[str] = Query(None),
    db: Session = Depends(get_db)
):
    service = AnalyticsService(db)
    return service.top_sources(limit, date_from, date_to)


@router.get('/analytics/activity-by-date')
def activity_by_date(
    period: str = Query('month', pattern='^(week|month|year)$'),
    db: Session = Depends(get_db)
):
    return AnalyticsService(db).activity_by_date(period)


# === Экспорт CSV ===
@router.get('/export/articles-by-category/csv')
def export_category_csv(
    date_from: Optional[str] = Query(None),
    date_to: Optional[str] = Query(None),
    db: Session = Depends(get_db)
):
    data = AnalyticsService(db).articles_by_category(date_from, date_to)
    csv_content = CSVGenerator.generate(data, ['category', 'count'])
    return StreamingResponse(
        iter([csv_content]),
        media_type='text/csv; charset=utf-8',
        headers={'Content-Disposition': 'attachment; filename=articles_by_category.csv'}
    )


@router.get('/export/top-sources/csv')
def export_sources_csv(
    date_from: Optional[str] = Query(None),
    date_to: Optional[str] = Query(None),
    db: Session = Depends(get_db)
):
    data = AnalyticsService(db).top_sources(date_from=date_from, date_to=date_to)
    csv_content = CSVGenerator.generate(data, ['source', 'article_count'])
    return StreamingResponse(
        iter([csv_content]),
        media_type='text/csv; charset=utf-8',
        headers={'Content-Disposition': 'attachment; filename=top_sources.csv'}
    )


# === Экспорт Excel ===
@router.get('/export/articles-by-category/excel')
def export_category_excel(
    date_from: Optional[str] = Query(None),
    date_to: Optional[str] = Query(None),
    db: Session = Depends(get_db)
):
    data = AnalyticsService(db).articles_by_category(date_from, date_to)
    excel_file = ExcelGenerator.generate(data, ['category', 'count'], 'Categories')
    return StreamingResponse(
        iter([excel_file.getvalue()]),
        media_type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        headers={'Content-Disposition': 'attachment; filename=articles_by_category.xlsx'}
    )


@router.get('/export/top-sources/excel')
def export_sources_excel(
    date_from: Optional[str] = Query(None),
    date_to: Optional[str] = Query(None),
    db: Session = Depends(get_db)
):
    data = AnalyticsService(db).top_sources(date_from=date_from, date_to=date_to)
    excel_file = ExcelGenerator.generate(data, ['source', 'article_count'], 'Sources')
    return StreamingResponse(
        iter([excel_file.getvalue()]),
        media_type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        headers={'Content-Disposition': 'attachment; filename=top_sources.xlsx'}
    )


# === PDF: полный отчёт ===
@router.get('/export/full-report/pdf')
def export_full_report_pdf(db: Session = Depends(get_db)):
    dashboard = DashboardService(db)
    analytics = AnalyticsService(db)
    context = {
        'generated_at': datetime.utcnow().strftime('%d.%m.%Y %H:%M'),
        'kpi': dashboard.get_kpi_summary('month'),
        'categories': analytics.articles_by_category(),
        'top_sources': analytics.top_sources(10),
    }
    try:
        pdf_file = PDFGenerator().generate_full_report(context)
        return StreamingResponse(
            iter([pdf_file.getvalue()]),
            media_type='application/pdf',
            headers={'Content-Disposition': 'attachment; filename=newsflow_report.pdf'}
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f'PDF generation failed: {str(e)}')


# === PDF: акт модерации статьи ===
@router.get('/documents/article/{article_id}/pdf')
def generate_moderation_act_pdf(article_id: str, db: Session = Depends(get_db)):
    service = DocumentService(db)
    try:
        pdf_file = service.generate_moderation_act_pdf(article_id)
        return StreamingResponse(
            iter([pdf_file.getvalue()]),
            media_type='application/pdf',
            headers={'Content-Disposition': f'attachment; filename=moderation_act_{article_id}.pdf'}
        )
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f'PDF generation failed: {str(e)}')