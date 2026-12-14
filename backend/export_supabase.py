"""Export the local SQLite database (rythu_mitra.db) to a Supabase-ready PostgreSQL SQL file."""
import json
import sqlite3
from pathlib import Path

from sqlalchemy.dialects import postgresql
from sqlalchemy.schema import CreateIndex, CreateTable

import models  # noqa: F401
from database import BASE_DIR, Base

DB_PATH = BASE_DIR / "rythu_mitra.db"
OUT_SQL = BASE_DIR / "supabase_export.sql"


def pg_literal(val, col_type_str: str) -> str:
    if val is None:
        return "NULL"
    t = col_type_str.upper()
    if "BOOL" in t:
        return "TRUE" if bool(val) else "FALSE"
    if "JSON" in t:
        # Ensure valid JSON string literal cast to json
        if isinstance(val, str):
            parsed = json.loads(val)
        else:
            parsed = val
        dumped = json.dumps(parsed, ensure_ascii=False).replace("'", "''")
        return f"'{dumped}'::jsonb"
    if isinstance(val, (int, float)):
        return str(val)
    text = str(val).replace("'", "''")
    return f"'{text}'"


def main():
    if not DB_PATH.exists():
        raise FileNotFoundError(f"Database not found at {DB_PATH}")

    pg_dialect = postgresql.dialect()
    lines = [
        "-- Rythu Mitra Platform - Supabase (PostgreSQL) Schema & Data Export",
        "-- Paste and run this entire script in the Supabase SQL Editor.",
        "BEGIN;",
        "",
    ]

    # 1. Schema DDL in topological table order
    for table in Base.metadata.sorted_tables:
        ddl = str(CreateTable(table).compile(dialect=pg_dialect)).strip()
        ddl = ddl.replace("CREATE TABLE ", "CREATE TABLE IF NOT EXISTS ", 1)
        # Use JSONB for JSON columns in PostgreSQL
        ddl = ddl.replace(" JSON", " JSONB")
        lines.append(ddl + ";")
        for idx in table.indexes:
            idx_sql = str(CreateIndex(idx).compile(dialect=pg_dialect)).strip()
            idx_sql = idx_sql.replace("CREATE INDEX ", "CREATE INDEX IF NOT EXISTS ", 1)
            idx_sql = idx_sql.replace("CREATE UNIQUE INDEX ", "CREATE UNIQUE INDEX IF NOT EXISTS ", 1)
            lines.append(idx_sql + ";")
        lines.append("")

    # 2. Data INSERT statements from rythu_mitra.db
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    cur = conn.cursor()

    summary = []
    for table in Base.metadata.sorted_tables:
        rows = cur.execute(f'SELECT * FROM "{table.name}"').fetchall()
        summary.append((table.name, len(rows)))
        if not rows:
            continue

        col_types = {c.name: str(c.type) for c in table.columns}
        col_names = [c.name for c in table.columns]
        col_list = ", ".join(f'"{c}"' for c in col_names)

        lines.append(f"-- Data for {table.name} ({len(rows)} rows)")
        for row in rows:
            vals = [pg_literal(row[c], col_types[c]) for c in col_names]
            pk_cols = [c.name for c in table.primary_key.columns]
            conflict_target = ", ".join(f'"{c}"' for c in pk_cols)
            lines.append(
                f'INSERT INTO "{table.name}" ({col_list}) VALUES ({", ".join(vals)}) '
                f"ON CONFLICT ({conflict_target}) DO NOTHING;"
            )

        # Reset Postgres sequence for integer primary keys
        if len(table.primary_key.columns) == 1:
            pk = list(table.primary_key.columns)[0]
            if "INT" in str(pk.type).upper():
                lines.append(
                    f"SELECT setval(pg_get_serial_sequence('\"{table.name}\"', '{pk.name}'), "
                    f"COALESCE((SELECT MAX(\"{pk.name}\") FROM \"{table.name}\"), 1), true);"
                )
        lines.append("")

    lines.append("COMMIT;")
    conn.close()

    OUT_SQL.write_text("\n".join(lines), encoding="utf-8")
    print(f"Exported {OUT_SQL} ({OUT_SQL.stat().st_size} bytes)")
    for name, count in summary:
        print(f"  {name}: {count} rows")


if __name__ == "__main__":
    main()
