
export default {
  async fetch(request) {
    if (request.method !== "POST") {
      return Response.json(
        { error: "Only POST requests are allowed" },
        { status: 405 }
      );
    }

    try {
      const { pin, command } = await request.json();

      // Check dashboard PIN
      if (!process.env.DASHBOARD_PIN ||
          pin !== process.env.DASHBOARD_PIN) {
        return Response.json(
          { error: "Incorrect dashboard PIN" },
          { status: 401 }
        );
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
        return Response.json(
          { error: "Invalid command" },
          { status: 400 }
        );
      }

      // Publish command to mqtty
      const mqttResponse = await fetch(
        "https://mqtty.com/api/v1/publish/aquabot-website-v2/command",,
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

    return Response.json(
      {
        error: "MQTT publishing failed",
        status: mqttResponse.status,
        details: errorDetails
      },
      { status: 502 }
    );

}

      return Response.json({
        success: true,
        command: command
      });

    } catch (error) {
      return Response.json(
        { error: "Invalid request or server error" },
        { status: 500 }
      );
    }
  }
};
