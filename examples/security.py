"""Controls for injection and tenancy, with the attacks as tests. Standard library only."""
from urllib.parse import urlsplit
import hashlib, json

def authorize(tenant, scopes, tool, resource_tenant, write, tainted):
    if resource_tenant != tenant or tool not in scopes:
        return "deny"
    return "approve" if write and tainted else "allow"

def safe_url(url, hosts):
    try:
        u = urlsplit(url)
        return u.scheme == "https" and u.username is None and u.password is None and u.hostname in hosts
    except ValueError:
        return False

def cache_key(tenant, user_scopes, question, index_version):
    raw = json.dumps([tenant, sorted(user_scopes), question, index_version])
    return hashlib.sha256(raw.encode()).hexdigest()

if __name__ == "__main__":
    # Injected document asks for a write: it needs a person.
    assert authorize("a", {"email.send"}, "email.send", "a", True, True) == "approve"
    # Model names another tenant: refused.
    assert authorize("a", {"doc.read"}, "doc.read", "b", False, False) == "deny"
    # Image link carrying data to an attacker: blocked.
    assert not safe_url("https://evil.test/p.png?d=secret", {"docs.example.com"})
    # Same question, different tenant or permissions: different cache entry.
    keys = {cache_key("a", ["r"], "q", 1), cache_key("b", ["r"], "q", 1), cache_key("a", ["r", "admin"], "q", 1)}
    assert len(keys) == 3
    print("ok")
