import { useState } from "react";
import { useLocation } from "wouter";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { NavigationSidebarSection } from "./sections/NavigationSidebarSection";

async function createBatch(data: {
  id: string;
  productionDate: string;
  expirationDate: string;
  initialTemperature: number;
}) {
  const res = await fetch("/api/batch", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || "Failed to create batch");
  return json;
}

export const CreateBatch = (): JSX.Element => {
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();

  const [form, setForm] = useState({
    id: "",
    productionDate: "",
    expirationDate: "",
    initialTemperature: "",
  });

  const mutation = useMutation({
    mutationFn: createBatch,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["batches"] });
      navigate(`/track-trace?id=${encodeURIComponent(data.id)}`);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const temp = parseFloat(form.initialTemperature);
    if (!form.id || !form.productionDate || !form.expirationDate || isNaN(temp)) return;
    mutation.mutate({ ...form, initialTemperature: temp });
  };

  const inputClass = "w-full px-5 py-4 bg-[#e6e8ee] rounded [font-family:'Manrope',Helvetica] text-[#191c20] text-base outline-none focus:ring-2 focus:ring-[#00497d]/30";
  const labelClass = "opacity-70 [font-family:'Inter',Helvetica] font-normal text-[#4a607c] text-[10px] tracking-[1.00px] leading-[15px]";

  return (
    <div className="flex flex-row items-start min-h-screen w-full bg-[#f8f9ff]">
      <NavigationSidebarSection active="CREATE BATCH" />
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="flex w-full h-20 items-center px-8 bg-[#f8f9ffe6] border-b border-[#c1c7d226] shadow-[0px_1px_2px_#191c200d] sticky top-0 z-10">
          <span className="[font-family:'Manrope',Helvetica] font-extrabold text-[#191c20] text-lg tracking-[-0.90px]">PRISTINE LEDGER</span>
        </header>
        <main className="flex flex-col gap-8 p-12 max-w-2xl mx-auto w-full">
          <div className="flex flex-col gap-2">
            <span className="[font-family:'Inter',Helvetica] font-normal text-[#4a607c] text-xs tracking-[2.40px]">BATCH MANAGEMENT</span>
            <h1 className="[font-family:'Manrope',Helvetica] font-normal text-[#191c20] text-5xl tracking-[-2.40px] leading-[48px]">Create Batch</h1>
          </div>

          <Card className="bg-white border-0 shadow-none">
            <CardContent className="p-8">
              <form onSubmit={handleSubmit} className="flex flex-col gap-6">
                <div className="flex flex-col gap-2">
                  <label className={labelClass}>BATCH IDENTIFIER</label>
                  <input
                    className={inputClass}
                    placeholder="e.g. BCH-12345-AB"
                    value={form.id}
                    onChange={(e) => setForm({ ...form, id: e.target.value })}
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-2">
                    <label className={labelClass}>PRODUCTION DATE</label>
                    <input
                      type="date"
                      className={inputClass}
                      value={form.productionDate}
                      onChange={(e) => setForm({ ...form, productionDate: e.target.value })}
                      required
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className={labelClass}>EXPIRATION DATE</label>
                    <input
                      type="date"
                      className={inputClass}
                      value={form.expirationDate}
                      onChange={(e) => setForm({ ...form, expirationDate: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <label className={labelClass}>INITIAL TEMPERATURE (°C)</label>
                  <input
                    type="number"
                    step="0.1"
                    className={inputClass}
                    placeholder="e.g. 3.5"
                    value={form.initialTemperature}
                    onChange={(e) => setForm({ ...form, initialTemperature: e.target.value })}
                    required
                  />
                  <span className="[font-family:'Inter',Helvetica] text-[#4a607c] text-xs">
                    Threshold: ≤ 6°C for compliant status
                  </span>
                </div>

                {mutation.isError && (
                  <div className="bg-[#ffdad6] text-[#93000a] px-4 py-3 rounded [font-family:'Inter',Helvetica] text-sm">
                    {(mutation.error as Error).message}
                  </div>
                )}

                <Button
                  type="submit"
                  disabled={mutation.isPending}
                  className="w-full py-4 h-auto bg-[#00497d] hover:bg-[#003d6b] text-white [font-family:'Manrope',Helvetica] text-base rounded-lg"
                >
                  {mutation.isPending ? "Creating..." : "CREATE BATCH"}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Info block */}
          <div className="bg-[#191c20] rounded-xl p-6 flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-[#4caf50] rounded-full" />
              <span className="[font-family:'Inter',Helvetica] text-[#4a607c] text-[10px] tracking-[1.40px]">BLOCKCHAIN IMMUTABILITY</span>
            </div>
            <span className="[font-family:'Inter',Helvetica] text-[#888] text-xs leading-5">
              Every batch and temperature reading is hashed using SHA-256 and chained to the previous block. Once recorded, data cannot be altered — ensuring full traceability.
            </span>
          </div>
        </main>
      </div>
    </div>
  );
};
