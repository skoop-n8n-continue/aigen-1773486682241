const storeData = [
    { id: 's1', name: 'Zara', category: 'fashion', desc: 'Spanish fashion chain offering on-trend house-brand clothing, shoes & accessories.', x: 150, y: 150, w: 250, h: 200, icon: '\uf553', node: [275, 350] },
    { id: 's2', name: 'H&M', category: 'fashion', desc: 'Chain retailer supplying on-trend clothing, swimwear, accessories & shoes.', x: 150, y: 450, w: 250, h: 200, icon: '\uf553', node: [275, 450] },
    { id: 's3', name: 'Apple Store', category: 'tech', desc: 'Apple retail store selling iPhones, iPads, MacBooks and accessories.', x: 600, y: 150, w: 250, h: 200, icon: '\uf3fa', node: [725, 350] },
    { id: 's4', name: 'Samsung Experience', category: 'tech', desc: 'Latest Samsung smartphones, tablets, wearables and electronics.', x: 600, y: 450, w: 250, h: 200, icon: '\uf10b', node: [725, 450] },
    { id: 's5', name: 'Food Court', category: 'dining', desc: 'Variety of fast food and casual dining options. Seating available.', x: 400, y: 150, w: 200, h: 100, icon: '\uf2e7', node: [500, 250] },
    { id: 's6', name: 'Starbucks', category: 'dining', desc: 'Seattle-based coffeehouse chain known for its signature roasts.', x: 400, y: 550, w: 100, h: 100, icon: '\uf0f4', node: [450, 550] },
    { id: 's7', name: 'Restrooms', category: 'services', desc: 'Public restrooms and family facilities.', x: 500, y: 550, w: 100, h: 100, icon: '\uf228', node: [550, 550] }
];

const nodes = {
    'n_center': [500, 400], // Kiosk location
    'n_left': [275, 400],
    'n_right': [725, 400],
    'n_top': [500, 350],
    'n_bottom': [500, 450]
};

// Simple routing graph
const edges = [
    ['n_center', 'n_left'],
    ['n_center', 'n_right'],
    ['n_center', 'n_top'],
    ['n_center', 'n_bottom'],
];

let currentMapTransform = { x: 0, y: 0, scale: 1 };
let isDragging = false;
let startDragOffset = { x: 0, y: 0 };
let activeStoreId = null;

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    renderMapStores();
    renderDirectory(storeData);
    setupEventListeners();
});

function getCategoryColorClass(category) {
    switch(category) {
        case 'fashion': return 'bg-fashion';
        case 'dining': return 'bg-dining';
        case 'services': return 'bg-services';
        case 'tech': return 'bg-tech';
        default: return 'bg-services';
    }
}

function renderMapStores() {
    const storesLayer = document.getElementById('storesLayer');
    storesLayer.innerHTML = '';

    storeData.forEach(store => {
        const group = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        group.setAttribute('id', `map-${store.id}`);
        group.style.cursor = 'pointer';
        
        // Setup click on map shape
        group.addEventListener('click', (e) => {
            e.stopPropagation();
            selectStore(store.id);
        });

        // Rect shape
        const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        rect.setAttribute('x', store.x);
        rect.setAttribute('y', store.y);
        rect.setAttribute('width', store.w);
        rect.setAttribute('height', store.h);
        rect.setAttribute('rx', '8');
        rect.setAttribute('class', `store-shape`);
        
        let fillColor = '#ffffff';
        if(store.category === 'fashion') fillColor = '#ff9a9e';
        if(store.category === 'dining') fillColor = '#fecfef';
        if(store.category === 'services') fillColor = '#a1c4fd';
        if(store.category === 'tech') fillColor = '#e2ebf0';
        
        rect.setAttribute('fill', fillColor);
        group.appendChild(rect);

        // Icon
        const textIcon = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        textIcon.setAttribute('x', store.x + store.w/2);
        textIcon.setAttribute('y', store.y + store.h/2 - 10);
        textIcon.setAttribute('text-anchor', 'middle');
        textIcon.setAttribute('class', 'store-icon');
        textIcon.textContent = store.icon;
        group.appendChild(textIcon);

        // Name
        const textName = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        textName.setAttribute('x', store.x + store.w/2);
        textName.setAttribute('y', store.y + store.h/2 + 15);
        textName.setAttribute('text-anchor', 'middle');
        textName.setAttribute('class', 'store-label');
        textName.textContent = store.name;
        group.appendChild(textName);

        storesLayer.appendChild(group);
    });
}

