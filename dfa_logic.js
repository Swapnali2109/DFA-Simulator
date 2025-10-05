let states = [], transitions = [];
let selectedState = null, creatingTransition = null, offset = {x:0, y:0};
let currentState = null, currentIndex = 0, inputString = "", alphabet = [];

const svg = document.getElementById("dfaCanvas");
const result = document.getElementById("result");

// Add arrow marker
const defs = document.createElementNS("http://www.w3.org/2000/svg","defs");
defs.innerHTML = `<marker id="arrow" markerWidth="10" markerHeight="10" refX="10" refY="3" orient="auto">
                    <path d="M0,0 L0,6 L9,3 z" fill="#fff"/>
                  </marker>`;
svg.appendChild(defs);

// Add new state
svg.addEventListener("dblclick", e=>{
    const rect = svg.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const name = `q${states.length}`;
    states.push({name, x, y, accept:false});
    drawDFA();
});

// Drag states
svg.addEventListener("mousedown", e=>{
    const rect = svg.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    for(let s of states){
        if(Math.hypot(s.x-x, s.y-y) < 30){
            if(e.shiftKey){ creatingTransition = s; return; }
            selectedState = s;
            offset.x = x - s.x;
            offset.y = y - s.y;
        }
    }
});

svg.addEventListener("mousemove", e=>{
    if(selectedState){
        const rect = svg.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        selectedState.x = x - offset.x;
        selectedState.y = y - offset.y;
        drawDFA();
    }
});

svg.addEventListener("mouseup", e=>{
    if(selectedState){ selectedState=null; return; }
    if(creatingTransition){
        const rect = svg.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        for(let s of states){
            if(Math.hypot(s.x-x, s.y-y) < 30 && s!==creatingTransition){
                const symbol = prompt(`Enter transition symbol from ${creatingTransition.name} to ${s.name}:`);
                if(symbol) transitions.push({from: creatingTransition.name, to: s.name, symbol});
            }
        }
        creatingTransition = null;
        drawDFA();
    }
});

// Right-click = toggle accept
svg.addEventListener("contextmenu", e=>{
    e.preventDefault();
    const rect = svg.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    for(let s of states){
        if(Math.hypot(s.x-x, s.y-y) < 30){
            s.accept = !s.accept;
            drawDFA();
        }
    }
});

function drawDFA(){
    svg.innerHTML = "";
    svg.appendChild(defs);

    // transitions
    for(let t of transitions){
        const from = states.find(s=>s.name===t.from);
        const to = states.find(s=>s.name===t.to);
        if(from && to){
            const line = document.createElementNS("http://www.w3.org/2000/svg","line");
            line.setAttribute("x1", from.x);
            line.setAttribute("y1", from.y);
            line.setAttribute("x2", to.x);
            line.setAttribute("y2", to.y);
            line.setAttribute("class","transition");
            svg.appendChild(line);

            const text = document.createElementNS("http://www.w3.org/2000/svg","text");
            text.setAttribute("x",(from.x+to.x)/2);
            text.setAttribute("y",(from.y+to.y)/2 - 15);
            text.textContent = t.symbol;
            svg.appendChild(text);
        }
    }

    // states
    for(let s of states){
        const circle = document.createElementNS("http://www.w3.org/2000/svg","circle");
        circle.setAttribute("cx", s.x);
        circle.setAttribute("cy", s.y);
        circle.setAttribute("r",30);
        circle.setAttribute("class","state"+(s.accept?" accept":"")+(s.name===currentState?" current":""));
        svg.appendChild(circle);

        const text = document.createElementNS("http://www.w3.org/2000/svg","text");
        text.setAttribute("x", s.x);
        text.setAttribute("y", s.y);
        text.textContent = s.name;
        svg.appendChild(text);
    }
}

// Run simulation
function runDFA(){
    alphabet = document.getElementById("alphabet").value.split(",").map(a=>a.trim());
    inputString = document.getElementById("inputString").value.trim();
    if(states.length===0){ alert("Add some states first!"); return; }
    if(!inputString){ alert("Enter an input string!"); return; }

    let map = {};
    for(let t of transitions) map[`${t.from},${t.symbol}`] = t.to;

    currentState = states[0].name;
    currentIndex = 0;
    drawDFA();
    stepDFA(map);
}

function stepDFA(map){
    if(currentIndex >= inputString.length){
        const s = states.find(s=>s.name===currentState);
        result.innerText = s.accept ? "✅ Accepted" : "❌ Rejected";
        return;
    }
    const symbol = inputString[currentIndex];
    const key = `${currentState},${symbol}`;
    if(!alphabet.includes(symbol) || !map[key]){
        result.innerText = `❌ Rejected at symbol '${symbol}'`;
        return;
    }
    currentState = map[key];
    currentIndex++;
    drawDFA();
    setTimeout(()=>stepDFA(map), 700);
}

function resetDFA(){
    states = []; transitions = [];
    currentState = null; currentIndex = 0;
    svg.innerHTML = "";
    result.innerText = "Status: --";
}

document.getElementById("runBtn").addEventListener("click", runDFA);
document.getElementById("resetBtn").addEventListener("click", resetDFA);
function checkRegex() {
  const regexStr = document.getElementById("regexInput").value;
  const testStr = document.getElementById("inputString").value;
  try {
    const regex = new RegExp("^" + regexStr + "$"); // match full string
    const resultText = regex.test(testStr)
      ? "✅ Input matches regex"
      : "❌ Input does NOT match regex";
    document.getElementById("result").innerText = resultText;
  } catch (e) {
    document.getElementById("result").innerText = "⚠️ Invalid regex pattern";
  }
}

// Link the button to the function
document.getElementById("regexTestBtn").addEventListener("click", checkRegex);
