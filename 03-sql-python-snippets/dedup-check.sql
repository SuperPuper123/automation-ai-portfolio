-- 1. Поиск дублей контрагентов по составному ключу (ИНН + КПП)
SELECT
    inn,
    kpp,
    COUNT(*) AS records_count
FROM counterparties
GROUP BY inn, kpp
HAVING COUNT(*) > 1;

-- 2. Поиск проводок с незаполненными обязательными аналитиками
SELECT
    doc_id,
    doc_date,
    account_dt,
    account_kt,
    amount
FROM postings
WHERE cfo_code IS NULL
   OR TRIM(cfo_code) = ''
   OR cost_item_code IS NULL
   OR TRIM(cost_item_code) = '';

-- 3. Сверка контрольных сумм по счёту за период
SELECT
    period_month,
    account_dt,
    ROUND(SUM(amount), 2) AS total_amount,
    COUNT(*) AS rows_count
FROM postings
WHERE period_month = '2026-10-01'
GROUP BY period_month, account_dt
ORDER BY account_dt;
