
import dj_database_url
from decouple import config

from .settings import *

LOCAL_DATABASE = dj_database_url.config(
    default=config("LOCAL_DATABASE_URL"),
    conn_max_age=0,
    ssl_require=False,
)

# Prevent automated tests from connecting to remote databases.
if LOCAL_DATABASE["HOST"] not in ("localhost", "127.0.0.1"):
    raise RuntimeError(
        "Tests must use a local PostgreSQL database."
    )

if LOCAL_DATABASE["NAME"] != "evalguard_db":
    raise RuntimeError(
        "Tests must use the evalguard_db development database."
    )

DATABASES = {
    "default": LOCAL_DATABASE,
}
