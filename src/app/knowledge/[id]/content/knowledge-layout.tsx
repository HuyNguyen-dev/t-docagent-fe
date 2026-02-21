"use client";

import { useRouter, usePathname, useParams } from "next/navigation";
import { Folder, Info, FileText, Circle, Settings2 } from "lucide-react";
import { TruncatedText } from "@/components/custom/truncated_text";
import { useGetKbDetail } from "../../hooks/use-knowledge-type";

export default function KnowledgeLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { id } = useParams();
  const {data} = useGetKbDetail(String(id))
  const menuItems = [
    { label: "Documents", icon: <FileText size={16} />, href: `/knowledge/${id}/content/documents` },
    { label: "Retrieval Testing", icon: <Circle size={16} />, href: `/knowledge/${id}/content/retrieval-testing` },
    { label: "Settings", icon: <Settings2 size={16} />, href: `/knowledge/${id}/content/settings` },
  ];

  return (
    <div className="flex h-full">
      {/* Sidebar */}
      <div className="w-72 border-r p-3">
        {/* Folder icon */}
        <div className="bg-[#ebe6e7] dark:bg-white border dark:border-black p-2 rounded-sm w-9.5">
          <Folder size={20} className="text-primary" />
        </div>

        {/* Info */}
        <div className="border-b pb-3">
          <TruncatedText
            text={data?.name || ''}
            className="mt-2 text-sm"
            tooltipSide="top"
          />
          <div className="text-gray-500 text-xs">LOCAL DOCS</div>
          <div className="text-gray-500 text-xs my-3">
            Useful for when you want to answer question
          </div>
          <div className="flex items-center gap-2 text-sm">
            NO LINKED APPS <Info size={16} />
          </div>
        </div>

        {/* Menu */}
        <div className="mt-3 space-y-1 text-sm">
          {menuItems.map((item) => {
            let active = false;

            if (item.href.endsWith("/documents")) {
              active =
                pathname.startsWith(`/knowledge/${id}/content/documents`) &&
                !pathname.includes("retrieval-testing") &&
                !pathname.includes("settings");
            } else {
              active = pathname.startsWith(item.href);
            }
            return (
              <button
                key={item.href}
                onClick={() => router.push(item.href)}
                className={`flex items-center gap-2 w-full px-2 py-2 rounded-md transition cursor-pointer
                  ${active ? "bg-primary/10 text-primary font-medium" : "hover:bg-gray-100 dark:hover:bg-gray-800"}`}
              >
                {item.icon}
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 p-5 overflow-auto">{children}</div>
    </div>
  );
}
