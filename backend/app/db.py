from contextlib import contextmanager
from psycopg.rows import dict_row
from psycopg_pool import ConnectionPool
from .config import settings

pool = ConnectionPool(
    conninfo=settings.database_url,
    min_size=1,
    max_size=10,
    max_lifetime=300,
    max_idle=120,
    check=ConnectionPool.check_connection,
    kwargs={"row_factory": dict_row},
    open=False,
)


@contextmanager
def get_conn():
    with pool.connection() as conn:
        yield conn
