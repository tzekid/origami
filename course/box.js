// Traditional masu box. Original lesson text, illustrations and crease geometry.
// Traditional fold references: https://www.origamiforblinde.dk/en/models/masu.html
// https://earlychildhood.qld.gov.au/newsResources/Documents/sallys-drawer-masu-box.PDF
// Regenerate with python3 authoring/box/render.py --write (Python + NumPy).
// Each drawing is a still. Spatial faces are ordered by projected overlap.
const boxArt = (() => {
  const frames = {
    findCenter: `<svg xmlns="http://www.w3.org/2000/svg" focusable="false" viewBox="0 0 370 300" aria-hidden="true">
<polygon points="59.55,150.00 185.00,24.55 310.45,150.00 185.00,275.45" fill="#f5ecd7" stroke="#314840" stroke-width="1.8"/>
<path d="M66 150L188.23 27.77M74 150L192.23 31.77M82 150L196.23 35.77M90 150L200.23 39.77M98 150L204.23 43.77M106 150L208.23 47.77M114 150L212.23 51.77M122 150L216.23 55.77M130 150L220.23 59.77M138 150L224.23 63.77M146 150L228.23 67.77M154 150L232.23 71.77M162 150L236.23 75.77M170 150L240.23 79.77M178 150L244.23 83.77M186 150L248.23 87.77M194 150L252.23 91.77M202 150L256.23 95.77M210 150L260.23 99.77M218 150L264.23 103.77M226 150L268.23 107.77M234 150L272.23 111.77M242 150L276.23 115.77M250 150L280.23 119.77M258 150L284.23 123.77M266 150L288.23 127.77M274 150L292.23 131.77M282 150L296.23 135.77M290 150L300.23 139.77M298 150L304.23 143.77M306 150L308.23 147.77" fill="none" stroke="#51645c" stroke-width="1.3"/>
<polyline points="59.55,150.00 310.45,150.00" stroke="#52645b" fill="none" stroke-width="2" stroke-dasharray="5 4"/>
<polyline points="185.00,24.55 185.00,275.45" stroke="#28463d" fill="none" stroke-width="2" />
<circle cx="185.0" cy="24.54545454545456" r="3" fill="#263e35"/>
<circle cx="185.0" cy="275.45454545454544" r="3.3" fill="white" stroke="#263e35" stroke-width="1.5"/>
<polyline points="189.00,262.45 185.00,270.95 181.00,262.45" stroke="#28463d" stroke-width="2.4" fill="none"/>
</svg>`,
    centerMarked: `<svg xmlns="http://www.w3.org/2000/svg" focusable="false" viewBox="0 0 370 300" aria-hidden="true">
<polygon points="59.55,150.00 185.00,24.55 310.45,150.00 185.00,275.45" fill="#f5ecd7" stroke="#314840" stroke-width="1.8"/>
<polyline points="59.55,150.00 310.45,150.00" stroke="#52645b" fill="none" stroke-width="2" stroke-dasharray="5 4"/>
<polyline points="185.00,24.55 185.00,275.45" stroke="#52645b" fill="none" stroke-width="2" stroke-dasharray="5 4"/>
<circle cx="185.0" cy="150.0" r="3.2" fill="#263e35"/>
</svg>`,
    foldLeftPoint: `<svg xmlns="http://www.w3.org/2000/svg" focusable="false" viewBox="0 0 370 300" aria-hidden="true">
<polygon points="59.55,150.00 185.00,24.55 310.45,150.00 185.00,275.45" fill="#f5ecd7" stroke="#314840" stroke-width="1.8"/>
<path d="M62.77 153.23L122.27 93.73M66.77 157.23L122.27 101.73M70.77 161.23L122.27 109.73M74.77 165.23L122.27 117.73M78.77 169.23L122.27 125.73M82.77 173.23L122.27 133.73M86.77 177.23L122.27 141.73M90.77 181.23L122.27 149.73M94.77 185.23L122.27 157.73M98.77 189.23L122.27 165.73M102.77 193.23L122.27 173.73M106.77 197.23L122.27 181.73M110.77 201.23L122.27 189.73M114.77 205.23L122.27 197.73M118.77 209.23L122.27 205.73" fill="none" stroke="#51645c" stroke-width="1.3"/>
<polyline points="122.27,87.27 122.27,212.73" stroke="#52645b" fill="none" stroke-width="2" stroke-dasharray="5 4"/>
<polyline points="59.55,150.00 185.00,150.00" stroke="#28463d" fill="none" stroke-width="2" />
<circle cx="59.54545454545456" cy="150.0" r="3" fill="#263e35"/>
<circle cx="185.0" cy="150.0" r="3.3" fill="white" stroke="#263e35" stroke-width="1.5"/>
<polyline points="172.00,146.00 180.50,150.00 172.00,154.00" stroke="#28463d" stroke-width="2.4" fill="none"/>
</svg>`,
    twoSideFlaps: `<svg xmlns="http://www.w3.org/2000/svg" focusable="false" viewBox="0 0 370 300" aria-hidden="true">
<polygon points="122.27,87.27 185.00,24.55 247.73,87.27 247.73,212.73 185.00,275.45 122.27,212.73" fill="#f5ecd7" stroke="#314840" stroke-width="1.8"/>
<polygon points="122.27,87.27 185.00,150.00 122.27,212.73" fill="#a4c7b9" stroke="#314840" stroke-width="1.8"/>
<polygon points="247.73,87.27 185.00,150.00 247.73,212.73" fill="#a4c7b9" stroke="#314840" stroke-width="1.8"/>
<circle cx="185.0" cy="150.0" r="3.2" fill="#263e35"/>
</svg>`,
    foldFarPoint: `<svg xmlns="http://www.w3.org/2000/svg" focusable="false" viewBox="0 0 370 300" aria-hidden="true">
<polygon points="122.27,87.27 185.00,24.55 247.73,87.27 247.73,212.73 185.00,275.45 122.27,212.73" fill="#f5ecd7" stroke="#314840" stroke-width="1.8"/>
<polygon points="122.27,87.27 185.00,150.00 122.27,212.73" fill="#a4c7b9" stroke="#314840" stroke-width="1.8"/>
<polygon points="247.73,87.27 185.00,150.00 247.73,212.73" fill="#a4c7b9" stroke="#314840" stroke-width="1.8"/>
<path d="M128.73 87.27L188.23 27.77M136.73 87.27L192.23 31.77M144.73 87.27L196.23 35.77M152.73 87.27L200.23 39.77M160.73 87.27L204.23 43.77M168.73 87.27L208.23 47.77M176.73 87.27L212.23 51.77M184.73 87.27L216.23 55.77M192.73 87.27L220.23 59.77M200.73 87.27L224.23 63.77M208.73 87.27L228.23 67.77M216.73 87.27L232.23 71.77M224.73 87.27L236.23 75.77M232.73 87.27L240.23 79.77M240.73 87.27L244.23 83.77" fill="none" stroke="#51645c" stroke-width="1.3"/>
<polyline points="122.27,87.27 247.73,87.27" stroke="#52645b" fill="none" stroke-width="2" stroke-dasharray="5 4"/>
<polyline points="185.00,24.55 185.00,150.00" stroke="#28463d" fill="none" stroke-width="2" />
<circle cx="185.0" cy="24.54545454545456" r="3" fill="#263e35"/>
<circle cx="185.0" cy="150.0" r="3.3" fill="white" stroke="#263e35" stroke-width="1.5"/>
<polyline points="189.00,137.00 185.00,145.50 181.00,137.00" stroke="#28463d" stroke-width="2.4" fill="none"/>
</svg>`,
    fourFlaps: `<svg xmlns="http://www.w3.org/2000/svg" focusable="false" viewBox="0 0 370 300" aria-hidden="true">
<polygon points="70.00,35.00 70.00,35.00 300.00,35.00 300.00,35.00 300.00,265.00 300.00,265.00 70.00,265.00 70.00,265.00" fill="#f5ecd7" stroke="#314840" stroke-width="1.8"/>
<polygon points="70.00,35.00 185.00,150.00 70.00,265.00" fill="#a4c7b9" stroke="#314840" stroke-width="1.8"/>
<polygon points="300.00,35.00 185.00,150.00 300.00,265.00" fill="#a4c7b9" stroke="#314840" stroke-width="1.8"/>
<polygon points="70.00,35.00 185.00,150.00 300.00,35.00" fill="#a4c7b9" stroke="#314840" stroke-width="1.8"/>
<polygon points="70.00,265.00 185.00,150.00 300.00,265.00" fill="#a4c7b9" stroke="#314840" stroke-width="1.8"/>
<circle cx="185.0" cy="150.0" r="3.2" fill="#263e35"/>
</svg>`,
    creaseSideEdges: `<svg xmlns="http://www.w3.org/2000/svg" focusable="false" viewBox="0 0 370 300" aria-hidden="true">
<polygon points="70.00,35.00 70.00,35.00 300.00,35.00 300.00,35.00 300.00,265.00 300.00,265.00 70.00,265.00 70.00,265.00" fill="#f5ecd7" stroke="#314840" stroke-width="1.8"/>
<polygon points="70.00,35.00 185.00,150.00 70.00,265.00" fill="#a4c7b9" stroke="#314840" stroke-width="1.8"/>
<polygon points="300.00,35.00 185.00,150.00 300.00,265.00" fill="#a4c7b9" stroke="#314840" stroke-width="1.8"/>
<polygon points="70.00,35.00 185.00,150.00 300.00,35.00" fill="#a4c7b9" stroke="#314840" stroke-width="1.8"/>
<polygon points="70.00,265.00 185.00,150.00 300.00,265.00" fill="#a4c7b9" stroke="#314840" stroke-width="1.8"/>
<path d="M70 42L77 35M70 50L85 35M70 58L93 35M70 66L101 35M70 74L109 35M70 82L117 35M70 90L125 35M70 98L127.5 40.5M70 106L127.5 48.5M70 114L127.5 56.5M70 122L127.5 64.5M70 130L127.5 72.5M70 138L127.5 80.5M70 146L127.5 88.5M70 154L127.5 96.5M70 162L127.5 104.5M70 170L127.5 112.5M70 178L127.5 120.5M70 186L127.5 128.5M70 194L127.5 136.5M70 202L127.5 144.5M70 210L127.5 152.5M70 218L127.5 160.5M70 226L127.5 168.5M70 234L127.5 176.5M70 242L127.5 184.5M70 250L127.5 192.5M70 258L127.5 200.5M71 265L127.5 208.5M79 265L127.5 216.5M87 265L127.5 224.5M95 265L127.5 232.5M103 265L127.5 240.5M111 265L127.5 248.5M119 265L127.5 256.5M127 265L127.5 264.5" fill="none" stroke="#51645c" stroke-width="1.3"/>
<polyline points="127.50,35.00 127.50,265.00" stroke="#52645b" fill="none" stroke-width="2" stroke-dasharray="5 4"/>
<polyline points="70.00,150.00 185.00,150.00" stroke="#28463d" fill="none" stroke-width="2" />
<circle cx="70.0" cy="150.0" r="3" fill="#263e35"/>
<circle cx="185.0" cy="150.0" r="3.3" fill="white" stroke="#263e35" stroke-width="1.5"/>
<polyline points="172.00,146.00 180.50,150.00 172.00,154.00" stroke="#28463d" stroke-width="2.4" fill="none"/>
</svg>`,
    markedSideEdges: `<svg xmlns="http://www.w3.org/2000/svg" focusable="false" viewBox="0 0 370 300" aria-hidden="true">
<polygon points="70.00,35.00 70.00,35.00 300.00,35.00 300.00,35.00 300.00,265.00 300.00,265.00 70.00,265.00 70.00,265.00" fill="#f5ecd7" stroke="#314840" stroke-width="1.8"/>
<polygon points="70.00,35.00 185.00,150.00 70.00,265.00" fill="#a4c7b9" stroke="#314840" stroke-width="1.8"/>
<polygon points="300.00,35.00 185.00,150.00 300.00,265.00" fill="#a4c7b9" stroke="#314840" stroke-width="1.8"/>
<polygon points="70.00,35.00 185.00,150.00 300.00,35.00" fill="#a4c7b9" stroke="#314840" stroke-width="1.8"/>
<polygon points="70.00,265.00 185.00,150.00 300.00,265.00" fill="#a4c7b9" stroke="#314840" stroke-width="1.8"/>
<polyline points="127.50,35.00 127.50,265.00" stroke="#52645b" fill="none" stroke-width="2" stroke-dasharray="5 4"/>
<polyline points="242.50,35.00 242.50,265.00" stroke="#52645b" fill="none" stroke-width="2" stroke-dasharray="5 4"/>
</svg>`,
    creaseEndEdges: `<svg xmlns="http://www.w3.org/2000/svg" focusable="false" viewBox="0 0 370 300" aria-hidden="true">
<polygon points="70.00,35.00 70.00,35.00 300.00,35.00 300.00,35.00 300.00,265.00 300.00,265.00 70.00,265.00 70.00,265.00" fill="#f5ecd7" stroke="#314840" stroke-width="1.8"/>
<polygon points="70.00,35.00 185.00,150.00 70.00,265.00" fill="#a4c7b9" stroke="#314840" stroke-width="1.8"/>
<polygon points="300.00,35.00 185.00,150.00 300.00,265.00" fill="#a4c7b9" stroke="#314840" stroke-width="1.8"/>
<polygon points="70.00,35.00 185.00,150.00 300.00,35.00" fill="#a4c7b9" stroke="#314840" stroke-width="1.8"/>
<polygon points="70.00,265.00 185.00,150.00 300.00,265.00" fill="#a4c7b9" stroke="#314840" stroke-width="1.8"/>
<path d="M70 210L72.5 207.5M70 218L80.5 207.5M70 226L88.5 207.5M70 234L96.5 207.5M70 242L104.5 207.5M70 250L112.5 207.5M70 258L120.5 207.5M71 265L128.5 207.5M79 265L136.5 207.5M87 265L144.5 207.5M95 265L152.5 207.5M103 265L160.5 207.5M111 265L168.5 207.5M119 265L176.5 207.5M127 265L184.5 207.5M135 265L192.5 207.5M143 265L200.5 207.5M151 265L208.5 207.5M159 265L216.5 207.5M167 265L224.5 207.5M175 265L232.5 207.5M183 265L240.5 207.5M191 265L248.5 207.5M199 265L256.5 207.5M207 265L264.5 207.5M215 265L272.5 207.5M223 265L280.5 207.5M231 265L288.5 207.5M239 265L296.5 207.5M247 265L300 212M255 265L300 220M263 265L300 228M271 265L300 236M279 265L300 244M287 265L300 252M295 265L300 260" fill="none" stroke="#51645c" stroke-width="1.3"/>
<polyline points="127.50,35.00 127.50,265.00" stroke="#52645b" fill="none" stroke-width="2" stroke-dasharray="5 4"/>
<polyline points="242.50,35.00 242.50,265.00" stroke="#52645b" fill="none" stroke-width="2" stroke-dasharray="5 4"/>
<polyline points="70.00,207.50 300.00,207.50" stroke="#52645b" fill="none" stroke-width="2" stroke-dasharray="5 4"/>
<polyline points="185.00,265.00 185.00,150.00" stroke="#28463d" fill="none" stroke-width="2" />
<circle cx="185.0" cy="265.0" r="3" fill="#263e35"/>
<circle cx="185.0" cy="150.0" r="3.3" fill="white" stroke="#263e35" stroke-width="1.5"/>
<polyline points="181.00,163.00 185.00,154.50 189.00,163.00" stroke="#28463d" stroke-width="2.4" fill="none"/>
</svg>`,
    markedFloor: `<svg xmlns="http://www.w3.org/2000/svg" focusable="false" viewBox="0 0 370 300" aria-hidden="true">
<polygon points="70.00,35.00 70.00,35.00 300.00,35.00 300.00,35.00 300.00,265.00 300.00,265.00 70.00,265.00 70.00,265.00" fill="#f5ecd7" stroke="#314840" stroke-width="1.8"/>
<polygon points="70.00,35.00 185.00,150.00 70.00,265.00" fill="#a4c7b9" stroke="#314840" stroke-width="1.8"/>
<polygon points="300.00,35.00 185.00,150.00 300.00,265.00" fill="#a4c7b9" stroke="#314840" stroke-width="1.8"/>
<polygon points="70.00,35.00 185.00,150.00 300.00,35.00" fill="#a4c7b9" stroke="#314840" stroke-width="1.8"/>
<polygon points="70.00,265.00 185.00,150.00 300.00,265.00" fill="#a4c7b9" stroke="#314840" stroke-width="1.8"/>
<polyline points="127.50,35.00 127.50,265.00" stroke="#52645b" fill="none" stroke-width="2" stroke-dasharray="5 4"/>
<polyline points="242.50,35.00 242.50,265.00" stroke="#52645b" fill="none" stroke-width="2" stroke-dasharray="5 4"/>
<polyline points="70.00,92.50 300.00,92.50" stroke="#52645b" fill="none" stroke-width="2" stroke-dasharray="5 4"/>
<polyline points="70.00,207.50 300.00,207.50" stroke="#52645b" fill="none" stroke-width="2" stroke-dasharray="5 4"/>
</svg>`,
    unfoldEndFlaps: `<svg xmlns="http://www.w3.org/2000/svg" focusable="false" viewBox="0 0 370 300" aria-hidden="true">
<polygon points="122.27,87.27 122.27,87.27 247.73,87.27 247.73,87.27 247.73,212.73 247.73,212.73 122.27,212.73 122.27,212.73" fill="#f5ecd7" stroke="#314840" stroke-width="1.8"/>
<polygon points="122.27,87.27 185.00,150.00 122.27,212.73" fill="#a4c7b9" stroke="#314840" stroke-width="1.8"/>
<polygon points="247.73,87.27 185.00,150.00 247.73,212.73" fill="#a4c7b9" stroke="#314840" stroke-width="1.8"/>
<polygon points="122.27,87.27 185.00,150.00 247.73,87.27" fill="#a4c7b9" stroke="#314840" stroke-width="1.8"/>
<polygon points="122.27,212.73 185.00,150.00 247.73,212.73" fill="#a4c7b9" stroke="#314840" stroke-width="1.8"/>
<path d="M125.5 90.5L128.73 87.27M129.5 94.5L136.73 87.27M133.5 98.5L144.73 87.27M137.5 102.5L152.73 87.27M141.5 106.5L160.73 87.27M145.5 110.5L168.73 87.27M149.5 114.5L176.73 87.27M153.5 118.5L184.73 87.27M157.5 122.5L192.73 87.27M161.5 126.5L200.73 87.27M165.5 130.5L208.73 87.27M169.5 134.5L216.73 87.27M173.5 138.5L224.73 87.27M177.5 142.5L232.73 87.27M181.5 146.5L240.73 87.27" fill="none" stroke="#51645c" stroke-width="1.3"/>
<path d="M123.27 212.73L185.5 150.5M131.27 212.73L189.5 154.5M139.27 212.73L193.5 158.5M147.27 212.73L197.5 162.5M155.27 212.73L201.5 166.5M163.27 212.73L205.5 170.5M171.27 212.73L209.5 174.5M179.27 212.73L213.5 178.5M187.27 212.73L217.5 182.5M195.27 212.73L221.5 186.5M203.27 212.73L225.5 190.5M211.27 212.73L229.5 194.5M219.27 212.73L233.5 198.5M227.27 212.73L237.5 202.5M235.27 212.73L241.5 206.5M243.27 212.73L245.5 210.5" fill="none" stroke="#51645c" stroke-width="1.3"/>
<polyline points="153.64,87.27 153.64,212.73" stroke="#52645b" fill="none" stroke-width="2" stroke-dasharray="5 4"/>
<polyline points="216.36,87.27 216.36,212.73" stroke="#52645b" fill="none" stroke-width="2" stroke-dasharray="5 4"/>
<polyline points="122.27,118.64 247.73,118.64" stroke="#52645b" fill="none" stroke-width="2" stroke-dasharray="5 4"/>
<polyline points="122.27,181.36 247.73,181.36" stroke="#52645b" fill="none" stroke-width="2" stroke-dasharray="5 4"/>
<polyline points="185.00,146.24 185.00,24.55" stroke="#28463d" fill="none" stroke-width="2" />
<circle cx="185.0" cy="146.23636363636365" r="3" fill="#263e35"/>
<circle cx="185.0" cy="24.54545454545456" r="3.3" fill="white" stroke="#263e35" stroke-width="1.5"/>
<polyline points="181.00,37.55 185.00,29.05 189.00,37.55" stroke="#28463d" stroke-width="2.4" fill="none"/>
<polyline points="185.00,153.76 185.00,275.45" stroke="#28463d" fill="none" stroke-width="2" />
<circle cx="185.0" cy="153.76363636363635" r="3" fill="#263e35"/>
<circle cx="185.0" cy="275.45454545454544" r="3.3" fill="white" stroke="#263e35" stroke-width="1.5"/>
<polyline points="189.00,262.45 185.00,270.95 181.00,262.45" stroke="#28463d" stroke-width="2.4" fill="none"/>
</svg>`,
    openedEnds: `<svg xmlns="http://www.w3.org/2000/svg" focusable="false" viewBox="0 0 370 300" aria-hidden="true">
<polygon points="122.27,87.27 185.00,24.55 247.73,87.27 247.73,212.73 185.00,275.45 122.27,212.73" fill="#f5ecd7" stroke="#314840" stroke-width="1.8"/>
<polygon points="122.27,87.27 185.00,150.00 122.27,212.73" fill="#a4c7b9" stroke="#314840" stroke-width="1.8"/>
<polygon points="247.73,87.27 185.00,150.00 247.73,212.73" fill="#a4c7b9" stroke="#314840" stroke-width="1.8"/>
<polyline points="153.64,87.27 153.64,212.73" stroke="#52645b" fill="none" stroke-width="2" stroke-dasharray="5 4"/>
<polyline points="216.36,87.27 216.36,212.73" stroke="#52645b" fill="none" stroke-width="2" stroke-dasharray="5 4"/>
<polyline points="122.27,118.64 247.73,118.64" stroke="#52645b" fill="none" stroke-width="2" stroke-dasharray="5 4"/>
<polyline points="122.27,181.36 247.73,181.36" stroke="#52645b" fill="none" stroke-width="2" stroke-dasharray="5 4"/>
</svg>`,
    holdFloor: `<svg xmlns="http://www.w3.org/2000/svg" focusable="false" viewBox="0 0 370 300" aria-hidden="true">
<polygon points="122.27,87.27 185.00,24.55 247.73,87.27 247.73,212.73 185.00,275.45 122.27,212.73" fill="#f5ecd7" stroke="#314840" stroke-width="1.8"/>
<polygon points="122.27,87.27 185.00,150.00 122.27,212.73" fill="#a4c7b9" stroke="#314840" stroke-width="1.8"/>
<polygon points="247.73,87.27 185.00,150.00 247.73,212.73" fill="#a4c7b9" stroke="#314840" stroke-width="1.8"/>
<polyline points="153.64,87.27 153.64,212.73" stroke="#52645b" fill="none" stroke-width="2" stroke-dasharray="5 4"/>
<polyline points="216.36,87.27 216.36,212.73" stroke="#52645b" fill="none" stroke-width="2" stroke-dasharray="5 4"/>
<polyline points="122.27,118.64 247.73,118.64" stroke="#52645b" fill="none" stroke-width="2" stroke-dasharray="5 4"/>
<polyline points="122.27,181.36 247.73,181.36" stroke="#52645b" fill="none" stroke-width="2" stroke-dasharray="5 4"/>
<circle cx="192.8409090909091" cy="157.8409090909091" r="4.3" fill="none" stroke="white" stroke-width="4"/>
<circle cx="192.8409090909091" cy="157.8409090909091" r="4.3" fill="none" stroke="#334d42" stroke-width="2"/>
</svg>`,
    channel: `<svg xmlns="http://www.w3.org/2000/svg" focusable="false" viewBox="0 0 560 390" aria-hidden="true">
<path d="M252.26 40.8L246.01 68.92L243.26 20.36L248.03 31.2Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M243.26 20.36L246.01 68.92L238.88 101.01L241.08 60.45Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M238.88 101.01L235.47 50.81L243.26 20.36L241.08 60.45Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M243.26 20.36L235.47 50.81L238.88 101.01L241.08 60.45Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M235.47 50.81L238.88 101.01L230.66 138L221.08 181.1L215.76 127.9L226.42 86.22Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M238.88 101.01L235.47 50.81L226.42 86.22L215.76 127.9L221.08 181.1L230.66 138Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M215.76 127.9L221.08 181.1L212.79 179.53L203.03 177.69Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M221.08 181.1L215.76 127.9L203.03 177.69L212.79 179.53Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M221.08 181.1L209.78 231.95L203.03 177.69L212.79 179.53Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M203.03 177.69L209.78 231.95L196.25 292.85L199.66 234.79Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M279.81 28.82L305.85 17.5L329.52 30.45L354.76 44.26L303.3 42.52L252.26 40.8Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M252.26 40.8L303.3 42.52L354.76 44.26L355.3 72.84L300.42 70.87L246.01 68.92Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M246.01 68.92L300.42 70.87L355.3 72.84L355.91 105.52L297.12 103.26L238.88 101.01Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M238.88 101.01L297.12 103.26L355.91 105.52L356.62 143.23L357.45 187.22L288.9 184.15L221.08 181.1L230.66 138Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M238.88 101.01L230.66 138L221.08 181.1L258.54 160.1L293.33 140.6L265.03 120.03ZM325.7 122.45L293.33 140.6L324.02 162.92L357.45 187.22L356.62 143.23L355.91 105.52Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M221.08 181.1L288.9 184.15L357.45 187.22L358.43 239.23L283.67 235.57L209.78 231.95Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M209.78 231.95L283.67 235.57L358.43 239.23L359.6 301.65L277.4 297.22L196.25 292.85Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M196.25 292.85L277.4 297.22L359.6 301.65L316.88 335.34L269.74 372.5L230.95 330.46Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M358.94 24.08L355.3 72.84L354.76 44.26L356.72 34.78Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M355.3 72.84L358.94 24.08L357.43 64.55L355.91 105.52Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M358.94 24.08L359.87 55.11L355.91 105.52L357.43 64.55Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M355.91 105.52L359.87 55.11L360.95 91.25L362.23 133.86L357.45 187.22L356.62 143.23Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M357.45 187.22L362.23 133.86L363.75 184.87L360.34 186.15Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M363.75 184.87L358.43 239.23L357.45 187.22L360.34 186.15Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M358.43 239.23L363.75 184.87L361.7 242.77L359.6 301.65Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M355.91 105.52L359.87 55.11L358.94 24.08L357.43 64.55Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M359.87 55.11L355.91 105.52L356.62 143.23L357.45 187.22L362.23 133.86L360.95 91.25Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M362.23 133.86L357.45 187.22L360.34 186.15L363.75 184.87Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<circle cx="272.68" cy="130.25" r="7.5" fill="none" stroke="white" stroke-width="5"/>
<circle cx="272.68" cy="130.25" r="7.5" fill="none" stroke="#263e35" stroke-width="2.4"/>
</svg>`,
    farStart: `<svg xmlns="http://www.w3.org/2000/svg" focusable="false" viewBox="0 0 560 390" aria-hidden="true">
<path d="M159.87 28.73L145.5 127.76L137.29 17.5L149.2 23.42Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M137.29 17.5L145.5 127.76L129.71 236.55L133.48 127.82Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M137.11 22.89L137.66 22.34M136.82 31.18L138.21 29.79M136.53 39.47L138.76 37.24M136.25 47.75L139.32 44.68M135.96 56.04L139.87 52.13M135.67 64.33L140.43 59.57M135.39 72.61L140.98 67.02M135.1 80.9L141.53 74.47M134.81 89.19L142.09 81.91M134.53 97.47L142.64 89.36M134.24 105.76L143.2 96.8M133.95 114.05L143.75 104.25M133.67 122.33L144.3 111.7M133.38 130.62L144.86 119.14M133.09 138.91L145.41 126.59M132.8 147.2L144.36 135.64M132.52 155.48L143 145M132.23 163.77L141.64 154.36M131.94 172.06L140.28 163.72M131.66 180.34L138.92 173.08M131.37 188.63L137.57 182.43M131.08 196.92L136.21 191.79M130.8 205.2L134.85 201.15M130.51 213.49L133.49 210.51M130.22 221.78L132.13 219.87M129.94 230.06L130.77 229.23" fill="none" stroke="#51645c" stroke-width="1.3"/>
<path d="M129.71 236.55L120 127.88L137.29 17.5L133.48 127.82Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M120.01 127.99L133.95 114.05M120.67 135.33L133.67 122.33M121.32 142.68L133.38 130.62M121.98 150.02L133.09 138.91M122.64 157.36L132.8 147.2M123.29 164.71L132.52 155.48M123.95 172.05L132.23 163.77M124.6 179.4L131.94 172.06M125.26 186.74L131.66 180.34M125.92 194.08L131.37 188.63M126.57 201.43L131.08 196.92M127.23 208.77L130.8 205.2M127.89 216.11L130.51 213.49M128.54 223.46L130.22 221.78M129.2 230.8L129.94 230.06M136.33 23.67L137.11 22.89M134.84 33.16L136.82 31.18M133.36 42.64L136.53 39.47M131.87 52.13L136.25 47.75M130.38 61.62L135.96 56.04M128.9 71.1L135.67 64.33M127.41 80.59L135.39 72.61M125.92 90.08L135.1 80.9M124.44 99.56L134.81 89.19M122.95 109.05L134.53 97.47M121.47 118.53L134.24 105.76" fill="none" stroke="#51645c" stroke-width="1.3"/>
<path d="M137.29 17.5L120 127.88L129.71 236.55L133.48 127.82Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M136.33 23.67L137.11 22.89M134.84 33.16L136.82 31.18M133.36 42.64L136.53 39.47M131.87 52.13L136.25 47.75M130.38 61.62L135.96 56.04M128.9 71.1L135.67 64.33M127.41 80.59L135.39 72.61M125.92 90.08L135.1 80.9M124.44 99.56L134.81 89.19M122.95 109.05L134.53 97.47M121.47 118.53L134.24 105.76M120.01 127.99L133.95 114.05M120.67 135.33L133.67 122.33M121.32 142.68L133.38 130.62M121.98 150.02L133.09 138.91M122.64 157.36L132.8 147.2M123.29 164.71L132.52 155.48M123.95 172.05L132.23 163.77M124.6 179.4L131.94 172.06M125.26 186.74L131.66 180.34M125.92 194.08L131.37 188.63M126.57 201.43L131.08 196.92M127.23 208.77L130.8 205.2M127.89 216.11L130.51 213.49M128.54 223.46L130.22 221.78M129.2 230.8L129.94 230.06" fill="none" stroke="#51645c" stroke-width="1.3"/>
<path d="M120 127.88L129.71 236.55L112.29 356.61L92.96 489.79L79.32 387.57L100.79 250.52Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M129.71 236.55L120 127.88L100.79 250.52L79.32 387.57L92.96 489.79L112.29 356.61Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M79.32 387.57L92.96 489.79L75.32 514.03L55.16 541.75Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M92.96 489.79L79.32 387.57L55.16 541.75L75.32 514.03Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M92.96 489.79L71.39 638.36L55.16 541.75L75.32 514.03Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M55.16 541.75L71.39 638.36L47.19 805.16L51.14 674.64Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M234.4 -14.7L305.92 -56.37L370.58 -9.01L438.34 40.62L298.72 34.66L159.87 28.73Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M159.87 28.73L298.72 34.66L438.34 40.62L437.03 140.8L290.84 134.26L145.5 127.76Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M145.5 127.76L290.84 134.26L437.03 140.8L435.6 250.91L282.18 243.71L129.71 236.55Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M129.71 236.55L282.18 243.71L435.6 250.91L434.01 372.5L432.24 507.47L262.02 498.6L92.96 489.79L112.29 356.61Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M129.71 236.55L112.29 356.61L92.96 489.79L185.03 425.6L272.62 364.53L199.25 298.82ZM356.05 306.37L272.62 364.53L350.17 433.97L432.24 507.47L434.01 372.5L435.6 250.91Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M92.96 489.79L262.02 498.6L432.24 507.47L430.28 658.15L250.18 648.22L71.39 638.36Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M71.39 638.36L250.18 648.22L430.28 658.15L428.06 827.46L236.89 816.27L47.19 805.16Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M47.19 805.16L236.89 816.27L428.06 827.46L328.04 914.25L221.86 1006.37L131.58 902.38Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M447.71 30.69L437.03 140.8L438.34 40.62L442.77 35.93Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M437.03 140.8L447.71 30.69L441.61 141.6L435.6 250.91Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M446.68 41.32L447.15 40.85M445.82 50.18L446.69 49.31M444.96 59.04L446.22 57.78M444.11 67.89L445.76 66.24M443.25 76.75L445.29 74.71M442.39 85.61L444.83 83.17M441.53 94.47L444.36 91.64M440.67 103.33L443.89 100.11M439.81 112.19L443.43 108.57M438.95 121.05L442.96 117.04M438.09 129.91L442.5 125.5M437.23 138.77L442.03 133.97M436.95 147.05L441.56 142.44M436.85 155.15L441.1 150.9M436.74 163.26L440.63 159.37M436.64 171.36L440.17 167.83M436.53 179.47L439.7 176.3M436.42 187.58L439.24 184.76M436.32 195.68L438.77 193.23M436.21 203.79L438.3 201.7M436.11 211.89L437.84 210.16M436 220L437.37 218.63M435.89 228.11L436.91 227.09M435.79 236.21L436.44 235.56M435.68 244.32L435.97 244.03" fill="none" stroke="#51645c" stroke-width="1.3"/>
<path d="M447.71 30.69L446.74 142.5L435.6 250.91L441.61 141.6Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M447.15 40.85L447.63 40.37M446.69 49.31L447.56 48.44M446.22 57.78L447.49 56.51M445.76 66.24L447.42 64.58M445.29 74.71L447.35 72.65M444.83 83.17L447.28 80.72M444.36 91.64L447.21 88.79M443.89 100.11L447.14 96.86M443.43 108.57L447.07 104.93M442.96 117.04L447 113M442.5 125.5L446.93 121.07M442.03 133.97L446.86 129.14M441.56 142.44L446.79 137.21M441.1 150.9L446.43 145.57M440.63 159.37L445.51 154.49M440.17 167.83L444.59 163.41M439.7 176.3L443.68 172.32M439.24 184.76L442.76 181.24M438.77 193.23L441.84 190.16M438.3 201.7L440.93 199.07M437.84 210.16L440.01 207.99M437.37 218.63L439.09 216.91M436.91 227.09L438.17 225.83M436.44 235.56L437.26 234.74M435.97 244.03L436.34 243.66" fill="none" stroke="#51645c" stroke-width="1.3"/>
<path d="M435.6 250.91L446.74 142.5L445.66 266.81L444.45 405.85L432.24 507.47L434.01 372.5Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M432.24 507.47L444.45 405.85L443.09 562.38L437.3 533.08Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M443.09 562.38L430.28 658.15L432.24 507.47L437.3 533.08Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M430.28 658.15L443.09 562.38L435.51 696.13L428.06 827.46Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M435.6 250.91L446.74 142.5L447.71 30.69L441.61 141.6Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M441.56 142.44L446.79 137.21M441.1 150.9L446.43 145.57M440.63 159.37L445.51 154.49M440.17 167.83L444.59 163.41M439.7 176.3L443.68 172.32M439.24 184.76L442.76 181.24M438.77 193.23L441.84 190.16M438.3 201.7L440.93 199.07M437.84 210.16L440.01 207.99M437.37 218.63L439.09 216.91M436.91 227.09L438.17 225.83M436.44 235.56L437.26 234.74M435.97 244.03L436.34 243.66M447.15 40.85L447.63 40.37M446.69 49.31L447.56 48.44M446.22 57.78L447.49 56.51M445.76 66.24L447.42 64.58M445.29 74.71L447.35 72.65M444.83 83.17L447.28 80.72M444.36 91.64L447.21 88.79M443.89 100.11L447.14 96.86M443.43 108.57L447.07 104.93M442.96 117.04L447 113M442.5 125.5L446.93 121.07M442.03 133.97L446.86 129.14" fill="none" stroke="#51645c" stroke-width="1.3"/>
<path d="M446.74 142.5L435.6 250.91L434.01 372.5L432.24 507.47L444.45 405.85L445.66 266.81Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M444.45 405.85L432.24 507.47L437.3 533.08L443.09 562.38Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M129.71 236.55L435.6 250.91" stroke="#334e47" fill="none" stroke-width="2.6"/>
<circle cx="137.29" cy="17.5" r="3.8" fill="#28382e" stroke="white" stroke-width="1"/>
<circle cx="447.71" cy="30.69" r="3.8" fill="#28382e" stroke="white" stroke-width="1"/>
<circle cx="219.46" cy="331.69" r="7.5" fill="none" stroke="white" stroke-width="5"/>
<circle cx="219.46" cy="331.69" r="7.5" fill="none" stroke="#263e35" stroke-width="2.4"/>
</svg>`,
    farLift: `<svg xmlns="http://www.w3.org/2000/svg" focusable="false" viewBox="0 0 560 390" aria-hidden="true">
<path d="M98.74 94.53L109.77 218.02L89.97 354.45L68.01 505.78L52.5 389.63L76.9 233.88Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M109.77 218.02L98.74 94.53L76.9 233.88L52.5 389.63L68.01 505.78L89.97 354.45Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M52.5 389.63L68.01 505.78L47.97 533.33L25.06 564.82Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M68.01 505.78L52.5 389.63L25.06 564.82L47.97 533.33Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M68.01 505.78L43.5 674.62L25.06 564.82L47.97 533.33Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M25.06 564.82L43.5 674.62L15.99 864.16L20.49 715.84Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M223.37 -173.64L310.58 -245.31L389.28 -167.02L469.67 -87.04L301.74 -93.97L134.81 -100.85Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M134.81 -100.85L301.74 -93.97L469.67 -87.04L463.63 70.61L292.56 63.08L122.52 55.59Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M134.81 -100.85L122.52 55.59L247.7 17.5L189.22 -43.81Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M122.52 55.59L292.56 63.08L463.63 70.61L457.36 234.33L283.03 226.15L109.77 218.02Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M247.7 17.5L122.52 55.59L109.77 218.02L177.54 119.49Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M122.02 61.98L130.98 53.02M121.34 70.66L142.48 49.52M120.66 79.34L153.98 46.02M119.98 88.02L165.48 42.52M119.3 96.7L176.98 39.02M118.61 105.39L188.48 35.52M117.93 114.07L199.98 32.02M117.25 122.75L211.48 28.52M116.57 131.43L222.98 25.02M115.89 140.11L234.48 21.52M115.21 148.79L245.98 18.02M114.52 157.48L232.71 39.29M113.84 166.16L215.08 64.92M113.16 174.84L197.45 90.55M112.48 183.52L179.82 116.18M111.8 192.2L162.19 141.81M111.12 200.88L144.56 167.44M110.44 209.56L126.93 193.07" fill="none" stroke="#51645c" stroke-width="1.3"/>
<path d="M109.77 218.02L98.74 94.53L247.7 17.5L177.54 119.49Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M99.29 100.71L112.69 87.31M99.95 108.05L129.25 78.75M100.6 115.4L145.82 70.18M101.26 122.74L162.38 61.62M101.92 130.08L178.95 53.05M102.57 137.43L195.52 44.48M103.23 144.77L212.08 35.92M103.88 152.12L228.65 27.35M104.54 159.46L245.22 18.78M105.2 166.8L232.71 39.29M105.85 174.15L215.08 64.92M106.51 181.49L197.45 90.55M107.16 188.84L179.82 116.18M107.82 196.18L162.19 141.81M108.48 203.52L144.56 167.44M109.13 210.87L126.93 193.07" fill="none" stroke="#51645c" stroke-width="1.3"/>
<path d="M247.7 17.5L98.74 94.53L109.77 218.02L177.54 119.49Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M99.29 100.71L112.69 87.31M99.95 108.05L129.25 78.75M100.6 115.4L145.82 70.18M101.26 122.74L162.38 61.62M101.92 130.08L178.95 53.05M102.57 137.43L195.52 44.48M103.23 144.77L212.08 35.92M103.88 152.12L228.65 27.35M104.54 159.46L245.22 18.78M105.2 166.8L232.71 39.29M105.85 174.15L215.08 64.92M106.51 181.49L197.45 90.55M107.16 188.84L179.82 116.18M107.82 196.18L162.19 141.81M108.48 203.52L144.56 167.44M109.13 210.87L126.93 193.07" fill="none" stroke="#51645c" stroke-width="1.3"/>
<path d="M109.77 218.02L283.03 226.15L457.36 234.33L455.56 372.5L453.55 525.87L260.12 515.79L68.01 505.78L89.97 354.45Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M109.77 218.02L89.97 354.45L68.01 505.78L172.64 432.84L272.17 363.44L188.79 288.78ZM366.97 297.35L272.17 363.44L360.29 442.35L453.55 525.87L455.56 372.5L457.36 234.33Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M68.01 505.78L260.12 515.79L453.55 525.87L451.32 697.1L246.67 685.82L43.5 674.62Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M43.5 674.62L246.67 685.82L451.32 697.1L448.8 889.5L231.57 876.78L15.99 864.16Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M15.99 864.16L231.57 876.78L448.8 889.5L335.14 988.12L214.48 1092.8L111.89 974.63Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M333.71 21.22L463.63 70.61L469.67 -87.04L403.99 -34.74Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M463.63 70.61L333.71 21.22L396.46 129.37L457.36 234.33Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M335.57 24.43L337.38 22.62M338.51 29.49L343.18 24.82M341.45 34.55L348.98 27.02M344.38 39.62L354.77 29.23M347.32 44.68L360.57 31.43M350.26 49.74L366.36 33.64M353.2 54.8L372.16 35.84M356.13 59.87L377.96 38.04M359.07 64.93L383.75 40.25M362.01 69.99L389.55 42.45M364.95 75.05L395.35 44.65M367.88 80.12L401.14 46.86M370.82 85.18L406.94 49.06M373.76 90.24L412.74 51.26M376.69 95.31L418.53 53.47M379.63 100.37L424.33 55.67M382.57 105.43L430.13 57.87M385.51 110.49L435.92 60.08M388.44 115.56L441.72 62.28M391.38 120.62L447.52 64.48M394.32 125.68L453.31 66.69M397.26 130.74L459.11 68.89M400.19 135.81L463.56 72.44M403.13 140.87L463.24 80.76M406.07 145.93L462.93 89.07M409.01 150.99L462.61 97.39M411.94 156.06L462.29 105.71M414.88 161.12L461.97 114.03M417.82 166.18L461.65 122.35M420.76 171.24L461.33 130.67M423.69 176.31L461.01 138.99M426.63 181.37L460.7 147.3M429.57 186.43L460.38 155.62M432.51 191.49L460.06 163.94M435.44 196.56L459.74 172.26M438.38 201.62L459.42 180.58M441.32 206.68L459.1 188.9M444.26 211.74L458.78 197.22M447.19 216.81L458.47 205.53M450.13 221.87L458.15 213.85M453.07 226.93L457.83 222.17M456.01 231.99L457.51 230.49" fill="none" stroke="#51645c" stroke-width="1.3"/>
<path d="M333.71 21.22L470.03 111.14L457.36 234.33L396.46 129.37Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M335.57 24.43L336.76 23.24M338.51 29.49L341.58 26.42M341.45 34.55L346.4 29.6M344.38 39.62L351.23 32.77M347.32 44.68L356.05 35.95M350.26 49.74L360.87 39.13M353.2 54.8L365.69 42.31M356.13 59.87L370.51 45.49M359.07 64.93L375.33 48.67M362.01 69.99L380.15 51.85M364.95 75.05L384.97 55.03M367.88 80.12L389.79 58.21M370.82 85.18L394.61 61.39M373.76 90.24L399.43 64.57M376.69 95.31L404.25 67.75M379.63 100.37L409.07 70.93M382.57 105.43L413.89 74.11M385.51 110.49L418.71 77.29M388.44 115.56L423.53 80.47M391.38 120.62L428.35 83.65M394.32 125.68L433.17 86.83M397.26 130.74L437.99 90.01M400.19 135.81L442.81 93.19M403.13 140.87L447.63 96.37M406.07 145.93L452.45 99.55M409.01 150.99L457.27 102.73M411.94 156.06L462.09 105.91M414.88 161.12L466.91 109.09M417.82 166.18L469.7 114.3M420.76 171.24L468.79 123.21M423.69 176.31L467.87 132.13M426.63 181.37L466.95 141.05M429.57 186.43L466.04 149.96M432.51 191.49L465.12 158.88M435.44 196.56L464.2 167.8M438.38 201.62L463.29 176.71M441.32 206.68L462.37 185.63M444.26 211.74L461.45 194.55M447.19 216.81L460.54 203.46M450.13 221.87L459.62 212.38M453.07 226.93L458.7 221.3M456.01 231.99L457.79 230.21" fill="none" stroke="#51645c" stroke-width="1.3"/>
<path d="M457.36 234.33L470.03 111.14L468.8 252.4L467.43 410.39L453.55 525.87L455.56 372.5Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M453.55 525.87L467.43 410.39L465.88 588.27L459.3 554.97Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M465.88 588.27L451.32 697.1L453.55 525.87L459.3 554.97Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M451.32 697.1L465.88 588.27L457.27 740.26L448.8 889.5Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M457.36 234.33L470.03 111.14L333.71 21.22L396.46 129.37Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M397.26 130.74L437.99 90.01M400.19 135.81L442.81 93.19M403.13 140.87L447.63 96.37M406.07 145.93L452.45 99.55M409.01 150.99L457.27 102.73M411.94 156.06L462.09 105.91M414.88 161.12L466.91 109.09M417.82 166.18L469.7 114.3M420.76 171.24L468.79 123.21M423.69 176.31L467.87 132.13M426.63 181.37L466.95 141.05M429.57 186.43L466.04 149.96M432.51 191.49L465.12 158.88M435.44 196.56L464.2 167.8M438.38 201.62L463.29 176.71M441.32 206.68L462.37 185.63M444.26 211.74L461.45 194.55M447.19 216.81L460.54 203.46M450.13 221.87L459.62 212.38M453.07 226.93L458.7 221.3M456.01 231.99L457.79 230.21M335.57 24.43L336.76 23.24M338.51 29.49L341.58 26.42M341.45 34.55L346.4 29.6M344.38 39.62L351.23 32.77M347.32 44.68L356.05 35.95M350.26 49.74L360.87 39.13M353.2 54.8L365.69 42.31M356.13 59.87L370.51 45.49M359.07 64.93L375.33 48.67M362.01 69.99L380.15 51.85M364.95 75.05L384.97 55.03M367.88 80.12L389.79 58.21M370.82 85.18L394.61 61.39M373.76 90.24L399.43 64.57M376.69 95.31L404.25 67.75M379.63 100.37L409.07 70.93M382.57 105.43L413.89 74.11M385.51 110.49L418.71 77.29M388.44 115.56L423.53 80.47M391.38 120.62L428.35 83.65M394.32 125.68L433.17 86.83" fill="none" stroke="#51645c" stroke-width="1.3"/>
<path d="M470.03 111.14L457.36 234.33L455.56 372.5L453.55 525.87L467.43 410.39L468.8 252.4Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M467.43 410.39L453.55 525.87L459.3 554.97L465.88 588.27Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M109.77 218.02L457.36 234.33" stroke="#334e47" fill="none" stroke-width="2.6"/>
<circle cx="247.7" cy="17.5" r="3.8" fill="#28382e" stroke="white" stroke-width="1"/>
<circle cx="333.71" cy="21.22" r="3.8" fill="#28382e" stroke="white" stroke-width="1"/>
<circle cx="211.76" cy="326.13" r="7.5" fill="none" stroke="white" stroke-width="5"/>
<circle cx="211.76" cy="326.13" r="7.5" fill="none" stroke="#263e35" stroke-width="2.4"/>
</svg>`,
    farOutside: `<svg xmlns="http://www.w3.org/2000/svg" focusable="false" viewBox="0 0 560 390" aria-hidden="true">
<path d="M231.78 17.5L225.31 112.44L95.16 146.08L-39.15 180.8L-52.97 87.89L91.82 52.1Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M225.31 112.44L231.78 17.5L91.82 52.1L-52.97 87.89L-39.15 180.8L95.16 146.08Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M-52.97 87.89L-39.15 180.8L-117.22 154.15L-202.84 124.93Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M-39.15 180.8L-52.97 87.89L-202.84 124.93L-117.22 154.15Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M-39.15 180.8L-177.82 216.65L-202.84 124.93L-117.22 154.15Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M-202.84 124.93L-177.82 216.65L-321.09 253.68L-263.72 191.22Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M567.78 -10.56L670.69 3.56L638.3 94.1L604.73 187.97L534.66 76.77L471.3 -23.79Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M471.3 -23.79L534.66 76.77L604.73 187.97L464.84 260.9L402.76 147.77L346.53 45.31Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M471.3 -23.79L346.53 45.31L363.55 74.57L419.34 23.65Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M346.53 45.31L402.76 147.77L464.84 260.9L329.33 331.54L274.78 216.65L225.31 112.44Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M363.55 74.57L346.53 45.31L225.31 112.44L290.98 94.45Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M300.03 91.97L346.59 45.41M311.04 88.96L349.53 50.47M322.06 85.94L352.47 55.53M333.08 82.92L355.42 60.58M344.1 79.9L358.36 65.64M355.12 76.88L361.3 70.7M233.92 110.08L239.31 104.69M244.93 107.07L257.24 94.76M255.95 104.05L275.17 84.83M266.97 101.03L293.1 74.9M277.99 98.01L311.03 64.97M289.01 94.99L328.96 55.04" fill="none" stroke="#51645c" stroke-width="1.3"/>
<path d="M225.31 112.44L231.78 17.5L363.55 74.57L290.98 94.45Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M231.29 24.71L236.47 19.53M230.71 33.29L242.05 21.95M230.12 41.88L247.63 24.37M229.54 50.46L253.22 26.78M228.95 59.05L258.8 29.2M228.37 67.63L264.38 31.62M227.78 76.22L269.96 34.04M227.19 84.81L275.55 36.45M226.61 93.39L281.13 38.87M226.02 101.98L286.71 41.29M225.44 110.56L292.29 43.71M233.92 110.08L297.87 46.13M244.93 107.07L303.46 48.54M255.95 104.05L309.04 50.96M266.97 101.03L314.62 53.38M277.99 98.01L320.2 55.8M289.01 94.99L325.79 58.21M300.03 91.97L331.37 60.63M311.04 88.96L336.95 63.05M322.06 85.94L342.53 65.47M333.08 82.92L348.11 67.89M344.1 79.9L353.7 70.3M355.12 76.88L359.28 72.72" fill="none" stroke="#51645c" stroke-width="1.3"/>
<path d="M363.55 74.57L231.78 17.5L225.31 112.44L290.98 94.45Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M231.29 24.71L236.47 19.53M230.71 33.29L242.05 21.95M230.12 41.88L247.63 24.37M229.54 50.46L253.22 26.78M228.95 59.05L258.8 29.2M228.37 67.63L264.38 31.62M227.78 76.22L269.96 34.04M227.19 84.81L275.55 36.45M226.61 93.39L281.13 38.87M226.02 101.98L286.71 41.29M225.44 110.56L292.29 43.71M233.92 110.08L297.87 46.13M244.93 107.07L303.46 48.54M255.95 104.05L309.04 50.96M266.97 101.03L314.62 53.38M277.99 98.01L320.2 55.8M289.01 94.99L325.79 58.21M300.03 91.97L331.37 60.63M311.04 88.96L336.95 63.05M322.06 85.94L342.53 65.47M333.08 82.92L348.11 67.89M344.1 79.9L353.7 70.3M355.12 76.88L359.28 72.72" fill="none" stroke="#51645c" stroke-width="1.3"/>
<path d="M225.31 112.44L274.78 216.65L329.33 331.54L187.41 372.5L40.47 414.91L-1.35 291.95L-39.15 180.8L95.16 146.08Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M225.31 112.44L95.16 146.08L-39.15 180.8L48.48 216.65L139 253.68L183.54 180.8ZM232.56 291.95L139 253.68L91.42 331.54L40.47 414.91L187.41 372.5L329.33 331.54Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M-39.15 180.8L-1.35 291.95L40.47 414.91L-111.77 458.85L-146.49 331.54L-177.82 216.65Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M-177.82 216.65L-146.49 331.54L-111.77 458.85L-269.59 504.4L-296.68 372.5L-321.09 253.68Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M-321.09 253.68L-296.68 372.5L-269.59 504.4L-362.54 458.85L-452.19 414.91L-384.4 331.54Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M392.65 127.55L464.84 260.9L604.73 187.97L498.44 157.69Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M464.84 260.9L392.65 127.55L360.56 230.93L329.33 331.54Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M389.13 138.87L395.39 132.61M385.53 150.47L398.2 137.8M381.93 162.07L401.01 142.99M378.33 173.67L403.82 148.18M374.73 185.27L406.63 153.37M371.13 196.87L409.44 158.56M367.53 208.47L412.25 163.75M363.93 220.07L415.06 168.94M360.32 231.68L417.87 174.13M356.72 243.28L420.68 179.32M353.12 254.88L423.49 184.51M349.52 266.48L426.29 189.71M345.92 278.08L429.1 194.9M342.32 289.68L431.91 200.09M338.72 301.28L434.72 205.28M335.12 312.88L437.53 210.47M331.52 324.48L440.34 215.66M335.88 328.12L443.15 220.85M352.59 319.41L445.96 226.04M369.3 310.7L448.77 231.23M386.01 301.99L451.58 236.42M402.72 293.28L454.39 241.61M419.43 284.57L457.2 246.8M436.14 275.86L460.01 251.99M452.86 267.14L462.82 257.18" fill="none" stroke="#51645c" stroke-width="1.3"/>
<path d="M-133.9 377.72L-111.77 458.85L40.47 414.91L-42.25 397.27Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M-111.77 458.85L-133.9 377.72L-203.99 443.16L-269.59 504.4Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M329.33 331.54L345.19 244.31L392.65 127.55L360.56 230.93Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M344.63 247.37L360.32 231.68M342.85 257.15L356.72 243.28M341.07 266.93L353.12 254.88M339.3 276.7L349.52 266.48M337.52 286.48L345.92 278.08M335.74 296.26L342.32 289.68M333.96 306.04L338.72 301.28M332.18 315.82L335.12 312.88M330.41 325.59L331.52 324.48M387.3 140.7L389.13 138.87M381.82 154.18L385.53 150.47M376.34 167.66L381.93 162.07M370.86 181.14L378.33 173.67M365.38 194.62L374.73 185.27M359.91 208.09L371.13 196.87M354.43 221.57L367.53 208.47M348.95 235.05L363.93 220.07" fill="none" stroke="#51645c" stroke-width="1.3"/>
<path d="M392.65 127.55L345.19 244.31L329.33 331.54L360.56 230.93Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M387.3 140.7L389.13 138.87M381.82 154.18L385.53 150.47M376.34 167.66L381.93 162.07M370.86 181.14L378.33 173.67M365.38 194.62L374.73 185.27M359.91 208.09L371.13 196.87M354.43 221.57L367.53 208.47M348.95 235.05L363.93 220.07M344.63 247.37L360.32 231.68M342.85 257.15L356.72 243.28M341.07 266.93L353.12 254.88M339.3 276.7L349.52 266.48M337.52 286.48L345.92 278.08M335.74 296.26L342.32 289.68M333.96 306.04L338.72 301.28M332.18 315.82L335.12 312.88M330.41 325.59L331.52 324.48" fill="none" stroke="#51645c" stroke-width="1.3"/>
<path d="M345.19 244.31L329.33 331.54L187.41 372.5L40.47 414.91L31.94 331.54L191.52 287.1Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M329.33 331.54L345.19 244.31L191.52 287.1L31.94 331.54L40.47 414.91L187.41 372.5Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M31.94 331.54L40.47 414.91L-42.25 397.27L-133.9 377.72Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M40.47 414.91L31.94 331.54L-133.9 377.72L-42.25 397.27Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M225.31 112.44L294.15 257.45" stroke="#334e47" fill="none" stroke-width="2.6"/>
<path d="M328.56 329.93L329.33 331.54" stroke="#334e47" fill="none" stroke-width="2.6"/>
<circle cx="363.55" cy="74.57" r="3.8" fill="#28382e" stroke="white" stroke-width="1"/>
<circle cx="392.65" cy="127.55" r="3.8" fill="#28382e" stroke="white" stroke-width="1"/>
<circle cx="155.67" cy="206.13" r="7.5" fill="none" stroke="white" stroke-width="5"/>
<circle cx="155.67" cy="206.13" r="7.5" fill="none" stroke="#263e35" stroke-width="2.4"/>
<path d="M442.68 253.19L361.25 227.34M374.38 238.85L361.25 227.34L378.62 225.51" fill="none" stroke="white" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M442.68 253.19L361.25 227.34M374.38 238.85L361.25 227.34L378.62 225.51" fill="none" stroke="#263e35" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`,
    farAlmostUp: `<svg xmlns="http://www.w3.org/2000/svg" focusable="false" viewBox="0 0 560 390" aria-hidden="true">
<path d="M84.36 72.48L96.27 205.77L74.9 353.01L51.2 516.35L34.46 390.99L60.8 222.89Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M96.27 205.77L84.36 72.48L60.8 222.89L34.46 390.99L51.2 516.35L74.9 353.01Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M34.46 390.99L51.2 516.35L29.57 546.09L4.84 580.07Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M51.2 516.35L34.46 390.99L4.84 580.07L29.57 546.09Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M51.2 516.35L24.75 698.57L4.84 580.07L29.57 546.09Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M4.84 580.07L24.75 698.57L-4.94 903.14L-0.09 743.07Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M204.31 -275.79L307.04 -375.42L401.75 -268.11L494.8 -162.67L298.79 -170.63L104.02 -178.53Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M104.02 -178.53L298.79 -170.63L494.8 -162.67L482.88 34.28L290.87 25.86L100.07 17.5Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M100.07 17.5L290.87 25.86L482.88 34.28L471.43 223.37L283.27 214.54L96.27 205.77Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M104.02 -178.53L100.07 17.5L276.05 32.38L189.59 -73.62Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M276.05 32.38L100.07 17.5L96.27 205.77L183.88 121.28Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M100.02 19.98L102.31 17.69M99.86 28.14L109.69 18.31M99.69 36.31L117.06 18.94M99.53 44.47L124.44 19.56M99.36 52.64L131.82 20.18M99.2 60.8L139.19 20.81M99.03 68.97L146.57 21.43M98.87 77.13L153.94 22.06M98.7 85.3L161.32 22.68M98.54 93.46L168.7 23.3M98.37 101.63L176.07 23.93M98.21 109.79L183.45 24.55M98.04 117.96L190.83 25.17M97.88 126.12L198.2 25.8M97.71 134.29L205.58 26.42M97.55 142.45L212.95 27.05M97.39 150.61L220.33 27.67M97.22 158.78L227.71 28.29M97.06 166.94L235.08 28.92M96.89 175.11L242.46 29.54M96.73 183.27L249.83 30.17M96.56 191.44L257.21 30.79M96.4 199.6L264.59 31.41M151.45 152.55L271.96 32.04" fill="none" stroke="#51645c" stroke-width="1.3"/>
<path d="M96.27 205.77L84.36 72.48L276.05 32.38L183.88 121.28Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M84.62 75.38L88.35 71.65M85.28 82.72L98.47 69.53M85.94 90.06L108.58 67.42M86.59 97.41L118.7 65.3M87.25 104.75L128.82 63.18M87.9 112.1L138.93 61.07M88.56 119.44L149.05 58.95M89.22 126.78L159.16 56.84M89.87 134.13L169.28 54.72M90.53 141.47L179.4 52.6M91.18 148.82L189.51 50.49M91.84 156.16L199.63 48.37M92.5 163.5L209.75 46.25M93.15 170.85L219.86 44.14M93.81 178.19L229.98 42.02M94.47 185.53L240.1 39.9M95.12 192.88L250.21 37.79M95.78 200.22L260.33 35.67M151.45 152.55L270.45 33.55" fill="none" stroke="#51645c" stroke-width="1.3"/>
<path d="M276.05 32.38L84.36 72.48L96.27 205.77L183.88 121.28Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M84.62 75.38L88.35 71.65M85.28 82.72L98.47 69.53M85.94 90.06L108.58 67.42M86.59 97.41L118.7 65.3M87.25 104.75L128.82 63.18M87.9 112.1L138.93 61.07M88.56 119.44L149.05 58.95M89.22 126.78L159.16 56.84M89.87 134.13L169.28 54.72M90.53 141.47L179.4 52.6M91.18 148.82L189.51 50.49M91.84 156.16L199.63 48.37M92.5 163.5L209.75 46.25M93.15 170.85L219.86 44.14M93.81 178.19L229.98 42.02M94.47 185.53L240.1 39.9M95.12 192.88L250.21 37.79M95.78 200.22L260.33 35.67M151.45 152.55L270.45 33.55" fill="none" stroke="#51645c" stroke-width="1.3"/>
<path d="M96.27 205.77L283.27 214.54L471.43 223.37L469.48 372.5L467.32 538.03L258.54 527.16L51.2 516.35L74.9 353.01Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M96.27 205.77L74.9 353.01L51.2 516.35L164.12 437.62L271.55 362.73L181.56 282.14ZM373.87 291.39L271.55 362.73L366.65 447.89L467.32 538.03L469.48 372.5L471.43 223.37Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M51.2 516.35L258.54 527.16L467.32 538.03L464.9 722.84L244.03 710.66L24.75 698.57Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M24.75 698.57L244.03 710.66L464.9 722.84L462.19 930.49L227.73 916.77L-4.94 903.14Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M-4.94 903.14L227.73 916.77L462.19 930.49L339.51 1036.93L209.28 1149.92L98.56 1022.38Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M300.12 33.44L482.88 34.28L494.8 -162.67L397.67 -64.83Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M482.88 34.28L300.12 33.44L387.7 130.54L471.43 223.37Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M301.28 34.72L302.55 33.45M305.07 38.93L310.51 33.49M308.86 43.14L318.48 33.52M312.66 47.34L326.44 33.56M316.45 51.55L334.4 33.6M320.24 55.76L342.37 33.63M324.04 59.96L350.33 33.67M327.83 64.17L358.29 33.71M331.63 68.37L366.26 33.74M335.42 72.58L374.22 33.78M339.21 76.79L382.18 33.82M343.01 80.99L390.15 33.85M346.8 85.2L398.11 33.89M350.6 89.4L406.08 33.92M354.39 93.61L414.04 33.96M358.18 97.82L422 34M361.98 102.02L429.97 34.03M365.77 106.23L437.93 34.07M369.56 110.44L445.89 34.11M373.36 114.64L453.86 34.14M377.15 118.85L461.82 34.18M380.95 123.05L469.78 34.22M384.74 127.26L477.75 34.25M388.53 131.47L482.7 37.3M392.33 135.67L482.18 45.82M396.12 139.88L481.66 54.34M399.91 144.09L481.15 62.85M403.71 148.29L480.63 71.37M407.5 152.5L480.12 79.88M411.3 156.7L479.6 88.4M415.09 160.91L479.09 96.91M418.88 165.12L478.57 105.43M422.68 169.32L478.05 113.95M426.47 173.53L477.54 122.46M430.26 177.74L477.02 130.98M434.06 181.94L476.51 139.49M437.85 186.15L475.99 148.01M441.65 190.35L475.48 156.52M445.44 194.56L474.96 165.04M449.23 198.77L474.44 173.56M453.03 202.97L473.93 182.07M456.82 207.18L473.41 190.59M460.62 211.38L472.9 199.1M464.41 215.59L472.38 207.62M468.2 219.8L471.87 216.13" fill="none" stroke="#51645c" stroke-width="1.3"/>
<path d="M300.12 33.44L485.1 90.41L471.43 223.37L387.7 130.54Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M301.28 34.72L301.99 34.01M305.07 38.93L308.1 35.9M308.86 43.14L314.22 37.78M312.66 47.34L320.33 39.67M316.45 51.55L326.45 41.55M320.24 55.76L332.57 43.43M324.04 59.96L338.68 45.32M327.83 64.17L344.8 47.2M331.63 68.37L350.91 49.09M335.42 72.58L357.03 50.97M339.21 76.79L363.15 52.85M343.01 80.99L369.26 54.74M346.8 85.2L375.38 56.62M350.6 89.4L381.5 58.5M354.39 93.61L387.61 60.39M358.18 97.82L393.73 62.27M361.98 102.02L399.84 64.16M365.77 106.23L405.96 66.04M369.56 110.44L412.08 67.92M373.36 114.64L418.19 69.81M377.15 118.85L424.31 71.69M380.95 123.05L430.43 73.57M384.74 127.26L436.54 75.46M388.53 131.47L442.66 77.34M392.33 135.67L448.77 79.23M396.12 139.88L454.89 81.11M399.91 144.09L461.01 82.99M403.71 148.29L467.12 84.88M407.5 152.5L473.24 86.76M411.3 156.7L479.35 88.65M415.09 160.91L485.04 90.96M418.88 165.12L484.13 99.87M422.68 169.32L483.21 108.79M426.47 173.53L482.29 117.71M430.26 177.74L481.37 126.63M434.06 181.94L480.46 135.54M437.85 186.15L479.54 144.46M441.65 190.35L478.62 153.38M445.44 194.56L477.71 162.29M449.23 198.77L476.79 171.21M453.03 202.97L475.87 180.13M456.82 207.18L474.96 189.04M460.62 211.38L474.04 197.96M464.41 215.59L473.12 206.88M468.2 219.8L472.21 215.79" fill="none" stroke="#51645c" stroke-width="1.3"/>
<path d="M471.43 223.37L485.1 90.41L483.77 242.88L482.29 413.4L467.32 538.03L469.48 372.5Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M467.32 538.03L482.29 413.4L480.62 605.38L473.52 569.44Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M480.62 605.38L464.9 722.84L467.32 538.03L473.52 569.44Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M464.9 722.84L480.62 605.38L471.32 769.42L462.19 930.49Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M471.43 223.37L485.1 90.41L300.12 33.44L387.7 130.54Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M388.53 131.47L442.66 77.34M392.33 135.67L448.77 79.23M396.12 139.88L454.89 81.11M399.91 144.09L461.01 82.99M403.71 148.29L467.12 84.88M407.5 152.5L473.24 86.76M411.3 156.7L479.35 88.65M415.09 160.91L485.04 90.96M418.88 165.12L484.13 99.87M422.68 169.32L483.21 108.79M426.47 173.53L482.29 117.71M430.26 177.74L481.37 126.63M434.06 181.94L480.46 135.54M437.85 186.15L479.54 144.46M441.65 190.35L478.62 153.38M445.44 194.56L477.71 162.29M449.23 198.77L476.79 171.21M453.03 202.97L475.87 180.13M456.82 207.18L474.96 189.04M460.62 211.38L474.04 197.96M464.41 215.59L473.12 206.88M468.2 219.8L472.21 215.79M301.28 34.72L301.99 34.01M305.07 38.93L308.1 35.9M308.86 43.14L314.22 37.78M312.66 47.34L320.33 39.67M316.45 51.55L326.45 41.55M320.24 55.76L332.57 43.43M324.04 59.96L338.68 45.32M327.83 64.17L344.8 47.2M331.63 68.37L350.91 49.09M335.42 72.58L357.03 50.97M339.21 76.79L363.15 52.85M343.01 80.99L369.26 54.74M346.8 85.2L375.38 56.62M350.6 89.4L381.5 58.5M354.39 93.61L387.61 60.39M358.18 97.82L393.73 62.27M361.98 102.02L399.84 64.16M365.77 106.23L405.96 66.04M369.56 110.44L412.08 67.92M373.36 114.64L418.19 69.81M377.15 118.85L424.31 71.69M380.95 123.05L430.43 73.57M384.74 127.26L436.54 75.46" fill="none" stroke="#51645c" stroke-width="1.3"/>
<path d="M485.1 90.41L471.43 223.37L469.48 372.5L467.32 538.03L482.29 413.4L483.77 242.88Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M482.29 413.4L467.32 538.03L473.52 569.44L480.62 605.38Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M96.27 205.77L471.43 223.37" stroke="#334e47" fill="none" stroke-width="2.6"/>
<circle cx="276.05" cy="32.38" r="3.8" fill="#28382e" stroke="white" stroke-width="1"/>
<circle cx="300.12" cy="33.44" r="3.8" fill="#28382e" stroke="white" stroke-width="1"/>
<circle cx="206.35" cy="322.45" r="7.5" fill="none" stroke="white" stroke-width="5"/>
<circle cx="206.35" cy="322.45" r="7.5" fill="none" stroke="#263e35" stroke-width="2.4"/>
</svg>`,
    farRim: `<svg xmlns="http://www.w3.org/2000/svg" focusable="false" viewBox="0 0 560 390" aria-hidden="true">
<path d="M164.76 200.82L171.57 277.09L159.35 361.35L145.78 454.82L136.21 383.08L151.28 286.89Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M171.57 277.09L164.76 200.82L151.28 286.89L136.21 383.08L145.78 454.82L159.35 361.35Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M136.21 383.08L145.78 454.82L133.4 471.83L119.25 491.28Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M145.78 454.82L136.21 383.08L119.25 491.28L133.4 471.83Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M145.78 454.82L130.65 559.09L119.25 491.28L133.4 471.83Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M119.25 491.28L130.65 559.09L113.66 676.16L116.43 584.55Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M216.11 67.37L280.17 17.5L343.83 72.59L403.05 123.82L279.56 118.61L156.95 113.43Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M173.86 114.14L236.5 51.5M181.53 114.47L272.62 23.38M189.21 114.79L283.56 20.44M196.88 115.12L287.85 24.15M204.56 115.44L292.14 27.86M212.24 115.76L296.43 31.57M219.91 116.09L300.72 35.28M227.59 116.41L305.01 38.99M235.26 116.74L309.3 42.7M242.94 117.06L313.59 46.41M250.61 117.39L317.88 50.12M258.29 117.71L322.16 53.84M265.97 118.03L326.45 57.55M273.64 118.36L330.74 61.26M158.5 113.5L164.26 107.74M166.18 113.82L200.38 79.62M281.32 118.68L335.03 64.97M288.99 119.01L339.32 68.68M296.67 119.33L343.61 72.39M304.35 119.65L347.9 76.1M312.02 119.98L352.19 79.81M319.7 120.3L356.48 83.52M327.37 120.63L360.76 87.24M335.05 120.95L365.05 90.95M342.72 121.28L369.34 94.66M350.4 121.6L373.63 98.37M358.08 121.92L377.92 102.08M365.75 122.25L382.21 105.79M373.43 122.57L386.5 109.5M381.1 122.9L390.79 113.21M388.78 123.22L395.08 116.92M396.46 123.54L399.36 120.64" fill="none" stroke="#51645c" stroke-width="1.3"/>
<path d="M156.95 113.43L279.56 118.61L403.05 123.82L394.08 211.08L279.04 205.93L164.76 200.82Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M157.08 114.92L158.5 113.5M157.74 122.26L166.18 113.82M158.4 129.6L173.86 114.14M159.05 136.95L181.53 114.47M159.71 144.29L189.21 114.79M160.37 151.63L196.88 115.12M161.02 158.98L204.56 115.44M161.68 166.32L212.24 115.76M162.33 173.67L219.91 116.09M162.99 181.01L227.59 116.41M163.65 188.35L235.26 116.74M164.3 195.7L242.94 117.06M167.08 200.92L250.61 117.39M174.74 201.26L258.29 117.71M182.39 201.61L265.97 118.03M190.05 201.95L273.64 118.36M197.71 202.29L281.32 118.68M205.37 202.63L288.99 119.01M213.02 202.98L296.67 119.33M220.68 203.32L304.35 119.65M228.34 203.66L312.02 119.98M235.99 204.01L319.7 120.3M243.65 204.35L327.37 120.63M251.31 204.69L335.05 120.95M258.97 205.03L342.72 121.28M266.62 205.38L350.4 121.6M274.28 205.72L358.08 121.92M281.94 206.06L365.75 122.25M289.6 206.4L373.43 122.57M297.25 206.75L381.1 122.9M304.91 207.09L388.78 123.22M312.57 207.43L396.46 123.54M320.23 207.77L402.92 125.08M327.88 208.12L402 134M335.54 208.46L401.08 142.92M343.2 208.8L400.17 151.83M350.86 209.14L399.25 160.75M358.51 209.49L398.33 169.67M366.17 209.83L397.42 178.58M373.83 210.17L396.5 187.5M381.49 210.51L395.58 196.42M389.14 210.86L394.67 205.33" fill="none" stroke="#51645c" stroke-width="1.3"/>
<path d="M156.95 113.43L164.76 200.82L279.04 205.93L220.04 161.23ZM279.04 205.93L394.08 211.08L403.05 123.82L338.75 166.4Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M157.08 114.92L157.87 114.13M157.74 122.26L162.42 117.58M158.4 129.6L166.98 121.02M159.05 136.95L171.53 124.47M159.71 144.29L176.08 127.92M160.37 151.63L180.63 131.37M161.02 158.98L185.18 134.82M161.68 166.32L189.73 138.27M162.33 173.67L194.28 141.72M162.99 181.01L198.84 145.16M163.65 188.35L203.39 148.61M164.3 195.7L207.94 152.06M167.08 200.92L212.49 155.51M174.74 201.26L217.04 158.96M182.39 201.61L221.59 162.41M190.05 201.95L226.15 165.85M197.71 202.29L230.7 169.3M205.37 202.63L235.25 172.75M213.02 202.98L239.8 176.2M220.68 203.32L244.35 179.65M228.34 203.66L248.9 183.1M235.99 204.01L253.45 186.55M243.65 204.35L258.01 189.99M251.31 204.69L262.56 193.44M258.97 205.03L267.11 196.89M266.62 205.38L271.66 200.34M274.28 205.72L276.21 203.79M281.94 206.06L288 200M289.6 206.4L311.68 184.32M297.25 206.75L335.36 168.64M304.91 207.09L359.04 152.96M312.57 207.43L382.71 137.29M320.23 207.77L402.92 125.08M327.88 208.12L402 134M335.54 208.46L401.08 142.92M343.2 208.8L400.17 151.83M350.86 209.14L399.25 160.75M358.51 209.49L398.33 169.67M366.17 209.83L397.42 178.58M373.83 210.17L396.5 187.5M381.49 210.51L395.58 196.42M389.14 210.86L394.67 205.33" fill="none" stroke="#51645c" stroke-width="1.3"/>
<path d="M164.76 200.82L279.04 205.93L394.08 211.08L386.25 287.16L278.58 282.11L171.57 277.09Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M279.04 205.93L164.76 200.82L171.57 277.09L223.45 242.74ZM394.08 211.08L279.04 205.93L334.33 247.82L386.25 287.16Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M171.57 277.09L164.76 200.82L279.04 205.93L223.45 242.74ZM279.04 205.93L394.08 211.08L386.25 287.16L334.33 247.82Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M279.04 205.93L164.76 200.82L171.57 277.09L223.45 242.74ZM386.25 287.16L394.08 211.08L279.04 205.93L334.33 247.82Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M171.57 277.09L278.58 282.11L386.25 287.16L385.14 372.5L383.9 467.23L264.43 461L145.78 454.82L159.35 361.35Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M171.57 277.09L159.35 361.35L145.78 454.82L210.4 409.77L271.88 366.91L220.38 320.79ZM330.43 326.09L271.88 366.91L326.3 415.64L383.9 467.23L385.14 372.5L386.25 287.16Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M145.78 454.82L264.43 461L383.9 467.23L382.52 572.98L256.13 566.01L130.65 559.09Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M130.65 559.09L256.13 566.01L382.52 572.98L380.97 691.81L246.8 683.95L113.66 676.16Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M113.66 676.16L246.8 683.95L380.97 691.81L310.77 752.72L236.24 817.37L172.89 744.39Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M386.25 287.16L394.08 211.08L393.32 298.32L392.47 395.9L383.9 467.23L385.14 372.5Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M383.9 467.23L392.47 395.9L391.52 505.77L387.45 485.2Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M391.52 505.77L382.52 572.98L383.9 467.23L387.45 485.2Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M382.52 572.98L391.52 505.77L386.19 599.63L380.97 691.81Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M394.08 211.08L386.25 287.16L385.14 372.5L383.9 467.23L392.47 395.9L393.32 298.32Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M392.47 395.9L383.9 467.23L387.45 485.2L391.52 505.77Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M164.76 200.82L394.08 211.08" stroke="#334e47" fill="none" stroke-width="2.6"/>
<circle cx="279.04" cy="205.93" r="3.8" fill="#28382e" stroke="white" stroke-width="1"/>
<circle cx="279.04" cy="205.93" r="3.8" fill="#28382e" stroke="white" stroke-width="1"/>
<circle cx="234.56" cy="343.86" r="7.5" fill="none" stroke="white" stroke-width="5"/>
<circle cx="234.56" cy="343.86" r="7.5" fill="none" stroke="#263e35" stroke-width="2.4"/>
</svg>`,
    farLocked: `<svg xmlns="http://www.w3.org/2000/svg" focusable="false" viewBox="0 0 560 390" aria-hidden="true">
<path d="M230.86 17.5L234.62 72.9L225.55 113.72L214.98 161.28L209.11 102.57L220.87 56.57Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M234.62 72.9L230.86 17.5L220.87 56.57L209.11 102.57L214.98 161.28L225.55 113.72Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M209.11 102.57L214.98 161.28L205.83 159.55L195.06 157.51Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M214.98 161.28L209.11 102.57L195.06 157.51L205.83 159.55Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M214.98 161.28L202.51 217.39L195.06 157.51L205.83 159.55Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M195.06 157.51L202.51 217.39L187.57 284.6L191.35 220.53Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M230.86 17.5L299.16 19.86L368.14 22.24L363.77 77.87L298.9 75.37L234.62 72.9Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M299.16 19.86L230.86 17.5L234.62 72.9L265.83 47.25ZM368.14 22.24L299.16 19.86L332.38 49.68L363.77 77.87Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M234.62 72.9L230.86 17.5L299.16 19.86L265.83 47.25ZM299.16 19.86L368.14 22.24L363.77 77.87L332.38 49.68Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M299.16 19.86L230.86 17.5L234.62 72.9L265.83 47.25ZM363.77 77.87L368.14 22.24L299.16 19.86L332.38 49.68Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M234.62 72.9L230.86 17.5L299.16 19.86L265.83 47.25ZM299.16 19.86L368.14 22.24L363.77 77.87L332.38 49.68Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M234.62 72.9L298.9 75.37L363.77 77.87L368.14 22.24L299.16 19.86L230.86 17.5Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M234.62 72.9L298.9 75.37L363.77 77.87L364.56 119.48L365.47 168.04L289.82 164.64L214.98 161.28L225.55 113.72Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M234.62 72.9L225.55 113.72L214.98 161.28L256.32 138.1L294.71 116.59L263.48 93.89ZM330.43 96.56L294.71 116.59L328.58 141.22L365.47 168.04L364.56 119.48L363.77 77.87Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M263.48 93.89L294.71 116.59L330.43 96.56L363.77 77.87L298.9 75.37L234.62 72.9Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M214.98 161.28L289.82 164.64L365.47 168.04L366.55 225.43L284.05 221.39L202.51 217.39Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M202.51 217.39L284.05 221.39L366.55 225.43L367.84 294.32L277.13 289.43L187.57 284.6Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M187.57 284.6L277.13 289.43L367.84 294.32L320.7 331.49L268.68 372.5L225.87 326.11Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M363.77 77.87L368.14 22.24L369.33 62.12L370.74 109.15L365.47 168.04L364.56 119.48Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M365.47 168.04L370.74 109.15L372.43 165.44L368.66 166.85Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M372.43 165.44L366.55 225.43L365.47 168.04L368.66 166.85Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M366.55 225.43L372.43 165.44L370.16 229.34L367.84 294.32Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M368.14 22.24L363.77 77.87L364.56 119.48L365.47 168.04L370.74 109.15L369.33 62.12Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M370.74 109.15L365.47 168.04L368.66 166.85L372.43 165.44Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
</svg>`,
    turnedTray: `<svg xmlns="http://www.w3.org/2000/svg" focusable="false" viewBox="0 0 560 390" aria-hidden="true">
<path d="M433.18 260.89L423.18 372.5L421.45 280.47L419.97 201.6L428.24 96.16L430.51 171.75Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M423.18 372.5L433.18 260.89L430.51 171.75L428.24 96.16L419.97 201.6L421.45 280.47Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M428.24 96.16L419.97 201.6L423.15 115.92L426.3 31.25Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M419.97 201.6L428.24 96.16L426.3 31.25L423.15 115.92Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M419.97 201.6L418.69 133.26L426.3 31.25L423.15 115.92Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M426.3 31.25L418.69 133.26L417.56 73.47L421.66 53.64Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M423.18 372.5L279.8 366.06L137.95 359.69L157.98 269.55L175.18 192.18L297.01 196.87L419.97 201.6L421.45 280.47Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M423.18 372.5L421.45 280.47L419.97 201.6L356.78 237.02L289.06 274.98L353.27 321.67ZM216.31 315.76L289.06 274.98L229.89 231.96L175.18 192.18L157.98 269.55L137.95 359.69Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M353.27 321.67L289.06 274.98L216.31 315.76L137.95 359.69L279.8 366.06L423.18 372.5Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M419.97 201.6L297.01 196.87L175.18 192.18L190.1 125.05L303.9 129.14L418.69 133.26Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M418.69 133.26L303.9 129.14L190.1 125.05L203.16 66.24L309.93 69.84L417.56 73.47Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M417.56 73.47L309.93 69.84L203.16 66.24L260.79 41.19L315.25 17.5L364.76 44.58Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M137.95 359.69L126.82 248.42L149.12 161.24L168.05 87.18L175.18 192.18L157.98 269.55Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M175.18 192.18L168.05 87.18L184.34 23.49L179.79 107.33Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M184.34 23.49L190.1 125.05L175.18 192.18L179.79 107.33Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M190.1 125.05L184.34 23.49L194.32 46.16L203.16 66.24Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M126.82 248.42L137.95 359.69L157.98 269.55L175.18 192.18L168.05 87.18L149.12 161.24Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M423.18 372.5L279.8 366.06L137.95 359.69L126.82 248.42L279.11 254.62L433.18 260.89Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M423.18 372.5L433.18 260.89L279.11 254.62L353.53 315.5ZM279.11 254.62L126.82 248.42L137.95 359.69L205.82 309.17Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M279.11 254.62L433.18 260.89L423.18 372.5L353.53 315.5ZM137.95 359.69L126.82 248.42L279.11 254.62L205.82 309.17Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M423.18 372.5L433.18 260.89L279.11 254.62L353.53 315.5ZM279.11 254.62L126.82 248.42L137.95 359.69L205.82 309.17Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M279.11 254.62L433.18 260.89L423.18 372.5L353.53 315.5ZM126.82 248.42L279.11 254.62L205.82 309.17L137.95 359.69Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M433.18 260.89L279.11 254.62L126.82 248.42L137.95 359.69L279.8 366.06L423.18 372.5Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M168.05 87.18L175.18 192.18L179.79 107.33L184.34 23.49Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
</svg>`,
    lastStart: `<svg xmlns="http://www.w3.org/2000/svg" focusable="false" viewBox="0 0 560 390" aria-hidden="true">
<path d="M444.45 405.85L432.24 507.47L434.01 372.5L435.6 250.91L446.74 142.5L445.66 266.81Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M432.24 507.47L444.45 405.85L445.66 266.81L446.74 142.5L435.6 250.91L434.01 372.5Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M446.74 142.5L435.6 250.91L441.61 141.6L447.71 30.69Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M441.56 142.44L446.79 137.21M441.1 150.9L446.43 145.57M440.63 159.37L445.51 154.49M440.17 167.83L444.59 163.41M439.7 176.3L443.68 172.32M439.24 184.76L442.76 181.24M438.77 193.23L441.84 190.16M438.3 201.7L440.93 199.07M437.84 210.16L440.01 207.99M437.37 218.63L439.09 216.91M436.91 227.09L438.17 225.83M436.44 235.56L437.26 234.74M435.97 244.03L436.34 243.66M447.15 40.85L447.63 40.37M446.69 49.31L447.56 48.44M446.22 57.78L447.49 56.51M445.76 66.24L447.42 64.58M445.29 74.71L447.35 72.65M444.83 83.17L447.28 80.72M444.36 91.64L447.21 88.79M443.89 100.11L447.14 96.86M443.43 108.57L447.07 104.93M442.96 117.04L447 113M442.5 125.5L446.93 121.07M442.03 133.97L446.86 129.14" fill="none" stroke="#51645c" stroke-width="1.3"/>
<path d="M435.6 250.91L446.74 142.5L447.71 30.69L441.61 141.6Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M441.56 142.44L446.79 137.21M441.1 150.9L446.43 145.57M440.63 159.37L445.51 154.49M440.17 167.83L444.59 163.41M439.7 176.3L443.68 172.32M439.24 184.76L442.76 181.24M438.77 193.23L441.84 190.16M438.3 201.7L440.93 199.07M437.84 210.16L440.01 207.99M437.37 218.63L439.09 216.91M436.91 227.09L438.17 225.83M436.44 235.56L437.26 234.74M435.97 244.03L436.34 243.66M447.15 40.85L447.63 40.37M446.69 49.31L447.56 48.44M446.22 57.78L447.49 56.51M445.76 66.24L447.42 64.58M445.29 74.71L447.35 72.65M444.83 83.17L447.28 80.72M444.36 91.64L447.21 88.79M443.89 100.11L447.14 96.86M443.43 108.57L447.07 104.93M442.96 117.04L447 113M442.5 125.5L446.93 121.07M442.03 133.97L446.86 129.14" fill="none" stroke="#51645c" stroke-width="1.3"/>
<path d="M435.6 250.91L437.03 140.8L447.71 30.69L441.61 141.6Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M436.95 147.05L441.56 142.44M436.85 155.15L441.1 150.9M436.74 163.26L440.63 159.37M436.64 171.36L440.17 167.83M436.53 179.47L439.7 176.3M436.42 187.58L439.24 184.76M436.32 195.68L438.77 193.23M436.21 203.79L438.3 201.7M436.11 211.89L437.84 210.16M436 220L437.37 218.63M435.89 228.11L436.91 227.09M435.79 236.21L436.44 235.56M435.68 244.32L435.97 244.03M446.68 41.32L447.15 40.85M445.82 50.18L446.69 49.31M444.96 59.04L446.22 57.78M444.11 67.89L445.76 66.24M443.25 76.75L445.29 74.71M442.39 85.61L444.83 83.17M441.53 94.47L444.36 91.64M440.67 103.33L443.89 100.11M439.81 112.19L443.43 108.57M438.95 121.05L442.96 117.04M438.09 129.91L442.5 125.5M437.23 138.77L442.03 133.97" fill="none" stroke="#51645c" stroke-width="1.3"/>
<path d="M447.71 30.69L437.03 140.8L438.34 40.62L442.77 35.93Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M432.24 507.47L262.02 498.6L92.96 489.79L112.29 356.61L129.71 236.55L282.18 243.71L435.6 250.91L434.01 372.5Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M432.24 507.47L434.01 372.5L435.6 250.91L356.05 306.37L272.62 364.53L350.17 433.97ZM185.03 425.6L272.62 364.53L199.25 298.82L129.71 236.55L112.29 356.61L92.96 489.79Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M350.17 433.97L272.62 364.53L185.03 425.6L92.96 489.79L262.02 498.6L432.24 507.47Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M435.6 250.91L282.18 243.71L129.71 236.55L145.5 127.76L290.84 134.26L437.03 140.8Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M437.03 140.8L290.84 134.26L145.5 127.76L159.87 28.73L298.72 34.66L438.34 40.62Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M438.34 40.62L298.72 34.66L159.87 28.73L234.4 -14.7L305.92 -56.37L370.58 -9.01Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M92.96 489.79L79.32 387.57L100.79 250.52L120 127.88L129.71 236.55L112.29 356.61Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M129.71 236.55L120 127.88L137.29 17.5L133.48 127.82Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M120.01 127.99L133.95 114.05M120.67 135.33L133.67 122.33M121.32 142.68L133.38 130.62M121.98 150.02L133.09 138.91M122.64 157.36L132.8 147.2M123.29 164.71L132.52 155.48M123.95 172.05L132.23 163.77M124.6 179.4L131.94 172.06M125.26 186.74L131.66 180.34M125.92 194.08L131.37 188.63M126.57 201.43L131.08 196.92M127.23 208.77L130.8 205.2M127.89 216.11L130.51 213.49M128.54 223.46L130.22 221.78M129.2 230.8L129.94 230.06M136.33 23.67L137.11 22.89M134.84 33.16L136.82 31.18M133.36 42.64L136.53 39.47M131.87 52.13L136.25 47.75M130.38 61.62L135.96 56.04M128.9 71.1L135.67 64.33M127.41 80.59L135.39 72.61M125.92 90.08L135.1 80.9M124.44 99.56L134.81 89.19M122.95 109.05L134.53 97.47M121.47 118.53L134.24 105.76" fill="none" stroke="#51645c" stroke-width="1.3"/>
<path d="M137.29 17.5L145.5 127.76L129.71 236.55L133.48 127.82Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M137.11 22.89L137.66 22.34M136.82 31.18L138.21 29.79M136.53 39.47L138.76 37.24M136.25 47.75L139.32 44.68M135.96 56.04L139.87 52.13M135.67 64.33L140.43 59.57M135.39 72.61L140.98 67.02M135.1 80.9L141.53 74.47M134.81 89.19L142.09 81.91M134.53 97.47L142.64 89.36M134.24 105.76L143.2 96.8M133.95 114.05L143.75 104.25M133.67 122.33L144.3 111.7M133.38 130.62L144.86 119.14M133.09 138.91L145.41 126.59M132.8 147.2L144.36 135.64M132.52 155.48L143 145M132.23 163.77L141.64 154.36M131.94 172.06L140.28 163.72M131.66 180.34L138.92 173.08M131.37 188.63L137.57 182.43M131.08 196.92L136.21 191.79M130.8 205.2L134.85 201.15M130.51 213.49L133.49 210.51M130.22 221.78L132.13 219.87M129.94 230.06L130.77 229.23" fill="none" stroke="#51645c" stroke-width="1.3"/>
<path d="M145.5 127.76L137.29 17.5L149.2 23.42L159.87 28.73Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M79.32 387.57L92.96 489.79L112.29 356.61L129.71 236.55L120 127.88L100.79 250.52Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M432.24 507.47L262.02 498.6L92.96 489.79L79.32 387.57L261.21 396.67L444.45 405.85Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M432.24 507.47L444.45 405.85L261.21 396.67L349.72 454.01ZM261.21 396.67L79.32 387.57L92.96 489.79L173.85 445.02Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M261.21 396.67L444.45 405.85L432.24 507.47L349.72 454.01ZM92.96 489.79L79.32 387.57L261.21 396.67L173.85 445.02Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M432.24 507.47L444.45 405.85L261.21 396.67L349.72 454.01ZM261.21 396.67L79.32 387.57L92.96 489.79L173.85 445.02Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M261.21 396.67L444.45 405.85L432.24 507.47L349.72 454.01ZM79.32 387.57L261.21 396.67L173.85 445.02L92.96 489.79Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M444.45 405.85L261.21 396.67L79.32 387.57L92.96 489.79L262.02 498.6L432.24 507.47Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M120 127.88L129.71 236.55L133.48 127.82L137.29 17.5Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M120.01 127.99L133.95 114.05M120.67 135.33L133.67 122.33M121.32 142.68L133.38 130.62M121.98 150.02L133.09 138.91M122.64 157.36L132.8 147.2M123.29 164.71L132.52 155.48M123.95 172.05L132.23 163.77M124.6 179.4L131.94 172.06M125.26 186.74L131.66 180.34M125.92 194.08L131.37 188.63M126.57 201.43L131.08 196.92M127.23 208.77L130.8 205.2M127.89 216.11L130.51 213.49M128.54 223.46L130.22 221.78M129.2 230.8L129.94 230.06M136.33 23.67L137.11 22.89M134.84 33.16L136.82 31.18M133.36 42.64L136.53 39.47M131.87 52.13L136.25 47.75M130.38 61.62L135.96 56.04M128.9 71.1L135.67 64.33M127.41 80.59L135.39 72.61M125.92 90.08L135.1 80.9M124.44 99.56L134.81 89.19M122.95 109.05L134.53 97.47M121.47 118.53L134.24 105.76" fill="none" stroke="#51645c" stroke-width="1.3"/>
<path d="M435.6 250.91L129.71 236.55" stroke="#334e47" fill="none" stroke-width="2.6"/>
<circle cx="447.71" cy="30.69" r="3.8" fill="#28382e" stroke="white" stroke-width="1"/>
<circle cx="137.29" cy="17.5" r="3.8" fill="#28382e" stroke="white" stroke-width="1"/>
<circle cx="330.68" cy="337.12" r="7.5" fill="none" stroke="white" stroke-width="5"/>
<circle cx="330.68" cy="337.12" r="7.5" fill="none" stroke="#263e35" stroke-width="2.4"/>
</svg>`,
    lastLift: `<svg xmlns="http://www.w3.org/2000/svg" focusable="false" viewBox="0 0 560 390" aria-hidden="true">
<path d="M467.43 410.39L453.55 525.87L455.56 372.5L457.36 234.33L470.03 111.14L468.8 252.4Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M453.55 525.87L467.43 410.39L468.8 252.4L470.03 111.14L457.36 234.33L455.56 372.5Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M453.55 525.87L260.12 515.79L68.01 505.78L89.97 354.45L109.77 218.02L283.03 226.15L457.36 234.33L455.56 372.5Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M453.55 525.87L455.56 372.5L457.36 234.33L366.97 297.35L272.17 363.44L360.29 442.35ZM172.64 432.84L272.17 363.44L188.79 288.78L109.77 218.02L89.97 354.45L68.01 505.78Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M360.29 442.35L272.17 363.44L172.64 432.84L68.01 505.78L260.12 515.79L453.55 525.87Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M457.36 234.33L283.03 226.15L109.77 218.02L122.52 55.59L292.56 63.08L463.63 70.61Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M463.63 70.61L292.56 63.08L122.52 55.59L134.81 -100.85L301.74 -93.97L469.67 -87.04Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M457.36 234.33L463.63 70.61L333.71 21.22L396.46 129.37Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M397.26 130.74L459.11 68.89M400.19 135.81L463.56 72.44M403.13 140.87L463.24 80.76M406.07 145.93L462.93 89.07M409.01 150.99L462.61 97.39M411.94 156.06L462.29 105.71M414.88 161.12L461.97 114.03M417.82 166.18L461.65 122.35M420.76 171.24L461.33 130.67M423.69 176.31L461.01 138.99M426.63 181.37L460.7 147.3M429.57 186.43L460.38 155.62M432.51 191.49L460.06 163.94M435.44 196.56L459.74 172.26M438.38 201.62L459.42 180.58M441.32 206.68L459.1 188.9M444.26 211.74L458.78 197.22M447.19 216.81L458.47 205.53M450.13 221.87L458.15 213.85M453.07 226.93L457.83 222.17M456.01 231.99L457.51 230.49M335.57 24.43L337.38 22.62M338.51 29.49L343.18 24.82M341.45 34.55L348.98 27.02M344.38 39.62L354.77 29.23M347.32 44.68L360.57 31.43M350.26 49.74L366.36 33.64M353.2 54.8L372.16 35.84M356.13 59.87L377.96 38.04M359.07 64.93L383.75 40.25M362.01 69.99L389.55 42.45M364.95 75.05L395.35 44.65M367.88 80.12L401.14 46.86M370.82 85.18L406.94 49.06M373.76 90.24L412.74 51.26M376.69 95.31L418.53 53.47M379.63 100.37L424.33 55.67M382.57 105.43L430.13 57.87M385.51 110.49L435.92 60.08M388.44 115.56L441.72 62.28M391.38 120.62L447.52 64.48M394.32 125.68L453.31 66.69" fill="none" stroke="#51645c" stroke-width="1.3"/>
<path d="M470.03 111.14L457.36 234.33L396.46 129.37L333.71 21.22Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M397.26 130.74L437.99 90.01M400.19 135.81L442.81 93.19M403.13 140.87L447.63 96.37M406.07 145.93L452.45 99.55M409.01 150.99L457.27 102.73M411.94 156.06L462.09 105.91M414.88 161.12L466.91 109.09M417.82 166.18L469.7 114.3M420.76 171.24L468.79 123.21M423.69 176.31L467.87 132.13M426.63 181.37L466.95 141.05M429.57 186.43L466.04 149.96M432.51 191.49L465.12 158.88M435.44 196.56L464.2 167.8M438.38 201.62L463.29 176.71M441.32 206.68L462.37 185.63M444.26 211.74L461.45 194.55M447.19 216.81L460.54 203.46M450.13 221.87L459.62 212.38M453.07 226.93L458.7 221.3M456.01 231.99L457.79 230.21M335.57 24.43L336.76 23.24M338.51 29.49L341.58 26.42M341.45 34.55L346.4 29.6M344.38 39.62L351.23 32.77M347.32 44.68L356.05 35.95M350.26 49.74L360.87 39.13M353.2 54.8L365.69 42.31M356.13 59.87L370.51 45.49M359.07 64.93L375.33 48.67M362.01 69.99L380.15 51.85M364.95 75.05L384.97 55.03M367.88 80.12L389.79 58.21M370.82 85.18L394.61 61.39M373.76 90.24L399.43 64.57M376.69 95.31L404.25 67.75M379.63 100.37L409.07 70.93M382.57 105.43L413.89 74.11M385.51 110.49L418.71 77.29M388.44 115.56L423.53 80.47M391.38 120.62L428.35 83.65M394.32 125.68L433.17 86.83" fill="none" stroke="#51645c" stroke-width="1.3"/>
<path d="M457.36 234.33L470.03 111.14L333.71 21.22L396.46 129.37Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M397.26 130.74L437.99 90.01M400.19 135.81L442.81 93.19M403.13 140.87L447.63 96.37M406.07 145.93L452.45 99.55M409.01 150.99L457.27 102.73M411.94 156.06L462.09 105.91M414.88 161.12L466.91 109.09M417.82 166.18L469.7 114.3M420.76 171.24L468.79 123.21M423.69 176.31L467.87 132.13M426.63 181.37L466.95 141.05M429.57 186.43L466.04 149.96M432.51 191.49L465.12 158.88M435.44 196.56L464.2 167.8M438.38 201.62L463.29 176.71M441.32 206.68L462.37 185.63M444.26 211.74L461.45 194.55M447.19 216.81L460.54 203.46M450.13 221.87L459.62 212.38M453.07 226.93L458.7 221.3M456.01 231.99L457.79 230.21M335.57 24.43L336.76 23.24M338.51 29.49L341.58 26.42M341.45 34.55L346.4 29.6M344.38 39.62L351.23 32.77M347.32 44.68L356.05 35.95M350.26 49.74L360.87 39.13M353.2 54.8L365.69 42.31M356.13 59.87L370.51 45.49M359.07 64.93L375.33 48.67M362.01 69.99L380.15 51.85M364.95 75.05L384.97 55.03M367.88 80.12L389.79 58.21M370.82 85.18L394.61 61.39M373.76 90.24L399.43 64.57M376.69 95.31L404.25 67.75M379.63 100.37L409.07 70.93M382.57 105.43L413.89 74.11M385.51 110.49L418.71 77.29M388.44 115.56L423.53 80.47M391.38 120.62L428.35 83.65M394.32 125.68L433.17 86.83" fill="none" stroke="#51645c" stroke-width="1.3"/>
<path d="M333.71 21.22L463.63 70.61L469.67 -87.04L403.99 -34.74Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M469.67 -87.04L301.74 -93.97L134.81 -100.85L223.37 -173.64L310.58 -245.31L389.28 -167.02Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M68.01 505.78L52.5 389.63L76.9 233.88L98.74 94.53L109.77 218.02L89.97 354.45Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M247.7 17.5L122.52 55.59L109.77 218.02L177.54 119.49Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M122.02 61.98L130.98 53.02M121.34 70.66L142.48 49.52M120.66 79.34L153.98 46.02M119.98 88.02L165.48 42.52M119.3 96.7L176.98 39.02M118.61 105.39L188.48 35.52M117.93 114.07L199.98 32.02M117.25 122.75L211.48 28.52M116.57 131.43L222.98 25.02M115.89 140.11L234.48 21.52M115.21 148.79L245.98 18.02M114.52 157.48L232.71 39.29M113.84 166.16L215.08 64.92M113.16 174.84L197.45 90.55M112.48 183.52L179.82 116.18M111.8 192.2L162.19 141.81M111.12 200.88L144.56 167.44M110.44 209.56L126.93 193.07" fill="none" stroke="#51645c" stroke-width="1.3"/>
<path d="M109.77 218.02L98.74 94.53L247.7 17.5L177.54 119.49Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M99.29 100.71L112.69 87.31M99.95 108.05L129.25 78.75M100.6 115.4L145.82 70.18M101.26 122.74L162.38 61.62M101.92 130.08L178.95 53.05M102.57 137.43L195.52 44.48M103.23 144.77L212.08 35.92M103.88 152.12L228.65 27.35M104.54 159.46L245.22 18.78M105.2 166.8L232.71 39.29M105.85 174.15L215.08 64.92M106.51 181.49L197.45 90.55M107.16 188.84L179.82 116.18M107.82 196.18L162.19 141.81M108.48 203.52L144.56 167.44M109.13 210.87L126.93 193.07" fill="none" stroke="#51645c" stroke-width="1.3"/>
<path d="M122.52 55.59L247.7 17.5L189.22 -43.81L134.81 -100.85Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M52.5 389.63L68.01 505.78L89.97 354.45L109.77 218.02L98.74 94.53L76.9 233.88Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M453.55 525.87L260.12 515.79L68.01 505.78L52.5 389.63L259.2 399.97L467.43 410.39Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M453.55 525.87L467.43 410.39L259.2 399.97L359.78 465.12ZM259.2 399.97L52.5 389.63L68.01 505.78L159.93 454.91Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M259.2 399.97L467.43 410.39L453.55 525.87L359.78 465.12ZM68.01 505.78L52.5 389.63L259.2 399.97L159.93 454.91Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M453.55 525.87L467.43 410.39L259.2 399.97L359.78 465.12ZM259.2 399.97L52.5 389.63L68.01 505.78L159.93 454.91Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M259.2 399.97L467.43 410.39L453.55 525.87L359.78 465.12ZM52.5 389.63L259.2 399.97L159.93 454.91L68.01 505.78Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M467.43 410.39L259.2 399.97L52.5 389.63L68.01 505.78L260.12 515.79L453.55 525.87Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M98.74 94.53L109.77 218.02L177.54 119.49L247.7 17.5Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M99.29 100.71L112.69 87.31M99.95 108.05L129.25 78.75M100.6 115.4L145.82 70.18M101.26 122.74L162.38 61.62M101.92 130.08L178.95 53.05M102.57 137.43L195.52 44.48M103.23 144.77L212.08 35.92M103.88 152.12L228.65 27.35M104.54 159.46L245.22 18.78M105.2 166.8L232.71 39.29M105.85 174.15L215.08 64.92M106.51 181.49L197.45 90.55M107.16 188.84L179.82 116.18M107.82 196.18L162.19 141.81M108.48 203.52L144.56 167.44M109.13 210.87L126.93 193.07" fill="none" stroke="#51645c" stroke-width="1.3"/>
<path d="M457.36 234.33L109.77 218.02" stroke="#334e47" fill="none" stroke-width="2.6"/>
<circle cx="333.71" cy="21.22" r="3.8" fill="#28382e" stroke="white" stroke-width="1"/>
<circle cx="247.7" cy="17.5" r="3.8" fill="#28382e" stroke="white" stroke-width="1"/>
<circle cx="338.14" cy="332.29" r="7.5" fill="none" stroke="white" stroke-width="5"/>
<circle cx="338.14" cy="332.29" r="7.5" fill="none" stroke="#263e35" stroke-width="2.4"/>
</svg>`,
    lastRim: `<svg xmlns="http://www.w3.org/2000/svg" focusable="false" viewBox="0 0 560 390" aria-hidden="true">
<path d="M392.47 395.9L383.9 467.23L385.14 372.5L386.25 287.16L394.08 211.08L393.32 298.32Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M383.9 467.23L392.47 395.9L393.32 298.32L394.08 211.08L386.25 287.16L385.14 372.5Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M383.9 467.23L264.43 461L145.78 454.82L159.35 361.35L171.57 277.09L278.58 282.11L386.25 287.16L385.14 372.5Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M383.9 467.23L385.14 372.5L386.25 287.16L330.43 326.09L271.88 366.91L326.3 415.64ZM210.4 409.77L271.88 366.91L220.38 320.79L171.57 277.09L159.35 361.35L145.78 454.82Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M326.3 415.64L271.88 366.91L210.4 409.77L145.78 454.82L264.43 461L383.9 467.23Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M386.25 287.16L278.58 282.11L171.57 277.09L164.76 200.82L279.04 205.93L394.08 211.08Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M386.25 287.16L394.08 211.08L279.04 205.93L334.33 247.82ZM279.04 205.93L164.76 200.82L171.57 277.09L223.45 242.74Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M394.08 211.08L386.25 287.16L334.33 247.82L279.04 205.93ZM171.57 277.09L164.76 200.82L279.04 205.93L223.45 242.74Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M386.25 287.16L394.08 211.08L279.04 205.93L334.33 247.82ZM164.76 200.82L171.57 277.09L223.45 242.74L279.04 205.93Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M394.08 211.08L279.04 205.93L164.76 200.82L156.95 113.43L279.56 118.61L403.05 123.82Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M281.94 206.06L365.75 122.25M289.6 206.4L373.43 122.57M297.25 206.75L381.1 122.9M304.91 207.09L388.78 123.22M312.57 207.43L396.46 123.54M320.23 207.77L402.92 125.08M327.88 208.12L402 134M335.54 208.46L401.08 142.92M343.2 208.8L400.17 151.83M350.86 209.14L399.25 160.75M358.51 209.49L398.33 169.67M366.17 209.83L397.42 178.58M373.83 210.17L396.5 187.5M381.49 210.51L395.58 196.42M389.14 210.86L394.67 205.33M197.71 202.29L281.32 118.68M205.37 202.63L288.99 119.01M213.02 202.98L296.67 119.33M220.68 203.32L304.35 119.65M228.34 203.66L312.02 119.98M235.99 204.01L319.7 120.3M243.65 204.35L327.37 120.63M251.31 204.69L335.05 120.95M258.97 205.03L342.72 121.28M266.62 205.38L350.4 121.6M274.28 205.72L358.08 121.92M167.08 200.92L250.61 117.39M174.74 201.26L258.29 117.71M182.39 201.61L265.97 118.03M190.05 201.95L273.64 118.36M157.08 114.92L158.5 113.5M157.74 122.26L166.18 113.82M158.4 129.6L173.86 114.14M159.05 136.95L181.53 114.47M159.71 144.29L189.21 114.79M160.37 151.63L196.88 115.12M161.02 158.98L204.56 115.44M161.68 166.32L212.24 115.76M162.33 173.67L219.91 116.09M162.99 181.01L227.59 116.41M163.65 188.35L235.26 116.74M164.3 195.7L242.94 117.06" fill="none" stroke="#51645c" stroke-width="1.3"/>
<path d="M279.04 205.93L394.08 211.08L403.05 123.82L338.75 166.4ZM164.76 200.82L279.04 205.93L220.04 161.23L156.95 113.43Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M281.94 206.06L288 200M289.6 206.4L311.68 184.32M297.25 206.75L335.36 168.64M304.91 207.09L359.04 152.96M312.57 207.43L382.71 137.29M320.23 207.77L402.92 125.08M327.88 208.12L402 134M335.54 208.46L401.08 142.92M343.2 208.8L400.17 151.83M350.86 209.14L399.25 160.75M358.51 209.49L398.33 169.67M366.17 209.83L397.42 178.58M373.83 210.17L396.5 187.5M381.49 210.51L395.58 196.42M389.14 210.86L394.67 205.33M167.08 200.92L212.49 155.51M174.74 201.26L217.04 158.96M182.39 201.61L221.59 162.41M190.05 201.95L226.15 165.85M197.71 202.29L230.7 169.3M205.37 202.63L235.25 172.75M213.02 202.98L239.8 176.2M220.68 203.32L244.35 179.65M228.34 203.66L248.9 183.1M235.99 204.01L253.45 186.55M243.65 204.35L258.01 189.99M251.31 204.69L262.56 193.44M258.97 205.03L267.11 196.89M266.62 205.38L271.66 200.34M274.28 205.72L276.21 203.79M157.08 114.92L157.87 114.13M157.74 122.26L162.42 117.58M158.4 129.6L166.98 121.02M159.05 136.95L171.53 124.47M159.71 144.29L176.08 127.92M160.37 151.63L180.63 131.37M161.02 158.98L185.18 134.82M161.68 166.32L189.73 138.27M162.33 173.67L194.28 141.72M162.99 181.01L198.84 145.16M163.65 188.35L203.39 148.61M164.3 195.7L207.94 152.06" fill="none" stroke="#51645c" stroke-width="1.3"/>
<path d="M403.05 123.82L279.56 118.61L156.95 113.43L216.11 67.37L280.17 17.5L343.83 72.59Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M281.32 118.68L335.03 64.97M288.99 119.01L339.32 68.68M296.67 119.33L343.61 72.39M304.35 119.65L347.9 76.1M312.02 119.98L352.19 79.81M319.7 120.3L356.48 83.52M327.37 120.63L360.76 87.24M335.05 120.95L365.05 90.95M342.72 121.28L369.34 94.66M350.4 121.6L373.63 98.37M358.08 121.92L377.92 102.08M365.75 122.25L382.21 105.79M373.43 122.57L386.5 109.5M381.1 122.9L390.79 113.21M388.78 123.22L395.08 116.92M396.46 123.54L399.36 120.64M189.21 114.79L283.56 20.44M196.88 115.12L287.85 24.15M204.56 115.44L292.14 27.86M212.24 115.76L296.43 31.57M219.91 116.09L300.72 35.28M227.59 116.41L305.01 38.99M235.26 116.74L309.3 42.7M242.94 117.06L313.59 46.41M250.61 117.39L317.88 50.12M258.29 117.71L322.16 53.84M265.97 118.03L326.45 57.55M273.64 118.36L330.74 61.26M158.5 113.5L164.26 107.74M166.18 113.82L200.38 79.62M173.86 114.14L236.5 51.5M181.53 114.47L272.62 23.38" fill="none" stroke="#51645c" stroke-width="1.3"/>
<path d="M145.78 454.82L136.21 383.08L151.28 286.89L164.76 200.82L171.57 277.09L159.35 361.35Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M136.21 383.08L145.78 454.82L159.35 361.35L171.57 277.09L164.76 200.82L151.28 286.89Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M383.9 467.23L264.43 461L145.78 454.82L136.21 383.08L263.87 389.47L392.47 395.9Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M383.9 467.23L392.47 395.9L263.87 389.47L325.98 429.71ZM263.87 389.47L136.21 383.08L145.78 454.82L202.55 423.4Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M263.87 389.47L392.47 395.9L383.9 467.23L325.98 429.71ZM145.78 454.82L136.21 383.08L263.87 389.47L202.55 423.4Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M383.9 467.23L392.47 395.9L263.87 389.47L325.98 429.71ZM263.87 389.47L136.21 383.08L145.78 454.82L202.55 423.4Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M263.87 389.47L392.47 395.9L383.9 467.23L325.98 429.71ZM136.21 383.08L263.87 389.47L202.55 423.4L145.78 454.82Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M392.47 395.9L263.87 389.47L136.21 383.08L145.78 454.82L264.43 461L383.9 467.23Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M394.08 211.08L164.76 200.82" stroke="#334e47" fill="none" stroke-width="2.6"/>
<circle cx="279.04" cy="205.93" r="3.8" fill="#28382e" stroke="white" stroke-width="1"/>
<circle cx="279.04" cy="205.93" r="3.8" fill="#28382e" stroke="white" stroke-width="1"/>
<circle cx="312.62" cy="347.67" r="7.5" fill="none" stroke="white" stroke-width="5"/>
<circle cx="312.62" cy="347.67" r="7.5" fill="none" stroke="#263e35" stroke-width="2.4"/>
</svg>`,
    lastWrap: `<svg xmlns="http://www.w3.org/2000/svg" focusable="false" viewBox="0 0 560 390" aria-hidden="true">
<path d="M525.96 420.89L508.24 568.37L510.8 372.5L513.1 196.04L529.28 38.72L527.71 219.12Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M508.24 568.37L525.96 420.89L527.71 219.12L529.28 38.72L513.1 196.04L510.8 372.5Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M508.24 568.37L261.2 555.5L15.85 542.72L43.9 349.44L69.19 175.21L290.46 185.59L513.1 196.04L510.8 372.5Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M508.24 568.37L510.8 372.5L513.1 196.04L397.66 276.53L276.59 360.93L389.13 461.71ZM149.48 449.56L276.59 360.93L170.11 265.58L69.19 175.21L43.9 349.44L15.85 542.72Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M389.13 461.71L276.59 360.93L149.48 449.56L15.85 542.72L261.2 555.5L508.24 568.37Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M513.1 196.04L290.46 185.59L69.19 175.21L55.1 17.5L291.41 28.07L529.28 38.72Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M513.1 196.04L529.28 38.72L291.41 28.07L405.74 114.7ZM291.41 28.07L55.1 17.5L69.19 175.21L176.47 104.18Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M529.28 38.72L513.1 196.04L405.74 114.7L291.41 28.07ZM69.19 175.21L55.1 17.5L291.41 28.07L176.47 104.18Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M513.1 196.04L529.28 38.72L291.41 28.07L405.74 114.7ZM55.1 17.5L69.19 175.21L176.47 104.18L291.41 28.07Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M15.85 542.72L-3.94 394.37L27.22 195.47L55.1 17.5L69.19 175.21L43.9 349.44Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M-3.94 394.37L15.85 542.72L43.9 349.44L69.19 175.21L55.1 17.5L27.22 195.47Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M291.41 28.07L529.28 38.72L524.63 244.44L405.43 133.86ZM55.1 17.5L291.41 28.07L163.51 122.69L30.72 220.94Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M291.68 28.32L291.9 28.1M295.83 32.17L299.56 28.44M299.98 36.02L307.22 28.78M304.13 39.87L314.88 29.12M308.28 43.72L322.53 29.47M312.43 47.57L330.19 29.81M316.58 51.42L337.85 30.15M320.73 55.27L345.51 30.49M324.88 59.12L353.16 30.84M329.03 62.97L360.82 31.18M333.18 66.82L368.48 31.52M337.33 70.67L376.14 31.86M341.48 74.52L383.79 32.21M345.63 78.37L391.45 32.55M349.78 82.22L399.11 32.89M353.92 86.08L406.77 33.23M358.07 89.93L414.42 33.58M362.22 93.78L422.08 33.92M366.37 97.63L429.74 34.26M370.52 101.48L437.39 34.61M374.67 105.33L445.05 34.95M378.82 109.18L452.71 35.29M382.97 113.03L460.37 35.63M387.12 116.88L468.02 35.98M391.27 120.73L475.68 36.32M395.42 124.58L483.34 36.66M399.57 128.43L491 37M403.72 132.28L498.65 37.35M407.87 136.13L506.31 37.69M412.02 139.98L513.97 38.03M416.17 143.83L521.63 38.37M420.32 147.68L529.28 38.72M424.47 151.53L529.09 46.91M428.62 155.38L528.91 55.09M432.77 159.23L528.72 63.28M436.92 163.08L528.54 71.46M441.07 166.93L528.35 79.65M445.22 170.78L528.17 87.83M449.37 174.63L527.98 96.02M453.52 178.48L527.8 104.2M457.67 182.33L527.61 112.39M461.82 186.18L527.43 120.57M465.97 190.03L527.24 128.76M470.12 193.88L527.06 136.94M474.27 197.73L526.87 145.13M478.42 201.58L526.69 153.31M482.57 205.43L526.5 161.5M486.72 209.28L526.32 169.68M490.87 213.13L526.13 177.87M495.02 216.98L525.95 186.05M499.17 220.83L525.76 194.24M503.32 224.68L525.58 202.42M507.47 228.53L525.39 210.61M511.62 232.38L525.21 218.79M515.77 236.23L525.02 226.98M519.92 240.08L524.84 235.16M524.07 243.93L524.65 243.35M54.09 25.91L62.18 17.82M53 35L69.84 18.16M51.92 44.08L77.5 18.5M50.83 53.17L85.16 18.84M49.74 62.26L92.81 19.19M48.65 71.35L100.47 19.53M47.56 80.44L108.13 19.87M46.47 89.53L115.78 20.22M45.38 98.62L123.44 20.56M44.29 107.71L131.1 20.9M43.2 116.8L138.76 21.24M42.11 125.89L146.41 21.59M41.02 134.98L154.07 21.93M39.93 144.07L161.73 22.27M38.85 153.15L169.39 22.61M37.76 162.24L177.04 22.96M36.67 171.33L184.7 23.3M35.58 180.42L192.36 23.64M34.49 189.51L200.02 23.98M33.4 198.6L207.67 24.33M32.31 207.69L215.33 24.67M31.22 216.78L222.99 25.01M47.41 208.59L230.65 25.35M78.16 185.84L238.3 25.7M108.91 163.09L245.96 26.04M139.66 140.34L253.62 26.38M170.41 117.59L261.28 26.72M201.16 94.84L268.93 27.07M231.91 72.09L276.59 27.41M262.66 49.34L284.25 27.75" fill="none" stroke="#51645c" stroke-width="1.3"/>
<path d="M508.24 568.37L261.2 555.5L15.85 542.72L-3.94 394.37L260.03 407.58L525.96 420.89Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M508.24 568.37L525.96 420.89L260.03 407.58L388.48 490.79ZM260.03 407.58L-3.94 394.37L15.85 542.72L133.25 477.75Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M260.03 407.58L525.96 420.89L508.24 568.37L388.48 490.79ZM15.85 542.72L-3.94 394.37L260.03 407.58L133.25 477.75Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M508.24 568.37L525.96 420.89L260.03 407.58L388.48 490.79ZM260.03 407.58L-3.94 394.37L15.85 542.72L133.25 477.75Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M260.03 407.58L525.96 420.89L508.24 568.37L388.48 490.79ZM-3.94 394.37L260.03 407.58L133.25 477.75L15.85 542.72Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M525.96 420.89L260.03 407.58L-3.94 394.37L15.85 542.72L261.2 555.5L508.24 568.37Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M529.28 38.72L291.41 28.07L55.1 17.5L30.72 220.94L276.83 232.65L524.63 244.44Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M95.96 224.04L291.9 28.1M103.6 224.4L299.56 28.44M111.23 224.77L307.22 28.78M118.87 225.13L314.88 29.12M126.51 225.49L322.53 29.47M134.14 225.86L330.19 29.81M141.78 226.22L337.85 30.15M149.41 226.59L345.51 30.49M157.05 226.95L353.16 30.84M164.69 227.31L360.82 31.18M172.32 227.68L368.48 31.52M179.96 228.04L376.14 31.86M187.6 228.4L383.79 32.21M195.23 228.77L391.45 32.55M202.87 229.13L399.11 32.89M210.51 229.49L406.77 33.23M218.14 229.86L414.42 33.58M225.78 230.22L422.08 33.92M233.42 230.58L429.74 34.26M241.05 230.95L437.39 34.61M248.69 231.31L445.05 34.95M256.33 231.67L452.71 35.29M263.96 232.04L460.37 35.63M271.6 232.4L468.02 35.98M279.24 232.76L475.68 36.32M286.87 233.13L483.34 36.66M294.51 233.49L491 37M302.14 233.86L498.65 37.35M309.78 234.22L506.31 37.69M317.42 234.58L513.97 38.03M325.05 234.95L521.63 38.37M332.69 235.31L529.28 38.72M340.33 235.67L529.09 46.91M347.96 236.04L528.91 55.09M355.6 236.4L528.72 63.28M363.24 236.76L528.54 71.46M370.87 237.13L528.35 79.65M378.51 237.49L528.17 87.83M386.15 237.85L527.98 96.02M393.78 238.22L527.8 104.2M401.42 238.58L527.61 112.39M409.06 238.94L527.43 120.57M416.69 239.31L527.24 128.76M424.33 239.67L527.06 136.94M431.97 240.03L526.87 145.13M439.6 240.4L526.69 153.31M447.24 240.76L526.5 161.5M454.88 241.12L526.32 169.68M462.51 241.49L526.13 177.87M470.15 241.85L525.95 186.05M477.78 242.22L525.76 194.24M485.42 242.58L525.58 202.42M493.06 242.94L525.39 210.61M500.69 243.31L525.21 218.79M508.33 243.67L525.02 226.98M515.97 244.03L524.84 235.16M523.6 244.4L524.65 243.35M54.09 25.91L62.18 17.82M53 35L69.84 18.16M51.92 44.08L77.5 18.5M50.83 53.17L85.16 18.84M49.74 62.26L92.81 19.19M48.65 71.35L100.47 19.53M47.56 80.44L108.13 19.87M46.47 89.53L115.78 20.22M45.38 98.62L123.44 20.56M44.29 107.71L131.1 20.9M43.2 116.8L138.76 21.24M42.11 125.89L146.41 21.59M41.02 134.98L154.07 21.93M39.93 144.07L161.73 22.27M38.85 153.15L169.39 22.61M37.76 162.24L177.04 22.96M36.67 171.33L184.7 23.3M35.58 180.42L192.36 23.64M34.49 189.51L200.02 23.98M33.4 198.6L207.67 24.33M32.31 207.69L215.33 24.67M31.22 216.78L222.99 25.01M34.87 221.13L230.65 25.35M42.5 221.5L238.3 25.7M50.14 221.86L245.96 26.04M57.78 222.22L253.62 26.38M65.41 222.59L261.28 26.72M73.05 222.95L268.93 27.07M80.69 223.31L276.59 27.41M88.32 223.68L284.25 27.75" fill="none" stroke="#51645c" stroke-width="1.3"/>
<path d="M524.63 244.44L276.83 232.65L30.72 220.94L141.76 247.78L263.89 277.3L400.02 260.15Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M240.38 271.62L279.24 232.76M246.82 273.18L286.87 233.13M253.27 274.73L294.51 233.49M259.71 276.29L302.14 233.86M267.1 276.9L309.78 234.22M276.26 275.74L317.42 234.58M285.41 274.59L325.05 234.95M294.56 273.44L332.69 235.31M303.72 272.28L340.33 235.67M312.87 271.13L347.96 236.04M322.02 269.98L355.6 236.4M331.18 268.82L363.24 236.76M340.33 267.67L370.87 237.13M349.48 266.52L378.51 237.49M358.64 265.36L386.15 237.85M367.79 264.21L393.78 238.22M376.94 263.06L401.42 238.58M386.1 261.9L409.06 238.94M395.25 260.75L416.69 239.31M404.41 259.59L424.33 239.67M413.56 258.44L431.97 240.03M422.71 257.29L439.6 240.4M431.87 256.13L447.24 240.76M441.02 254.98L454.88 241.12M450.17 253.83L462.51 241.49M459.33 252.67L470.15 241.85M468.48 251.52L477.78 242.22M477.63 250.37L485.42 242.58M486.79 249.21L493.06 242.94M495.94 248.06L500.69 243.31M505.09 246.91L508.33 243.67M514.25 245.75L515.97 244.03M523.4 244.6L523.6 244.4M34.22 221.78L34.87 221.13M40.66 223.34L42.5 221.5M47.1 224.9L50.14 221.86M53.55 226.45L57.78 222.22M59.99 228.01L65.41 222.59M66.43 229.57L73.05 222.95M72.87 231.13L80.69 223.31M79.32 232.68L88.32 223.68M85.76 234.24L95.96 224.04M92.2 235.8L103.6 224.4M98.64 237.36L111.23 224.77M105.09 238.91L118.87 225.13M111.53 240.47L126.51 225.49M117.97 242.03L134.14 225.86M124.41 243.59L141.78 226.22M130.86 245.14L149.41 226.59M137.3 246.7L157.05 226.95M143.74 248.26L164.69 227.31M150.18 249.82L172.32 227.68M156.63 251.37L179.96 228.04M163.07 252.93L187.6 228.4M169.51 254.49L195.23 228.77M175.96 256.04L202.87 229.13M182.4 257.6L210.51 229.49M188.84 259.16L218.14 229.86M195.28 260.72L225.78 230.22M201.73 262.27L233.42 230.58M208.17 263.83L241.05 230.95M214.61 265.39L248.69 231.31M221.05 266.95L256.33 231.67M227.5 268.5L263.96 232.04M233.94 270.06L271.6 232.4" fill="none" stroke="#51645c" stroke-width="1.3"/>
<path d="M529.28 38.72L55.1 17.5" stroke="#334e47" fill="none" stroke-width="2.6"/>
<circle cx="291.41" cy="28.07" r="3.8" fill="#28382e" stroke="white" stroke-width="1"/>
<circle cx="291.41" cy="28.07" r="3.8" fill="#28382e" stroke="white" stroke-width="1"/>
<circle cx="360.84" cy="321.15" r="7.5" fill="none" stroke="white" stroke-width="5"/>
<circle cx="360.84" cy="321.15" r="7.5" fill="none" stroke="#263e35" stroke-width="2.4"/>
</svg>`,
    complete: `<svg xmlns="http://www.w3.org/2000/svg" focusable="false" viewBox="0 0 560 390" aria-hidden="true">
<path d="M443.61 320.2L428.44 372.5L431.63 234.51L434.57 107.48L449.02 33.75L446.44 170.45Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M428.44 372.5L443.61 320.2L446.44 170.45L449.02 33.75L434.57 107.48L431.63 234.51Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M428.44 372.5L277.81 363.53L127.98 354.6L143.5 218.06L157.8 92.3L295.85 99.87L434.57 107.48L431.63 234.51Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M428.44 372.5L431.63 234.51L434.57 107.48L362.28 165.75L287.2 226.27L356.24 297.75ZM209.16 289.17L287.2 226.27L221.11 157.85L157.8 92.3L143.5 218.06L127.98 354.6Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M356.24 297.75L287.2 226.27L209.16 289.17L127.98 354.6L277.81 363.53L428.44 372.5Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M434.57 107.48L295.85 99.87L157.8 92.3L145.19 17.5L296.69 25.61L449.02 33.75Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M434.57 107.48L449.02 33.75L296.69 25.61L368.76 68.4ZM296.69 25.61L145.19 17.5L157.8 92.3L223.92 60.55Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M449.02 33.75L434.57 107.48L368.76 68.4L296.69 25.61ZM157.8 92.3L145.19 17.5L296.69 25.61L223.92 60.55Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M434.57 107.48L449.02 33.75L296.69 25.61L368.76 68.4ZM145.19 17.5L157.8 92.3L223.92 60.55L296.69 25.61Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M296.69 25.61L449.02 33.75L434.57 107.48L368.76 68.4ZM145.19 17.5L296.69 25.61L223.92 60.55L157.8 92.3Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M449.02 33.75L296.69 25.61L145.19 17.5L157.8 92.3L295.85 99.87L434.57 107.48Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M434.57 107.48L295.85 99.87L157.8 92.3L221.11 157.85L287.2 226.27L362.28 165.75Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M127.98 354.6L110.98 300.7L128.86 152.69L145.19 17.5L157.8 92.3L143.5 218.06Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M110.98 300.7L127.98 354.6L143.5 218.06L157.8 92.3L145.19 17.5L128.86 152.69Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M428.44 372.5L277.81 363.53L127.98 354.6L110.98 300.7L276.8 310.42L443.61 320.2Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M428.44 372.5L443.61 320.2L276.8 310.42L356.37 343ZM276.8 310.42L110.98 300.7L127.98 354.6L198.51 333.67Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M276.8 310.42L443.61 320.2L428.44 372.5L356.37 343ZM127.98 354.6L110.98 300.7L276.8 310.42L198.51 333.67Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M428.44 372.5L443.61 320.2L276.8 310.42L356.37 343ZM276.8 310.42L110.98 300.7L127.98 354.6L198.51 333.67Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M276.8 310.42L443.61 320.2L428.44 372.5L356.37 343ZM110.98 300.7L276.8 310.42L198.51 333.67L127.98 354.6Z" fill="#f5ecd7" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M443.61 320.2L276.8 310.42L110.98 300.7L127.98 354.6L277.81 363.53L428.44 372.5Z" fill="#a4c7b9" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>
<circle cx="287.2" cy="226.27" r="3.8" fill="#28382e" stroke="white" stroke-width="1"/>
</svg>`,
  };
  const sequence = [
    ["findCenter", null, "centerMarked"],
    ["foldLeftPoint", null, "twoSideFlaps"],
    ["foldFarPoint", null, "fourFlaps"],
    ["creaseSideEdges", null, "markedSideEdges"],
    ["creaseEndEdges", null, "markedFloor"],
    ["unfoldEndFlaps", null, "openedEnds"],
    ["holdFloor", null, "channel"],
    ["farStart", "farLift", "farAlmostUp"],
    ["farAlmostUp", "farRim", "farLocked"],
    ["farLocked", null, "turnedTray"],
    ["lastStart", "lastLift", "lastRim"],
    ["lastRim", "lastWrap", "complete"],
  ];
  function draw(model, index, phase) {
    const [before, middle, after] = sequence[index];
    if (phase === 1) return frames[after];
    if (phase === .5 && middle) return frames[middle];
    return frames[before];
  }
  function outsideCorner() { return frames.farOutside; }
  return {draw, outsideCorner};
})();
