// India Map Visualization
const IndiaMap = {
    // State data with coordinates for visualization
    stateData: {
        'Karnataka': { color: '#a8d5e2', center: { x: 400, y: 450 } },
        'Delhi': { color: '#8fcee8', center: { x: 380, y: 180 } },
        'Maharashtra': { color: '#76c7ed', center: { x: 320, y: 380 } },
        'West Bengal': { color: '#b5dce5', center: { x: 550, y: 260 } },
        'Telangana': { color: '#9ed0e6', center: { x: 420, y: 400 } },
        'Tamil Nadu': { color: '#c2e3ea', center: { x: 420, y: 520 } },
        'Kerala': { color: '#d0e9ee', center: { x: 380, y: 560 } },
        'Uttar Pradesh': { color: '#87cae9', center: { x: 450, y: 200 } },
        'Gujarat': { color: '#6fc0eb', center: { x: 270, y: 280 } },
        'Rajasthan': { color: '#5eb9e9', center: { x: 320, y: 220 } }
    },

    // Initialize the map
    initialize() {
        this.renderMap();
    },

    // Render the India map
    renderMap() {
        const mapContainer = document.getElementById('indiaMap');
        
        // Create a simplified SVG representation of India
        const svg = `
            <svg class="india-map" viewBox="0 0 600 700" xmlns="http://www.w3.org/2000/svg">
                <defs>
                    <style>
                        .state { fill: #e0e0e0; stroke: #fff; stroke-width: 2; cursor: pointer; transition: fill 0.3s; }
                        .state:hover { fill: #d0d0d0; }
                        .state.highlighted { fill: #6fa8dc; }
                        .state-label { font-size: 10px; fill: #333; pointer-events: none; font-weight: 500; }
                        .marker { fill: #ff6b6b; stroke: #fff; stroke-width: 1; }
                    </style>
                </defs>
                
                <!-- Simplified India outline -->
                <g id="india-outline">
                    <!-- Kashmir & North -->
                    <path class="state" data-state="Jammu and Kashmir" d="M 350 50 L 380 60 L 400 85 L 390 110 L 370 115 L 350 105 L 330 90 L 335 70 Z"/>
                    
                    <!-- Punjab & Haryana -->
                    <path class="state" data-state="Punjab" d="M 330 110 L 360 115 L 370 130 L 360 145 L 340 140 L 325 130 Z"/>
                    
                    <!-- Himachal Pradesh -->
                    <path class="state" data-state="Himachal Pradesh" d="M 360 115 L 390 110 L 400 125 L 390 140 L 370 135 Z"/>
                    
                    <!-- Uttarakhand -->
                    <path class="state" data-state="Uttarakhand" d="M 400 125 L 420 130 L 425 145 L 410 155 L 395 150 Z"/>
                    
                    <!-- Delhi -->
                    <circle class="state" data-state="Delhi" cx="380" cy="180" r="15"/>
                    
                    <!-- Rajasthan -->
                    <path class="state" data-state="Rajasthan" d="M 240 160 L 320 150 L 360 170 L 370 200 L 360 250 L 320 280 L 270 290 L 240 270 L 230 220 L 235 180 Z"/>
                    
                    <!-- Uttar Pradesh -->
                    <path class="state" data-state="Uttar Pradesh" d="M 380 150 L 480 160 L 510 180 L 520 220 L 500 250 L 450 245 L 400 230 L 370 210 L 365 180 Z"/>
                    
                    <!-- Gujarat -->
                    <path class="state" data-state="Gujarat" d="M 180 240 L 240 250 L 270 280 L 280 320 L 270 360 L 240 380 L 200 390 L 170 370 L 160 330 L 165 280 Z"/>
                    
                    <!-- Maharashtra -->
                    <path class="state" data-state="Maharashtra" d="M 240 320 L 320 310 L 380 330 L 400 370 L 390 420 L 350 440 L 300 430 L 250 410 L 230 370 Z"/>
                    
                    <!-- Madhya Pradesh -->
                    <path class="state" data-state="Madhya Pradesh" d="M 320 250 L 430 240 L 470 260 L 480 300 L 460 340 L 410 350 L 360 340 L 320 310 Z"/>
                    
                    <!-- Bihar -->
                    <path class="state" data-state="Bihar" d="M 470 220 L 530 230 L 540 260 L 520 280 L 480 275 L 460 260 Z"/>
                    
                    <!-- West Bengal -->
                    <path class="state" data-state="West Bengal" d="M 520 240 L 560 250 L 570 280 L 560 310 L 540 320 L 510 310 L 500 280 Z"/>
                    
                    <!-- Odisha -->
                    <path class="state" data-state="Odisha" d="M 480 310 L 520 320 L 530 360 L 520 390 L 490 395 L 460 380 L 465 340 Z"/>
                    
                    <!-- Chhattisgarh -->
                    <path class="state" data-state="Chhattisgarh" d="M 430 330 L 475 340 L 480 380 L 460 410 L 430 400 L 410 370 Z"/>
                    
                    <!-- Telangana -->
                    <path class="state" data-state="Telangana" d="M 390 390 L 440 400 L 445 430 L 430 450 L 400 445 L 380 420 Z"/>
                    
                    <!-- Andhra Pradesh -->
                    <path class="state" data-state="Andhra Pradesh" d="M 400 420 L 450 430 L 470 460 L 460 500 L 430 510 L 400 500 L 385 470 Z"/>
                    
                    <!-- Karnataka -->
                    <path class="state" data-state="Karnataka" d="M 330 430 L 390 440 L 410 480 L 400 520 L 370 540 L 330 535 L 300 510 L 295 470 Z"/>
                    
                    <!-- Goa -->
                    <path class="state" data-state="Goa" d="M 290 420 L 310 425 L 315 440 L 305 450 L 290 445 Z"/>
                    
                    <!-- Tamil Nadu -->
                    <path class="state" data-state="Tamil Nadu" d="M 360 520 L 410 525 L 420 560 L 410 590 L 380 600 L 350 595 L 330 570 L 335 540 Z"/>
                    
                    <!-- Kerala -->
                    <path class="state" data-state="Kerala" d="M 320 530 L 350 540 L 355 580 L 345 615 L 320 620 L 300 600 L 295 560 Z"/>
                </g>
                
                <!-- Markers container -->
                <g id="markers-container"></g>
            </svg>
        `;

        mapContainer.innerHTML = svg;
        this.addStateInteractivity();
    },

    // Add interactivity to states
    addStateInteractivity() {
        const states = document.querySelectorAll('.state');
        
        states.forEach(state => {
            state.addEventListener('click', () => {
                const stateName = state.dataset.state;
                this.handleStateClick(stateName);
            });
        });
    },

    // Handle state click
    handleStateClick(stateName) {
        console.log('State clicked:', stateName);
        // Could trigger search for that state
        const hcpSearch = document.getElementById('hcpSearch');
        hcpSearch.value = stateName;
        App.renderHCPDatabase(stateName);
    },

    // Update map based on HCP data
    updateMap(hcpData) {
        // Reset all states
        const states = document.querySelectorAll('.state');
        states.forEach(state => {
            state.classList.remove('highlighted');
        });

        // Get states with data
        const statesWithData = new Set();
        hcpData.forEach(hcp => {
            statesWithData.add(hcp.state);
        });

        // Highlight states with data
        states.forEach(state => {
            const stateName = state.dataset.state;
            if (statesWithData.has(stateName)) {
                state.classList.add('highlighted');
            }
        });

        // Add markers for HCP locations
        this.addMarkers(hcpData);
    },

    // Add markers for HCP locations
    addMarkers(hcpData) {
        const markersContainer = document.querySelector('#markers-container');
        if (!markersContainer) return;

        markersContainer.innerHTML = '';

        // Map city coordinates (approximate positions on our SVG)
        const cityCoordinates = {
            'Bengaluru': { x: 380, y: 480 },
            'Delhi': { x: 380, y: 180 },
            'Mumbai': { x: 300, y: 380 },
            'Kolkata': { x: 545, y: 280 },
            'Hyderabad': { x: 410, y: 420 },
            'Chennai': { x: 395, y: 560 },
            'Pune': { x: 320, y: 390 },
            'Ahmedabad': { x: 240, y: 300 }
        };

        hcpData.forEach(hcp => {
            const coords = cityCoordinates[hcp.city];
            if (coords) {
                const marker = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
                marker.setAttribute('class', 'marker');
                marker.setAttribute('cx', coords.x);
                marker.setAttribute('cy', coords.y);
                marker.setAttribute('r', Math.min(hcp.hcp_count / 5, 10) + 3);
                
                const title = document.createElementNS('http://www.w3.org/2000/svg', 'title');
                title.textContent = `${hcp.city}: ${hcp.hcp_count} HCPs`;
                marker.appendChild(title);
                
                markersContainer.appendChild(marker);
            }
        });
    }
};

// Initialize map when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    IndiaMap.initialize();
});
