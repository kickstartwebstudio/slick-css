import path from "node:path";
import { pathToFileURL } from "node:url";
import { resolveSlickCssDir } from "../../lib/slick-path.mjs";

export default async function () {
  const dir = resolveSlickCssDir();
  const modUrl = pathToFileURL(path.join(dir, "scripts/theme-derive.mjs")).href;
  const { deriveTheme } = await import(modUrl);

  const ocean = deriveTheme({
    name: "ocean",
    primary: "#12274d",
    highlight: "#f97316",
    tint: 0.5,
    sidebar: "brand",
  });

  const forest = deriveTheme({
    name: "forest",
    primary: "#14532d",
    highlight: "#d97706",
    tint: 0.5,
    sidebar: "light",
  });

  return {
    ocean,
    forest,
    combinedCss: ocean.css + "\n" + forest.css,
  };
}
