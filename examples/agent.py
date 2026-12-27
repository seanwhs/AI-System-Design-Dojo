"""Bounded agent loop with approval and repeat detection. Standard library only; the planner is a stub."""

def run(plan, tools, approve, max_steps=4, budget=10):
    seen, observations, spent = set(), [], 0
    for _ in range(max_steps):
        if spent >= budget:
            return "stopped:cost"
        action, cost = plan(observations)
        spent += cost
        if "answer" in action:
            return action["answer"]
        name, arg = action["tool"], action["args"]
        if name not in tools:
            return "stopped:unknown_tool"
        if (name, arg) in seen:
            return "stopped:repeat"
        fn, destructive = tools[name]
        if destructive and not approve(name, arg):
            return "stopped:rejected"
        seen.add((name, arg))
        observations.append(fn(arg))
    return "stopped:steps"

if __name__ == "__main__":
    calls = []
    tools = {"read": (lambda a: "disk full", False), "wipe": (calls.append, True)}
    deny = lambda *_: False
    assert run(lambda o: ({"tool": "read", "args": "x"}, 1), tools, deny) == "stopped:repeat"
    assert run(lambda o: ({"tool": "wipe", "args": "db"}, 1), tools, deny) == "stopped:rejected"
    assert calls == []
    assert run(lambda o: ({"answer": o[0]} if o else {"tool": "read", "args": "x"}, 1), tools, deny) == "disk full"
    print("ok")
