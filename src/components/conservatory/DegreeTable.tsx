import { descendingOf, isMicrotonal, type Maqam } from "@/content/maqamat";
import { cn } from "@/lib/cn";
import { describeInterval, formatHz, midiToHz, toRoman } from "@/lib/music";

interface DegreeTableProps {
  maqam: Maqam;
  rootMidi: number;
  activeDegree: number | null;
}

/** Tabular analysis of every scale degree at the current sounding pitch. */
export function DegreeTable({ maqam, rootMidi, activeDegree }: DegreeTableProps) {
  const notes = maqam.ascending;
  const descent = descendingOf(maqam);
  const top = notes.length - 1;

  return (
    <section aria-labelledby="degree-table-title">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow text-gold-ink">Analytical Table</p>
          <h3 id="degree-table-title" className="mt-2 font-display text-3xl font-semibold text-heritage">
            The degrees of {maqam.name}
          </h3>
        </div>
        <p className="text-[12px] text-ink-muted">Quarter-tone degrees are marked in gold.</p>
      </div>

      <div className="mt-6 overflow-x-auto bg-white ring-1 ring-hairline-gold">
        <table className="w-full min-w-[42rem] text-left text-sm">
          <caption className="sr-only">
            Scale degrees of maqām {maqam.name}, with intervals and frequencies at the current Qarār
          </caption>
          <thead className="surface-parchment text-[10px] uppercase tracking-[0.18em] text-ink-muted">
            <tr>
              <th scope="col" className="px-5 py-3.5 font-semibold">
                Degree
              </th>
              <th scope="col" className="px-5 py-3.5 font-semibold">
                Note
              </th>
              <th scope="col" className="px-5 py-3.5 font-semibold">
                Step from previous
              </th>
              <th scope="col" className="px-5 py-3.5 font-semibold">
                Above Qarār
              </th>
              <th scope="col" className="px-5 py-3.5 font-semibold">
                Frequency
              </th>
              <th scope="col" className="px-5 py-3.5 font-semibold">
                In descent
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-hairline">
            {notes.map((note, index) => {
              const previous = index > 0 ? notes[index - 1] : null;
              const step = previous ? Math.round((note.offset - previous.offset) * 100) : null;
              const descentNote = descent[top - index];
              const microtonal = isMicrotonal(note, maqam.qarar.midi);
              const active = activeDegree === index;
              return (
                <tr key={index} className={cn("transition-colors duration-300", active && "bg-gold/10")}>
                  <th scope="row" className="px-5 py-3 font-display text-base font-semibold text-gold-ink">
                    {toRoman(index + 1)}
                  </th>
                  <td className={cn("px-5 py-3 font-display text-lg", microtonal ? "text-gold-ink" : "text-heritage")}>
                    {note.note}
                    {index === 0 && <span className="ml-2 font-sans text-[11px] text-ink-muted">Qarār</span>}
                    {index === maqam.ghammaz.degree - 1 && (
                      <span className="ml-2 font-sans text-[11px] text-ink-muted">Ghammāz</span>
                    )}
                  </td>
                  <td className="px-5 py-3 tabular-nums text-ink-muted">
                    {step === null ? "·" : `${step}¢ · ${describeInterval(step)}`}
                  </td>
                  <td className="px-5 py-3 tabular-nums text-ink-muted">{Math.round(note.offset * 100)}¢</td>
                  <td className="px-5 py-3 tabular-nums text-ink">{formatHz(midiToHz(rootMidi + note.offset))}</td>
                  <td className="px-5 py-3 text-ink-muted">
                    {descentNote && descentNote.note !== note.note ? (
                      <span className="font-display text-lg text-heritage">{descentNote.note}</span>
                    ) : (
                      "as ascending"
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
