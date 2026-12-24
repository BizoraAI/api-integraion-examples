/** Chat UI: mock responses keep this example usable without API credentials. */
import { MOCK_SOURCES } from './sources.js';
import { showSource, clearViewer } from './viewer.js';

const MOCK_RESPONSE_TEXT = "IRS Notice 2002-74 states that the October 2002 interest rate on 30-year Treasury securities is 4.93 percent [uuid-1234].\n\nIt describes an extension of the permissible range to 120 percent for plan years beginning in 2002 and 2003 [uuid-5678].\n\nThe table lists the November 2002 weighted average and permissible ranges [uuid-9012].";

// ---------------------------------------------------------
// 2. UI LOGIC
// ---------------------------------------------------------

// DOM element references
const messagesContainer = document.getElementById('messagesContainer');
const userInput = document.getElementById('userInput');
const sendBtn = document.getElementById('sendBtn');


/**
 * Enable/disable send button based on input
 */
userInput.addEventListener('input', () => {
    sendBtn.disabled = !userInput.value.trim();
});

/**
 * Handle form submission
 */
document.getElementById('chatForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const text = userInput.value.trim();
    if (!text) return;

    // Add user message to chat
    addMessage(text, 'user');
    userInput.value = '';
    sendBtn.disabled = true;

    // Simulate AI response with loading state
    const assistantDiv = addMessage('Thinking...', 'assistant', true);

    // Simulate network delay before streaming response
    setTimeout(() => {
        streamMockResponse(assistantDiv);
    }, 800);
});

/**
 * Add a message to the chat interface
 * @param {string} text - Message text content
 * @param {string} role - 'user' or 'assistant'
 * @param {boolean} isPlaceholder - Whether this is a temporary loading message
 * @returns {HTMLElement} The created message element
 */
function addMessage(text, role, isPlaceholder = false) {
    const msgDiv = document.createElement('div');
    msgDiv.className = `message ${role}`;

    // Create avatar
    const avatar = document.createElement('div');
    avatar.className = 'avatar';
    avatar.innerHTML = role === 'assistant' ? '<i data-lucide="bot"></i>' : '<i data-lucide="user"></i>';

    // Create content bubble
    const content = document.createElement('div');
    content.className = 'content';

    const bubble = document.createElement('div');
    bubble.className = 'bubble markdown-content';
    if (!isPlaceholder) bubble.textContent = text;

    content.appendChild(bubble);
    msgDiv.appendChild(avatar);
    msgDiv.appendChild(content);

    messagesContainer.appendChild(msgDiv);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
    
    // Initialize Lucide icons
    lucide.createIcons();

    return msgDiv;
}

/**
 * Stream the mock AI response with citations and source cards
 * @param {HTMLElement} msgDiv - The message container element
 */
function streamMockResponse(msgDiv) {
    const bubble = msgDiv.querySelector('.bubble');

    // Treat IDs as exact strings, including punctuation and passage suffixes.
    // Text nodes also keep API answer text from being interpreted as HTML.
    const sourceNumbers = new Map(MOCK_SOURCES.map((source, index) => [source.node_id, index + 1]));
    bubble.replaceChildren();
    bubble.style.whiteSpace = 'pre-wrap';
    let offset = 0;
    for (const match of MOCK_RESPONSE_TEXT.matchAll(/\[([^\[\]]+)\]/g)) {
        bubble.appendChild(document.createTextNode(MOCK_RESPONSE_TEXT.slice(offset, match.index)));
        const nodeId = match[1];
        if (sourceNumbers.has(nodeId)) {
            const citation = document.createElement('button');
            citation.type = 'button';
            citation.className = 'inline-citation';
            citation.textContent = sourceNumbers.get(nodeId);
            citation.onclick = () => window.handleCitationClick(nodeId);
            bubble.appendChild(citation);
        } else {
            bubble.appendChild(document.createTextNode(match[0]));
        }
        offset = match.index + match[0].length;
    }
    bubble.appendChild(document.createTextNode(MOCK_RESPONSE_TEXT.slice(offset)));

    // Add source cards below the message
    const contentDiv = msgDiv.querySelector('.content');
    const sourcesGrid = document.createElement('div');
    sourcesGrid.className = 'sources-grid';

    // Add sources title
    const sourcesTitle = document.createElement('div');
    sourcesTitle.className = 'sources-title';
    sourcesTitle.innerHTML = '<i data-lucide="book-open" style="width:14px;"></i> Sources';
    contentDiv.appendChild(sourcesTitle);

    // Render each source card
    MOCK_SOURCES.forEach((source, index) => {
        renderSourceCard(sourcesGrid, source, index + 1);
    });

    contentDiv.appendChild(sourcesGrid);

    lucide.createIcons();
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

/**
 * Render a single source card
 * @param {HTMLElement} container - Container to append the card to
 * @param {Object} source - Source data object
 * @param {number} index - Citation number
 */
function renderSourceCard(container, source, index) {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'source-card';
    card.onclick = () => handleCitationClick(source.node_id);

    // Keep API-provided titles and snippets as text; live sources may omit title.
    card.innerHTML = '<div class="source-header"><div class="citation-number"></div><div class="source-title"></div></div><div class="source-snippet"></div>';
    card.querySelector('.citation-number').textContent = index;
    card.querySelector('.source-title').textContent = source.title || `Source ${index}`;
    card.querySelector('.source-snippet').textContent = source.text || '';
    container.appendChild(card);
}

// Keep the selected citation when changing the highlighting mode.
let selectedSource = null;
let highlightMode = 'page';
const modeButtons = document.querySelectorAll('[data-highlight-mode]');
const appContainer = document.querySelector('.app-container');
const mainContent = document.querySelector('.main-content');

window.handleCitationClick = (nodeId) => {
    // Match the complete ID: separate passages may share the same PDF URL.
    selectedSource = MOCK_SOURCES.find(source => source.node_id === nodeId);
    if (!selectedSource) return;
    mainContent.classList.add('open');
    appContainer.classList.add('has-pdf');
    showSource(selectedSource, highlightMode);
};

modeButtons.forEach(button => button.addEventListener('click', () => {
    highlightMode = button.dataset.highlightMode;
    // Show the active choice and keep it when the user selects another citation.
    modeButtons.forEach(option => {
        option.setAttribute('aria-pressed', String(option === button));
    });
    if (selectedSource) showSource(selectedSource, highlightMode);
}));

document.getElementById('closePdfBtn').addEventListener('click', () => {
    mainContent.classList.remove('open');
    appContainer.classList.remove('has-pdf');
    selectedSource = null;
    clearViewer();
});
