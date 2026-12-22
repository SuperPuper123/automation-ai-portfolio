import pandas as pd

# Обезличенный пример первичной инспекции книги Excel перед сверкой
file_path = "sample_reconciliation.xlsx"
sheets = ["Выписка Банк А", "Выписка Банк Б", "Первичка", "Справочник"]

for sheet_name in sheets:
    df = pd.read_excel(file_path, sheet_name=sheet_name)
    print(f"\n=== {sheet_name} (строк: {len(df)}, колонок: {len(df.columns)}) ===")
    print("Колонки:", list(df.columns))
    print("Пропуски по колонкам:")
    print(df.isna().sum())
    print("Первые 3 строки:")
    print(df.head(3).to_string())
