const circuitCanvas = document.getElementById("circuitCanvas")
const emptyMessage = document.getElementById("emptyMessage")
const propertiesContent = document.getElementById("propertiesContent")
const simulationStatus = document.getElementById("simulationStatus")
const components = []
let selectedComponentId = null
let nextComponentId = 1
const wireLayer = document.getElementById("wireLayer")
const connections = []
let selectedOutputPin = null


const gateNames = {INPUT: "Input Switch", OUTPUT: "Output LED", AND: "AND gate", OR: "OR gate", NOT: "NOT gate", XOR: "XOR gate", NAND: "NAND gate", NOR: "NOR gate"}
document.querySelectorAll(".componentButton").forEach((button) => {
    button.addEventListener("click", () => {
        addComponent(button.dataset.component)
    })
})

function addComponent(type) {
    const component = {id: nextComponentId, type: type, name: gateNames[type], x: 30 +(components.length % 4) * 155, y: 35 + Math.floor(components.length / 4) * 100, value: false}    
    nextComponentId++
    components.push(component)
    drawComponents();
    selectComponent(component.id)
    simulationStatus.textContent = "Component added"
}

function drawComponents() {
    circuitCanvas.querySelectorAll(".circuitComponent").forEach((item) => {
        item.remove()
    })
    
    if (components.length > 0) {
        emptyMessage.style.display = "none"
    } else {
        emptyMessage.style.display = "flex"
    }

    components.forEach((component) => {
        const componentCard = document.createElement("button")
        componentCard.type = "button"
        componentCard.className = "circuitComponent"
        componentCard.dataset.id = component.id
        componentCard.style.cssText = `position: absolute; left: ${component.x}px; top: ${component.y}px; min-width: 110px; min-height: 58px; padding: 10px; background: #faf8ef; color: #202323; text-align: center;`
        const signalText = component.type === "INPUT" ? (component.value ? "Signal:1" : "Signal:0") : component.name
        const componentLabel = document.createElement("span")
        componentCard.textContent = signalText
        componentCard.appendChild(componentLabel)

        const needsInputPins = ["OUTPUT", "AND", "OR", "XOR", "NAND", "NOR", "NOT"]
        if(needsInputPins.includes(component.type)) {
            const inputPinCount = component.type === "NOT" || component.type === "OUTPUT" ? 1:2
            for(let i = 0; i < inputPinCount; i++) {
                const inputPin = document.createElement("span")
                inputPin.className = "componentPin inputPin"
                inputPin.dataset.componentId = component.id
                inputPin.dataset.pinType = "input"
                inputPin.dataset.pinNumber = i
                inputPin.style.top = inputPinCount === 1 ? "50%" : `${35 + i * 30}%`
                componentCard.appendChild(inputPin)
            }
        }

        if(component.type !== "OUTPUT") {
            const outputPin = document.createElement("span")
            outputPin.className = "componentPin outputPin"
            outputPin.dataset.componentId = component.id
            outputPin.dataset.pinType = "output"
            componentCard.appendChild(outputPin)
        }

        componentCard.addEventListener("pointerdown", (event) => {
            if(event.button !== 0) return
            draggedComponent = component
            draggedCard = componentCard
            hasMoved = false
            selectedComponentId = component.id
            const canvasRect = circuitCanvas.getBoundingClientRect()
            dragOffsetX = event.clientX - canvasRect.left + circuitCanvas.scrollLeft - component.x
            dragOffsetY = event.clientY - canvasRect.top + circuitCanvas.scrollTop - component.y
            componentCard.style.borderColor = "#13b9a5"
            componentCard.style.cursor = "grabbing"
            componentCard.style.zIndex = "10"
            componentCard.setPointerCapture(event.pointerId)
        })
        
        if (component.id === selectedComponentId) {
            componentCard.style.borderColor = "#72e3b0"
        }
        if(component.type === "INPUT" && component.value) {
            componentCard.style.background = "#285642"
        }
        componentCard.addEventListener("click", () => {
            if(component.type === "INPUT") {
                component.value = !component.value
                simulationStatus.textContent = "Input changed"
                drawComponents()
            }
            selectComponent(component.id)
        })
        circuitCanvas.appendChild(componentCard)
    })
}

function selectComponent(id) {
    selectedComponentId = id
    const component = components.find((item) => item.id === id)
    if (!component) {
        propertiesContent.innerHTML = `<p class="helpText">Select a component to edit its seetings.</p>`
        drawComponents()
        return
    }
    propertiesContent.replaceChildren()
    const title = document.createElement("h3")
    title.textContent = component.name
    const details = document.createElement("p")
    details.className = "helpText"
    details.textContent = `Component ID: ${component.id}`
    propertiesContent.append(title, details)

    if(component.type === "INPUT") {
        const valueLabel = document.createElement("p")
        valueLabel.className = "helpText"
        valueLabel.textContent = `Current input: ${component.value ? 1 : 0}`
        propertiesContent.appendChild(valueLabel)
    }
    const deleteButton = document.createElement("button")
    deleteButton.className = "secondaryButton"
    deleteButton.textContent = "Delete component"
    
    deleteButton.addEventListener("click", () => {
        const componentIndex = components.findIndex((item) => item.id === selectedComponentId)
        if(componentIndex !== -1) {
        components.splice(componentIndex, 1)
        }
        selectedComponentId = null
        selectComponent(null)
        drawComponents()
        simulationStatus.textContent = "Component deleted"
    })
    propertiesContent.appendChild(deleteButton)
    drawComponents()
}

document.getElementById("clearButton").addEventListener("click", () => {
    components.length = 0
    selectedComponentId = null
    selectComponent(null)
    drawComponents()
    document.getElementById("truthTableContainer").replaceChildren()
    simulationStatus.textContent = "Workspace cleared"
})
drawComponents();

let draggedComponent = null
let draggedCard = null;
let dragOffsetX = 0;
let dragOffsetY = 0
let hasMoved = false

document.addEventListener("pointermove", (event) => {
    if(!draggedComponent || !draggedCard) return;
    const canvasRect = circuitCanvas.getBoundingClientRect()
    const newX = event.clientX - canvasRect.left + circuitCanvas.scrollLeft - dragOffsetX
    const newY = event.clientY - canvasRect.top + circuitCanvas.scrollTop - dragOffsetY
    if(Math.abs(newX - draggedComponent.x) > 2 || Math.abs(newY - draggedComponent.y) > 2) {
        hasMoved = true
    }

    if(!hasMoved) return
    draggedComponent.x = Math.max(0, newX)
    draggedComponent.y = Math.max(0, newY)

    draggedCard.style.left = draggedComponent.x + "px"
    draggedCard.style.top = draggedComponent.y + "px"
})

document.addEventListener("pointerup", () => {
    if(!draggedComponent) return
    const componentId = draggedComponent.id
    const wasMoved = hasMoved
    draggedCard = null
    draggedComponent = null
    hasMoved = false
    if(wasMoved) {
        selectComponent(componentId)
        simulationStatus.textContent = "Component Moved"
    }
})

function handlePinClick (event) {
    event.stopPropagation()
    const pin = event.currentTarget
    const componentId = Number(pin.dataset.componentId)
    const pinType = pin.dataset.pinType

    if(pinType === "output") {
        selectedOutputPin = componentId
        simulationStatus.textContent = `Output selected. Choose an input pin`
        drawWires()
        return
    }
}




