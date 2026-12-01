// AQUABOT CONTROL SYSTEM

let isConnected = false;

// HTML ELEMENTS
const connectBtn = document.getElementById("connectBtn");

const connectionStatus =
document.getElementById("connectionStatus");

const commandStatus =
document.getElementById("commandStatus");


// CONNECT BUTTON

connectBtn.addEventListener("click", function() {

    isConnected = !isConnected;

    if (isConnected) {

        connectionStatus.innerText = "● Connected (Demo)";
        connectionStatus.style.color = "#00ff99";

        connectBtn.innerText = "Disconnect";

    } else {

        connectionStatus.innerText = "● Disconnected";
        connectionStatus.style.color = "#ff6262";

        connectBtn.innerText = "Connect Robot";

        commandStatus.innerText = "Last Command: None";
    }

});


// SEND COMMAND FUNCTION

function sendCommand(command) {

    if (!isConnected) {

        commandStatus.innerText =
        "Please connect the robot first!";

        return;
    }

    commandStatus.innerText =
    "Last Command: " + command;

    console.log("AQUABOT Command:", command);

}


// MOVEMENT BUTTONS

const movementButtons =
document.querySelectorAll("[data-command]");

movementButtons.forEach(function(button) {

    const command = button.dataset.command;

    if (["FORWARD", "BACKWARD", "LEFT", "RIGHT"].includes(command)) {

        button.addEventListener("pointerdown", function(event) {
            event.preventDefault();
            sendCommand(command);
        });

        function stopMovement() {
            sendCommand("STOP");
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