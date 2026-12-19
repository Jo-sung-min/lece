import type { MetadataRoute } from "next";
import { games, details, privacy } from "@/lib/apps";

export const dynamic = "force-static";
export default function sitemap(): MetadataRoute.Sitemap {
  return ["/",...games.flatMap(game=>[details(game),privacy(game)])].map(path=>({url:"https://www.lucelab.co.kr"+path}));
}
