import shutil, time

path = "src/App.jsx"
lines = open(path, encoding="utf-8").readlines()
shutil.copy(path, f"{path}.bak-finalfix-{time.strftime('%Y%m%d-%H%M%S')}")

# Let us rewrite lines 3652 through 3675 to restore the correct ECLIPSE_FIX25 and ECLIPSE_BUILDING_LINE blocks
new_lines = []
i = 0
while i < len(lines):
    line = lines[i]
    
    # Keep lines up to 3651 as they are (our sparkle timer is safely at 3629-3642)
    if i == 3651:
        new_lines.append(line)
        # Now insert the correct ECLIPSE_FIX25 block
        new_lines.append("                  {/* ECLIPSE_FIX25 */}\n")
        new_lines.append("                  {item.role === \"assistant\" && !item.streaming && !String(item.text || \"\").includes(\"`\") && eclipseSingleCommand(item.text) && (\n")
        new_lines.append("                    <button\n")
        new_lines.append("                      type=\"button\"\n")
        new_lines.append("                      className=\"eclipse-run-chip\"\n")
        new_lines.append("                      onClick={() =>\n")
        new_lines.append("                        window.dispatchEvent(\n")
        new_lines.append("                          new CustomEvent(\"eclipse-run-command\", { detail: { command: eclipseSingleCommand(item.text) } })\n")
        new_lines.append("                        )\n")
        new_lines.append("                      }\n")
        new_lines.append("                    >\n")
        new_lines.append("                      ▶ Run: {eclipseSingleCommand(item.text)}\n")
        new_lines.append("                    </button>\n")
        new_lines.append("                  )}\n\n")
        
        new_lines.append("                  {/* ECLIPSE_BUILDING_LINE */}\n")
        new_lines.append("                  {item.role === \"assistant\" &&\n")
        new_lines.append("                    item.streaming &&\n")
        new_lines.append("                    !(item.artifacts?.length > 0) &&\n")
        new_lines.append("                    item.activity?.some((x) => x.tool === \"render_html\" || x.tool === \"file_write\") && (\n")
        new_lines.append("                    <div className=\"eclipse-building-line\">\n")
        new_lines.append("                      <span className=\"eclipse-building-dot\" />\n")
        new_lines.append("                      Building live preview…\n")
        new_lines.append("                    </div>\n")
        new_lines.append("                  )}\n")
        
        # Skip past the corrupted old lines until after line 3675
        while i < len(lines) and "Building live preview" not in lines[i]:
            i += 1
        i += 1
        continue

    new_lines.append(line)
    i += 1

open(path, "w", encoding="utf-8").writelines(new_lines)
print("Successfully restored correct button and building line blocks!")
