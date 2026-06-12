import mqtt from "mqtt";
import { MQTT_PASS, MQTT_URL, MQTT_USER } from "../utils/env-constants.js";

const brokerUrl = MQTT_URL;
const options = {
    clientId: "Servidor-Backend-Node",
    username: MQTT_USER,
    password: MQTT_PASS,
};

const client = mqtt.connect(brokerUrl, options);

export default client;
