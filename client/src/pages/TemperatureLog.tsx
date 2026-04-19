import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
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
  status: string;
}

interface BatchData {
  batch: Batch;
  temperatureLogs: TemperatureLogEntry[];
}

async function fetchAllBatches(): Promise<{ batch: Batch; temperatureLogs: TemperatureLogEntry[] }[]> {
  const res = await fetch("/api/batches");
  if (!res.ok) throw new Error("Failed to load batches");
  return res.json();
}

async function addTemperature(batchId: string, temperature: number): Promise<{ log: TemperatureLogEntry; batch: Batch }> {
  const res = await fetch(`/api/batch/${encodeURIComponent(batchId)}/temperature`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ temperature }),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || "Failed to add temperature");
  return json;
}

export const TemperatureLog = (): JSX.Element => {
  const queryClient = useQueryClient();
  const [selectedBatch, setSelectedBatch] = useState("");
  const [temperature, setTemperature] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const { data: batches, isLoading } = useQuery({
    queryKey: ["batches"],
    queryFn: fetchAllBatches,
  });

  const selected = batches?.find((b) => b.batch.id === selectedBatch);

  const mutation = useMutation({
    mutationFn: ({ batchId, temperature }: { batchId: string; temperature: number }) =>
      addTemperature(batchId, temperature),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["batches"] });
      queryClient.invalidateQueries({ queryKey: ["batch", selectedBatch] });
      setTemperature("");
      setSuccessMsg(`Recorded ${data.log.temperature}°C — Status: ${data.batch.status}`);
      setTimeout(() => setSuccessMsg(""), 4000);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const temp = parseFloat(temperature);
    if (!selectedBatch || isNaN(temp)) return;
    mutation.mutate({ batchId: selectedBatch, temperature: temp });
  };

  const inputClass = "w-full px-5 py-4 bg-[#e6e8ee] rounded [font-family:'Manrope',Helvetica] text-[#191c20] text-base outline-none focus:ring-2 focus:ring-[#00497d]/30";
  const labelClass = "opacity-70 [font-family:'Inter',Helvetica] font-normal text-[#4a607c] text-[10px] tracking-[1.00px] leading-[15px]";

  return (
    <div className="flex flex-row items-start min-h-screen w-full bg-[#f8f9ff]">
      <NavigationSidebarSection active="TEMPERATURE LOG" />
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="flex w-full h-20 items-center px-8 bg-[#f8f9ffe6] border-b border-[#c1c7d226] shadow-[0px_1px_2px_#191c200d] sticky top-0 z-10">
          <span className="[font-family:'Manrope',Helvetica] font-extrabold text-[#191c20] text-lg tracking-[-0.90px]">PRISTINE LEDGER</span>
        </header>
        <main className="flex flex-col gap-8 p-12 max-w-2xl mx-auto w-full">
          <div className="flex flex-col gap-2">
            <span className="[font-family:'Inter',Helvetica] font-normal text-[#4a607c] text-xs tracking-[2.40px]">SENSOR INPUT</span>
            <h1 className="[font-family:'Manrope',Helvetica] font-normal text-[#191c20] text-5xl tracking-[-2.40px] leading-[48px]">Temperature Log</h1>
          </div>

          <Card className="bg-white border-0 shadow-none">
            <CardContent className="p-8">
              <form onSubmit={handleSubmit} className="flex flex-col gap-6">
                <div className="flex flex-col gap-2">
                  <label className={labelClass}>SELECT BATCH</label>
                  {isLoading ? (
                    <div className="px-5 py-4 bg-[#e6e8ee] rounded text-[#4a607c] [font-family:'Inter',Helvetica] text-sm animate-pulse">Loading batches...</div>
                  ) : (
                    <select
                      className={inputClass}
                      value={selectedBatch}
                      onChange={(e) => setSelectedBatch(e.target.value)}
                      required
                    >
                      <option value="">Choose a batch...</option>
                      {(batches ?? []).map(({ batch }) => (
                        <option key={batch.id} value={batch.id}>
                          {batch.id} — {batch.status}
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                {selected && (
                  <div className="flex items-center gap-3 px-4 py-3 bg-[#f2f3fa] rounded">
                    <span className="[font-family:'Inter',Helvetica] text-[#4a607c] text-xs">Current status:</span>
                    <Badge className={`border-0 text-xs tracking-[1px] rounded-xl ${selected.batch.status === "Compliant" ? "bg-[#c8e6c9] text-[#1b5e20] hover:bg-[#c8e6c9]" : "bg-[#ffdad6] text-[#93000a] hover:bg-[#ffdad6]"}`}>
                      {selected.batch.status.toUpperCase()}
                    </Badge>
                    <span className="[font-family:'Inter',Helvetica] text-[#4a607c] text-xs ml-auto">{selected.temperatureLogs.length} readings</span>
                  </div>
                )}

                <div className="flex flex-col gap-2">
                  <label className={labelClass}>TEMPERATURE READING (°C)</label>
                  <input
                    type="number"
                    step="0.1"
                    className={inputClass}
                    placeholder="e.g. 4.2"
                    value={temperature}
                    onChange={(e) => setTemperature(e.target.value)}
                    required
                  />
                  {temperature && (
                    <span className={`[font-family:'Inter',Helvetica] text-xs ${parseFloat(temperature) > 6 ? "text-[#ba1a1a]" : "text-[#2e7d32]"}`}>
                      {parseFloat(temperature) > 6
                        ? "⚠ Exceeds 6°C threshold — will mark batch as Non-Compliant permanently"
                        : "✓ Within safe range"}
                    </span>
                  )}
                </div>

                {mutation.isError && (
                  <div className="bg-[#ffdad6] text-[#93000a] px-4 py-3 rounded [font-family:'Inter',Helvetica] text-sm">
                    {(mutation.error as Error).message}
                  </div>
                )}

                {successMsg && (
                  <div className="bg-[#c8e6c9] text-[#1b5e20] px-4 py-3 rounded [font-family:'Inter',Helvetica] text-sm">
                    ✓ {successMsg}
                  </div>
                )}

                <Button
                  type="submit"
                  disabled={mutation.isPending || !selectedBatch}
                  className="w-full py-4 h-auto bg-[#00497d] hover:bg-[#003d6b] text-white [font-family:'Manrope',Helvetica] text-base rounded-lg"
                >
                  {mutation.isPending ? "Recording..." : "RECORD TEMPERATURE"}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Recent log for selected batch */}
          {selected && selected.temperatureLogs.length > 0 && (
            <div className="flex flex-col gap-3">
              <span className="[font-family:'Inter',Helvetica] text-[#4a607c] text-sm tracking-[1.40px]">RECENT READINGS</span>
              <Card className="bg-white border-0 shadow-none overflow-hidden">
                <CardContent className="p-0">
                  {[...selected.temperatureLogs].reverse().slice(0, 8).map((log) => (
                    <div key={log.id} className="flex items-center justify-between px-6 py-4 border-b border-[#eceef4] last:border-0">
                      <div className="flex flex-col">
                        <span className={`[font-family:'Manrope',Helvetica] text-lg ${log.compliant ? "text-[#00497d]" : "text-[#ba1a1a]"}`}>{log.temperature}°C</span>
                        <span className="[font-family:'Inter',Helvetica] text-[#4a607c] text-xs">{new Date(log.recordedAt).toLocaleString()}</span>
                      </div>
                      <Badge className={`border-0 text-[10px] tracking-[1px] rounded-xl ${log.compliant ? "bg-[#c8e6c9] text-[#1b5e20] hover:bg-[#c8e6c9]" : "bg-[#ffdad6] text-[#93000a] hover:bg-[#ffdad6]"}`}>
                        {log.compliant ? "COMPLIANT" : "NON-COMPLIANT"}
                      </Badge>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
