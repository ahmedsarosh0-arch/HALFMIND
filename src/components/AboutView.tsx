interface AboutViewProps {
  onBrowseDirectory: () => void;
  onOpenSubmit: () => void;
}

export function AboutView({
  onBrowseDirectory,
  onOpenSubmit,
}: AboutViewProps) {
  return (
    <section className="mx-auto max-w-[1280px] px-5 py-12 sm:px-8 sm:py-16">
      <div className="max-w-2xl">
        <p className="text-xs font-medium tracking-wide text-[#5F6168]">
          About HalfMind
        </p>
        <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#0E0E10] sm:text-4xl">
          An uncluttered map of the AI software landscape.
        </h1>
        <p className="mt-4 text-base leading-relaxed text-[#3D3F45]">
          Dozens of new AI apps launch every week across voice synthesis,
          filmmaking, digital presenters, image design, and software
          engineering. HalfMind organizes the durable, widely adopted tools by
          what they actually help you create—without noisy affiliate banners or
          arbitrary numeric ratings.
        </p>
      </div>

      <div className="mt-12 grid grid-cols-1 gap-8 border-t border-[#E5E5E2] pt-10 md:grid-cols-3">
        <div>
          <h2 className="font-display text-lg font-semibold text-[#0E0E10]">
            01. Organized by output
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#4B4D54]">
            Tools are grouped into eight primary modalities—from Voice & Audio
            (ElevenLabs, Cartesia, Deepgram) to Video & Cinema (Higgsfield,
            Runway, Kling, Sora) and Avatars (HeyGen, Synthesia, D-ID).
          </p>
        </div>

        <div>
          <h2 className="font-display text-lg font-semibold text-[#0E0E10]">
            02. Transparent pricing notes
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#4B4D54]">
            Each listing notes whether a tool is Free, Freemium, or Paid, its
            typical entry price, free-tier summary, and whether developers can
            integrate it through a public API or open weights.
          </p>
        </div>

        <div>
          <h2 className="font-display text-lg font-semibold text-[#0E0E10]">
            03. Private browser storage
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#4B4D54]">
            Your saved apps, comparison lists, and any custom apps you submit
            live strictly in your browser’s local storage. No account is needed,
            and you can export your shortlist as CSV anytime.
          </p>
        </div>
      </div>

      <div className="mt-12 flex flex-wrap items-center gap-3 border-t border-[#E5E5E2] pt-8">
        <button
          type="button"
          onClick={onBrowseDirectory}
          className="rounded-md bg-[#0E0E10] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#1D4ED8] cursor-pointer"
        >
          Explore the directory
        </button>
        <button
          type="button"
          onClick={onOpenSubmit}
          className="rounded-md border border-[#D8D8D4] bg-white px-5 py-2.5 text-sm font-medium text-[#0E0E10] hover:border-[#0E0E10] cursor-pointer"
        >
          Submit a missing app
        </button>
      </div>
    </section>
  );
}
