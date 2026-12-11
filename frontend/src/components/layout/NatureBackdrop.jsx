const NATURE_BG_URL =
  'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1920&q=80'

const FOREST_FALLBACK_URL =
  'https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=1920&q=80'

export default function NatureBackdrop() {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none select-none bg-[#06150c]">
      {/* Lush green valley, mountains, and forest background */}
      <img
        src={NATURE_BG_URL}
        alt=""
        className="w-full h-full object-cover object-center scale-105 opacity-75"
        onError={(e) => {
          if (e.currentTarget.src !== FOREST_FALLBACK_URL) {
            e.currentTarget.src = FOREST_FALLBACK_URL
          }
        }}
      />

      {/* Warm sunlight top-left glow + deep forest emerald contrast overlay */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 18% 12%, rgba(163, 230, 53, 0.22) 0%, rgba(16, 65, 34, 0.45) 38%, rgba(5, 19, 11, 0.84) 100%)'
        }}
      />

      {/* Subtle bottom depth vignette for glass card legibility */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(5, 18, 10, 0.42) 0%, rgba(6, 22, 13, 0.32) 45%, rgba(4, 14, 8, 0.78) 100%)'
        }}
      />

      {/* Soft glowing drifting emerald orbs */}
      <div className="absolute -top-28 left-1/4 w-[32rem] h-[32rem] rounded-full bg-emerald-400/14 blur-3xl animate-float-orb" />
      <div className="absolute bottom-0 right-1/5 w-[28rem] h-[28rem] rounded-full bg-lime-400/12 blur-3xl animate-float-orb-reverse" />
    </div>
  )
}