function renderDirectory(data) {
    const directoryList = document.getElementById('directoryList');
    directoryList.innerHTML = '';

    if (data.length === 0) {
        directoryList.innerHTML = '<div style="padding: 20px; text-align: center; color: var(--gray);">No results found.</div>';
        return;
    }

    data.forEach(store => {
        const div = document.createElement('div');
        div.className = `store-card ${activeStoreId === store.id ? 'selected' : ''}`;
        div.id = `dir-${store.id}`;
        div.onclick = () => selectStore(store.id);

        const colorClass = getCategoryColorClass(store.category);
        
        div.innerHTML = `
            <div class="store-card-icon ${colorClass}">
                <i class="fas ${getFaClass(store.icon)}"></i>
            </div>
            <div class="store-card-info">
                <h3>${store.name}</h3>
                <p>${store.category.charAt(0).toUpperCase() + store.category.slice(1)}</p>
            </div>
        `;
        directoryList.appendChild(div);
    });
}

// Convert unicode hex to fa class name roughly
function getFaClass(unicode) {
    const map = {
        '\uf553': 'fa-tshirt',
        '\uf3fa': 'fa-apple',
        '\uf10b': 'fa-mobile-alt',
        '\uf2e7': 'fa-utensils',
        '\uf0f4': 'fa-coffee',
        '\uf228': 'fa-restroom'
    };
    return map[unicode] || 'fa-store';
}

function selectStore(id) {
    activeStoreId = id;
    const store = storeData.find(s => s.id === id);
    if (!store) return;

    // Update directory selection
    document.querySelectorAll('.store-card').forEach(el => el.classList.remove('selected'));
    const dirItem = document.getElementById(`dir-${id}`);
    if (dirItem) dirItem.classList.add('selected');

    // Update map selection
    document.querySelectorAll('.store-shape').forEach(el => el.classList.remove('selected'));
    const mapGroup = document.getElementById(`map-${id}`);
    if (mapGroup) mapGroup.querySelector('.store-shape').classList.add('selected');

    // Populate Details Panel
    document.getElementById('detailName').textContent = store.name;
    document.getElementById('detailCategory').textContent = store.category;
    document.getElementById('detailDesc').textContent = store.desc;
    
    const logoEl = document.getElementById('detailLogo');
    logoEl.className = `store-logo ${getCategoryColorClass(store.category)}`;
    logoEl.innerHTML = `<i class="fas ${getFaClass(store.icon)}"></i>`;

    document.getElementById('storeDetails').classList.add('active');

    // Focus map on store
    focusMapOnStore(store);
}

function closeStoreDetails() {
    document.getElementById('storeDetails').classList.remove('active');
    activeStoreId = null;
    document.querySelectorAll('.store-card').forEach(el => el.classList.remove('selected'));
    document.querySelectorAll('.store-shape').forEach(el => el.classList.remove('selected'));
    clearDirections();
}

function setupEventListeners() {
    // Back button
    document.getElementById('backToDirectory').addEventListener('click', closeStoreDetails);

    // Categories
    const catBtns = document.querySelectorAll('.category-btn');
    catBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            catBtns.forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            
            const cat = e.target.dataset.category;
            filterDirectory(document.getElementById('searchInput').value, cat);
        });
    });

    // Search
    const searchInput = document.getElementById('searchInput');
    const clearBtn = document.getElementById('clearSearch');
    
    searchInput.addEventListener('input', (e) => {
        const val = e.target.value;
        if (val) clearBtn.classList.remove('hidden');
        else clearBtn.classList.add('hidden');
        
        const activeCat = document.querySelector('.category-btn.active').dataset.category;
        filterDirectory(val, activeCat);
    });

    clearBtn.addEventListener('click', () => {
        searchInput.value = '';
        clearBtn.classList.add('hidden');
        const activeCat = document.querySelector('.category-btn.active').dataset.category;
        filterDirectory('', activeCat);
    });

    // Map controls
    document.getElementById('zoomIn').addEventListener('click', () => zoomMap(0.2));
    document.getElementById('zoomOut').addEventListener('click', () => zoomMap(-0.2));
    document.getElementById('resetMap').addEventListener('click', resetMap);

    // Panning
    const mapContainer = document.getElementById('mapContainer');
    mapContainer.addEventListener('mousedown', startPan);
    mapContainer.addEventListener('mousemove', pan);
    mapContainer.addEventListener('mouseup', endPan);
    mapContainer.addEventListener('mouseleave', endPan);
    
    // Touch support for kiosk
    mapContainer.addEventListener('touchstart', (e) => {
        e.preventDefault();
        const touch = e.touches[0];
        startPan({ clientX: touch.clientX, clientY: touch.clientY });
    }, {passive: false});
    mapContainer.addEventListener('touchmove', (e) => {
        e.preventDefault();
        const touch = e.touches[0];
        pan({ clientX: touch.clientX, clientY: touch.clientY });
    }, {passive: false});
    mapContainer.addEventListener('touchend', endPan);

    // Directions
    document.getElementById('getDirectionsBtn').addEventListener('click', drawDirections);
    document.getElementById('clearDirections').addEventListener('click', clearDirections);
    
    // Map click background
    document.getElementById('mallMap').addEventListener('click', (e) => {
        if(e.target.tagName === 'svg' || e.target.tagName === 'rect' && e.target.getAttribute('fill') === 'url(#grid)') {
            closeStoreDetails();
        }
    });
}

