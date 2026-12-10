import xlsxwriter
from io import BytesIO
from typing import List, Dict, Optional


class ExcelGenerator:
    @staticmethod
    def generate(data: List[Dict], headers: List[str], sheet_name: str = 'Отчёт') -> BytesIO:
        output = BytesIO()
        workbook = xlsxwriter.Workbook(output, {'in_memory': True})
        worksheet = workbook.add_worksheet(sheet_name)

        header_format = workbook.add_format({
            'bold': True,
            'bg_color': '#1F4E79',
            'font_color': 'white',
            'border': 1,
            'align': 'center',
        })
        cell_format = workbook.add_format({'border': 1})

        for col, header in enumerate(headers):
            worksheet.write(0, col, header, header_format)

        for row_idx, row_data in enumerate(data, start=1):
            for col_idx, header in enumerate(headers):
                value = row_data.get(header, '')
                worksheet.write(row_idx, col_idx, value, cell_format)

        for col_idx, header in enumerate(headers):
            max_len = max(
                len(str(header)),
                max((len(str(row.get(header, ''))) for row in data), default=0)
            )
            worksheet.set_column(col_idx, col_idx, max_len + 2)

        workbook.close()
        output.seek(0)
        return output