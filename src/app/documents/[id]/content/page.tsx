"use client";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@radix-ui/react-tabs";
import ConfigurationContent from "@/app/documents/[id]/content/configuration/index";
import TrainingContent from "@/app/documents/[id]/content/training/index";
import NotificationsContent from "@/app/documents/[id]/content/notifications";
import { Button } from "@/components/ui/button";
import { ChevronLeft, CircleAlert } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTabStore } from "@/lib/store/document-content-tab";
import { useState } from "react";
import { DOCUMENT_CONTENT_TAB } from "@/constants";
import DashboardContent from "@/app/documents/[id]/content/dashboard/index";
import FormatsContent from "@/app/documents/[id]/content/format/index";

const isConnect = false;

export default function ContentPage() {
  const { defaultTab, setDefaultTab } = useTabStore();
  const [dtTypeName, setDtTypeName] = useState<string>("");
  const router = useRouter();
  const handleTabChange = (tab: string) => {
    setDefaultTab(tab);
  };

  const backDocument = () => {
    router.push("/documents");
  };
  return (
    <div className="p-5 flex flex-row gap-4">
      <div>
        <Button
          onClick={backDocument}
          variant={"ghost"}
          className="border-2 h-[40px] w-[40px] rounded-[50%]">
          <ChevronLeft size={40} />
        </Button>
      </div>
             <div className="rounded-2xl overflow-x-auto overflow-y-hidden flex-1 bg-white dark:bg-card border-2 p-4">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-bold truncate">{dtTypeName}</h2>
          {isConnect && (
            <div className="flex items-center gap-x-1.5 bg-red-50 text-gray-800 dark:text-gray-300 font-semibold text-sm px-3 py-1 rounded-full">
              <CircleAlert />
              <span className="text-sm font-semibold">No agents connected</span>
            </div>
          )}
        </div>

        <Tabs value={defaultTab} onValueChange={handleTabChange}>
                     <TabsList className="flex justify-start items-center gap-8 px-0 py-0 mt-2 bg-transparent border-b border-gray-200 dark:border-border shadow-none">
            <TabsTrigger
              value={DOCUMENT_CONTENT_TAB.DASHBOARD}
              className="cursor-pointer text-sm font-semibold text-gray-400 dark:text-muted-foreground px-1 py-2 pb-3 m-0 bg-transparent border-none shadow-none relative focus:outline-none transition-colors hover:text-black dark:hover:text-foreground data-[state=active]:text-black dark:data-[state=active]:text-foreground data-[state=active]:after:absolute data-[state=active]:after:w-full data-[state=active]:after:h-0.5 data-[state=active]:after:bg-black dark:data-[state=active]:after:bg-primary data-[state=active]:after:bottom-0 data-[state=active]:after:left-0">
              Dashboard
            </TabsTrigger>
            <TabsTrigger
              value={DOCUMENT_CONTENT_TAB.CONFIGURATION}
              className="cursor-pointer text-sm font-semibold text-gray-400 dark:text-muted-foreground px-1 py-2 pb-3 m-0 bg-transparent border-none shadow-none relative focus:outline-none transition-colors hover:text-black dark:hover:text-foreground data-[state=active]:text-black dark:data-[state=active]:text-foreground data-[state=active]:after:absolute data-[state=active]:after:w-full data-[state=active]:after:h-0.5 data-[state=active]:after:bg-black dark:data-[state=active]:after:bg-primary data-[state=active]:after:bottom-0 data-[state=active]:after:left-0">
              Configuration
            </TabsTrigger>
            <TabsTrigger
              value={DOCUMENT_CONTENT_TAB.FORMATS}
              className="cursor-pointer text-sm font-semibold text-gray-400 dark:text-muted-foreground px-1 py-2 pb-3 m-0 bg-transparent border-none shadow-none relative focus:outline-none transition-colors hover:text-black dark:hover:text-foreground data-[state=active]:text-black dark:data-[state=active]:text-foreground data-[state=active]:after:absolute data-[state=active]:after:w-full data-[state=active]:after:h-0.5 data-[state=active]:after:bg-black dark:data-[state=active]:after:bg-primary data-[state=active]:after:bottom-0 data-[state=active]:after:left-0">
              Formats
            </TabsTrigger>
            <TabsTrigger
              value={DOCUMENT_CONTENT_TAB.TRAINING}
              className="cursor-pointer text-sm font-semibold text-gray-400 dark:text-muted-foreground px-1 py-2 pb-3 m-0 bg-transparent border-none shadow-none relative focus:outline-none transition-colors hover:text-black dark:hover:text-foreground data-[state=active]:text-black dark:data-[state=active]:text-foreground data-[state=active]:after:absolute data-[state=active]:after:w-full data-[state=active]:after:h-0.5 data-[state=active]:after:bg-black dark:data-[state=active]:after:bg-primary data-[state=active]:after:bottom-0 data-[state=active]:after:left-0">
              Training
            </TabsTrigger>
            <TabsTrigger
              value={DOCUMENT_CONTENT_TAB.NOTIFICATIONS}
              className="cursor-pointer text-sm font-semibold text-gray-400 dark:text-muted-foreground px-1 py-2 pb-3 m-0 bg-transparent border-none shadow-none relative focus:outline-none transition-colors hover:text-black dark:hover:text-foreground data-[state=active]:text-black dark:data-[state=active]:text-foreground data-[state=active]:after:absolute data-[state=active]:after:w-full data-[state=active]:after:h-0.5 data-[state=active]:after:bg-black dark:data-[state=active]:after:bg-primary data-[state=active]:after:bottom-0 data-[state=active]:after:left-0">
              Notifications
            </TabsTrigger>
          </TabsList>
          <TabsContent value={DOCUMENT_CONTENT_TAB.DASHBOARD}>
            <DashboardContent setDtTypeName={setDtTypeName} />
          </TabsContent>
          <TabsContent value={DOCUMENT_CONTENT_TAB.CONFIGURATION}>
            <ConfigurationContent setDtTypeName={setDtTypeName} />
          </TabsContent>
          <TabsContent value={DOCUMENT_CONTENT_TAB.FORMATS}>
            <FormatsContent setDtTypeName={setDtTypeName} />
          </TabsContent>
          <TabsContent value={DOCUMENT_CONTENT_TAB.TRAINING}>
            <TrainingContent setDtTypeName={setDtTypeName} />
          </TabsContent>
          <TabsContent value={DOCUMENT_CONTENT_TAB.NOTIFICATIONS}>
            <NotificationsContent />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
