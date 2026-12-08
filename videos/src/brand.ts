import { loadFont as loadLocalFont } from "@remotion/fonts";
import { staticFile } from "remotion";

// Fallow palette (approximate, sampled from photos; same tokens as web/app/globals.css)
export const C = {
  forest: "#173f35",
  forestDeep: "#102e27",
  forestNight: "#0b221d",
  forestMid: "#24564a",
  pink: "#dfb0bb",
  pinkSoft: "#ecd0d6",
  pinkPale: "#f6e6e9",
  pinkDeep: "#b98896",
  cream: "#f3ecdd",
  creamDeep: "#e7dcc5",
  paper: "#fbf8f1",
  teal: "#0b3d5c",
  wood: "#b07a4a",
  woodDeep: "#87562f",
  bulb: "#f6d48b",
  inkSoft: "#4a6359",
  onDarkSoft: "#c9d2c8",
  green: "#237a4b",
};

// Fraunces instanced at SOFT 70 / opsz 72 (same file as the site)
void loadLocalFont({ family: "Fraunces", url: staticFile("fonts/fraunces-soft70-opsz72.woff2"), weight: "500 700" });
export const serif = "Fraunces, Georgia, serif";
// Antonio (letterboard) and Instrument Sans (body), downloaded from Google Fonts into public/fonts:
// the render browser can't fetch fonts.gstatic.com through this environment's proxy.
void loadLocalFont({ family: "Antonio", url: staticFile("fonts/antonio-600-latin.woff2"), weight: "600" });
void loadLocalFont({ family: "Instrument Sans", url: staticFile("fonts/instrument-sans-latin.woff2"), weight: "400 700" });
export const board = "Antonio, 'Arial Narrow', sans-serif";
export const sans = "'Instrument Sans', system-ui, sans-serif";

export const FPS = 30;
export const W = 1920;
export const H = 1080;
