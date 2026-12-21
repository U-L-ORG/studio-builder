"use client";

import { PASSWORD_ENV, pageAccess } from "@/lib/access";
import { useEditor } from "@/store/editor";
import { Segmented } from "./controls";

/** Shown with nothing selected: who can open the page on the published site. */
export function PageAccessSettings() {
  const page = useEditor((s) => s.page);
  const readOnly = useEditor((s) => s.readOnly);
  const updateProps = useEditor((s) => s.updateProps);
  const access = pageAccess(page.root);
  return (
    <section className="sb-section" style={{ marginTop: 20 }}>
      <h3 className="sb-section-title">Who can see this page</h3>
      <Segmented
        label="Visitors"
        value={access}
        disabled={readOnly}
        options={[
          { value: "public", label: "Everyone" },
          { value: "password", label: "Password" },
        ]}
        onChange={(v) => updateProps(page.root.id, { access: v === "password" ? "password" : undefined })}
      />
      <p className="sb-hint">
        {access === "password"
          ? `Visitors type the site password first. You set it when you publish: add ${PASSWORD_ENV} in the host's environment variables (on Vercel: Settings › Environment Variables). The page is hidden from search engines.`
          : "Anyone with the link can open this page. Member accounts come later, with each customer's own database."}
      </p>
    </section>
  );
}
