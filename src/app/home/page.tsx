"use client";

import {
  BookPlus,
  Slack,
  Github,
  Youtube,
  Pentagon,
  MessageSquare,
  ChevronsRight,
  HomeIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

function HomePageContent() {
    const dataCard = [
    {
      icon: MessageSquare,
      title: "Conversational Agent",
      desc: "Try our example Vitality AI Agent to get a sense of what's possible",
      btn: "Try Now",
      url: "/conversational-agents",
    },
    {
      icon: ChevronsRight,
      title: "Worker Agents",
      desc: "Test drive a Worker AI Agent using a template created by TMA",
      btn: "Try Now",
      url: "/worker-agents",
    },
    {
      icon: Pentagon,
      title: "Build Your Own",
      desc: "Build an AI Agent from  simple step by step process, simple step by step process simple step by step process",
      btn: "Build Your AI Agent",
      url: "/agents",
    },
  ];
  const dataStay = [
    {
      title: "Our Blog",
      desc: "Discover the latest news, releases, and best practices on our blog.",
      btn: "Read Blog",
      icon: BookPlus,
    },
    {
      title: "Slack",
      desc: "Connect with TMA experts and community members on Slack.",
      btn: "Open Slack",
      icon: Slack,
    },
    {
      title: "GitHub",
      desc: "Explore and star our repositories on GitHub.",
      btn: "View Repos",
      icon: Github,
    },
    {
      title: "YouTube",
      desc: "Watch the latest tutorials and product videos on our channel.",
      btn: "Watch Youtube",
      icon: Youtube,
    },
  ];
  return (
    <div className="p-10 flex h-[calc(100vh-81px)] items-center flex-col">
      <div>
        <header className="mb-5">
          <div className="flex items-center justify-center mb-2">
            <HomeIcon
              size={40}
              strokeWidth={2}
              color="#1a5c78"
              className="mr-2"
            />
            <h1 className="text-4xl font-bold text-gray-800 dark:text-gray-300">
              Welcome to DocAgent Studio
            </h1>
          </div>
          <p className="text-gray-600 dark:text-gray-500 text-center">
            Transform your ideas into AI agents using natural language Runbooks,
            pre-built actions in a secure, local environment.
          </p>
        </header>
      </div>

      {/* Cards */}
      <div className="mt-10 p-6 bg-white rounded-xl border grid grid-cols-1 lg:grid-cols-3 gap-6">
        {dataCard.map((card, idx) => (
          <div
            key={idx}
            className="min-h-[220px] max-w-[400px] bg-white rounded-xl border shadow-sm p-4 flex flex-col items-center text-center">
            <div className="">
              <card.icon size={40} color="#1a5c78" />
            </div>
            <div className="text-xl font-semibold mb-2">{card.title}</div>
            <p className="text-sm text-gray-600 dark:text-gray-500 mb-4">
              {card.desc}
            </p>
            <div className="mt-auto">
              <Button
                variant="default"
                className="w-full sm:w-auto sm:ml-2 flex items-center justify-center">
                <Link href={card.url}>{card.btn}</Link>
              </Button>
            </div>
          </div>
        ))}
      </div>
      {/* Stay Connected Section */}
      <div>
        <h2 className="mt-10 text-lg text-center font-semibold mb-4">
          Stay Connected
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {dataStay.map((item, i) => (
            <div
              key={i}
              className="min-h-[177px] max-w-[312px] border rounded-xl bg-white p-4 shadow-sm flex flex-col justify-between h-full">
              <div className="mb-4">
                <h3 className="font-semibold text-sm">{item.title}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-500 mt-1">
                  {item.desc}
                </p>
              </div>
              <div className="flex items-center justify-between mt-auto">
                <item.icon />
                <Button
                  variant="default"
                  className="w-full sm:w-auto sm:ml-2 flex items-center justify-center">
                  {item.btn}
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function HomePage() {
  return <HomePageContent />;
}
