"use client";

import { useEffect, useState } from "react";
import { CalibrationMirror } from "@/components/conservatory/CalibrationMirror";
import { DegreeTable } from "@/components/conservatory/DegreeTable";
import { DualTrackPlayer } from "@/components/conservatory/DualTrackPlayer";
import { MaqamFolio } from "@/components/conservatory/MaqamFolio";
import { MaqamIndex } from "@/components/conservatory/MaqamIndex";
import { ToneLab } from "@/components/conservatory/ToneLab";
import { getMaqam, isMaqamSlug, type MaqamSlug } from "@/content/maqamat";
import { useToneEngine } from "@/hooks/useToneEngine";
import { soundingRoot, type Register, type TempoKey } from "@/lib/audio/sequences";
import { getToneEngine } from "@/lib/audio/tone-engine";

/** The full Acoustic Conservatory: index, folio, Tone Lab, master samples and Calibration Mirror. */
export function ConservatoryLab() {
  const [slug, setSlug] = useState<MaqamSlug>("bayati");
  const [register, setRegister] = useState<Register>("qarar");
  const [transpose, setTranspose] = useState(0);
  const [tempo, setTempo] = useState<TempoKey>("tadwir");
  const { engine, ...state } = useToneEngine();

  const maqam = getMaqam(slug);
  const rootMidi = soundingRoot(maqam, register, transpose);

  // Deep links such as /conservatory#hijaz select that maqām.
  useEffect(() => {
    const syncFromHash = () => {
      const hash = decodeURIComponent(window.location.hash.slice(1));
      if (isMaqamSlug(hash)) {
        getToneEngine().stopAll();
        setSlug(hash);
      }
    };
    syncFromHash();
    window.addEventListener("hashchange", syncFromHash);
    return () => window.removeEventListener("hashchange", syncFromHash);
  }, []);

  const selectMaqam = (next: MaqamSlug) => {
    if (next === slug) return;
    engine.stopAll();
    setSlug(next);
    window.history.replaceState(null, "", `#${next}`);
  };

  /** Re-pitch the sound to a new Qarār: retune a running drone, stop a running phrase. */
  const retune = (nextRoot: number) => {
    const snapshot = engine.getSnapshot();
    if (snapshot.playing) engine.stopAll();
    if (snapshot.droneOn) engine.startDrone(nextRoot);
  };

  const changeRegister = (next: Register) => {
    setRegister(next);
    retune(soundingRoot(maqam, next, transpose));
  };

  const changeTranspose = (next: number) => {
    setTranspose(next);
    retune(soundingRoot(maqam, register, next));
  };

  return (
    // `grid-cols-1` (= minmax(0, 1fr)) and `min-w-0` stop the horizontally scrolling
    // maqām strip from widening the single mobile column to its full content width.
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-[17rem_minmax(0,1fr)] xl:gap-14">
      <aside className="min-w-0 lg:sticky lg:top-28 lg:self-start">
        <MaqamIndex selected={slug} onSelect={selectMaqam} />
      </aside>

      <div className="min-w-0 space-y-10">
        <MaqamFolio maqam={maqam} rootMidi={rootMidi} />
        <ToneLab
          maqam={maqam}
          rootMidi={rootMidi}
          register={register}
          onRegisterChange={changeRegister}
          transpose={transpose}
          onTransposeChange={changeTranspose}
          tempo={tempo}
          onTempoChange={setTempo}
          engine={engine}
          state={state}
        />
        <div className="grid gap-10 2xl:grid-cols-2">
          <DualTrackPlayer slug={slug} maqamName={maqam.name} />
          <CalibrationMirror maqam={maqam} rootMidi={rootMidi} />
        </div>
        <DegreeTable maqam={maqam} rootMidi={rootMidi} activeDegree={state.activeDegree} />
      </div>
    </div>
  );
}
