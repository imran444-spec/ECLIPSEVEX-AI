# EclipseVex AI

EclipseVex AI is an advanced mobile assistant application integrating an Android frontend with a Node.js backend running in Termux on your mobile device.

## Architecture

- **Android App**: Communicates with the local Node.js backend and displays live previews and tool progress.
- **Node.js Backend**: Evaluates message intent and interacts with the OpenJarvis orchestrator agent.
- **OpenJarvis Orchestrator**: Manages tool calls, cloud AI models (Gemini), and fallback mechanisms.

## Files Created

- `index.html`: Main landing page / UI template.
- `style.css`: Stylesheet providing a modern dark-theme design.
- `README.md`: Project documentation.
