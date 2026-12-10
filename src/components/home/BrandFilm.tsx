"use client";

import { useRef, useState } from "react";
import { Play, X } from "lucide-react";

export default function BrandFilm() {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [playing, setPlaying] = useState(false);

  return <>
    <button ref={trigger} type="button" aria-haspopup="dialog" className="inline-flex min-h-11 items-center gap-2 rounded-lg px-2 text-sm font-semibold text-cream hover:text-gold focus-visible:outline-2 focus-visible:outline-gold"
      onClick={() => { setPlaying(true); dialog.current?.showModal(); }}>
      <Play aria-hidden="true" size={17} /> Watch the brand film
    </button>
    <dialog ref={dialog} aria-label="Diamond Dreams brand film" className="m-auto w-[min(92vw,55rem)] max-w-none rounded-2xl bg-navy p-3 text-white backdrop:bg-navy/75 sm:p-5"
      onClose={() => { setPlaying(false); trigger.current?.focus(); }}
      onClick={(event) => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
      <div className="flex items-center justify-between px-1 pb-2">
        <p className="font-semibold">Diamond Dreams</p>
        <button type="button" className="grid size-11 place-items-center rounded-lg hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-gold"
          aria-label="Close brand film" onClick={() => dialog.current?.close()}><X aria-hidden="true" size={22} /></button>
      </div>
      {playing && <video className="aspect-video w-full rounded-lg bg-black" controls autoPlay muted playsInline preload="none" poster="/bride_and_groom1.JPG">
        <source src="/diamonddreamshero_video.mp4" type="video/mp4" />
      </video>}
    </dialog>
  </>;
}
