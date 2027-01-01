import Image from "next/image";
import { Container } from "@/components/ui/Container";
import { ceoMessage } from "@/data/ceo";
import CeoImage from "@/assets/images/Ceo Image.jpg";

export function CeoMessage() {
  return (
    <section aria-labelledby="ceo-message-heading" className="bg-white py-16 sm:py-20 lg:py-24">
      <Container className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <div className="relative mx-auto aspect-4/5 w-full max-w-95 overflow-hidden rounded-3xl">
          <Image
            src={ceoMessage.image}
            alt={`Photo of ${ceoMessage.name}, ${ceoMessage.title}`}
            fill
            sizes="(max-width: 1024px) 100vw, 40vw"
            className="object-cover"
          />
        </div>

        <div className="flex flex-col gap-5">
          <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-green">Leadership</p>
          <h2 id="ceo-message-heading" className="text-[28px] font-extrabold leading-tight tracking-tight text-ink sm:text-[32px]">
            {ceoMessage.heading}
          </h2>

          <div className="flex flex-col gap-4 text-[15px] leading-relaxed text-body">
            {ceoMessage.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>

          <div className="mt-2 border-t border-line pt-4">
            <p className="text-[16px] font-bold text-ink pt-4">{ceoMessage.name}</p>
            <p className="mt-1 text-[13px] font-bold text-green">{ceoMessage.title}</p>
          </div>
        </div>
      </Container>
    </section>
  );
}
