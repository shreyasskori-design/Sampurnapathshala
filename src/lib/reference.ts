import "server-only";
import { randomInt } from "node:crypto";

const alphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
/** The code a student quotes, without letters and digits that look alike. */
export const makeReference = () => `SP-${Array.from({ length: 7 }, () => alphabet[randomInt(alphabet.length)]).join("")}`;
