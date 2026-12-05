import Link from "next/link";
import { ArrowRight, Award, Factory, MapPin, UsersRound } from "lucide-react";
import { companyDetails, storeCategories } from "@/lib/site-data";

const facts = [
  { label: "Established", value: companyDetails.established, icon: Award },
  { label: "Team", value: `${companyDetails.employees} people`, icon: UsersRound },
  { label: "What we do", value: "Make cricket gear", icon: Factory },
];

export function AboutPage() {
  return (
      <main>
        <section className="bg-[#0b1a27] px-5 py-16 text-white sm:px-10 sm:py-24">
          <div className="mx-auto max-w-5xl">
            <p className="text-xs font-bold tracking-[.25em] text-red-400">OUR STORY · MEERUT, INDIA</p>
            <h1 className="mt-4 max-w-3xl text-4xl font-black leading-[1.02] tracking-tight sm:text-6xl">
              Cricket is made of craft, repetition and trust.
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-white/75 sm:text-lg">{companyDetails.about}</p>
            <Link
              href="/shop/cricket-bats"
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-red-600 px-6 py-3 text-sm font-bold hover:bg-red-700"
            >
              Explore the range <ArrowRight size={17} />
            </Link>
          </div>
        </section>
        <section className="mx-auto grid max-w-5xl gap-10 px-5 py-12 sm:px-10 sm:py-16 lg:grid-cols-[1fr_1.1fr] lg:items-center">
          <div>
            <p className="text-xs font-bold tracking-[.2em] text-red-600">
              MADE IN MEERUT SINCE {companyDetails.established}
            </p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">Built around the game.</h2>
            <p className="mt-5 leading-relaxed text-slate-600">
              BDMR Cricket Solutions brings together manufacturing, product knowledge and quality checks under one roof.
              The team’s listed range spans bats, cricket balls, gloves, guards, helmets, bags and accessories for
              practice and match play.
            </p>
            <p className="mt-4 leading-relaxed text-slate-600">
              Its work is rooted in Meerut’s cricket manufacturing community, with BDM and Jaguar among the
              manufacturing brand names listed by the company.
            </p>
            <p className="mt-5 flex items-start gap-2 text-sm font-semibold">
              <MapPin size={18} className="mt-0.5 shrink-0 text-red-600" />
              {companyDetails.address}
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {facts.map(({ label, value, icon: Icon }) => (
              <article key={label} className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
                <Icon className="text-red-600" size={23} />
                <p className="mt-8 text-xs font-semibold uppercase tracking-wider text-slate-500">{label}</p>
                <p className="mt-1 text-lg font-extrabold">{value}</p>
              </article>
            ))}
          </div>
        </section>
        <section className="bg-slate-50 px-5 py-12 sm:px-10 sm:py-16">
          <div className="mx-auto max-w-5xl">
            <p className="text-xs font-bold tracking-[.2em] text-red-600">THE RANGE</p>
            <h2 className="mt-2 text-3xl font-extrabold">Gear for the whole innings.</h2>
            <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {storeCategories.map((category) => (
                <Link
                  href={`/shop/${category.slug}`}
                  key={category.slug}
                  className="rounded-xl border bg-white p-4 font-bold hover:border-red-300"
                >
                  {category.name}
                  <span className="mt-2 block text-xs font-normal text-slate-500">
                    {category.subcategories.join(" · ")}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>
  );
}
