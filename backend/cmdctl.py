#!/usr/bin/env python3
import json, os, sys, urllib.request, urllib.error
BASE = "http://127.0.0.1:3000"
tok = open(os.path.expanduser("~/.eclipsevex-approve-token")).read().strip()
def call(method, path):
    req = urllib.request.Request(BASE + path, data=b"{}" if method == "POST" else None, method=method,
                                 headers={"Content-Type": "application/json", "x-approve-token": tok})
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return json.loads(r.read())
    except urllib.error.HTTPError as e:
        return json.loads(e.read() or b"{}")
a = sys.argv[1:]
if not a or a[0] == "list":
    for j in call("GET", "/internal/cmd").get("jobs", []):
        print("#%s %-8s %s" % (j["id"], j["status"], j["command"][:70]))
elif a[0] == "show" and len(a) == 2:
    j = call("GET", "/internal/cmd/" + a[1])
    print("#%s [%s] %s\n%s" % (j.get("id"), j.get("status"), j.get("command"), j.get("output", j)))
elif a[0] in ("approve", "deny", "stop") and len(a) == 2:
    j = call("POST", "/internal/cmd/%s/%s" % (a[1], a[0]))
    print("#%s -> %s" % (j.get("id"), j.get("status", j)))
else:
    print("usage: cmdctl list | show N | approve N | deny N | stop N")
