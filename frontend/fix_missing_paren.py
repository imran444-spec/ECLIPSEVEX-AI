import shutil, time

path = "src/App.jsx"
lines = open(path, encoding="utf-8").readlines()
shutil.copy(path, f"{path}.bak-paren-{time.strftime('%Y%m%d-%H%M%S')}")

# Find the closing </div> of our activity block and add the missing `)`
for i in range(len(lines)):
    if "</div>" in lines[i] and i > 3635 and i < 3650:
        # Check if the next non-empty line or this line needs `)`
        if lines[i].strip() == "</div>":
            lines[i] = "                      </div>);\n"
            break

open(path, "w", encoding="utf-8").writelines(lines)
print("Added missing closing parenthesis!")
