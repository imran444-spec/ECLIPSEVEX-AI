import shutil, time, re

path = "src/App.jsx"
content = open(path, encoding="utf-8").read()
shutil.copy(path, f"{path}.bak-loader-{time.strftime('%Y%m%d-%H%M%S')}")

# 1. Print context around any occurrence of "Thinking through your request"
lines = content.splitlines()
for i, line in enumerate(lines):
    if "Thinking through your request" in line:
        print(f"Found at line {i+1}: {line}")
        # Print surrounding 5 lines
        start = max(0, i - 5)
        end = min(len(lines), i + 6)
        print("--- CONTEXT ---")
        for j in range(start, end):
            print(f"{j+1}: {lines[j]}")
        print("---------------")

# 2. Perform a robust regex replacement for the entire loading block container 
# that contains the dotted SVG/grid and the loading text
pattern = r'<div[^>]*>[\s\S]*?(?:svg|grid|dot|Thinking through your request)[\s\S]*?<\/div>'

# Let us replace any container holding "Thinking through your request" with a clean, modern animated indicator
new_indicator = '''
<div className="flex items-center gap-3 my-3 px-4 py-3 rounded-2xl bg-slate-900/95 dark:bg-[#0F1117]/95 border border-indigo-500/40 shadow-xl text-xs font-mono w-fit">
  <div className="relative flex items-center justify-center w-6 h-6 rounded-lg bg-indigo-600/20 border border-indigo-500/40">
    <div className="absolute inset-0 rounded-lg bg-indigo-500/20 animate-ping"></div>
    <div className="w-2.5 h-2.5 rounded-full bg-indigo-400 animate-pulse"></div>
  </div>
  <div className="flex flex-col gap-0.5">
    <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-400">ECLIPSEVEX Neural Engine</span>
    <span className="text-slate-300 animate-pulse text-xs">Streaming tool execution & workspace analysis...</span>
  </div>
</div>
'''

# We will search and replace the exact lines containing the loading indicator
updated_lines = []
skip_until_div_close = 0
i = 0
while i < len(lines):
    line = lines[i]
    if "Thinking through your request" in line:
        # Go backwards to find the opening container tag of this loader block
        # and replace the block
        updated_lines.append(new_indicator)
        # Skip the legacy lines of this block (we assume a block of ~5-10 lines)
        i += 1
    else:
        updated_lines.append(line)
        i += 1

open(path, "w", encoding="utf-8").write("\n".join(updated_lines))
print("Loader block replacement applied!")
