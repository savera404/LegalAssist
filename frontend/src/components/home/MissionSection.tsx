// components/MissionSection.tsx
import React from 'react';

export default function MissionSection() {
  const stats = [
    { number: '100', label: 'Laws with', sublabel: 'Explanations' },
    { number: '100', label: 'Case', sublabel: 'Summaries' },
    { number: '50', label: 'Legal', sublabel: 'Professionals' },
    { number: '50', label: 'Potential', sublabel: 'Clients' },
  ];

  return (
    <section className="py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Mission Title */}
        <h2 className="font-imbue text-4xl sm:text-5xl lg:text-6xl font-normal text-center text-primary mb-12">
          Our Mission
        </h2>

        {/* Mission Description */}
        <p className="font-instrument text-white text-center text-lg sm:text-xl leading-relaxed max-w-4xl mx-auto mb-16">
          To make legal knowledge more accessible for everyone and make the
          public, especially women, more aware about their legal rights and
          protections while also enabling legal professionals to showcase their
          expertise and connect with potential clients.
        </p>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
          {stats.map((stat, index) => (
            <div key={index} className="text-center">
              {/* Number with + */}
              <div className="mb-4">
                <span className="font-imbue text-5xl sm:text-6xl lg:text-7xl font-bold text-primary">
                  {stat.number}
                </span>
                <span className="text-3xl sm:text-4xl lg:text-5xl font-bold text-[#c9a961]">
                  +
                </span>
              </div>

              {/* Divider Line */}
              <div className="w-20 sm:w-24 h-0.5 bg-white mx-auto mb-4"></div>

              {/* Labels */}
              <div className="font-instrument text-white">
                <p className="text-sm sm:text-base font-medium">{stat.label}</p>
                <p className="text-sm sm:text-base font-medium">{stat.sublabel}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}