import shutil, time

path = "src/App.jsx"
lines = open(path, encoding="utf-8").readlines()
shutil.copy(path, f"{path}.bak-stray-{time.strftime('%Y%m%d-%H%M%S')}")

# Remove the stray closing tag at line 3679 (index 3678)
if len(lines) >= 3679 and ")}" in lines[3678]:
    lines[3678] = ""

open(path, "w", encoding="utf-8").writelines(lines)
print("Stray closing tags removed successfully!")
