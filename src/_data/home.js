// The Home images, in order. Each one knows the shown project it
// belongs to (the project whose images include it), so Home can name
// and link that project. An image in no shown project has none.

import { readContent } from "../../lib/content.js";
import loadProjects from "./projects.js";

export default async function () {
  const { images } = await readContent("home");
  const projects = await loadProjects();

  return images.map((item) => ({
    ...item,
    project: projects.find((project) => project.images.includes(item.image)),
  }));
}