function filterDirectory(query, category) {
    query = query.toLowerCase();
    let filtered = storeData.filter(s => {
        const matchesQuery = s.name.toLowerCase().includes(query) || s.category.includes(query);
        const matchesCat = category === 'all' || s.category === category;
        return matchesQuery && matchesCat;
    });
    renderDirectory(filtered);
}

// Map interactions
function updateMapTransform() {
    const map = document.getElementById('mallMap');
    // Constrain scale
    currentMapTransform.scale = Math.max(0.5, Math.min(currentMapTransform.scale, 3));
    map.style.transform = `translate(${currentMapTransform.x}px, ${currentMapTransform.y}px) scale(${currentMapTransform.scale})`;
}

function zoomMap(delta) {
    currentMapTransform.scale += delta;
    updateMapTransform();
}

function resetMap() {
    currentMapTransform = { x: 0, y: 0, scale: 1 };
    updateMapTransform();
}

function focusMapOnStore(store) {
    const container = document.getElementById('mapContainer');
    const cx = store.x + store.w/2;
    const cy = store.y + store.h/2;
    
    currentMapTransform.scale = 1.5;
    currentMapTransform.x = (container.clientWidth / 2) - (cx * 1.5);
    currentMapTransform.y = (container.clientHeight / 2) - (cy * 1.5);
    
    updateMapTransform();
}

function startPan(e) {
    isDragging = true;
    startDragOffset.x = e.clientX - currentMapTransform.x;
    startDragOffset.y = e.clientY - currentMapTransform.y;
}

function pan(e) {
    if (!isDragging) return;
    currentMapTransform.x = e.clientX - startDragOffset.x;
    currentMapTransform.y = e.clientY - startDragOffset.y;
    updateMapTransform();
}

function endPan() {
    isDragging = false;
}

// Pathfinding mock
function drawDirections() {
    if (!activeStoreId) return;
    const store = storeData.find(s => s.id === activeStoreId);
    if (!store) return;

    clearDirections();

    // Mock simple path from Kiosk (500,400) to Store
    const pathLayer = document.getElementById('pathLayer');
    
    // Target connection point
    const targetNode = store.node;
    const kioskNode = [500, 400];
    
    // Very basic routing logic for demonstration
    // Go from kiosk to intermediate nodes based on store position
    let pathPoints = [kioskNode];
    
    if (store.y < 350) {
        // Top section
        pathPoints.push(nodes.n_top);
        pathPoints.push([store.node[0], nodes.n_top[1]]);
    } else if (store.y > 450) {
        // Bottom section
        pathPoints.push(nodes.n_bottom);
        pathPoints.push([store.node[0], nodes.n_bottom[1]]);
    } else {
        // Middle section
        if (store.x < 500) pathPoints.push(nodes.n_left);
        else pathPoints.push(nodes.n_right);
    }
    pathPoints.push(store.node);

    // Construct path string
    const d = `M ${pathPoints.map(p => p.join(',')).join(' L ')}`;
    
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', d);
    path.setAttribute('class', 'nav-line');
    pathLayer.appendChild(path);

    // Show directions panel
    document.getElementById('directionsPanel').classList.remove('hidden');
    document.getElementById('navigationText').textContent = `Head towards ${store.name}. Follow the path indicated on the map.`;
    
    // Estimate time based on rough distance
    document.getElementById('estTime').textContent = `${Math.floor(Math.random() * 3) + 1} mins`;
    
    // Adjust view to see full path roughly
    resetMap();
}

function clearDirections() {
    document.getElementById('pathLayer').innerHTML = '';
    document.getElementById('directionsPanel').classList.add('hidden');
}
