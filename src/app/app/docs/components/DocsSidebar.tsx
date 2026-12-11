"use client";

import { Icon } from "@iconify/react";
import { useTranslations } from "next-intl";
import { sections } from "../constants/data";

interface DocsSidebarProps {
  isSidebarOpen: boolean;
  setIsSidebarOpen: (val: boolean) => void;
  activeSection: string;
  expandedSections: Set<string>;
  toggleSection: (id: string) => void;
  scrollTo: (id: string) => void;
  isActive: (id: string) => boolean | undefined;
}

export function DocsSidebar({
  isSidebarOpen,
  setIsSidebarOpen,
  activeSection,
  expandedSections,
  toggleSection,
  scrollTo,
  isActive,
}: DocsSidebarProps) {
  const t = useTranslations("docs.nav");
  return (
    <>
      <button
        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
        className="lg:hidden fixed bottom-6 end-6 z-50 bg-brand text-content-on-brand p-3.5 rounded-full shadow-popover hover:bg-brand-hover transition"
        aria-label={t("open")}
      >
        <Icon icon={isSidebarOpen ? "mdi:close" : "mdi:menu"} width={22} />
      </button>

      {isSidebarOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/30 z-30"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      <aside
        className={`
          fixed lg:sticky top-20 sm:top-24 start-0 h-[calc(100vh-5rem)] overflow-y-auto
          w-64 bg-white border border-surface-line rounded-e-card lg:rounded-card shadow-overlay lg:shadow-card p-5 z-40
          transition-transform duration-300 lg:translate-x-0 shrink-0
          ${isSidebarOpen ? "translate-x-0" : "-translate-x-full rtl:translate-x-full lg:translate-x-0 rtl:lg:translate-x-0"}
        `}
      >
        <div className="flex items-center gap-2 mb-6">
          <Icon
            icon="mdi:book-open-outline"
            className="text-brand-text"
            width={22}
          />
          <h2 className="text-lg font-extrabold text-content">{t("title")}</h2>
        </div>
        <nav className="space-y-1">
          {sections.map((section) => (
            <div key={section.id}>
              <button
                onClick={() => {
                  if (section.children) toggleSection(section.id);
                  scrollTo(section.id);
                }}
                className={`
                  w-full text-start px-3 py-2 rounded-brand transition-all flex items-center gap-2.5 text-sm
                  ${
                    isActive(section.id) && activeSection === section.id
                      ? "bg-brand text-content-on-brand font-semibold"
                      : isActive(section.id)
                        ? "bg-brand-subtle text-brand-text font-semibold"
                        : "text-content-muted hover:bg-surface-inset"
                  }
                `}
              >
                <Icon icon={section.icon as string} width={16} className="shrink-0" />
                <span className="flex-1">{t(`sections.${section.id}`)}</span>
                {section.children && (
                  <Icon
                    icon={
                      expandedSections.has(section.id)
                        ? "mdi:chevron-up"
                        : "mdi:chevron-down"
                    }
                    width={14}
                    className="shrink-0 opacity-60"
                  />
                )}
              </button>

              {section.children && expandedSections.has(section.id) && (
                <div className="ms-4 mt-1 space-y-0.5 border-s border-surface-line ps-3">
                  {section.children.map((child) => (
                    <button
                      key={child.id}
                      onClick={() => scrollTo(child.id)}
                      className={`
                        w-full text-start px-2 py-1.5 rounded-control text-xs transition-all
                        ${
                          activeSection === child.id
                            ? "text-brand-text font-bold"
                            : "text-content-muted hover:text-content"
                        }
                      `}
                    >
                      {t(`sections.${child.id}`)}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </nav>
      </aside>
    </>
  );
}
