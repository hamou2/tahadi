import { ArrowLeftRight, Crown, UserMinus } from "lucide-react";
import PlayerName from "@/components/game/PlayerName";
import { TEAM_META } from "@/components/game/team-meta";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function TeamCard({ team, players, teamSize, isHost, busy, otherFull, onMove, onCaptain }) {
  const meta = TEAM_META[team];
  const captain = players.find((player) => player.isCaptain);

  return (
    <div className={cn("rounded-3xl border p-5", meta.box)}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className={cn("h-2.5 w-2.5 rounded-full", meta.dot)} />
          <p className="text-sm font-extrabold">{meta.label}</p>
        </div>
        <span className="text-[11px] font-bold text-muted-foreground">
          {players.length}/{teamSize}
        </span>
      </div>
      <p className="mt-1 text-[11px] font-semibold text-muted-foreground">
        {captain ? `القائد: ${captain.name}` : "لم يُختَر قائد بعد"}
      </p>

      <ul className="mt-4 space-y-2">
        {Array.from({ length: teamSize }).map((_, index) => {
          const player = players.find((entry) => Number(entry.slot) === index + 1);
          if (!player) {
            return (
              <li
                key={`empty-${team}-${index}`}
                className="flex items-center gap-2 rounded-xl border border-dashed border-white/10 px-3 py-2.5 text-xs text-muted-foreground"
              >
                <span className="grid h-6 w-6 place-items-center rounded-lg bg-white/5 text-[11px] font-bold">
                  {index + 1}
                </span>
                مقعد فارغ
              </li>
            );
          }
          return (
            <li
              key={player.id}
              className="flex items-center justify-between gap-2 rounded-xl bg-black/30 px-3 py-2.5"
            >
              <span className="flex min-w-0 items-center gap-2">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-white/5 text-[11px] font-bold">
                  {index + 1}
                </span>
                <PlayerName player={player} />
              </span>
              {isHost && (
                <span className="flex shrink-0 items-center">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 rounded-lg"
                    aria-label="تعيين قائداً للفريق"
                    disabled={busy}
                    onClick={() => onCaptain(player.id)}
                  >
                    <Crown
                      className={cn("h-3.5 w-3.5", player.isCaptain ? "text-amber-300" : "text-muted-foreground/60")}
                    />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 rounded-lg"
                    aria-label="نقل إلى الفريق الآخر"
                    disabled={busy || otherFull}
                    onClick={() => onMove(player.id, team === "A" ? "B" : "A")}
                  >
                    <ArrowLeftRight className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 rounded-lg"
                    aria-label="إخراج من الفريق"
                    disabled={busy}
                    onClick={() => onMove(player.id, "none")}
                  >
                    <UserMinus className="h-3.5 w-3.5" />
                  </Button>
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}