import os

from databricks.sdk import WorkspaceClient
from fastapi import Header, HTTPException
from typing import Annotated


def get_obo_ws(
    token: Annotated[str | None, Header(alias="X-Forwarded-Access-Token")] = None,
) -> WorkspaceClient:
    """
    Returns a Databricks Workspace client with authentication behalf of user.
    If the request contains an X-Forwarded-Access-Token header, on behalf of user authentication is used.

    Example usage:
    @api.get("/items/")
    async def read_items(obo_ws: Annotated[WorkspaceClient, Depends(get_obo_ws)]):
        # do something with the obo_ws
        ...
    """

    if token:
        return WorkspaceClient(
            token=token, auth_type="pat"
        )  # set pat explicitly to avoid issues with SP client

    # Local development fallback: when no OBO header is present (e.g. running
    # `apx dev start --no-obo` against a workspace with PATs disabled), fall back
    # to the local CLI credentials resolved from DATABRICKS_CONFIG_PROFILE. Gated
    # behind an explicit opt-in so this can never silently bypass OBO in prod.
    if os.environ.get("DBSQL_MONITOR_LOCAL_AUTH") == "1":
        return WorkspaceClient()

    raise HTTPException(
        status_code=401,
        detail="OBO token is not provided in the header X-Forwarded-Access-Token",
    )
