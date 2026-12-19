# Ticks checklist items that have a card: research/<kind>-list.md "[ ] slug" -> "[x] slug".
import os, re
root = os.path.join(os.path.dirname(__file__), "..", "research")
for kind in ("tests", "exercises", "injuries"):
    lst = os.path.join(root, f"{kind}-list.md")
    txt = open(lst).read()
    for f in os.listdir(os.path.join(root, kind)):
        if f.endswith(".md"):
            slug = f[:-3]
            txt = re.sub(r"\[ \] (" + re.escape(slug) + r")(?=[\s–(]|$)", r"[x] \1", txt, flags=re.M)
    open(lst, "w").write(txt)
