"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "./select";

const locales = ["en", "vi"];

export default function  LanguageSwitcher() {
   const pathname = usePathname();
  const router = useRouter();
  const [language, setLanguage] = useState<string>("en");

  useEffect(() => {
    const currentLocale = pathname.split("/")[1];
    if (locales.includes(currentLocale)) {
      setLanguage(currentLocale);
    }
  }, [pathname]);

  const handleChangeLanguage = (locale: string) => {
    if (locale === language) return;
    const newPathname = pathname.replace(/^\/(en|vi)/, `/${locale}`);
    router.push(newPathname);
  };

  return (
    <Select value={language} onValueChange={handleChangeLanguage}>
      <SelectTrigger className="w-[180px]">
        <SelectValue>
          {/* {language === "en" ? "English" : "Vietnamese"} */}
        </SelectValue>
      </SelectTrigger>
      <SelectContent className="overflow-visible">
        <SelectGroup>
          <SelectItem value="en">English</SelectItem>
          <SelectItem value="vi">Vietnamese</SelectItem>
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}
