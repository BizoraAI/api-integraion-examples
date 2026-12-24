/** Coordinate helpers: use these unchanged with API or MCP source objects. */
export function getCoordinates(source, pageCount) {
    if (source.coordinate_format !== 'display-top-left-points'
        || !Array.isArray(source.coordinates) || !source.coordinates.length) return [];
    const dimensions = new Map();
    // Reject the whole set if any location is invalid; never show a partial citation.
    const valid = source.coordinates.every(location => {
        if (!location || typeof location !== 'object') return false;
        const { page_number, page_width, page_height, rectangles } = location;
        if (!Number.isInteger(page_number) || page_number < 1 || page_number > pageCount
            || !Number.isFinite(page_width) || page_width <= 0
            || !Number.isFinite(page_height) || page_height <= 0
            || !Array.isArray(rectangles) || !rectangles.length) return false;
        const size = `${page_width}:${page_height}`;
        if (dimensions.has(page_number) && dimensions.get(page_number) !== size) return false;
        dimensions.set(page_number, size);
        return rectangles.every(rect => Array.isArray(rect) && rect.length === 4
            && rect.every(Number.isFinite)
            && 0 <= rect[0] && rect[0] < rect[2] && rect[2] <= page_width
            && 0 <= rect[1] && rect[1] < rect[3] && rect[3] <= page_height);
    });
    return valid ? source.coordinates : [];
}

export function getPageNumber(source, pageCount) {
    // Prefer the source-level label, with metadata as a fallback, as in the API docs.
    const label = source.page_label ?? source.metadata?.page_label;
    const match = String(label ?? '').match(/\d+/);
    const page = match ? Number(match[0]) : null;
    return Number.isInteger(page) && page > 0 && page <= pageCount ? page : null;
}

export function renderPageHighlight(page) {
    // Preserve the original full-page yellow highlight and amber border.
    const highlight = document.createElement('div');
    highlight.className = 'page-highlight';
    page.appendChild(highlight);
}

export function renderCoordinateHighlights(page, locations) {
    const namespace = 'http://www.w3.org/2000/svg';
    const overlay = document.createElementNS(namespace, 'svg');
    const { page_width, page_height } = locations[0];
    // SVG scales PDF points with the page, including responsive resizing.
    overlay.setAttribute('viewBox', `0 0 ${page_width} ${page_height}`);
    overlay.setAttribute('preserveAspectRatio', 'none');
    overlay.setAttribute('aria-hidden', 'true');
    overlay.classList.add('coordinate-highlight');
    for (const location of locations) {
        for (const [left, top, right, bottom] of location.rectangles) {
            const rectangle = document.createElementNS(namespace, 'rect');
            rectangle.setAttribute('x', left);
            rectangle.setAttribute('y', top);
            rectangle.setAttribute('width', right - left);
            rectangle.setAttribute('height', bottom - top);
            overlay.appendChild(rectangle);
        }
    }
    // Coordinates already describe the displayed page; do not rotate them again.
    page.appendChild(overlay);
}
