import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { NavigationSidebarSection } from "./sections/NavigationSidebarSection";

interface TemperatureLogEntry {
  id: string;
  temperature: number;
  recordedAt: string;
  compliant: boolean;
  blockIndex: number;
}

interface Batch {
  id: string;
  productionDate: string;
  expirationDate: string;
  status: string;
  createdAt: string;
}

async function fetchAllBatches(): Promise<{ batch: Batch; temperatureLogs: TemperatureLogEntry[] }[]> {
  const res = await fetch("/api/batches");
  if (!res.ok) throw new Error("Failed to load batches");
  return res.json();
}

export const Compliance = (): JSX.Element => {
  const { data, isLoading } = useQuery({
    queryKey: ["batches"],
    queryFn: fetchAllBatches,
  });

  const batches = data ?? [];
  const nonCompliant = batches.filter((b) => b.batch.status === "Non-Compliant");
  const compliant = batches.filter((b) => b.batch.status === "Compliant");
  const complianceRate = batches.length ? Math.round((compliant.length / batches.length) * 100) : 100;

  return (
    <div className="flex flex-row items-start min-h-screen w-full bg-[#f8f9ff]">
      <NavigationSidebarSection active="COMPLIANCE" />
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="flex w-full h-20 items-center px-8 bg-[#f8f9ffe6] border-b border-[#c1c7d226] shadow-[0px_1px_2px_#191c200d] sticky top-0 z-10">
          <span className="[font-family:'Manrope',Helvetica] font-extrabold text-[#191c20] text-lg tracking-[-0.90px]">PRISTINE LEDGER</span>
        </header>
        <main className="flex flex-col gap-8 p-12 max-w-screen-xl mx-auto w-full">
          <div className="flex flex-col gap-2">
            <span className="[font-family:'Inter',Helvetica] font-normal text-[#4a607c] text-xs tracking-[2.40px]">REGULATORY OVERSIGHT</span>
            <h1 className="[font-family:'Manrope',Helvetica] font-normal text-[#191c20] text-5xl tracking-[-2.40px] leading-[48px]">Compliance</h1>
          </div>

          {/* Summary bar */}
          <div className="grid grid-cols-4 gap-4">
            <Card className="bg-white border-0 shadow-none">
              <CardContent className="p-8 flex flex-col gap-2">
                <span className="[font-family:'Inter',Helvetica] text-[#4a607c] text-[10px] tracking-[1px]">COMPLIANCE RATE</span>
                <span className="[font-family:'Manrope',Helvetica] text-[#00497d] text-4xl">{complianceRate}%</span>
              </CardContent>
            </Card>
            <Card className="bg-white border-0 shadow-none">
              <CardContent className="p-8 flex flex-col gap-2">
                <span className="[font-family:'Inter',Helvetica] text-[#4a607c] text-[10px] tracking-[1px]">TOTAL BATCHES</span>
                <span className="[font-family:'Manrope',Helvetica] text-[#191c20] text-4xl">{batches.length}</span>
              </CardContent>
            </Card>
            <Card className="bg-[#c8e6c9] border-0 shadow-none">
              <CardContent className="p-8 flex flex-col gap-2">
                <span className="[font-family:'Inter',Helvetica] text-[#1b5e20] text-[10px] tracking-[1px]">COMPLIANT</span>
                <span className="[font-family:'Manrope',Helvetica] text-[#1b5e20] text-4xl">{compliant.length}</span>
              </CardContent>
            </Card>
            <Card className="bg-[#ffdad6] border-0 shadow-none">
              <CardContent className="p-8 flex flex-col gap-2">
                <span className="[font-family:'Inter',Helvetica] text-[#93000a] text-[10px] tracking-[1px]">BREACHES</span>
                <span className="[font-family:'Manrope',Helvetica] text-[#93000a] text-4xl">{nonCompliant.length}</span>
              </CardContent>
            </Card>
          </div>

          {/* Progress bar */}
          <div className="flex flex-col gap-2">
            <div className="flex justify-between">
              <span className="[font-family:'Inter',Helvetica] text-[#4a607c] text-xs">Compliance rate</span>
              <span className="[font-family:'Manrope',Helvetica] text-[#00497d] text-xs">{complianceRate}%</span>
            </div>
            <div className="w-full h-2 bg-[#e6e8ee] rounded-full overflow-hidden">
              <div className="h-full bg-[#00497d] rounded-full transition-all" style={{ width: `${complianceRate}%` }} />
            </div>
          </div>

          {/* Non-compliant batches */}
          {nonCompliant.length > 0 && (
            <div className="flex flex-col gap-3">
              <span className="[font-family:'Inter',Helvetica] text-[#93000a] text-sm tracking-[1.40px]">INTEGRITY BREACHES</span>
              {nonCompliant.map(({ batch, temperatureLogs }) => {
                const breaches = temperatureLogs.filter((l) => !l.compliant);
                const maxTemp = Math.max(...temperatureLogs.map((l) => l.temperature));
                return (
                  <Link key={batch.id} href={`/track-trace?id=${encodeURIComponent(batch.id)}`}>
                    <Card className="bg-white border-l-4 border-l-[#ba1a1a] border-0 shadow-none hover:shadow-md transition-shadow cursor-pointer">
                      <CardContent className="flex items-center justify-between p-6">
                        <div className="flex flex-col gap-1">
                          <span className="[font-family:'Manrope',Helvetica] font-extrabold text-[#191c20] text-lg">{batch.id}</span>
                          <span className="[font-family:'Inter',Helvetica] text-[#4a607c] text-xs">
                            {breaches.length} breach{breaches.length !== 1 ? "es" : ""} · Max recorded: {maxTemp}°C · Expires: {new Date(batch.expirationDate).toLocaleDateString()}
                          </span>
                        </div>
                        <Badge className="bg-[#ffdad6] text-[#93000a] hover:bg-[#ffdad6] border-0 text-xs tracking-[1px] rounded-xl px-4 py-1">
                          NON-COMPLIANT
                        </Badge>
                      </CardContent>
                    </Card>
                  </Link>
                );
              })}
            </div>
          )}

          {/* Compliant batches */}
          <div className="flex flex-col gap-3">
            <span className="[font-family:'Inter',Helvetica] text-[#4a607c] text-sm tracking-[1.40px]">COMPLIANT BATCHES</span>
            {isLoading && (
              <div className="py-8 text-center text-[#4a607c] [font-family:'Manrope',Helvetica] animate-pulse">Loading...</div>
            )}
            {!isLoading && compliant.length === 0 && (
              <div className="py-8 text-center text-[#4a607c] [font-family:'Inter',Helvetica]">No compliant batches yet.</div>
            )}
            {compliant.map(({ batch, temperatureLogs }) => {
              const mean = temperatureLogs.length
                ? (temperatureLogs.reduce((s, l) => s + l.temperature, 0) / temperatureLogs.length).toFixed(1)
                : "—";
              return (
                <Link key={batch.id} href={`/track-trace?id=${encodeURIComponent(batch.id)}`}>
                  <Card className="bg-white border-0 shadow-none hover:shadow-md transition-shadow cursor-pointer">
                    <CardContent className="flex items-center justify-between p-6">
                      <div className="flex flex-col gap-1">
                        <span className="[font-family:'Manrope',Helvetica] font-extrabold text-[#191c20] text-lg">{batch.id}</span>
                        <span className="[font-family:'Inter',Helvetica] text-[#4a607c] text-xs">
                          Mean temp: {mean !== "—" ? `${mean}°C` : "—"} · {temperatureLogs.length} readings
                        </span>
                      </div>
                      <Badge className="bg-[#c8e6c9] text-[#1b5e20] hover:bg-[#c8e6c9] border-0 text-xs tracking-[1px] rounded-xl px-4 py-1">
                        COMPLIANT
                      </Badge>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        </main>
      </div>
    </div>
  );
};
