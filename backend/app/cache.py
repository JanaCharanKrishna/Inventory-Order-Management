import json
from functools import lru_cache
from typing import Any

from redis import Redis, RedisError

from app.config import get_settings


@lru_cache
def get_redis_client() -> Redis | None:
    settings = get_settings()
    if not settings.redis_url:
        return None
    try:
        return Redis.from_url(settings.redis_url, decode_responses=True)
    except (RedisError, ValueError):
        return None


def cache_get_json(key: str) -> dict[str, Any] | None:
    client = get_redis_client()
    if client is None:
        return None
    try:
        cached = client.get(key)
    except RedisError:
        return None
    if not cached:
        return None
    try:
        return json.loads(cached)
    except ValueError:
        return None


def cache_set_json(key: str, value: dict[str, Any], ttl_seconds: int) -> None:
    client = get_redis_client()
    if client is None:
        return
    try:
        client.setex(key, ttl_seconds, json.dumps(value))
    except RedisError:
        return


def invalidate_dashboard_cache() -> None:
    client = get_redis_client()
    if client is None:
        return
    try:
        keys = list(client.scan_iter("dashboard:summary:*"))
        if keys:
            client.delete(*keys)
    except RedisError:
        return
