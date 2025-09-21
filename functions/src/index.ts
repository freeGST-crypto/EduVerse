
import {initializeApp} from "firebase-admin/app";
import {onCall} from "firebase-functions/v2/https";
import * as logger from "firebase-functions/logger";

initializeApp();

// A simple "Hello World" function to demonstrate callable functions
export const helloWorld = onCall((request) => {
  logger.info("Hello logs!", {structuredData: true});
  return "Hello from Firebase!";
});
