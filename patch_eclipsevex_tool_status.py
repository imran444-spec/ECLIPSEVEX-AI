from pathlib import Path

p = Path("backend/services/ai/openjarvis.js")
s = p.read_text()

start = s.index("    const toolStatus = {")
end = s.index('\n    if (eventName === "agent_turn_start")', start)

new = '''    const toolStatus = {
      apply_patch: "Applying code changes…",
      audio_transcribe: "Transcribing audio…",
      calculator: "Calculating…",
      calendar_search: "Searching calendar events…",
      calendar_upcoming: "Checking upcoming events…",
      channel_list: "Checking available channels…",
      channel_send: "Sending a message…",
      channel_status: "Checking channel status…",
      code_interpreter: "Running code…",
      code_interpreter_docker: "Running code in a container…",
      db_query: "Querying a database…",
      digest_collect: "Collecting information…",
      docker_shell_exec: "Running a container command…",
      file_read: "Reading files…",
      file_write: "Writing files…",
      get_weather: "Checking the weather…",
      git_commit: "Creating a Git commit…",
      git_diff: "Reviewing code changes…",
      git_log: "Reading Git history…",
      git_status: "Checking Git status…",
      http_request: "Fetching web content…",
      image_generate: "Generating an image…",
      kg_add_entity: "Adding a knowledge entity…",
      kg_add_relation: "Linking knowledge entities…",
      kg_neighbors: "Exploring connected knowledge…",
      kg_query: "Searching the knowledge graph…",
      knowledge_sql: "Querying the knowledge database…",
      llm: "Consulting an AI model…",
      memory_index: "Indexing information…",
      memory_manage: "Managing memory…",
      memory_retrieve: "Retrieving memories…",
      memory_search: "Searching memory…",
      memory_store: "Saving to memory…",
      pdf_extract: "Extracting PDF content…",
      repl: "Executing code…",
      retrieval: "Searching your knowledge…",
      scan_chunks: "Scanning relevant documents…",
      shell_exec: "Running a command…",
      skill_manage: "Managing agent skills…",
      text_to_speech: "Generating speech…",
      think: "Reviewing the next step…",
      user_profile_manage: "Managing assistant preferences…",
      web_search: "Researching the web…",
    };

    const toolCompleted = {
      apply_patch: "Code changes applied",
      audio_transcribe: "Audio transcription completed",
      calculator: "Calculation completed",
      calendar_search: "Calendar search completed",
      calendar_upcoming: "Calendar checked",
      channel_list: "Channel list retrieved",
      channel_send: "Message sent",
      channel_status: "Channel status retrieved",
      code_interpreter: "Code execution completed",
      code_interpreter_docker: "Container code execution completed",
      db_query: "Database query completed",
      digest_collect: "Information collection completed",
      docker_shell_exec: "Container command completed",
      file_read: "Finished reading files",
      file_write: "Finished writing files",
      get_weather: "Weather lookup completed",
      git_commit: "Git commit completed",
      git_diff: "Code review completed",
      git_log: "Git history retrieved",
      git_status: "Git status checked",
      http_request: "Web request completed",
      image_generate: "Image generation completed",
      kg_add_entity: "Knowledge entity added",
      kg_add_relation: "Knowledge relationship added",
      kg_neighbors: "Related knowledge retrieved",
      kg_query: "Knowledge graph search completed",
      knowledge_sql: "Knowledge database query completed",
      llm: "AI model response received",
      memory_index: "Memory indexing completed",
      memory_manage: "Memory management completed",
      memory_retrieve: "Memory retrieval completed",
      memory_search: "Memory search completed",
      memory_store: "Memory saved",
      pdf_extract: "PDF extraction completed",
      repl: "Code execution completed",
      retrieval: "Knowledge retrieval completed",
      scan_chunks: "Document scan completed",
      shell_exec: "Command completed",
      skill_manage: "Skill management completed",
      text_to_speech: "Speech generation completed",
      think: "Finished reviewing the next step",
      user_profile_manage: "Assistant preferences updated",
      web_search: "Web research completed",
    };
'''

s = s[:start] + new + s[end:]
p.write_text(s)

import re
status_block = new.split("const toolStatus = {", 1)[1].split("};", 1)[0]
completed_block = new.split("const toolCompleted = {", 1)[1].split("};", 1)[0]
status_count = len(re.findall(r'^\s+[a-z_]+:', status_block, re.M))
completed_count = len(re.findall(r'^\s+[a-z_]+:', completed_block, re.M))

print(f"Status labels: {status_count}")
print(f"Completion labels: {completed_count}")
print("Backend status mappings updated.")
