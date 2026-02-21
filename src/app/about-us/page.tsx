"use client";

import { Info, Server, Shield, Mail, Calendar, Clock } from "lucide-react";
import LoadingContent from "@/components/custom/loading-content";
import { useAboutUs } from "./hooks/use-about-us";
import { formatDateWithTimeZone } from "@/utils/format-date";
import { Status, StatusBadge } from "@/utils/status-badge";

export default function AboutUsPage() {
  const { data, isLoading } = useAboutUs();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingContent />
      </div>
    );
  }

  return (
    <div className="container mx-auto w-full p-6 flex flex-col gap-6">
      <div className="flex flex-col justify-center items-center gap-2">
        <div className="flex items-center gap-2 ">
          <Info size={40} strokeWidth={2} color="#1a5c78" />
          <div className="text-4xl font-bold text-gray-800 dark:text-gray-100">
            About DocAgent
          </div>
        </div>
        <div className="text-gray-600 dark:text-gray-500 w-1/2 text-center">
          Document Intelligence delivers autonomous document processing through
          a coordinated team of specialized agents. Each agent masters a
          critical phase of the document lifecycle – from initial configuration
          through extraction to end-to-end business processing.
        </div>
      </div>

      <div className="grid gap-6">
        {/* System Information */}
        <div className="bg-white rounded-lg border border-[#eaecf0] dark:border-transparent shadow-sm">
          <div className="p-4 rounded-t-lg border-b border-[#eaecf0] dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
            <div className="flex items-center gap-2 text-lg font-semibold text-gray-900 dark:text-gray-100 uppercase">
              <Server size={20} className="text-primary dark:text-primary" />
              System Information
            </div>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-12 gap-x-6 gap-y-2">
              {/* Application Name */}
              <div className="col-span-2 text-sm font-medium text-gray-600 dark:text-gray-400">
                Application Name
              </div>
              <div className="col-span-10 text-sm font-semibold text-gray-900 dark:text-gray-100">
                {data?.application_name || "-"}
              </div>

              {/* Version */}
              <div className="col-span-2 text-sm font-medium text-gray-600 dark:text-gray-400">
                Version
              </div>
              <div className="col-span-10 text-sm font-semibold text-gray-900 dark:text-gray-100">
                {data?.version || "-"}
              </div>
            </div>
          </div>
        </div>

        {/* License Information */}
        <div className="bg-white rounded-lg border border-[#eaecf0] dark:border-transparent shadow-sm">
          <div className="p-4 rounded-t-lg border-b border-[#eaecf0] dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
            <div className="flex items-center gap-2 text-lg font-semibold text-gray-900 dark:text-gray-100 uppercase">
              <Shield size={20} className="text-primary dark:text-primary" />
              License Information
            </div>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-12 gap-x-6 gap-y-2">
              {/* License Status */}
              <div className="col-span-2 text-sm font-medium text-gray-600 dark:text-gray-400">
                License Status
              </div>
              <div className="col-span-10">
                {data?.status
                  ? StatusBadge({ status: data.status as Status })
                  : "-"}
              </div>

              {/* License Tier */}
              <div className="col-span-2 text-sm font-medium text-gray-600 dark:text-gray-400">
                License Tier
              </div>
              <div className="col-span-10 text-sm font-semibold text-gray-900 dark:text-gray-100">
                {data?.license_tier
                  ? data.license_tier.charAt(0).toUpperCase() +
                    data.license_tier.slice(1)
                  : "-"}
              </div>

              {/* Customer ID */}
              <div className="col-span-2 text-sm font-medium text-gray-600 dark:text-gray-400">
                Customer ID
              </div>
              <div className="col-span-10 text-sm font-semibold text-gray-900 dark:text-gray-100 font-mono">
                {data?.customer_id || "-"}
              </div>

              {/* Expiry Date */}
              <div className="col-span-2 text-sm font-medium text-gray-600 dark:text-gray-400">
                Expiry Date
              </div>
              <div className="col-span-10 text-sm font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-1">
                <Calendar size={14} />
                {data?.expiry_date
                  ? formatDateWithTimeZone(
                      data?.expiry_date,
                      "DD/MM/YYYY hh:mm A"
                    )
                  : "-"}
              </div>

              {/* Days Remaining */}
              <div className="col-span-2 text-sm font-medium text-gray-600 dark:text-gray-400">
                Days Remaining
              </div>
              <div className="col-span-10 text-sm font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-1">
                <Clock size={14} />
                {data?.days_remaining || "0"} days
              </div>
            </div>
          </div>
        </div>

        {/* Support */}
        <div className="bg-white rounded-lg border border-[#eaecf0] dark:border-transparent shadow-sm">
          <div className="p-4 rounded-t-lg border-b border-[#eaecf0] dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
            <div className="flex items-center gap-2 text-lg font-semibold text-gray-900 dark:text-gray-100 uppercase">
              <Mail size={20} className="text-primary dark:text-primary" />
              Support
            </div>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-12 gap-x-6 gap-y-2">
              <div className="col-span-2 text-sm font-medium text-gray-600 dark:text-gray-400">
                Support Email
              </div>
              <div className="col-span-10 flex items-center gap-2 text-sm font-semibold text-gray-900 dark:text-gray-100">
                <Mail size={14} />
                <a
                  href={`mailto:${data?.email || "-"}`}
                  className="text-primary dark:text-primary hover:text-primary/80 dark:hover:text-primary/80 hover:underline">
                  {data?.email || "-"}
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
