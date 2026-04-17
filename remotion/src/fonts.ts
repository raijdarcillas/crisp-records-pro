import { loadFont as loadPlus } from "@remotion/google-fonts/PlusJakartaSans";

const { fontFamily } = loadPlus("normal", {
  weights: ["400", "500", "600", "700", "800"],
  subsets: ["latin"],
});

export const FONT = fontFamily;
