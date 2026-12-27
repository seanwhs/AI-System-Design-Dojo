"""Policy routing, stable canary buckets and strict output validation. Standard library only."""
import hashlib, json

def bucket(tenant, flag):
    digest = hashlib.sha256(json.dumps([flag, tenant]).encode()).digest()
    return int.from_bytes(digest[:4], "big") % 100

def route(tenant, config):
    """Returns providers in order. Tenant restrictions also apply to fallbacks."""
    canary = bucket(tenant, "canary") < config["canary_percent"]
    order = ([config["canary"]] if canary else []) + config["stable"]
    banned = config["banned"].get(tenant, set())
    return [p for p in order if p not in banned]

def parse_intent(raw):
    try:
        value = json.loads(raw)
    except ValueError:
        return None
    if not isinstance(value, dict) or set(value) != {"intent"}:
        return None
    return value["intent"] if value["intent"] in ("billing", "technical", "human") else None

if __name__ == "__main__":
    cfg = {"canary": "new", "stable": ["a", "b"], "canary_percent": 0, "banned": {"t1": {"a", "new"}}}
    assert route("t1", cfg) == ["b"]
    assert route("t2", cfg) == ["a", "b"]
    assert route("t2", {**cfg, "canary_percent": 100}) == ["new", "a", "b"]
    assert route("t1", {**cfg, "canary_percent": 100}) == ["b"]
    assert parse_intent('{"intent":"billing"}') == "billing"
    assert parse_intent('{"intent":"billing","refund":true}') is None
    assert parse_intent("[1]") is None
    print("ok")
