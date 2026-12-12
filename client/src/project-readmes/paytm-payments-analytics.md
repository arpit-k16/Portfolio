# Paytm Payments Analytics

An end-to-end analytics case study for a digital payments platform, covering payment performance, user retention, service revenue, and geographic growth from January to June 2024. Python generates and cleans the data, SQL answers 16 business questions, and Power BI presents the findings in a six-page dashboard.

This independent portfolio project uses synthetic data modeled on Paytm-style services. All results are illustrative.

![Power BI executive overview showing transaction and revenue trends, payment method mix, and user retention](deliverables/screenshots/1_overview.jpg)

[Download the Power BI dashboard and video walkthrough](https://github.com/arpit-k16/paytm-payments-analytics/releases/latest) · [Explore the SQL queries](sql/02_analysis_queries.sql) · [View exploratory charts](reports/eda)

## Results at a glance

| Registered users | Successful payments | Payment success rate | Gross merchandise value | Commission revenue |
| ---: | ---: | ---: | ---: | ---: |
| 112,700 | 1.65M | 95.2% | ₹275.0 crore | ₹3.17 crore |

- Monthly active users rose from 43,431 in January to 74,266 in June. Tier 2 and Tier 3 cities grew 92% and 100% respectively, compared with 52% in Tier 1. [Monthly active users](sql/results/Q04_monthly_active_users.csv) · [City-tier growth](sql/results/Q10_city_tier_growth.csv)
- UPI accounted for 65% of payment attempts. Net Banking and Card had the highest unsuccessful rates at 9.3% and 7.3%, making those two methods candidates for a checkout review. [Payment method performance](sql/results/Q02_payment_method_performance.csv) · [Failure analysis](sql/results/Q13_failure_analysis.csv)
- Financial Services and Travel contributed 47% of commission revenue from just over 6% of successful transactions. [Revenue by category](sql/results/Q07_revenue_by_category.csv)
- Month-over-month retention rose from 81.3% to 85.1%. The top user decile accounted for 38% of GMV. [Monthly retention](sql/results/Q08_mom_retention.csv) · [GMV concentration](sql/results/Q14_top_users_contribution.csv)

## Explore the dashboard

| Page | What to look for |
| --- | --- |
| [Executive Overview](deliverables/screenshots/1_overview.jpg) | Transaction volume, GMV, revenue, and active-user trends |
| [Users & Retention](deliverables/screenshots/2_users.jpg) | New and returning users, signup cohorts, and spend segments |
| [Transactions & Payments](deliverables/screenshots/3_transactions.jpg) | Payment method mix, failure rates, and peak transaction times |
| [Services & Revenue](deliverables/screenshots/4_services.jpg) | Service volume, commission revenue, and take rates |
| [Geography](deliverables/screenshots/5_geography.jpg) | Top cities, state performance, and growth by city tier |
| [Insights & Recommendations](deliverables/screenshots/6_insights.jpg) | Findings and proposed actions for the simulated business |

## Reproduce the analysis

From the repository root, run the following with Python 3.10 or newer. An activated virtual environment is optional.

```bash
python -m pip install -r requirements.txt
python python/01_generate_data.py
python python/02_clean_and_eda.py
python python/03_run_sql.py
```

The pipeline generates raw and cleaned CSVs and a local SQLite database under `data/`. It also writes the [data quality log](reports/data_quality_log.csv), [KPI summary](reports/kpi_summary.csv), [monthly KPIs](reports/kpi_monthly.csv), [EDA charts](reports/eda), and [SQL results](sql/results). The generator uses seed `42`. The SQL runner translates the MySQL-style date functions for SQLite and needs no database server.

To explore the dashboard with its imported data, open the `.pbix` from the release in Power BI Desktop on Windows. To edit or refresh the source project with locally generated data:

1. Open [Paytm_Analytics.pbip](powerbi/Paytm_Analytics.pbip) in Power BI Desktop after running the pipeline.
2. Go to **Transform data → Manage parameters** and set `DataFolder` to the absolute path to `data\clean\`, including the trailing backslash.
3. Apply the changes and refresh the report.

The [dashboard builder](python/04_build_powerbi.py) regenerates the Power BI project files and is optional for reproducing the analysis. [Microsoft’s Power BI project guide](https://learn.microsoft.com/en-us/power-bi/developer/projects/projects-overview)

## Data model and definitions

| Table | Rows | Grain |
| --- | ---: | --- |
| `fact_transactions` | 1,730,640 | One payment attempt |
| `dim_users` | 112,700 | One registered user with demographic and activity segments |
| `dim_services` | 52 | One service with category and commission rate |
| `dim_date` | 182 | One day in the reporting period |
| `cohort_retention` | 21 | One signup cohort and month-since-signup pair |

**GMV** sums successful payment amounts. **Commission revenue** is the successful amount multiplied by the service commission rate. **Take rate** divides commission revenue by GMV. A **monthly active user** made at least one successful payment in the month. **Month-over-month retention** measures the share of those users who also made a successful payment in the following month.

## Repository guide

| Location | Contents |
| --- | --- |
| [`python/`](python) | Data generation, cleaning, EDA, SQL execution, and Power BI builder |
| [`sql/`](sql) | MySQL schema, 16 analytical queries, and result CSVs |
| [`powerbi/`](powerbi) | Editable report and semantic model, including Power Query and DAX |
| [`reports/`](reports) | KPI exports, data quality checks, and exploratory charts |
| [`deliverables/screenshots/`](deliverables/screenshots) | Static previews of all six dashboard pages |
