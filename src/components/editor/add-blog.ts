import { blogPage, footerOf, latestPosts, newBlog, postPage, siteFrame } from "@/lib/blog";
import { itemRoute } from "@/lib/cms-pages";
import { findBlock } from "@/lib/tree";
import { useEditor } from "@/store/editor";
import { usePages } from "@/store/pages";
import { useProject } from "@/store/project";
import { addBelowSelection } from "./Library";

/** Today as 2026-12-23, by this computer's clock. */
export const today = () => {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
};

const collection = (id: string) => useProject.getState().project.collections.find((c) => c.id === id)!;

/** Makes the posts collection, the page of one post and the page that lists them. Returns the collection's id; throws what went wrong. */
export async function addBlog(): Promise<string> {
  const pages = usePages.getState();
  // First, because reading the pages is the step that can fail.
  const { pages: all } = await pages.loadAll();
  const home = all.find((p) => p.route === "/");
  const id = useProject.getState().addCollection("Blog", newBlog(today()));
  const col = collection(id);
  const { language } = useProject.getState().project.settings;
  const failed = () => new Error(usePages.getState().error ?? "The blog's pages couldn't be added. Try again.");

  if (!(await pages.add(`${col.name} post`, undefined, itemRoute(col)))) {
    useProject.getState().removeCollection(id);
    throw failed();
  }
  // The post page's own list opens posts on this same page, so it is filled once it has its id.
  const post = useEditor.getState().page.id;
  useEditor.getState().restoreRoot(postPage(col, post, language, siteFrame(home)));
  if (!(await pages.add(col.name, blogPage(col, post, language, siteFrame(home)), `/${col.slug}`))) {
    // Nothing half made: a second try starts clean.
    const error = failed();
    await pages.remove(post);
    useProject.getState().removeCollection(id);
    throw error;
  }
  return id;
}

/** The page that shows one item of a collection, and the one that lists them all. */
export function blogPages(collectionId: string, slug: string) {
  const { list } = usePages.getState();
  const post = list.find((p) => p.route === itemRoute({ slug }));
  const all = list.find((p) => p.route === `/${slug}`);
  return { post, all, collectionId };
}

/** Puts the newest posts on the page that is open, under the selection, or else above the footer. */
export function addLatestPosts(collectionId: string): boolean {
  const col = collection(collectionId);
  const { post, all } = blogPages(collectionId, col.slug);
  if (!post) return false;
  const posts = latestPosts(col, post.id, all?.route ?? null, useProject.getState().project.settings.language);
  const { page, selection, insert } = useEditor.getState();
  const footer = footerOf(page.root);
  const picked = selection.at(-1);
  if (footer && (!picked || picked === page.root.id || findBlock(footer, picked))) insert(posts, page.root.id, page.root.children.indexOf(footer));
  else addBelowSelection(posts);
  return true;
}
