from fpdf import FPDF
from io import BytesIO
from typing import Dict, Any
from datetime import datetime


class NewsFlowPDF(FPDF):
    def header(self):
        self.set_font('Arial', 'B', 14)
        self.set_text_color(31, 78, 121)
        self.cell(0, 10, 'NewsFlow AI - Otchet', new_x="LMARGIN", new_y="NEXT", align='C')
        self.ln(2)
        self.set_draw_color(31, 78, 121)
        self.line(10, self.get_y(), 200, self.get_y())
        self.ln(5)

    def footer(self):
        self.set_y(-15)
        self.set_font('Arial', 'I', 8)
        self.set_text_color(128, 128, 128)
        self.cell(0, 10, f'Str. {self.page_no()}/{{nb}}', align='C')

    def section_title(self, title):
        self.set_font('Arial', 'B', 12)
        self.set_text_color(31, 78, 121)
        self.cell(0, 8, title, new_x="LMARGIN", new_y="NEXT")
        self.ln(2)

    def kpi_row(self, label, value):
        self.set_font('Arial', '', 10)
        self.set_text_color(0, 0, 0)
        self.cell(100, 6, label)
        self.set_font('Arial', 'B', 10)
        self.cell(0, 6, str(value), new_x="LMARGIN", new_y="NEXT")


class PDFGenerator:
    def generate_full_report(self, context: Dict[str, Any]) -> BytesIO:
        pdf = NewsFlowPDF()
        pdf.alias_nb_pages()
        pdf.add_page()

        pdf.set_font('Arial', 'I', 9)
        pdf.set_text_color(128, 128, 128)
        pdf.cell(0, 5, f"Generated: {context.get('generated_at', datetime.now().strftime('%d.%m.%Y %H:%M'))}", new_x="LMARGIN", new_y="NEXT")
        pdf.ln(5)

        kpi = context.get('kpi', {})
        pdf.section_title('1. KPI Summary')
        pdf.kpi_row('Total users:', kpi.get('total_users', 0))
        pdf.kpi_row('Total articles:', kpi.get('total_articles', 0))
        pdf.kpi_row('Active sources:', kpi.get('active_sources', 0))
        pdf.kpi_row('Interactions (period):', kpi.get('interactions_period', 0))
        pdf.kpi_row('Avg interest weight:', kpi.get('avg_interest_weight', 0))
        pdf.kpi_row('Blocked articles:', kpi.get('blocked_articles', 0))
        pdf.ln(5)

        categories = context.get('categories', [])
        pdf.section_title('2. Articles by Category')
        if categories:
            pdf.set_font('Arial', 'B', 10)
            pdf.set_fill_color(31, 78, 121)
            pdf.set_text_color(255, 255, 255)
            pdf.cell(120, 7, 'Category', border=1, fill=True)
            pdf.cell(0, 7, 'Count', border=1, fill=True, new_x="LMARGIN", new_y="NEXT")
            pdf.set_text_color(0, 0, 0)
            for item in categories:
                pdf.set_font('Arial', '', 10)
                pdf.cell(120, 6, str(item.get('category', '')), border=1)
                pdf.cell(0, 6, str(item.get('count', 0)), border=1, new_x="LMARGIN", new_y="NEXT")
        pdf.ln(5)

        top_sources = context.get('top_sources', [])
        pdf.section_title('3. Top Sources')
        if top_sources:
            pdf.set_font('Arial', 'B', 10)
            pdf.set_fill_color(31, 78, 121)
            pdf.set_text_color(255, 255, 255)
            pdf.cell(120, 7, 'Source', border=1, fill=True)
            pdf.cell(0, 7, 'Articles', border=1, fill=True, new_x="LMARGIN", new_y="NEXT")
            pdf.set_text_color(0, 0, 0)
            for item in top_sources:
                pdf.set_font('Arial', '', 10)
                pdf.cell(120, 6, str(item.get('source', '')), border=1)
                pdf.cell(0, 6, str(item.get('article_count', 0)), border=1, new_x="LMARGIN", new_y="NEXT")

        pdf.ln(10)
        output = BytesIO()
        output.write(pdf.output())
        output.seek(0)
        return output