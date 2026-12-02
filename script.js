// AQUABOT CONTROL SYSTEM

let isConnected = false;
let dashboardPin = "";

const connectBtn = document.getElementById("connectBtn");
const connectionStatus = document.getElementById("connectionStatus");
const commandStatus = document.getElementById("commandStatus");

// CONNECT BUTTON

connectBtn.addEventListener("click", function() {

    if (!isConnected) {

        const enteredPin = prompt("Enter your AQUABOT dashboard PIN:");

        if (!enteredPin) {
            return;
        }

        dashboardPin = enteredPin;
        isConnected = true;

        connectionStatus.innerText = "● Connected";
        connectionStatus.style.color = "#00ff99";

        connectBtn.innerText = "Disconnect";

    } else {

        isConnected = false;
        dashboardPin = "";

        connectionStatus.innerText = "● Disconnected";
        connectionStatus.style.color = "#ff6262";

        connectBtn.innerText = "Connect Robot";

        commandStatus.innerText = "Last Command: None";
    }

});


// SEND COMMAND FUNCTION

async function sendCommand(command) {

    if (!isConnected) {
        commandStatus.innerText =
            "Please connect the robot first!";
        return;
    }

    commandStatus.innerText = "Sending: " + command + "...";

    try {

        const response = await fetch("/api/command", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                pin: dashboardPin,
                command: command
            })

        });

        const result = await response.json();

       if (!response.ok) {

    commandStatus.innerText =
        "Error: " +
        (result.error || "Command failed") +
        " | Status: " +
        (result.status || response.status) +
        " | Details: " +
        (result.details || "No details");

    return;
}

        commandStatus.innerText =
            "Last Command: " + command;

        console.log("AQUABOT:", command);

    } catch (error) {

        commandStatus.innerText =
            "Connection error!";

        console.error(error);

    }

}


// MOVEMENT BUTTONS

const movementButtons =
    document.querySelectorAll("[data-command]");

movementButtons.forEach(function(button) {

    const command = button.dataset.command;

    if (["FORWARD", "BACKWARD", "LEFT", "RIGHT"].includes(command)) {

        let movementActive = false;

        button.addEventListener("pointerdown", function(event) {

            event.preventDefault();

            if (!movementActive) {
                movementActive = true;
                sendCommand(command);
            }

        });

        function stopMovement() {

            if (movementActive) {
                movementActive = false;
                sendCommand("STOP");
            }

        }

        button.addEventListener("pointerup", stopMovement);
        button.addEventListener("pointerleave", stopMovement);
        button.addEventListener("pointercancel", stopMovement);

    } else {

        button.addEventListener("click", function() {
            sendCommand(command);
        });

    }

});
