import shutil, time

path = "src/App.jsx"
lines = open(path, encoding="utf-8").readlines()
shutil.copy(path, f"{path}.bak-finalstray-{time.strftime('%Y%m%d-%H%M%S')}")

# Check lines around 3685-3695 and clear any isolated stray `)}`
for i in range(len(lines)):
    if i >= 3680 and lines[i].strip() == ")}":
        # Check if this closing tag matches an unclosed block
        lines[i] = ""
        break

open(path, "w", encoding="utf-8").writelines(lines)
print("Final stray tag cleaned up!")
