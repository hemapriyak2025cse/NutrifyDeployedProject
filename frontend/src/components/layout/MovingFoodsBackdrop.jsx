import NatureBackdrop from './NatureBackdrop'

const MOVING_FOODS_ROW_1 = [
  {
    name: 'Avocado Salad Bowl',
    kcal: '320 kcal',
    img: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=500&q=80'
  },
  {
    name: 'Grilled Salmon',
    kcal: '350 kcal',
    img: 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=500&q=80'
  },
  {
    name: 'Quinoa Power Bowl',
    kcal: '360 kcal',
    img: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=500&q=80'
  },
  {
    name: 'Berry Oatmeal',
    kcal: '280 kcal',
    img: 'https://images.unsplash.com/photo-1517673132405-a56a62b18caf?auto=format&fit=crop&w=500&q=80'
  },
  {
    name: 'Green Smoothie',
    kcal: '180 kcal',
    img: 'https://images.unsplash.com/photo-1610970881699-44a5587cabec?auto=format&fit=crop&w=500&q=80'
  },
  {
    name: 'Fresh Fruit Medley',
    kcal: '145 kcal',
    img: 'https://images.unsplash.com/photo-1490474418585-ba9bad8fd0ea?auto=format&fit=crop&w=500&q=80'
  }
]

const MOVING_FOODS_ROW_2 = [
  {
    name: 'Mediterranean Greens',
    kcal: '245 kcal',
    img: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=500&q=80'
  },
  {
    name: 'Protein Buddha Bowl',
    kcal: '420 kcal',
    img: 'https://images.unsplash.com/photo-1543339308-43e59d6b73a6?auto=format&fit=crop&w=500&q=80'
  },
  {
    name: 'Avocado Toast',
    kcal: '260 kcal',
    img: 'https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=500&q=80'
  },
  {
    name: 'Herb Roasted Chicken',
    kcal: '310 kcal',
    img: 'https://images.unsplash.com/photo-1532550907401-a500c9a57435?auto=format&fit=crop&w=500&q=80'
  },
  {
    name: 'Chia Yogurt Parfait',
    kcal: '215 kcal',
    img: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=500&q=80'
  },
  {
    name: 'Steamed Broccoli & Rice',
    kcal: '230 kcal',
    img: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=500&q=80'
  }
]

const MOVING_FOODS_ROW_3 = [
  ...MOVING_FOODS_ROW_1.slice(2),
  ...MOVING_FOODS_ROW_2.slice(0, 4)
]

function FoodMarqueeRow({ items, direction = 'left', tiltClass = '-rotate-2', extraClass = '' }) {
  const animClass = direction === 'right' ? 'animate-marquee-right' : 'animate-marquee-left'
  return (
    <div className={`${animClass} gap-5 ${tiltClass} ${extraClass}`}>
      {[...items, ...items].map((item, idx) => (
        <div
          key={`${item.name}-${idx}`}
          className="w-56 shrink-0 rounded-3xl glass-card p-2.5 flex items-center gap-3 shadow-2xl"
        >
          <img
            src={item.img}
            alt=""
            loading="lazy"
            decoding="async"
            className="w-16 h-16 rounded-2xl object-cover shrink-0 border border-white/15"
          />
          <div className="min-w-0">
            <p className="text-xs font-bold text-white truncate">{item.name}</p>
            <p className="text-[11px] font-semibold text-[#4ade80] mt-0.5">{item.kcal}</p>
          </div>
        </div>
      ))}
    </div>
  )
}

export default function MovingFoodsBackdrop({ opacityClass = 'opacity-65' }) {
  return (
    <>
      <NatureBackdrop />
      <div
        aria-hidden="true"
        className={`fixed inset-0 -z-[5] pointer-events-none select-none overflow-hidden flex flex-col justify-between py-5 gap-6 ${opacityClass}`}
      >
        <FoodMarqueeRow items={MOVING_FOODS_ROW_1} direction="left" tiltClass="-rotate-1" />
        <FoodMarqueeRow items={MOVING_FOODS_ROW_2} direction="right" tiltClass="rotate-1" />
        <FoodMarqueeRow items={MOVING_FOODS_ROW_3} direction="left" tiltClass="-rotate-1" />
        <FoodMarqueeRow
          items={MOVING_FOODS_ROW_2}
          direction="right"
          tiltClass="rotate-1"
          extraClass="hidden sm:flex"
        />

        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 50%, rgba(6, 20, 12, 0.25) 0%, rgba(5, 16, 10, 0.55) 85%)'
          }}
        />
      </div>
    </>
  )
}
