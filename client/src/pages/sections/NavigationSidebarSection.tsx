import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";

interface Props {
  active?: string;
}

const navItems = [
  { label: "DASHBOARD", icon: "/figmaAssets/container-5.svg", href: "/dashboard" },
  { label: "CREATE BATCH", icon: "/figmaAssets/container-7.svg", href: "/create-batch" },
  { label: "TEMPERATURE LOG", icon: "/figmaAssets/container-9.svg", href: "/temperature-log" },
  { label: "TRACK TRACE", icon: "/figmaAssets/container-6.svg", href: "/track-trace" },
  { label: "COMPLIANCE", icon: "/figmaAssets/container-4.svg", href: "/compliance" },
];

const bottomItems = [
  { label: "SUPPORT", icon: "/figmaAssets/container.svg" },
  { label: "SIGN OUT", icon: "/figmaAssets/container-8.svg" },
];

export const NavigationSidebarSection = ({ active }: Props): JSX.Element => {
  const [location] = useLocation();

  const checkActive = (item: typeof navItems[0]) => {
    if (active) return active === item.label;
    if (item.href === "/dashboard") return location === "/" || location === "/dashboard";
    return location.startsWith(item.href);
  };

  return (
    <nav className="flex flex-col w-72 min-h-screen items-start p-6 bg-[#f2f3fa] border-r border-[#c1c7d226] flex-shrink-0">
      {/* Logo */}
      <div className="pt-0 pb-10 px-4 flex-shrink-0 flex flex-col items-start self-stretch w-full">
        <Link href="/">
          <div className="flex items-center gap-3 self-stretch w-full cursor-pointer">
            <img className="w-[39.52px] h-10 flex-shrink-0" alt="Background" src="/figmaAssets/background.svg" />
            <div className="inline-flex flex-col items-start">
              <span className="[font-family:'Manrope',Helvetica] font-extrabold text-[#00497d] text-xl tracking-[0] leading-[25px] whitespace-nowrap">
                ColdChain Pro
              </span>
              <span className="[font-family:'Inter',Helvetica] font-normal text-[#4a607c] text-[11px] tracking-[1.65px] leading-[16.5px]">
                DAIRY LOGISTICS<br />UNIT
              </span>
            </div>
          </div>
        </Link>
      </div>

      {/* Main nav items */}
      <div className="flex flex-col items-start justify-start pt-1 pb-0 px-0 flex-1 self-stretch w-full">
        <div className="flex flex-col items-start gap-1 flex-1 self-stretch w-full">
          {navItems.map((item) => {
            const isActive = checkActive(item);
            return (
              <Link key={item.label} href={item.href} className="self-stretch w-full">
                <button
                  className={`flex items-center gap-4 px-4 py-3 self-stretch w-full text-left transition-colors ${
                    isActive ? "bg-white rounded shadow-[0px_1px_2px_#0000000d]" : "bg-transparent hover:bg-white/50 rounded"
                  }`}
                >
                  <img className="flex-shrink-0" alt={item.label} src={item.icon} />
                  <span className={`[font-family:'Inter',Helvetica] font-normal text-[13px] tracking-[0.32px] leading-[19.5px] whitespace-nowrap ${isActive ? "text-[#0061a4]" : "text-[#4a607c]"}`}>
                    {item.label}
                  </span>
                </button>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Bottom section */}
      <div className="flex-shrink-0 flex flex-col items-start self-stretch w-full pt-1 pb-0 px-0">
        <div className="flex flex-col items-start gap-1 pt-6 pb-0 px-0 self-stretch w-full border-t border-[#c1c7d24c]">
          <Button className="flex items-center justify-center w-full py-3 bg-[#00497d] hover:bg-[#003d6b] rounded-lg h-auto">
            <span className="[font-family:'Manrope',Helvetica] font-normal text-white text-base text-center tracking-[0] leading-6 whitespace-nowrap">
              Export Report
            </span>
          </Button>
          {bottomItems.map((item, index) => (
            <button
              key={item.label}
              className={`flex items-center gap-4 px-4 py-3 self-stretch w-full text-left hover:bg-white/50 rounded transition-colors ${index === 0 ? "pt-9" : "py-3"}`}
            >
              <img className="flex-shrink-0" alt={item.label} src={item.icon} />
              <span className="[font-family:'Inter',Helvetica] font-normal text-[#4a607c] text-[13px] tracking-[0.32px] leading-[19.5px] whitespace-nowrap">
                {item.label}
              </span>
            </button>
          ))}
        </div>
      </div>
    </nav>
  );
};
