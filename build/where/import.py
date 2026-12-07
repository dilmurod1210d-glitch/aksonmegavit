# Дорихоналар рўйхатини Excel шаблондан where.json га ўтказади.
# Ишлатиш:  python build/where/import.py "D:/aksonmegavit.uz/dorixonalar.xlsx"
# Шаблон устунлари: Вилоят | Туман / шаҳар | Дорихона номи | Манзил | Мўлжал | Телефон | Иш вақти | Маҳсулотлар
import json
import sys
from pathlib import Path

import openpyxl

ROOT = Path(__file__).resolve().parents[2]
FIELDS = ['region', 'district', 'name', 'address', 'landmark', 'phone', 'hours', 'products']
EXAMPLE_MARK = 'мисол'


def cell(v):
    return '' if v is None else str(v).strip()


def read_rows(xlsx):
    ws = openpyxl.load_workbook(xlsx, data_only=True)['Дорихоналар']
    out = []
    for row in ws.iter_rows(min_row=2, values_only=True):
        rec = dict(zip(FIELDS, (cell(v) for v in row[:len(FIELDS)])))
        if not rec.get('name') or EXAMPLE_MARK in rec['name'].lower():
            continue
        rec['products'] = [p.strip() for p in rec.get('products', '').replace(';', ',').split(',') if p.strip()]
        if not rec['products']:
            print(f"Огоҳлантириш: «{rec['name']}» — маҳсулотлар ёзилмаган, ўтказиб юборилди")
            continue
        out.append({k: v for k, v in rec.items() if v})
    return out


def main():
    if len(sys.argv) != 2:
        sys.exit('Ишлатиш: python build/where/import.py <файл.xlsx>')
    rows = read_rows(sys.argv[1])
    (ROOT / 'where.json').write_text(json.dumps(rows, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(f'where.json: {len(rows)} та дорихона')


if __name__ == '__main__':
    main()
