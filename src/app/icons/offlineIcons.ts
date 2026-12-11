import { addCollection, type IconifyJSON } from "@iconify/react";
import bundle from "./bundle.json";

/**
 * Registers every icon the site uses, so @iconify/react never fetches from
 * api.iconify.design at runtime. bundle.json is generated from the source by
 * `npm run vendor:assets` (runs before dev and build); a new icon name in a
 * component is picked up there.
 */
for (const set of bundle as unknown as IconifyJSON[]) addCollection(set);
