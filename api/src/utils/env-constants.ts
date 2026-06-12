import dotenv from 'dotenv';
dotenv.config();

export const DB_HOST = process.env.DB_HOST || ''
export const DB_USER = process.env.DB_USER || ''
export const DB_PASS = process.env.DB_PASS || ''
export const DB_DATABASE = process.env.DB_DATABASE || ''

export const MQTT_TOPIC = process.env.MQTT_TOPIC || ''
export const MQTT_URL = process.env.MQTT_URL || ''
export const MQTT_USER = process.env.MQTT_USER || ''
export const MQTT_PASS = process.env.MQTT_PASS || ''
export const PORT = process.env.PORT || ''