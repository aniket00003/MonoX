import { Bell, Search, ChevronDown } from "lucide-react";
import { motion } from "framer-motion";

export default function Navbar({
  env,
  onEnvChange,
  clock,
  notificationsCount = 0,
  onSearch
}) {
  return (
    <div className="sticky top-0 z-20 border-b border-white/10 bg-black/20 backdrop-blur-xl">
      <div className="flex items-center justify-between gap-3 px-5 py-3">
        <div className="flex items-center gap-3">
          <button className="glass flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-white/80 hover:text-white">
            <span className="text-xs text-white/60">Env</span>
            <select
              value={env}
              onChange={(e) => onEnvChange(e.target.value)}
              className="bg-transparent text-sm outline-none"
            >
              <option className="bg-[#0b1020]" value="Prod">
                Prod
              </option>
              <option className="bg-[#0b1020]" value="Staging">
                Staging
              </option>
              <option className="bg-[#0b1020]" value="Dev">
                Dev
              </option>
            </select>
            <ChevronDown className="h-4 w-4 text-white/50" />
          </button>

          <div className="glass hidden items-center gap-2 rounded-xl px-3 py-2 sm:flex">
            <Search className="h-4 w-4 text-white/50" />
            <input
              placeholder="Search traces, services, endpoints…"
              onChange={(e) => onSearch?.(e.target.value)}
              className="w-[340px] bg-transparent text-sm text-white/80 placeholder:text-white/40 outline-none"
            />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-2 rounded-xl bg-emerald-500/10 px-3 py-2 ring-1 ring-emerald-500/25 md:flex">
            <motion.span
              className="h-2.5 w-2.5 rounded-full bg-emerald-400"
              animate={{ opacity: [0.4, 1, 0.4], scale: [0.95, 1.2, 0.95] }}
              transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut" }}
              style={{
                boxShadow: "0 0 18px rgba(52,211,153,0.65)"
              }}
            />
            <span className="text-xs font-semibold tracking-wide text-emerald-200">
              LIVE
            </span>
          </div>

          <div className="text-xs text-white/60">{clock}</div>

          <button className="glass relative grid h-10 w-10 place-items-center rounded-xl text-white/70 hover:text-white">
            <Bell className="h-4 w-4" />
            {notificationsCount > 0 ? (
              <span className="absolute -right-1 -top-1 grid h-5 min-w-[20px] place-items-center rounded-full bg-rose-500 px-1 text-[10px] font-semibold text-white">
                {notificationsCount}
              </span>
            ) : null}
          </button>
        </div>
      </div>
    </div>
  );
}

