import csv
from io import StringIO
from typing import List, Dict, Optional


class CSVGenerator:
    @staticmethod
    def generate(data: List[Dict], headers: List[str]) -> str:
        output = StringIO()
        output.write('\ufeff')
        writer = csv.DictWriter(output, fieldnames=headers)
        writer.writeheader()
        for row in data:
            writer.writerow(row)
        return output.getvalue()