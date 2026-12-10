export default function LoadingScreen({ label = 'Loading Nutrify...' }) {
  return (
    <div className="min-h-screen bg-[#06100a] flex flex-col items-center justify-center gap-4 text-emerald-100">
      <div className="relative w-12 h-12">
        <div className="absolute inset-0 rounded-full border-2 border-emerald-500/20" />
        <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-emerald-400 animate-spin" />
      </div>
      <p className="text-sm font-medium tracking-wide text-emerald-200/80">{label}</p>
    </div>
  )
}
