export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Only POST requests are allowed"
    });
  }

  try {
    const { pin, command } = req.body || {};

    // Check dashboard PIN
    if (
      !process.env.DASHBOARD_PIN ||
      pin !== process.env.DASHBOARD_PIN
    ) {
      return res.status(401).json({
        error: "Incorrect dashboard PIN"
      });
    }

    // Accept only known robot commands
    const allowedCommands = [
      "FORWARD",
      "LEFT",
      "RIGHT",
      "BACKWARD",
      "STOP",
      "SENSOR_UP",
      "SENSOR_DOWN",
      "SENSOR_STOP"
    ];

    if (!allowedCommands.includes(command)) {
      return res.status(400).json({
        error: "Invalid command"
      });
    }

    // Publish command to MQTT
    const mqttResponse = await fetch(
      "https://mqtty.com/api/v1/publish/aquabot-website-v2/command",
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${process.env.MQTT_HTTP_TOKEN}`,
          "Content-Type": "text/plain"
        },
        body: command
      }
    );

    if (!mqttResponse.ok) {
      const errorDetails = await mqttResponse.text();

      console.error("MQTT Error:", errorDetails);

      return res.status(502).json({
        error: "MQTT publishing failed",
        status: mqttResponse.status,
        details: errorDetails
      });
    }

    return res.status(200).json({
      success: true,
      command: command
    });

  } catch (error) {
    console.error("AQUABOT API Error:", error);

    return res.status(500).json({
      error: "Server error"
    });
  }
}
