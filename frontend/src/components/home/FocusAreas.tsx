"use client";

import {
  HeartCrack,
  Scale,
  ShieldAlert,
  FileText,
  Users,
  Venus,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
const focusAreas = [
  {
    title: "Marriage and Divorce",
    description:
      "Learn about your rights and laws related to marriage and divorce and how to file for it.",
    url: "marriage-and-divorcee",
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
    title: "Inheritance",
    description:
      "Learn about the laws of inheritance in light of Pakistan Family and Shariah laws.",
    url: "inheritance",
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
    title: "Harassment and Violence",
    description:
      "Learn about laws and legal procedures related to harassment, assault and domestic violence.",
    url: "harassment-and-violence",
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
    title: "Mahr and Maintenance",
    description:
      "Learn about your rights related to Mahr and maintenance in light of Pakistan Family and Shariah laws.",
    url: "mahr-and-maintenance",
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
    title: "Child Custody",
    description:
      "Learn about child custody laws, conditions for child custody and child maintenance.",
    url: "child-custody",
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
    title: "Anti-women Practices",
    description:
      "Learn about laws relating to child marriages, gender discrimination, and other issues.",
    url: "anti-women-practices",
    icon: <Venus className="w-10 h-10 text-white" />,
  },
];

export default function FocusAreas() {
  return (
    <section className="py-16 px-6 md:px-12 lg:px-24" id="focus-areas">
      <div className="max-w-7xl mx-auto text-center">
        <h2 className="font-imbue text-4xl md:text-5xl lg:text-6xl font-normal text-primary mb-12">
          Our Focus Areas
        </h2>

        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {focusAreas.map((area, index) => (
            <Link href={`/laws/${area.url}`} key={index}>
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
