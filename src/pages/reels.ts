/* Short videos (reels) shown on the website.
 *
 * The files in public/landing are web copies of the reels as the owner made them: the whole
 * reel, 720px wide. A reel's end card may show 84240 34844 while the pages show the office
 * number from site.ts. Both are the business's numbers (see site.ts), so nothing is cut. */

import { IMG, ORG_ID, SITE } from "./site";

export type ReelData = {
  /** MP4 in public/landing (H.264 + AAC, 9:16). */
  file: string;
  /** Thumbnail shown until the visitor presses play: a JPG with a WebP beside it. */
  poster: string;
  title: string;
  description: string;
  /** Alt text of the thumbnail. */
  alt: string;
  seconds: number;
  /** ISO date the video was published, for the schema and sitemap. */
  uploaded: string;
};

export const EWAY_BILL_REEL: ReelData = {
  file: `${IMG}/reel-eway-bill.mp4`,
  poster: `${IMG}/reel-eway-bill-poster.jpg`,
  title: "E-way bill straight from the sale bill in Ezzy ERP",
  description: "A 35-second video: Ezzy ERP makes the e-way bill from the saved sale bill, with no portal login and nothing typed twice, then changes the vehicle, extends the validity, cancels and prints from the sales screen.",
  alt: "Video thumbnail: an e-way bill marked Generated, made straight from the sale bill in Ezzy ERP",
  seconds: 35,
  uploaded: "2026-12-25",
};

/** schema.org VideoObject for a reel shown on a page. */
export const reelSchema = (reel: ReelData) => ({
  "@type": "VideoObject",
  name: reel.title,
  description: reel.description,
  thumbnailUrl: [`${SITE}${reel.poster}`],
  uploadDate: `${reel.uploaded}T00:00:00+05:30`,
  duration: `PT${reel.seconds}S`,
  contentUrl: `${SITE}${reel.file}`,
  publisher: { "@id": ORG_ID },
});
