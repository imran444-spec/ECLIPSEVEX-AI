import shutil, time

path = "src/App.jsx"
lines = open(path, encoding="utf-8").readlines()
shutil.copy(path, f"{path}.bak-jsx-{time.strftime('%Y%m%d-%H%M%S')}")

# Fix lines 3630-3643 to have correct JSX wrapping and closing parenthesis
for i in range(len(lines)):
    if "item.activity?.length > 0 && (" in lines[i]:
        lines[i] = '                    {item.role === "assistant" && item.activity?.length > 0 && (\n'
    if i == 3636 or (i > 3633 and i < 3644 and "</div>);" in lines[i]):
        lines[i] = lines[i].replace("</div>);", "</div>")
    if i == 3643 and "</div>" in lines[i]:
        lines[i] = "                      </div>\n                    )}\n"

open(path, "w", encoding="utf-8").writelines(lines)
print("JSX wrapper fixed successfully!")
