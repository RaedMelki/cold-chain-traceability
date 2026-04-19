import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { NavigationSidebarSection } from "./sections/NavigationSidebarSection";

interface TemperatureLog {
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

interface BatchData {
  batch: Batch;
  temperatureLogs: TemperatureLog[];
}

async function fetchAllBatches(): Promise<BatchData[]> {
  const res = await fetch("/api/batches");
  if (!res.ok) throw new Error("Failed to load batches");
  return res.json();
}

export const Dashboard = (): JSX.Element => {
  const { data, isLoading, isError } = useQuery<BatchData[]>({
    queryKey: ["batches"],
    queryFn: fetchAllBatches,
  });

  const batches = data ?? [];
  const compliant = batches.filter((b) => b.batch.status === "Compliant").length;
  const nonCompliant = batches.filter((b) => b.batch.status === "Non-Compliant").length;

  return (
    <div className="flex flex-row items-start min-h-screen w-full bg-[#f8f9ff]">
      <NavigationSidebarSection active="DASHBOARD" />
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="flex w-full h-20 items-center px-8 bg-[#f8f9ffe6] border-b border-[#c1c7d226] shadow-[0px_1px_2px_#191c200d] sticky top-0 z-10">
          <span className="[font-family:'Manrope',Helvetica] font-extrabold text-[#191c20] text-lg tracking-[-0.90px]">PRISTINE LEDGER</span>
        </header>
        <main className="flex flex-col gap-8 p-12 max-w-screen-xl mx-auto w-full">
          <div className="flex flex-col gap-2">
            <span className="[font-family:'Inter',Helvetica] font-normal text-[#4a607c] text-xs tracking-[2.40px]">OVERVIEW</span>
            <h1 className="[font-family:'Manrope',Helvetica] font-normal text-[#191c20] text-5xl tracking-[-2.40px] leading-[48px]">Dashboard</h1>
          </div>

          {/* Summary cards */}
          <div className="grid grid-cols-3 gap-4 w-full">
            <Card className="bg-white border-0 shadow-none">
              <CardContent className="p-8 flex flex-col gap-2">
                <span className="[font-family:'Inter',Helvetica] text-[#4a607c] text-[10px] tracking-[1px]">TOTAL BATCHES</span>
                <span className="[font-family:'Manrope',Helvetica] text-[#191c20] text-4xl">{batches.length}</span>
              </CardContent>
            </Card>
            <Card className="bg-[#c8e6c9] border-0 shadow-none">
              <CardContent className="p-8 flex flex-col gap-2">
                <span className="[font-family:'Inter',Helvetica] text-[#1b5e20] text-[10px] tracking-[1px]">COMPLIANT</span>
                <span className="[font-family:'Manrope',Helvetica] text-[#1b5e20] text-4xl">{compliant}</span>
              </CardContent>
            </Card>
            <Card className="bg-[#ffdad6] border-0 shadow-none">
              <CardContent className="p-8 flex flex-col gap-2">
                <span className="[font-family:'Inter',Helvetica] text-[#93000a] text-[10px] tracking-[1px]">NON-COMPLIANT</span>
                <span className="[font-family:'Manrope',Helvetica] text-[#93000a] text-4xl">{nonCompliant}</span>
              </CardContent>
            </Card>
          </div>

          {/* Batch list */}
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <span className="[font-family:'Inter',Helvetica] text-[#4a607c] text-sm tracking-[1.40px]">ALL BATCHES</span>
              <Link href="/create-batch">
                <button className="px-4 py-2 bg-[#00497d] hover:bg-[#003d6b] text-white text-xs [font-family:'Inter',Helvetica] tracking-[1px] rounded transition-colors">
                  + CREATE BATCH
                </button>
              </Link>
            </div>

            {isLoading && (
              <div className="py-16 text-center text-[#4a607c] [font-family:'Manrope',Helvetica] animate-pulse">Loading batches...</div>
            )}
            {isError && (
              <div className="py-16 text-center text-[#93000a] [font-family:'Inter',Helvetica]">Failed to load batches.</div>
            )}

            {!isLoading && !isError && batches.length === 0 && (
              <div className="py-16 text-center text-[#4a607c] [font-family:'Manrope',Helvetica]">
                No batches yet.{" "}
                <Link href="/create-batch">
                  <span className="text-[#00497d] underline cursor-pointer">Create your first batch</span>
                </Link>
              </div>
            )}

            <div className="grid grid-cols-1 gap-3">
              {batches.map(({ batch, temperatureLogs }) => {
                const mean = temperatureLogs.length
                  ? (temperatureLogs.reduce((s, l) => s + l.temperature, 0) / temperatureLogs.length).toFixed(1)
                  : "—";
                const isCompliant = batch.status === "Compliant";
                return (
                  <Link key={batch.id} href={`/track-trace?id=${encodeURIComponent(batch.id)}`}>
                    <Card className="bg-white border-0 shadow-none hover:shadow-md transition-shadow cursor-pointer">
                      <CardContent className="flex items-center justify-between p-6">
                        <div className="flex flex-col gap-1">
                          <span className="[font-family:'Manrope',Helvetica] font-extrabold text-[#191c20] text-lg">{batch.id}</span>
                          <span className="[font-family:'Inter',Helvetica] text-[#4a607c] text-xs">
                            Produced: {new Date(batch.productionDate).toLocaleDateString()} · Expires: {new Date(batch.expirationDate).toLocaleDateString()}
                          </span>
                        </div>
                        <div className="flex items-center gap-6">
                          <div className="text-right">
                            <div className="[font-family:'Inter',Helvetica] text-[#4a607c] text-[10px] tracking-[1px]">MEAN TEMP</div>
                            <div className="[font-family:'Manrope',Helvetica] text-[#00497d] text-xl">{mean !== "—" ? `${mean}°C` : "—"}</div>
                          </div>
                          <div className="text-right">
                            <div className="[font-family:'Inter',Helvetica] text-[#4a607c] text-[10px] tracking-[1px]">READINGS</div>
                            <div className="[font-family:'Manrope',Helvetica] text-[#191c20] text-xl">{temperatureLogs.length}</div>
                          </div>
                          <Badge className={`border-0 [font-family:'Inter',Helvetica] text-xs tracking-[1px] px-4 py-1 rounded-xl ${isCompliant ? "bg-[#c8e6c9] text-[#1b5e20] hover:bg-[#c8e6c9]" : "bg-[#ffdad6] text-[#93000a] hover:bg-[#ffdad6]"}`}>
                            {batch.status.toUpperCase()}
                          </Badge>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                );
              })}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};
