/**
 * Interactive Map Manager for HCP Database
 * Using Leaflet.js with OpenStreetMap tiles and marker clustering
 */

const MapManager = {
    map: null,
    markerClusterGroup: null,
    allMarkers: [],
    currentBounds: null,
    clusteringEnabled: true,
    selectedMarker: null,

    /**
     * Initialize the Leaflet map centered on India
     */
    initialize() {
        // Create map instance centered on India
        this.map = L.map('mapContainer', {
            center: [20.5937, 78.9629], // India center coordinates
            zoom: 5,
            minZoom: 4,
            maxZoom: 18,
            zoomControl: true
        });

        // Add OpenStreetMap tile layer
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
            maxZoom: 19
        }).addTo(this.map);

        // Initialize marker cluster group
        this.markerClusterGroup = L.markerClusterGroup({
            spiderfyOnMaxZoom: true,
            showCoverageOnHover: true,
            zoomToBoundsOnClick: true,
            maxClusterRadius: 80,
            iconCreateFunction: (cluster) => {
                const count = cluster.getChildCount();
                let size = 'small';
                if (count > 10) size = 'medium';
                if (count > 20) size = 'large';
                
                return L.divIcon({
                    html: `<div><span>${count}</span></div>`,
                    className: `marker-cluster marker-cluster-${size}`,
                    iconSize: L.point(40, 40)
                });
            }
        });

        this.map.addLayer(this.markerClusterGroup);

        // Map event listeners
        this.map.on('moveend', () => this.handleMapMove());
        this.map.on('zoomend', () => this.handleMapMove());

        console.log('Map initialized successfully');
    },

    /**
     * Create custom icon for facility type (updated for HCP Database)
     */
    createCustomIcon(facilityType, isSelected = false) {
        // Icon mapping based on Hospital_Type
        const iconMap = {
            'Clinic': 'fa-user-md',              // Doctor icon
            'Hospital': 'fa-hospital',           // Hospital building icon
            'Medical College': 'fa-graduation-cap', // Graduation cap icon
            'default': 'fa-hospital'
        };
        
        // Color mapping based on Hospital_Type
        const iconColors = {
            'Clinic': '#2563eb',         // Blue
            'Hospital': '#16a34a',       // Green
            'Medical College': '#dc2626', // Red
            'default': '#6366f1'         // Indigo
        };

        const icon = iconMap[facilityType] || iconMap['default'];
        const color = iconColors[facilityType] || iconColors['default'];
        
        const iconHtml = `
            <div class="custom-marker ${isSelected ? 'selected' : ''}" style="background-color: ${color};">
                <i class="fas ${icon}"></i>
            </div>
        `;

        return L.divIcon({
            html: iconHtml,
            className: 'custom-marker-wrapper',
            iconSize: [32, 32],
            iconAnchor: [16, 32],
            popupAnchor: [0, -32]
        });
    },

    /**
     * Add markers for HCP locations
     */
    addMarkers(locations) {
        // Clear existing markers
        this.clearMarkers();

        if (!locations || locations.length === 0) {
            console.log('No locations to display');
            return;
        }

        locations.forEach(location => {
            if (!location.latitude || !location.longitude) {
                console.warn('Location missing coordinates:', location);
                return;
            }

            // Handle both old schema (facility_type) and new schema (hospital_type)
            const facilityType = location.hospital_type || location.facility_type || 'Hospital';
            const icon = this.createCustomIcon(facilityType);
            const marker = L.marker([location.latitude, location.longitude], { icon });

            // Create popup content
            const popupContent = this.createPopupContent(location);
            marker.bindPopup(popupContent, {
                maxWidth: 300,
                className: 'facility-popup'
            });

            // Marker click handler
            marker.on('click', () => {
                this.selectMarker(marker, location);
                this.highlightLocationInList(location.id);
            });

            // Store location data with marker
            marker.locationData = location;
            this.allMarkers.push(marker);

            // Add to cluster group or directly to map
            if (this.clusteringEnabled) {
                this.markerClusterGroup.addLayer(marker);
            } else {
                marker.addTo(this.map);
            }
        });

        console.log(`Added ${this.allMarkers.length} markers to map`);
    },

    /**
     * Create popup content for a location (updated for HCP Database)
     */
    createPopupContent(location) {
        // Handle both old schema (facility_name) and new schema (hospital_clinic_name)
        const name = location.hospital_clinic_name || location.facility_name || 'Unknown Facility';
        const hospitalType = location.hospital_type || location.facility_type || 'Unknown';
        const address = location.full_address || location.address || 'Address not available';
        const city = location.city || '';
        const state = location.state || '';
        const cityState = location.city_state || `${city}, ${state}`;
        
        // Handle therapy areas (new schema: array) or specialties (old schema: array/string)
        let therapyAreasHtml = '';
        if (location.therapy_areas && Array.isArray(location.therapy_areas) && location.therapy_areas.length > 0) {
            const displayAreas = location.therapy_areas.slice(0, 3);
            const remainingCount = location.therapy_areas.length - 3;
            therapyAreasHtml = `
                <p class="popup-therapy">
                    <i class="fas fa-stethoscope"></i> 
                    <strong>Specialties:</strong> ${displayAreas.join(', ')}
                    ${remainingCount > 0 ? ` <span style="color: #6fa8dc;">+${remainingCount} more</span>` : ''}
                </p>
            `;
        } else if (location.specialties) {
            const specialties = Array.isArray(location.specialties) 
                ? location.specialties.join(', ') 
                : location.specialties;
            therapyAreasHtml = `
                <p class="popup-therapy">
                    <i class="fas fa-stethoscope"></i> 
                    <strong>Specialties:</strong> ${specialties}
                </p>
            `;
        }
        
        // Handle phone numbers (new schema: array) or contact (old schema: string)
        let phoneHtml = '';
        if (location.phone_numbers && Array.isArray(location.phone_numbers) && location.phone_numbers.length > 0) {
            phoneHtml = `
                <p class="popup-phone">
                    <i class="fas fa-phone"></i> ${location.phone_numbers[0]}
                </p>
            `;
        } else if (location.contact) {
            phoneHtml = `
                <p class="popup-phone">
                    <i class="fas fa-phone"></i> ${location.contact}
                </p>
            `;
        }
        
        // Email
        const emailHtml = location.email ? `
            <p class="popup-email">
                <i class="fas fa-envelope"></i> 
                <a href="mailto:${location.email}" style="color: #6fa8dc; text-decoration: none;">
                    ${location.email}
                </a>
            </p>
        ` : '';
        
        // Website
        const websiteHtml = location.website ? `
            <p class="popup-website">
                <i class="fas fa-globe"></i> 
                <a href="${location.website}" target="_blank" rel="noopener noreferrer" 
                   style="color: #6fa8dc; text-decoration: none;">
                    Visit Website
                </a>
            </p>
        ` : '';
        
        // HCP count
        const hcpCount = location.hcp_count || 0;

        return `
            <div class="popup-content" style="min-width: 250px;">
                <h4 style="margin: 0 0 12px 0; font-size: 16px; font-weight: 600; color: #2c2c2c;">
                    ${name}
                </h4>
                <div class="popup-badge" style="display: inline-block; padding: 4px 10px; background: #f0f7fb; 
                     color: #6fa8dc; border: 1px solid #6fa8dc; border-radius: 12px; font-size: 12px; 
                     font-weight: 500; margin-bottom: 12px;">
                    ${hospitalType}
                </div>
                <p class="popup-address" style="margin: 8px 0; font-size: 13px; color: #666; line-height: 1.5;">
                    <i class="fas fa-map-marker-alt" style="width: 16px; color: #999;"></i> ${address}
                </p>
                <p class="popup-location" style="margin: 8px 0; font-size: 13px; color: #666;">
                    <i class="fas fa-location-dot" style="width: 16px; color: #999;"></i> ${cityState}
                </p>
                ${therapyAreasHtml}
                <p class="popup-hcp" style="margin: 8px 0; font-size: 13px; color: #666;">
                    <i class="fas fa-user-md" style="width: 16px; color: #999;"></i> 
                    <strong>${hcpCount} HCPs</strong>
                </p>
                ${phoneHtml}
                ${emailHtml}
                ${websiteHtml}
            </div>
        `;
    },

    /**
     * Clear all markers from the map
     */
    clearMarkers() {
        this.markerClusterGroup.clearLayers();
        this.allMarkers.forEach(marker => marker.remove());
        this.allMarkers = [];
        this.selectedMarker = null;
    },

    /**
     * Zoom to a specific location
     */
    zoomToLocation(location) {
        if (!location.latitude || !location.longitude) return;

        this.map.setView([location.latitude, location.longitude], 13, {
            animate: true,
            duration: 1
        });

        // Find and open the marker's popup
        const marker = this.allMarkers.find(m => 
            m.locationData && m.locationData.id === location.id
        );

        if (marker) {
            marker.openPopup();
            this.selectMarker(marker, location);
        }
    },

    /**
     * Zoom to fit multiple locations
     */
    zoomToBounds(locations) {
        if (!locations || locations.length === 0) return;

        const validLocations = locations.filter(loc => loc.latitude && loc.longitude);
        if (validLocations.length === 0) return;

        if (validLocations.length === 1) {
            this.zoomToLocation(validLocations[0]);
            return;
        }

        const bounds = L.latLngBounds(
            validLocations.map(loc => [loc.latitude, loc.longitude])
        );

        this.map.fitBounds(bounds, {
            padding: [50, 50],
            maxZoom: 12,
            animate: true
        });
    },

    /**
     * Reset map view to India
     */
    resetView() {
        this.map.setView([20.5937, 78.9629], 5, {
            animate: true,
            duration: 1
        });
        this.deselectMarker();
    },

    /**
     * Toggle marker clustering
     */
    toggleClustering() {
        this.clusteringEnabled = !this.clusteringEnabled;

        // Remove all markers
        this.markerClusterGroup.clearLayers();
        this.allMarkers.forEach(marker => marker.remove());

        // Re-add markers with or without clustering
        this.allMarkers.forEach(marker => {
            if (this.clusteringEnabled) {
                this.markerClusterGroup.addLayer(marker);
            } else {
                marker.addTo(this.map);
            }
        });

        // Update toggle button text
        const toggleText = document.getElementById('clusterToggleText');
        if (toggleText) {
            toggleText.textContent = `Cluster: ${this.clusteringEnabled ? 'On' : 'Off'}`;
        }

        console.log('Clustering:', this.clusteringEnabled ? 'enabled' : 'disabled');
    },

    /**
     * Select a marker (highlight it)
     */
    selectMarker(marker, location) {
        // Deselect previous marker
        this.deselectMarker();

        // Update icon to selected state
        const selectedIcon = this.createCustomIcon(location.facility_type, true);
        marker.setIcon(selectedIcon);
        this.selectedMarker = marker;
    },

    /**
     * Deselect current marker
     */
    deselectMarker() {
        if (this.selectedMarker && this.selectedMarker.locationData) {
            const normalIcon = this.createCustomIcon(this.selectedMarker.locationData.facility_type, false);
            this.selectedMarker.setIcon(normalIcon);
            this.selectedMarker = null;
        }
    },

    /**
     * Highlight corresponding location in the list
     */
    highlightLocationInList(locationId) {
        // Remove previous highlights
        document.querySelectorAll('.hcp-card').forEach(card => {
            card.classList.remove('selected');
        });

        // Highlight the matching card
        const card = document.querySelector(`.hcp-card[data-location-id="${locationId}"]`);
        if (card) {
            card.classList.add('selected');
            card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
    },

    /**
     * Handle map movement (pan/zoom)
     */
    handleMapMove() {
        this.currentBounds = this.map.getBounds();
        
        // Get visible markers
        const visibleMarkers = this.allMarkers.filter(marker => {
            const latLng = marker.getLatLng();
            return this.currentBounds.contains(latLng);
        });

        console.log(`Visible markers: ${visibleMarkers.length}/${this.allMarkers.length}`);
        
        // Update location list based on visible area (optional)
        // You can implement this to filter the list based on map bounds
    },

    /**
     * Search for a location and zoom to it
     */
    async searchLocation(query) {
        if (!query || query.trim() === '') return;

        // Simple local search through markers
        const searchTerm = query.toLowerCase();
        const matchingMarkers = this.allMarkers.filter(marker => {
            const loc = marker.locationData;
            return loc.city.toLowerCase().includes(searchTerm) ||
                   loc.state.toLowerCase().includes(searchTerm) ||
                   loc.region.toLowerCase().includes(searchTerm) ||
                   loc.facility_name.toLowerCase().includes(searchTerm);
        });

        if (matchingMarkers.length > 0) {
            const locations = matchingMarkers.map(m => m.locationData);
            this.zoomToBounds(locations);
            return locations;
        } else {
            console.log('No locations found for:', query);
            return [];
        }
    },

    /**
     * Filter markers by therapy area
     */
    filterByTherapyArea(therapyArea) {
        const filtered = this.allMarkers.filter(marker => 
            marker.locationData.therapy_area === therapyArea
        );

        if (filtered.length > 0) {
            const locations = filtered.map(m => m.locationData);
            this.zoomToBounds(locations);
            return locations;
        }
        return [];
    },

    /**
     * Get current map center and zoom
     */
    getMapState() {
        return {
            center: this.map.getCenter(),
            zoom: this.map.getZoom(),
            bounds: this.map.getBounds()
        };
    }
};

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = MapManager;
}
