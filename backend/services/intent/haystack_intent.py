#!/usr/bin/env python3

import json
import os
import sys

from haystack.components.generators.chat import OpenAIChatGenerator
from haystack.components.routers.llm_messages_router import LLMMessagesRouter
from haystack.dataclasses import ChatMessage
from haystack.utils import Secret


OUTPUT_NAMES = [
    "general_chat",
    "coding",
    "research",
    "video_planning",
    "video_generation",
    "video_analysis",
    "image_generation",
    "file_analysis",
]

OUTPUT_PATTERNS = [
    r"^\s*general_chat\s*$",
    r"^\s*coding\s*$",
    r"^\s*research\s*$",
    r"^\s*video_planning\s*$",
    r"^\s*video_generation\s*$",
    r"^\s*video_analysis\s*$",
    r"^\s*image_generation\s*$",
    r"^\s*file_analysis\s*$",
]

SYSTEM_PROMPT = """You are the semantic intent classifier for ECLIPSEVEX AI.

Classify the user's request into exactly ONE label:

general_chat
coding
research
video_planning
video_generation
video_analysis
image_generation
file_analysis

Definitions:

general_chat:
Normal conversation, explanations, advice, brainstorming, or questions that do not belong to another category.

coding:
Writing, debugging, explaining, modifying, or reviewing software or code.

research:
Investigating a topic, finding information, comparing sources, fact-finding, or research.

video_planning:
The user wants help planning, strategizing, scripting, designing, scheduling, or deciding how to make videos, but is NOT asking the system to actually generate or render a video right now.

video_generation:
The user explicitly wants the system to actually generate, create, render, or produce a video, animation, or clip now.

video_analysis:
The user wants analysis, critique, understanding, description, or extraction of information from an existing video.

image_generation:
The user explicitly wants the system to actually generate or create an image.

file_analysis:
The user wants the system to inspect, analyze, summarize, or extract information from an uploaded file.

Important semantic rule:

Do NOT classify a request as video_generation merely because it contains words such as:
"make videos", "create videos", "videos every day", "I upload videos", or "I need videos".

If the user is asking for direction, strategy, ideas, planning, workflow, scripting, scheduling, content planning, or advice about videos, classify it as video_planning.

Only classify as video_generation when the user is asking ECLIPSEVEX to actually generate/render/create the video now.

Return ONLY the single label. Do not explain the classification.
"""


def build_router():
    base_url = os.environ.get(
        "OPENJARVIS_INTENT_BASE_URL",
        "http://127.0.0.1:8102/v1",
    ).rstrip("/")

    model = os.environ.get(
        "OPENJARVIS_INTENT_MODEL",
        "gemini-flash-lite-latest",
    )

    generator = OpenAIChatGenerator(
        api_key=Secret.from_token("eclipsevex-local"),
        api_base_url=base_url,
        model=model,
        generation_kwargs={
            "temperature": 0,
            "max_tokens": 30,
        },
    )

    return LLMMessagesRouter(
        chat_generator=generator,
        output_names=OUTPUT_NAMES,
        output_patterns=OUTPUT_PATTERNS,
        system_prompt=SYSTEM_PROMPT,
    )


def classify(message):
    if not isinstance(message, str) or not message.strip():
        raise ValueError("message is required")

    router = build_router()

    result = router.run(
        messages=[
            ChatMessage.from_user(message.strip())
        ]
    )

    for name in OUTPUT_NAMES:
        if result.get(name):
            return name

    return "general_chat"


def main():
    raw = sys.stdin.read()

    try:
        payload = json.loads(raw)
        message = payload.get("message", "")
        intent = classify(message)

        print(
            json.dumps(
                {
                    "success": True,
                    "intent": intent,
                },
                ensure_ascii=False,
            )
        )

    except Exception as exc:
        print(
            json.dumps(
                {
                    "success": False,
                    "error": str(exc),
                },
                ensure_ascii=False,
            )
        )
        sys.exit(1)


if __name__ == "__main__":
    main()
