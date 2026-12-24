# PDF citation highlighting with Vanilla JavaScript

Bizora provides the coordinates. Your frontend draws the highlights on the PDF.

**You do not need to calculate coordinates or call a separate coordinates API.** Make your normal chat-completions request, keep the returned sources, and use the selected source when a user clicks a citation.

## Try the demo

From this folder, run:

```sh
python -m http.server 8000
```

Open http://localhost:8000, ask any question, and click a citation. The demo uses a sample answer and the bundled IRS Notice 2002-74; it makes no live API calls and needs no API key.

Choose either button:

| Button | Data it uses | What it highlights |
| --- | --- | --- |
| **Highlight text** | `source.coordinates` | The cited text or table cells |
| **Highlight full page** | `source.page_label` or `source.metadata.page_label` | The entire referenced page |

Try all three citations: the interest-rate paragraph, the permissible-range paragraph, and the rates table. Each includes coordinates for the same one-page PDF. The buttons keep the selected mode when you change citations.

Internet access is needed for PDF.js and Lucide icons from CDNs. Use the HTTP server above, rather than opening `index.html` directly. There is no build step.

## Connect your application

### 1. Make your normal Bizora request on your backend

Call `POST /chat/completions` with your API key on your server:

```json
{
  "model": "bizora-1.0",
  "messages": [{ "role": "human", "content": "Your research question" }],
  "stream": false
}
```

No coordinate-specific request flag is needed. The response includes the answer in `choices[0].message.content` and sources in `messages` entries whose `type` is `source_message`. Source objects carry `coordinate_format` and `coordinates` when provided for that citation. Forward these fields to your frontend unchanged.

For this example, expose your own `/api/research` route. It accepts `{ "question": "..." }` and returns the complete Bizora JSON response unchanged. This is your application's route, not a Bizora endpoint. The [documentation guide](https://docs.dev.api-bizora.ai/chat-completions/coordinates-and-origins#backend-request) includes a complete Node.js server example.

### 2. Read the answer and sources in your frontend

Save this as `research.js` in your application:

```js
// /api/research is YOUR backend route, implemented in the server example.
export async function askBizora(question) {
    const response = await fetch('/api/research', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question })
    });
    if (!response.ok) throw new Error(`Research request failed (${response.status})`);
    const completion = await response.json();
    const byId = new Map();
    for (const message of completion.messages ?? []) {
        if (message.type !== 'source_message' || !Array.isArray(message.content)) continue;
        for (const source of message.content) {
            if (typeof source?.node_id === 'string') byId.set(source.node_id, source);
        }
    }
    return {
        answer: completion.choices?.[0]?.message?.content ?? '',
        sources: [...byId.values()]
    };
}
```

This uses a non-streaming response to keep the example short. For streaming, collect sources from each parsed chunk's `custom_data` when its type is `source_message`; the source items are in `custom_data.content`. Collect all batches and retain the complete `node_id`.

### 3. Pass the clicked citation's source to the viewer

Copy the demo's HTML, CSS, `viewer.js`, and `highlights.js` into your application. These files provide the page containers and rendering logic. In your client module, use:

```js
import { askBizora } from './research.js';
import { showSource } from './viewer.js';

// Run after the demo's HTML is present. Display answer in your chat UI.
const { answer, sources } = await askBizora('Your research question');

async function openCitation(nodeId, mode) {
    // Keep the complete ID, including suffixes such as .h1.
    const source = sources.find(item => item.node_id === nodeId);
    if (!source) return;
    document.querySelector('.main-content').classList.add('open');
    document.querySelector('.app-container').classList.add('has-pdf');
    await showSource(source, mode);
}

// From your citation click handler, pass that citation's node_id:
// await openCitation(clickedNodeId, 'coordinates'); // Highlight text
// await openCitation(clickedNodeId, 'page');        // Highlight full page
```

`script.js` demonstrates the citation click handlers and the two buttons. Replace its mock answer and source lookup with your real response; keep one set of handlers for your UI.

The frontend only needs to load the PDF and draw the returned rectangles. It does not extract PDF text to find the citation or regenerate the coordinates.

## Which fields does the viewer need?

| Field | Purpose |
| --- | --- |
| `node_id` | Match the clicked citation to its exact source |
| `s3_file_path` | Load the exact PDF the coordinates belong to |
| `coordinate_format` | `display-top-left-points` for this viewer |
| `coordinates` | Page locations, dimensions, and rectangles for text highlighting |
| `page_label` / `metadata.page_label` | Page number for full-page highlighting |
| `metadata.sourceOrigin` | Optional separate link to the original publisher |

Each rectangle is `[left, top, right, bottom]` in PDF points measured from the displayed page's top-left. `highlights.js` draws all rectangles and scales them with the PDF, including citations spanning several pages. No extra rotation or Y-axis flip is needed.

Use `s3_file_path` for the PDF, not `metadata.file_path` (a storage key) or `sourceOrigin` (which may be a webpage). If browser access to the PDF is blocked, serve the exact PDF through your backend and pass your URL to the viewer:

```js
// pdfUrl is your backend-provided URL for this selected source's exact PDF.
await showSource({ ...selectedSource, s3_file_path: pdfUrl }, 'coordinates');
```

Allow your backend PDF route to fetch only approved source documents. The demo supplies the viewer, not a production PDF proxy. Keep API keys on your backend.

## Using MCP instead of the chat API

Set this field mask on your MCP connection using the `X-Response-Format` header or the URL's `response_format` parameter:

```text
answer,sources.node_id,sources.text,sources.s3_file_path,sources.page_label,sources.metadata,sources.coordinate_format,sources.coordinates
```

With this mask, the MCP tool's text result is JSON containing `answer` and a flat `sources` array. Parse that JSON in your MCP integration and forward those sources to the same viewer. The default `minimal` MCP format contains source IDs and PDF URLs, so request the additional fields above for highlighting. This selector is MCP connection configuration, not a chat-completions request parameter.

## Files to look at

- `script.js`: mock chat, citation clicks, and the two highlight buttons.
- `sources.js`: sample source objects with matching coordinates.
- `viewer.js`: PDF rendering and page navigation.
- `highlights.js`: the two overlay functions and coordinate validation.
- `index.html` / `style.css`: viewer markup and styling.
- `n-02-74.pdf`: the original, unchanged sample PDF (a historical 2002 notice).

The two modes stay independent. If the selected mode has invalid or missing location data, the viewer shows a message without changing modes. This small demo renders every page; render visible pages on demand for large documents. Its canvas-only viewer exposes cited text in source cards; add a PDF text layer if your application needs full-document selection or screen-reader reading.
