// AQUABOT MQTT CONTROL

const MQTT_USERNAME = "mq-qmcmmzo2ah";
const MQTT_PASSWORD = "6363648094";

const BROKER = "wss://broker.mqtty.com:8884/mqtt";

const COMMAND_TOPIC = "aquabot-website-v2/command";

let mqttClient = null;

const connectBtn = document.getElementById("connectBtn");
const connectionStatus = document.getElementById("connectionStatus");
const commandStatus = document.getElementById("commandStatus");

// CONNECT / DISCONNECT

connectBtn.addEventListener("click", function () {

    if (mqttClient && mqttClient.connected) {
        mqttClient.end(true);
        mqttClient = null;

        connectionStatus.innerText = "● Disconnected";
        connectionStatus.style.color = "#ff6262";
        connectBtn.innerText = "Connect Robot";
        return;
    }

    connectionStatus.innerText = "Connecting...";

    mqttClient = mqtt.connect(BROKER, {
        clientId: "aquabot-web-" +
            Math.random().toString(16).slice(2, 10),
        username: MQTT_USERNAME,
        password: MQTT_PASSWORD,
        reconnectPeriod: 3000,
        connectTimeout: 10000
    });

    mqttClient.on("connect", function () {

        connectionStatus.innerText = "● Connected";
        connectionStatus.style.color = "#00ff99";
        connectBtn.innerText = "Disconnect";

        mqttClient.subscribe([
            "aquabot-website-v2/moisture",
            "aquabot-website-v2/status",
            "aquabot-website-v2/alert"
        ]);

        console.log("AQUABOT MQTT Connected");
    });

   mqttClient.on("message", function (topic, payload) {

    const message = payload.toString();

    console.log("AQUABOT:", topic, message);

    if (topic === "aquabot-website-v2/moisture") {

        document.getElementById("moistureValue").innerText =
            message + " / 4095";

    }

    if (topic === "aquabot-website-v2/alert") {

        document.getElementById("alertStatus").innerText =
            message;

    }

    if (topic === "aquabot-website-v2/status") {

        document.getElementById("leakStatus").innerText =
            message;

    }

});
    mqttClient.on("error", function (error) {
        console.error("MQTT Error:", error);
        connectionStatus.innerText = "● Connection Error";
        connectionStatus.style.color = "#ff6262";
    });

    mqttClient.on("close", function () {
        connectionStatus.innerText = "● Disconnected";
        connectionStatus.style.color = "#ff6262";
        connectBtn.innerText = "Connect Robot";
    });

});

// SEND COMMAND

function sendCommand(command) {

    if (!mqttClient || !mqttClient.connected) {
        commandStatus.innerText = "Please connect the robot first!";
        return;
    }

    mqttClient.publish(COMMAND_TOPIC, command, function (error) {

        if (error) {
            commandStatus.innerText = "Command failed!";
            console.error(error);
        } else {
            commandStatus.innerText = "Last Command: " + command;
            console.log("Command sent:", command);
        }

    });

}

// MOVEMENT BUTTONS

const movementButtons =
    document.querySelectorAll("[data-command]");

movementButtons.forEach(function (button) {

    const command = button.dataset.command;

    if (["FORWARD", "BACKWARD", "LEFT", "RIGHT"].includes(command)) {

        let movementActive = false;

        button.addEventListener("pointerdown", function (event) {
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

        button.addEventListener("click", function () {
            sendCommand(command);
        });

    }

});
