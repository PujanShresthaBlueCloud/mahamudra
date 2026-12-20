import Image from "next/image";

export default function IntroSection() {
  return (
    <section className="bg-stone-dim/60">
      <div className="mx-auto grid max-w-content gap-12 px-6 py-16 lg:grid-cols-2 lg:items-center lg:gap-16 lg:px-10 lg:py-20">
        <div className="relative w-full h-[600px] overflow-hidden rounded-xl2">
          <Image
            src="/images/guru.jpg"
            alt="Students seated in quiet practice inside a meditation hall"
            fill
            sizes="(min-width: 1024px) 10vw, 10vw"
            className="object-cover  -scale-x-100"
          />
        </div>
        <div>
          <h2 className="font-display text-3xl font-medium text-ink sm:text-4xl">
            Introduction to technique
          </h2>
          <p className="mt-5 font-body text-base leading-relaxed text-ink-soft">
            Mahamudra, meaning “the Great Seal,” is the ultimate realization in Vajrayana Buddhism, representing the union of apparent dualities. It symbolizes the integration of wisdom (prajna) and skilful means (upaya), ultimately revealing the profound relationship between samsara, the cycle of death and rebirth, and nirvana, liberation from craving and suffering.
          </p>
          <p className="mt-4 font-body text-base leading-relaxed text-ink-soft">
            Mahamudra is an ancient Indian meditation practice associated with Gotama the Buddha and the pursuit of self-discovery and spiritual growth. Its meaning, “seeing things as they really are,” emphasizes clear, unbiased awareness through self-observation and inner purification. Although Tantric texts can be interpreted symbolically or literally, Mahamudra’s deeper spiritual significance lies in the profound joy and freedom arising from the realization of mystical union.
          </p>
          <p className="mt-4 font-body text-base leading-relaxed text-ink-soft">
            Mahamudra meditation begins with focusing on the natural breath to calm the mind and develop deeper awareness. By observing the changing nature of the body and mind, practitioners gain insight into impermanence, suffering, and egolessness. As a universal practice beyond religious or cultural boundaries, Mahamudra is accessible to everyone and offers a path toward self-discovery, inner peace, and spiritual realization.
          </p>
        </div>
      </div>
    </section>
  );
}
