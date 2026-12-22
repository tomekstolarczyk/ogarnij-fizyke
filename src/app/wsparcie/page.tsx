import type { Metadata } from "next";
import type { ReactNode } from "react";
import ShareButton from "@/components/support/ShareButton";
import Button from "@/components/ui/Button";
import Light from "@/components/ui/Light";
import PageHeader from "@/components/ui/PageHeader";
import { siteLinks, supportLinks } from "@/data/site";

export const metadata: Metadata = {
  title: "Wesprzyj darmowy kurs fizyki do matury",
  description: "Kurs jest za darmo. Jeśli Ci pomógł, możesz pomóc go rozwijać: postaw kawę, zasubskrybuj kanał albo podaj dalej.",
  alternates: { canonical: "/wsparcie" },
};

export default function SupportPage() {
  return (
    <div className="pb-24 sm:pb-36">
      <PageHeader title="Wesprzyj *kurs.*">
        <p>Kurs jest za darmo i nic nie musisz. Ale jeśli Ci pomógł, możesz się odwdzięczyć, i to nawet za zero złotych.</p>
      </PageHeader>

      <ul className="container-page">
        <Way title="Postaw kawę" text="Jednorazowo i tyle, ile chcesz.">
          {supportLinks.length > 0 ? (
            supportLinks.map((link) => (
              <Button key={link.href} href={link.href} size="lg">
                {link.name}
              </Button>
            ))
          ) : (
            <span className="flex min-h-13 items-center gap-2.5 text-muted">
              <Light isOn={false} />w drodze
            </span>
          )}
        </Way>
        <Way title="Zasubskrybuj" text="Zero złotych, jedno kliknięcie. A przy okazji dostaniesz znać, kiedy wleci nowy film.">
          <Button href={siteLinks.subscribe} look="secondary" size="lg">
            Kanał na YouTubie
          </Button>
        </Way>
        <Way title="Podaj dalej" text="Wyślij kurs komuś, kto też pisze fizykę. Najlepiej na klasową grupę.">
          <ShareButton />
        </Way>
        <Way title="Zgłoś błąd" text="Zły link, literówka, coś rozjechało się na telefonie? Napisz, poprawię.">
          <Button href={siteLinks.instagram} look="secondary" size="lg">
            Napisz na Instagramie
          </Button>
        </Way>
      </ul>
    </div>
  );
}

function Way({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  return (
    <li className="grid items-center gap-x-12 gap-y-4 border-t border-line py-9 last:border-b sm:py-12 lg:grid-cols-[1.25fr_1fr_auto]">
      <h2 className="headline text-[clamp(2.4rem,6.2vw,5.5rem)]">{title}</h2>
      <p className="max-w-[26rem] text-lg leading-snug text-pretty text-muted">{text}</p>
      <div className="flex flex-wrap gap-3 max-lg:mt-2 lg:w-56 lg:justify-end">{children}</div>
    </li>
  );
}
