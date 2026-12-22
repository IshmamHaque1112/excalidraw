import { MIME_TYPES } from "@excalidraw/common";

import { getDefaultAppState } from "../../appState";
import {
  addPngTextChunk,
  encodePngMetadata,
  getTEXtChunk,
  pngEnd,
  pngHeader,
} from "../../data/image";
import { exportScene } from "../../scene/export";
import {
  EXPORT_ATTRIBUTION_LINK_TEXT,
  getAttributionLinkDescription,
  getAttributionTrackingLabel,
  getExportAttributionUrl,
} from "../../scene/exportAttribution";
import { API } from "../helpers/api";

const rectangle = () =>
  API.createElement({
    type: "rectangle",
    x: 0,
    y: 0,
    width: 100,
    height: 100,
  });

const exportSvg = (
  config: Parameters<typeof exportScene>[0]["config"] = {},
) =>
  exportScene({
    type: "svg",
    data: {
      elements: [rectangle()],
      appState: getDefaultAppState(),
      files: {},
    },
    config,
  } as any) as unknown as Promise<SVGSVGElement>;

/** smallest blob the PNG helpers accept: signature, header and end */
const tinyPng = () =>
  new Blob([...pngHeader(1, 1, 4), pngEnd], { type: MIME_TYPES.png });

describe("export link without the visible credit", () => {
  it("is off by default in the package", () => {
    expect(getDefaultAppState().exportAttributionLink).toBe(false);
  });

  describe("SVG", () => {
    it("adds a 'Made with Excalidraw' description and no mark", async () => {
      const svg = await exportSvg({
        attribution: false,
        attributionLink: true,
      });
      const desc = svg.querySelector("desc.excalidraw-attribution-link");
      expect(desc?.textContent).toBe(getAttributionLinkDescription("svg"));
      expect(desc?.textContent).toContain(EXPORT_ATTRIBUTION_LINK_TEXT);
      expect(desc?.textContent).toContain(getExportAttributionUrl("svg"));
      expect(svg.firstElementChild).toBe(desc);
      expect(svg.querySelector(".excalidraw-attribution")).toBeNull();
    });

    it("adds nothing unless the link is asked for", async () => {
      const svg = await exportSvg({ attribution: false });
      expect(
        svg.querySelector("desc.excalidraw-attribution-link"),
      ).toBeNull();
      expect(svg.querySelector(".excalidraw-attribution")).toBeNull();
    });

    it("keeps the mark's own link when the credit is on", async () => {
      const svg = await exportSvg({
        attribution: true,
        attributionLink: true,
      });
      expect(svg.querySelector("a.excalidraw-attribution")).not.toBeNull();
      expect(
        svg.querySelector("desc.excalidraw-attribution-link"),
      ).toBeNull();
    });

    it("keeps the mark without a link when the link is off", async () => {
      const svg = await exportSvg({
        attribution: true,
        attributionLink: false,
      });
      expect(svg.querySelector("g.excalidraw-attribution")).not.toBeNull();
      expect(svg.querySelector("a.excalidraw-attribution")).toBeNull();
    });
  });

  describe("PNG", () => {
    it("carries the link in a Description text chunk", async () => {
      const png = await addPngTextChunk({
        blob: tinyPng(),
        keyword: "Description",
        text: getAttributionLinkDescription("png"),
      });
      expect(await getTEXtChunk(png)).toEqual({
        keyword: "Description",
        text: getAttributionLinkDescription("png"),
      });
    });

    it("still finds the embedded scene next to the description", async () => {
      const described = await addPngTextChunk({
        blob: tinyPng(),
        keyword: "Description",
        text: getAttributionLinkDescription("png"),
      });
      const png = await encodePngMetadata({
        blob: described,
        metadata: '{"type":"excalidraw"}',
      });
      expect((await getTEXtChunk(png))?.keyword).toBe(
        MIME_TYPES.excalidraw,
      );
    });
  });

  describe("tracking", () => {
    it("records the link with or without the credit", () => {
      expect(
        getAttributionTrackingLabel({
          exportWithAttribution: false,
          exportAttributionLink: true,
        }),
      ).toBe("attribution:off | link:on");
      expect(
        getAttributionTrackingLabel({
          exportWithAttribution: true,
          exportAttributionStyle: "corner",
          exportAttributionLink: false,
        }),
      ).toBe("attribution:on | style:corner | link:off");
    });

    it("leaves the label as before when the link isn't known", () => {
      expect(getAttributionTrackingLabel({ exportWithAttribution: false })).toBe(
        "attribution:off",
      );
    });
  });
});
