import { CreditCard, Globe, Leaf, Rocket, ShieldCheck, Smartphone } from 'lucide-react';
import React from 'react'

function SolutionsSection() {

    const features = [
    {
      icon: ShieldCheck,
      title: "Enterprise-Grade Security",
      desc: "Full transparency, integrity, and on-chain verification. Every transaction is auditable and climate-impact aligned.",
    },
    {
      icon: Globe,
      title: "Green Crypto Exchange",
      desc: "A next-generation exchange connecting crypto markets with real-world climate action and sustainability projects.",
    },
    {
      icon: Leaf,
      title: "Natural Asset + Financial Tool",
      desc: "Each token represents environmental impact — combining investment value with ecosystem restoration.",
    },
    {
      icon: CreditCard,
      title: "Crypto & Fiat Supported",
      desc: "Buy seamlessly using BTC, USDT (BEP-20), BSC assets, or Euros through a simple onboarding flow.",
    },
    {
      icon: Smartphone,
      title: "Mobile-First Experience",
      desc: "Designed for speed and clarity on any device — from desktop dashboards to mobile wallets.",
    },
    {
      icon: Rocket,
      title: "Launchpad Ready",
      desc: "Built for scalable ICOs, token launches, and future ecosystem expansion with minimal friction.",
    },
  ];

  return (
    <section className='relative w-full bg-white py-5 md:py-20'>
        <div className='max-w-7xl mx-auto px-6 lg:px-12'>
            {/* Header */}
            <div className='text-center mb-20'>
                <span className='inline-block mb-4 bg-indigo-600 text-white text-sm font-semibold px-4 py-2 rounded'>
                    OUR SOLUTIONS
                </span>

                <h2 className='text-4xl lg:text-5xl font-bold text-gray-900'>
                          Solutions Designed for a <br />
                          Sustainable Crypto Future
                </h2>
                <p className='mt-6 max-w-2xl mx-auto text-gray-600 text-lg'>
                     We merge blockchain innovation with real environmental impact —
            creating value for users, investors, and the planet.
                </p>
            </div>

             <div className='grid grid-cols-1 md:grid-cols-2 gap-x-20 gap-y-16'>
                {
                  features.map((item,index)=>{
                    const Icon = item.icon;

                    return(
                        <div key={index} className='flex items-start gap-6 group'>
                             <div className='w-20 h-20 rounded-full border-4 border-indigo-400 flex items-center justify-center text-gray-900 group-hover:text-gray-100 group-hover:bg-indigo-400 transition-all duration-300'>
                                <Icon size={38}/>
                            </div>

                            <div>
                              <h3 className='text-lg font-semibold text-gray-900 mb-2'>
                                {item.title}
                              </h3>

                              <p className='text-gray-600 leading-relaxed max-w-md'>
                                {item.desc}
                              </p>
                            </div>
                        </div>

                    )
                  })
                }
             </div>

        </div>
    </section>
  )
}

export default SolutionsSection
