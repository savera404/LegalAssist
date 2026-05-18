"use client";

import { Venus } from "lucide-react";
import Link from "next/link";
// import { } from "lucide-react";
import Image from "next/image";
const focusAreas = [
  {
    title: "Laws with Explanations",
    description:
      "Access family and women - related laws in simple English and Urdu languages for easy understanding.",
    url: "/laws/child-custody",
    icon: (
      <Image
        width={40}
        height={40}
        src="/focusareas/marriage.png"
        alt="Marriage and Divorce"
      />
    ),
  },
  {
    title: "Cases with Summaries",
    description:
      "Summarized cases along with their judgments in plain layman terms, perfect for research.",
    url: "/cases/child-custody",
    icon: (
      <Image
        width={40}
        height={40}
        src="/focusareas/inheritance.png"
        alt="Inheritance"
      />
    ),
  },
  {
    title: "LegalAssist Chatbot",
    description:
      "An intelligent chat bot and assistant to answer your legal questions and give legal advice.",
    url: "/chatbot",
    icon: (
      <Image
        width={40}
        height={40}
        src="/focusareas/harassment.png"
        alt="Harassment and Violence"
      />
    ),
  },
  {
    title: "Community Forum",
    description:
      "Discuss your legal issues with fellow users and legal professionals and gain valuable advice.",
    url: "/forum",
    icon: (
      <Image
        width={40}
        height={40}
        src="/focusareas/mahr.png"
        alt="Mahr and Maintenance"
      />
    ),
  },
  {
    title: "Legal Document Analyzer",
    description:
      "Scan your legal documents like Nikkah Nama before signing and make informed decisions.",
    url: "document-analyzer",
    icon: (
      <Image
        width={40}
        height={40}
        src="/focusareas/childcustody.png"
        alt="Child Custody"
      />
    ),
  },
  {
    title: "Lawyer Directory",
    url: "findlawyers",
    description:
      "Search lawyers who specialize in family laws, chat with them directly and get expert advice.",
    icon: <Venus className="w-10 h-10 text-white" />,
  },
];

export default function ServiceSection() {
  return (
    <section className="py-16 px-6 md:px-12 lg:px-24" id="services">
      <div className="max-w-7xl mx-auto text-center">
        <h2 className="font-imbue text-4xl md:text-5xl lg:text-6xl font-normal text-primary mb-12">
          Our Services
        </h2>

        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {focusAreas.map((area, index) => (
            <Link href={`${area.url}`} key={index}>
              <div className="bg-[#000000C7] rounded-2xl shadow-xl p-8 flex flex-col items-center text-center hover:shadow-primary/20 transition-transform hover:-translate-y-1 text-white">
                <div className="bg-primary rounded-xl p-3 mb-5">
                  {area.icon}
                </div>
                <h3 className="font-imbue text-2xl font-semibold mb-3">
                  {area.title}
                </h3>
                <p className="font-instrument text-sm leading-relaxed">
                  {area.description}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
