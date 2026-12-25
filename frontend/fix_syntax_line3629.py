import shutil, time

path = "src/App.jsx"
lines = open(path, encoding="utf-8").readlines()
shutil.copy(path, f"{path}.bak-fix3629-{time.strftime('%Y%m%d-%H%M%S')}")

# Fix lines 3629-3630 to be syntactically valid JSX
for i in range(len(lines)):
    if "{item.role === \"assistant\" &&" in lines[i]:
        # Combine line 3629 and 3630 safely
        lines[i] = "                  {item.role === \"assistant\" && item.activity && item.activity.length > 0 && item.activity.map((activity, index) => {\n"
    elif i == 3629 and "item.activity && item.activity.length > 0" in lines[i]:
        lines[i] = "" # clear duplicate line if hit

open(path, "w", encoding="utf-8").writelines(lines)
print("Syntax fixed around line 3629!")
