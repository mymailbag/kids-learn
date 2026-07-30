"use client";

const EMOJIS = ["😀", "😂", "👍", "👏", "❤️", "🎉", "🤔", "🙌", "⭐", "✅", "📚", "✏️"];

export function ChatEmojiBar({ onPick }: { onPick: (emoji: string) => void }) {
  return (
    <div className="mt-2 flex flex-wrap gap-1">
      {EMOJIS.map((e) => (
        <button
          key={e}
          type="button"
          className="rounded-lg px-1.5 py-0.5 text-lg hover:bg-white/80"
          onClick={() => onPick(e)}
          aria-label={`Insert ${e}`}
        >
          {e}
        </button>
      ))}
    </div>
  );
}
