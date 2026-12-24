/** PDF rendering is separate from chat and coordinate calculations. */
import { getCoordinates, getPageNumber, renderPageHighlight, renderCoordinateHighlights } from './highlights.js';

const pages = document.getElementById('pdfPages');
const status = document.getElementById('viewerStatus');
let requestId = 0;
let renderedUrl = null;
let pageCount = 0;
let pdfLibrary;

async function renderDocument(url, request) {
    // Pin the renderer and worker to the same version. No build step is needed.
    pdfLibrary ??= import('https://cdnjs.cloudflare.com/ajax/libs/pdf.js/6.5.438/pdf.min.mjs')
        .catch(error => {
            // A temporary CDN failure must allow the next citation click to retry.
            pdfLibrary = null;
            throw error;
        });
    const pdfjs = await pdfLibrary;
    pdfjs.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/6.5.438/pdf.worker.min.mjs';
    const loadingTask = pdfjs.getDocument({ url });
    const pdf = await loadingTask.promise;
    const fragment = document.createDocumentFragment();
    try {
        // Rendering every page keeps this small sample easy to follow.
        // For large production PDFs, render visible pages on demand instead.
        for (let number = 1; number <= pdf.numPages; number++) {
            if (request !== requestId) return;
            const pdfPage = await pdf.getPage(number);
            const viewport = pdfPage.getViewport({ scale: 1.5 });
            const page = document.createElement('div');
            page.className = 'pdf-page';
            page.dataset.page = number;
            page.setAttribute('role', 'region');
            page.setAttribute('aria-label', `Page ${number}`);
            const canvas = document.createElement('canvas');
            canvas.width = Math.ceil(viewport.width);
            canvas.height = Math.ceil(viewport.height);
            canvas.setAttribute('role', 'img');
            canvas.setAttribute('aria-label', `PDF page ${number}. Cited text is available in the source cards.`);
            page.appendChild(canvas);
            await pdfPage.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;
            fragment.appendChild(page);
        }
        // A slower earlier click must never replace the user's latest selection.
        if (request !== requestId) return;
        pages.replaceChildren(fragment);
        pageCount = pdf.numPages;
        renderedUrl = url;
        document.getElementById('totalPages').textContent = pageCount;
    } finally {
        await loadingTask.destroy();
    }
}

export async function showSource(source, mode) {
    const request = ++requestId;
    status.textContent = 'Loading PDF…';
    pages.querySelectorAll('.page-highlight, .coordinate-highlight').forEach(el => el.remove());
    document.getElementById('pdfTitle').textContent = source.title || 'Document viewer';
    const original = document.getElementById('originalSource');
    // The origin may be a webpage. Draw coordinates only on the exact source PDF.
    const origin = source.metadata?.sourceOrigin;
    original.hidden = true;
    original.removeAttribute('href');
    try {
        const url = new URL(origin);
        if (['http:', 'https:'].includes(url.protocol)) {
            original.href = url.href;
            original.hidden = false;
        }
    } catch { /* Missing or malformed origin: omit the optional link. */ }
    try {
        // In production, use your server's PDF URL here if S3 access requires a proxy.
        const pdfUrl = source.s3_file_path;
        if (!pdfUrl) throw new Error('No PDF URL supplied.');
        if (renderedUrl !== pdfUrl) {
            pages.replaceChildren();
            renderedUrl = null;
            await renderDocument(pdfUrl, request);
        }
        if (request !== requestId) return;
        const locations = mode === 'coordinates' ? getCoordinates(source, pageCount) : [];
        // Each mode uses only its own location data; never switch modes automatically.
        const target = mode === 'coordinates'
            ? locations[0]?.page_number
            : getPageNumber(source, pageCount);
        if (!target) {
            status.textContent = mode === 'coordinates'
                ? 'No valid text coordinates supplied for this citation.'
                : 'No valid page label supplied for this citation.';
            document.getElementById('currentPage').textContent = '—';
            return;
        }
        if (locations.length) {
            // Include every rectangle on every referenced page, not just the first.
            for (const page of pages.children) {
                const matching = locations.filter(location => location.page_number === Number(page.dataset.page));
                if (matching.length) renderCoordinateHighlights(page, matching);
            }
            status.textContent = 'Highlighting the cited text using coordinates.';
        } else {
            renderPageHighlight(pages.querySelector(`[data-page="${target}"]`));
            status.textContent = 'Highlighting the full page using its page label.';
        }
        document.getElementById('currentPage').textContent = target;
        // The pages are fully rendered before scrolling; no timing retries are needed.
        const page = pages.querySelector(`[data-page="${target}"]`);
        const rectangle = page.querySelector('rect');
        const bounds = (rectangle || page).getBoundingClientRect();
        const container = pages.getBoundingClientRect();
        pages.scrollTo({ top: Math.max(0, pages.scrollTop + bounds.top - container.top - 24), behavior: 'smooth' });
    } catch (error) {
        if (request !== requestId) return;
        status.textContent = 'Could not load the PDF. Serve this folder over HTTP and check your connection, PDF URL, and CORS settings.';
        console.error('PDF viewer:', error);
    }
}

export function clearViewer() {
    // Cancel pending work when the panel is closed.
    requestId++;
    pages.querySelectorAll('.page-highlight, .coordinate-highlight').forEach(el => el.remove());
    status.textContent = '';
}
