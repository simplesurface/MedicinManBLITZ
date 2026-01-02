/**
 * One-time SVG normalizer for India Map:
 * - Converts region IDs like 'ap', 'mh', 'kl' into 'IN-AP', 'IN-MH', 'IN-KL' format
 * - Adds class="state-path" and data-state="..." for all regions
 * - Outputs a ready-to-paste SVG string for generateIndiaSVG()
 *
 * Source: @svg-maps/india (https://www.npmjs.com/package/@svg-maps/india)
 * 
 * Usage:
 *   node tools/build-india-svg.js data/svg-maps-india.svg data/india-transformed.svg
 */

const fs = require("fs");

const [,, inFile, outFile] = process.argv;
if (!inFile || !outFile) {
  console.error("Usage: node tools/build-india-svg.js input.svg output.svg");
  process.exit(1);
}

// Mapping: source lowercase id -> { targetId, dataState }
const REGION_MAP = {
  'an': { id: 'IN-AN', dataState: 'Andaman & Nic.' },
  'ap': { id: 'IN-AP', dataState: 'Andhra Pradesh' },
  'ar': { id: 'IN-AR', dataState: 'Arunachal Pr.' },
  'as': { id: 'IN-AS', dataState: 'Assam' },
  'br': { id: 'IN-BR', dataState: 'Bihar' },
  'ch': { id: 'IN-CH', dataState: 'Chandigarh' },
  'ct': { id: 'IN-CT', dataState: 'Chhattisgarh' },
  'dn': { id: 'IN-DN', dataState: 'D & NH / D & D' }, // Dadra Nagar Haveli
  'dd': { id: 'IN-DD', dataState: 'D & NH / D & D' }, // Daman & Diu (merged with DN)
  'dl': { id: 'IN-DL', dataState: 'Delhi NCR' },
  'ga': { id: 'IN-GA', dataState: 'Goa' },
  'gj': { id: 'IN-GJ', dataState: 'Gujarat' },
  'hr': { id: 'IN-HR', dataState: 'Haryana' },
  'hp': { id: 'IN-HP', dataState: 'Himachal Pr.' },
  'jk': { id: 'IN-JK', dataState: 'J & K' },
  'jh': { id: 'IN-JH', dataState: 'Jharkhand' },
  'ka': { id: 'IN-KA', dataState: 'Karnataka' },
  'kl': { id: 'IN-KL', dataState: 'Kerala' },
  'ld': { id: 'IN-LD', dataState: 'Lakshadweep' },
  'mp': { id: 'IN-MP', dataState: 'Madhya Pradesh' },
  'mh': { id: 'IN-MH', dataState: 'Maharashtra' },
  'mn': { id: 'IN-MN', dataState: 'Manipur' },
  'ml': { id: 'IN-ML', dataState: 'Meghalaya' },
  'mz': { id: 'IN-MZ', dataState: 'Mizoram' },
  'nl': { id: 'IN-NL', dataState: 'Nagaland' },
  'or': { id: 'IN-OR', dataState: 'Odisha' },
  'py': { id: 'IN-PY', dataState: 'Puducherry' },
  'pb': { id: 'IN-PB', dataState: 'Punjab' },
  'rj': { id: 'IN-RJ', dataState: 'Rajasthan' },
  'sk': { id: 'IN-SK', dataState: 'Sikkim' },
  'tn': { id: 'IN-TN', dataState: 'Tamil Nadu' },
  'tg': { id: 'IN-TG', dataState: 'Telangana' },
  'tr': { id: 'IN-TR', dataState: 'Tripura' },
  'up': { id: 'IN-UP', dataState: 'Uttar Pradesh' },
  'ut': { id: 'IN-UT', dataState: 'Uttarakhand' },
  'wb': { id: 'IN-WB', dataState: 'West Bengal' },
};

let svg = fs.readFileSync(inFile, "utf8");

// Transform each path element
svg = svg.replace(/<path\s+id="([^"]+)"\s+name="[^"]*"\s+d="([^"]+)"\s*\/>/g, (match, sourceId, pathD) => {
  const mapping = REGION_MAP[sourceId];
  if (!mapping) {
    console.warn(`Unknown region ID: ${sourceId}`);
    return match;
  }
  
  return `<path id="${mapping.id}" class="state-path" data-state="${mapping.dataState}" d="${pathD}"/>`;
});

// Extract the viewBox
const viewBoxMatch = svg.match(/viewBox="([^"]+)"/);
const viewBox = viewBoxMatch ? viewBoxMatch[1] : "0 0 612 696";

// Extract all transformed paths
const paths = svg.match(/<path[^>]+\/>/g) || [];

// Build final SVG
const output = `<svg viewBox="${viewBox}" class="india-map-svg" id="indiaMapSvg" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet">
  <defs>
    <style>
      .state-path { 
        fill: #e8e8e8; 
        stroke: #ffffff; 
        stroke-width: 0.5; 
        cursor: pointer; 
        transition: all 0.2s ease;
      }
      .state-path:hover { 
        stroke: #374151; 
        stroke-width: 1; 
        filter: brightness(0.95);
      }
      .state-path.selected { 
        stroke: #1a56db; 
        stroke-width: 1.5;
        filter: drop-shadow(0 0 3px rgba(26,86,219,0.4));
      }
      .state-label { 
        font-size: 8px; 
        fill: #374151; 
        pointer-events: none; 
        font-weight: 500;
        text-anchor: middle;
        font-family: Inter, system-ui, sans-serif;
      }
      .state-label.small { font-size: 6px; }
    </style>
  </defs>
  
  <g id="india-states">
${paths.join('\n')}
  </g>
  
  <!-- Note: Ladakh (IN-LA) needs to be added manually as it was created after this SVG source -->
</svg>`;

fs.writeFileSync(outFile, output, "utf8");
console.log(`Transformed SVG written to: ${outFile}`);
console.log(`Total regions processed: ${paths.length}`);
