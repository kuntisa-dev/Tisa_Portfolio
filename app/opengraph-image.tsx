import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { profile } from "@/lib/content";

export const alt = `${profile.name}, ${profile.role} in ${profile.location}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Next.js generates this shared Open Graph and Twitter preview at build time.
export default async function OpenGraphImage() {
  const portrait = await readFile(join(process.cwd(), "public/tisa-cutout.png"), "base64");
  const border = "5px solid #111";
  const boxShadow = "10px 10px #111";

  return new ImageResponse(
    <div
      style={{
        ...size, display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: 70, background: "#FFF6E5", color: "#111",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
        <div style={{ background: "#FF6B9D", border, boxShadow, padding: "8px 20px", fontSize: 28, letterSpacing: 4, transform: "rotate(-3deg)" }}>
          PORTFOLIO
        </div>
        <div style={{ fontSize: 114, fontWeight: 700, letterSpacing: -6, marginTop: 32 }}>{profile.name}</div>
        <div style={{ fontSize: 46, marginTop: 8 }}>{profile.role}</div>
        <div style={{ fontSize: 32, marginTop: 22 }}>{profile.location}</div>
      </div>
      <div style={{ display: "flex", background: "#FFD23F", border, boxShadow, transform: "rotate(3deg)" }}>
        <img src={`data:image/png;base64,${portrait}`} alt={profile.name} width={354} height={455} />
      </div>
    </div>,
    size,
  );
}
