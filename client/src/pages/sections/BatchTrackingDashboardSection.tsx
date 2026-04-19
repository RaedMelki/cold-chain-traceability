import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const navLinks = [
  { label: "Overview", active: true },
  { label: "Analytics", active: false },
  { label: "History", active: false },
];

interface TemperatureLog {
  id: string;
  batchId: string;
  temperature: number;
  recordedAt: string;
  compliant: boolean;
  blockHash: string | null;
  previousHash: string | null;
  blockIndex: number;
}

interface Batch {
  id: string;
  productionDate: string;
  expirationDate: string;
  status: string;
  createdAt: string;
  blockHash: string | null;
  previousHash: string | null;
  blockIndex: number;
}

interface BatchData {
  batch: Batch;
  temperatureLogs: TemperatureLog[];
}

async function fetchBatch(id: string): Promise<BatchData> {
  const res = await fetch(`/api/batch/${encodeURIComponent(id)}`);
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || "Batch not found");
  }
  return res.json();
}

function formatTime(dateStr: string) {
  const d = new Date(dateStr);
  return {
    time: d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: false }),
    day: isToday(d) ? "Today" : d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
  };
}

function isToday(d: Date) {
  const now = new Date();
  return d.getDate() === now.getDate() && d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
}

function calcMeanTemp(logs: TemperatureLog[]) {
  if (!logs.length) return null;
  const sum = logs.reduce((acc, l) => acc + l.temperature, 0);
  return (sum / logs.length).toFixed(1);
}

interface Props {
  initialBatchId?: string;
}

export const BatchTrackingDashboardSection = ({ initialBatchId = "" }: Props): JSX.Element => {
  const [inputValue, setInputValue] = useState(initialBatchId || "");
  const [searchId, setSearchId] = useState(initialBatchId);
  const [showRaw, setShowRaw] = useState(false);
  const [showAll, setShowAll] = useState(false);

  const { data, isLoading, isError, error } = useQuery<BatchData, Error>({
    queryKey: ["batch", searchId],
    queryFn: () => fetchBatch(searchId),
    enabled: !!searchId,
    retry: false,
  });

  const handleSearch = () => {
    const trimmed = inputValue.trim();
    if (trimmed) {
      setSearchId(trimmed);
      setShowAll(false);
      setShowRaw(false);
    }
  };

  const logs = data?.temperatureLogs ?? [];
  const displayedLogs = showAll ? logs : logs.slice(-5).reverse();
  const meanTemp = calcMeanTemp(logs);
  const isCompliant = data?.batch.status === "Compliant";

  return (
    <div className="relative self-stretch w-full flex flex-col min-h-screen">
      {/* Top Navigation Bar */}
      <header className="flex w-full h-20 items-center justify-between px-8 py-0 bg-[#f8f9ffe6] border-b border-[#c1c7d226] shadow-[0px_1px_2px_#191c200d] backdrop-blur-[6px] sticky top-0 z-10">
        <div className="inline-flex items-center gap-8">
          <span className="[font-family:'Manrope',Helvetica] font-extrabold text-[#191c20] text-lg tracking-[-0.90px] leading-7 whitespace-nowrap">
            PRISTINE LEDGER
          </span>
          <nav className="inline-flex items-center gap-6">
            {navLinks.map((link) => (
              <button
                key={link.label}
                className={`[font-family:'Manrope',Helvetica] font-normal text-base tracking-[-0.40px] leading-6 whitespace-nowrap ${
                  link.active ? "text-[#00497d]" : "text-[#4a607c]"
                }`}
              >
                {link.label}
              </button>
            ))}
          </nav>
        </div>
        <div className="inline-flex items-center gap-6">
          <div className="relative inline-flex flex-col items-start">
            <div className="flex w-48 items-center pt-2 pb-[9px] px-10 bg-[#e6e8ee] rounded-xl overflow-hidden">
              <span className="[font-family:'Manrope',Helvetica] font-normal text-gray-500 text-sm tracking-[-0.40px] leading-[normal]">
                Quick Search...
              </span>
            </div>
            <img className="absolute top-2.5 left-3.5 w-[15px] h-[15px]" alt="Icon" src="/figmaAssets/icon.svg" />
          </div>
          <img className="flex-[0_0_auto] mt-[-1.00px] mb-[-3.00px] mr-[-2.00px]" alt="Container" src="/figmaAssets/container-2.svg" />
        </div>
      </header>

      {/* Main Content */}
      <main className="flex flex-col w-full max-w-screen-xl items-start gap-10 pt-12 pb-[107px] px-12 mx-auto">
        {/* Page Header + Batch Search */}
        <div className="flex items-end justify-between w-full">
          <div className="inline-flex flex-col items-start gap-[8.5px]">
            <span className="[font-family:'Inter',Helvetica] font-normal text-[#4a607c] text-xs tracking-[2.40px] leading-4 whitespace-nowrap">
              TRACING OPERATIONS
            </span>
            <h1 className="[font-family:'Manrope',Helvetica] font-normal text-[#191c20] text-5xl tracking-[-2.40px] leading-[48px] whitespace-nowrap">
              Track Batch Integrity
            </h1>
          </div>
          {/* Batch Identifier Input */}
          <div className="flex flex-col w-96 items-start gap-[12.5px]">
            <span className="opacity-70 [font-family:'Inter',Helvetica] font-normal text-[#4a607c] text-[10px] tracking-[1.00px] leading-[15px] whitespace-nowrap">
              ENTER BATCH IDENTIFIER
            </span>
            <div className="flex items-center gap-2 w-full">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                placeholder="e.g. BCH-88293-DX"
                className="flex-1 px-5 py-4 bg-[#e6e8ee] rounded [font-family:'Manrope',Helvetica] font-normal text-[#00497d] text-lg tracking-[0] leading-7 outline-none focus:ring-2 focus:ring-[#00497d]/30"
              />
              <button
                onClick={handleSearch}
                className="p-2 bg-[#00497d] hover:bg-[#003d6b] rounded text-white transition-colors"
                title="Search"
              >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Empty state */}
        {!searchId && (
          <div className="flex flex-col items-center justify-center w-full py-24 gap-4">
            <span className="text-[#4a607c] text-lg [font-family:'Manrope',Helvetica]">Enter a batch ID above to load live data</span>
          </div>
        )}

        {/* Loading */}
        {isLoading && (
          <div className="flex items-center justify-center w-full py-24">
            <span className="text-[#4a607c] [font-family:'Manrope',Helvetica] animate-pulse">Loading batch data...</span>
          </div>
        )}

        {/* Error */}
        {isError && (
          <div className="flex items-center justify-center w-full py-24">
            <div className="bg-[#ffdad6] text-[#93000a] px-6 py-4 rounded-lg [font-family:'Inter',Helvetica]">
              {error?.message ?? "Failed to load batch"}
            </div>
          </div>
        )}

        {/* Data loaded */}
        {data && (
          <>
            {/* Stats Cards Row */}
            <div className="grid grid-cols-4 gap-4 w-full">
              {/* Status Card */}
              <Card className="col-span-2 bg-white rounded-lg border-0 shadow-none">
                <CardContent className="flex flex-col items-start justify-between p-8 min-h-[180px] h-full">
                  <div className="flex items-start justify-between w-full">
                    <div className="inline-flex flex-col items-start gap-1">
                      <span className="[font-family:'Inter',Helvetica] font-normal text-[#4a607c] text-[11px] tracking-[1.10px] leading-[16.5px] whitespace-nowrap">
                        CURRENT STATUS
                      </span>
                      <div className="inline-flex items-center gap-2">
                        <div className={`w-3 h-3 rounded-xl flex-shrink-0 ${isCompliant ? "bg-[#4caf50]" : "bg-[#ba1a1a]"}`} />
                        <span className="[font-family:'Manrope',Helvetica] font-extrabold text-[#191c20] text-3xl tracking-[0] leading-9 whitespace-nowrap">
                          {isCompliant ? "Transit Stable" : "Integrity Breach"}
                        </span>
                      </div>
                    </div>
                    <Badge
                      className={`hover:opacity-90 [font-family:'Inter',Helvetica] font-normal text-xs tracking-[1.20px] leading-4 rounded-xl px-4 py-1 border-0 ${
                        isCompliant ? "bg-[#c8e6c9] text-[#1b5e20]" : "bg-[#ffdad6] text-[#93000a]"
                      }`}
                    >
                      {data.batch.status.toUpperCase()}
                    </Badge>
                  </div>
                  <div className="pt-4 w-full">
                    <div className="flex flex-col gap-1 opacity-70">
                      <span className="[font-family:'Inter',Helvetica] font-normal text-[#191c20] text-sm">
                        Batch ID: <strong>{data.batch.id}</strong>
                      </span>
                      <span className="[font-family:'Inter',Helvetica] font-normal text-[#4a607c] text-xs">
                        Produced: {new Date(data.batch.productionDate).toLocaleDateString()} · Expires: {new Date(data.batch.expirationDate).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Mean Temp Card */}
              <Card className="bg-[#e6e8ee] rounded-lg border-0 shadow-none">
                <CardContent className="flex flex-col items-center justify-center px-6 py-[46.5px] h-full">
                  <span className="[font-family:'Inter',Helvetica] font-normal text-[#4a607c] text-[10px] text-center tracking-[1.00px] leading-[15px] whitespace-nowrap">
                    MEAN TEMP
                  </span>
                  <div className="pt-2">
                    <span className="[font-family:'Manrope',Helvetica] font-normal text-[#00497d] text-4xl text-center tracking-[0] leading-10 whitespace-nowrap">
                      {meanTemp !== null ? `${meanTemp}°C` : "—"}
                    </span>
                  </div>
                  <div className="pt-2">
                    <span className="[font-family:'Inter',Helvetica] font-normal text-[#4a607c] text-xs text-center tracking-[0] leading-4 whitespace-nowrap">
                      Target: 2.0°C - 6.0°C
                    </span>
                  </div>
                </CardContent>
              </Card>

              {/* Logs Count Card */}
              <Card className="bg-white rounded-lg border-0 shadow-none">
                <CardContent className="flex flex-col items-center justify-center px-6 py-[54.5px] h-full">
                  <span className="[font-family:'Inter',Helvetica] font-normal text-[#4a607c] text-[10px] text-center tracking-[1.00px] leading-[15px] whitespace-nowrap">
                    TOTAL READINGS
                  </span>
                  <div className="pt-2">
                    <span className="[font-family:'Manrope',Helvetica] font-normal text-[#191c20] text-3xl text-center tracking-[0] leading-9 whitespace-nowrap">
                      {logs.length}
                    </span>
                  </div>
                  <div className="pt-2">
                    <span className={`[font-family:'Inter',Helvetica] font-normal text-xs text-center tracking-[0] leading-4 whitespace-nowrap ${
                      logs.filter(l => !l.compliant).length > 0 ? "text-[#ba1a1a]" : "text-[#4a607c]"
                    }`}>
                      {logs.filter(l => !l.compliant).length} breaches
                    </span>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Chain of Custody + Telemetry Log */}
            <div className="grid grid-cols-3 gap-10 w-full">
              {/* Chain of Custody */}
              <div className="col-span-1 flex flex-col items-start gap-6">
                <div className="flex items-center gap-2 w-full">
                  <img className="flex-shrink-0" alt="Container" src="/figmaAssets/container-1.svg" />
                  <span className="[font-family:'Inter',Helvetica] font-normal text-[#4a607c] text-sm tracking-[1.40px] leading-5 whitespace-nowrap">
                    CHAIN OF CUSTODY
                  </span>
                </div>
                <div className="flex flex-col items-start relative w-full">
                  <div className="absolute h-[calc(100%_-_16px)] top-2 left-4 w-0.5 bg-[linear-gradient(180deg,rgba(0,73,125,1)_0%,rgba(225,226,232,1)_50%,rgba(225,226,232,0)_100%)]" />
                  {logs.slice(0, 5).map((log, index) => {
                    const { time, day } = formatTime(log.recordedAt);
                    return (
                      <div
                        key={log.id}
                        className={`flex flex-col items-start pl-12 pr-0 pt-0 ${index < Math.min(logs.length, 5) - 1 ? "pb-10" : "pb-0"} relative w-full`}
                      >
                        <div className="flex flex-col items-start gap-1 w-full">
                          <span className="opacity-60 [font-family:'Inter',Helvetica] font-normal text-[#4a607c] text-xs tracking-[0] leading-4">
                            {day}, {time}
                          </span>
                          <span className="[font-family:'Manrope',Helvetica] font-normal text-[#191c20] text-base tracking-[0] leading-6">
                            Temperature Reading #{log.blockIndex}
                          </span>
                          <span className={`[font-family:'Inter',Helvetica] font-normal text-sm tracking-[0] leading-5 ${log.compliant ? "text-[#4a607c]" : "text-[#ba1a1a]"}`}>
                            {log.temperature}°C — {log.compliant ? "Within range" : "Threshold exceeded"}
                          </span>
                        </div>
                        {index === 0 ? (
                          <div className="flex flex-col w-3 h-3 items-start absolute top-1 left-2.5 bg-[#00497d] rounded-xl">
                            <div className="relative w-3 h-3 bg-[#ffffff01] rounded-xl shadow-[0px_0px_0px_4px_#00497d33]" />
                          </div>
                        ) : (
                          <div className={`absolute top-1 left-2.5 w-3 h-3 rounded-xl ${log.compliant ? "bg-[#e1e2e8]" : "bg-[#ffdad6]"}`} />
                        )}
                      </div>
                    );
                  })}
                  {logs.length === 0 && (
                    <span className="pl-12 text-[#4a607c] text-sm [font-family:'Inter',Helvetica]">No readings yet</span>
                  )}
                </div>
              </div>

              {/* Telemetry Log */}
              <div className="col-span-2 flex flex-col items-start gap-6">
                <div className="flex items-center justify-between w-full">
                  <div className="inline-flex items-center gap-2">
                    <img className="flex-shrink-0" alt="Container" src="/figmaAssets/container-3.svg" />
                    <span className="[font-family:'Inter',Helvetica] font-normal text-[#4a607c] text-sm tracking-[1.40px] leading-5 whitespace-nowrap">
                      TELEMETRY LOG (LAST 24H)
                    </span>
                  </div>
                  <button
                    onClick={() => setShowRaw(!showRaw)}
                    className="[font-family:'Inter',Helvetica] font-normal text-[#00497d] text-xs text-center tracking-[1.20px] leading-4 whitespace-nowrap hover:underline"
                  >
                    {showRaw ? "HIDE RAW JSON" : "VIEW RAW JSON"}
                  </button>
                </div>

                {showRaw ? (
                  <Card className="w-full bg-[#191c20] rounded-lg border-0 shadow-none overflow-hidden">
                    <CardContent className="p-6">
                      <pre className="text-[#4caf50] text-xs overflow-auto max-h-80 [font-family:'monospace']">
                        {JSON.stringify(data, null, 2)}
                      </pre>
                    </CardContent>
                  </Card>
                ) : (
                  <Card className="w-full bg-white rounded-lg border-0 shadow-none overflow-hidden">
                    <CardContent className="p-0">
                      <Table>
                        <TableHeader>
                          <TableRow className="bg-[#f2f3fa] border-b border-[#e1e2e833] hover:bg-[#f2f3fa]">
                            <TableHead className="px-8 py-5 [font-family:'Inter',Helvetica] font-normal text-[#4a607c] text-[10px] tracking-[1.00px] leading-[normal] w-[123px]">
                              TIME<br />(UTC)
                            </TableHead>
                            <TableHead className="px-8 py-[26px] [font-family:'Inter',Helvetica] font-normal text-[#4a607c] text-[10px] tracking-[1.00px] leading-[normal] whitespace-nowrap w-[116px]">
                              READING
                            </TableHead>
                            <TableHead className="px-8 py-5 [font-family:'Inter',Helvetica] font-normal text-[#4a607c] text-[10px] tracking-[1.00px] leading-[normal] w-[164px]">
                              THRESHOLD<br />RANGE
                            </TableHead>
                            <TableHead className="px-8 py-[26px] [font-family:'Inter',Helvetica] font-normal text-[#4a607c] text-[10px] tracking-[1.00px] leading-[normal] text-right whitespace-nowrap">
                              INTEGRITY
                            </TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {displayedLogs.length === 0 ? (
                            <TableRow>
                              <TableCell colSpan={4} className="px-8 py-8 text-center text-[#4a607c] [font-family:'Inter',Helvetica]">
                                No temperature logs for this batch yet.
                              </TableCell>
                            </TableRow>
                          ) : (
                            displayedLogs.map((row) => {
                              const { time, day } = formatTime(row.recordedAt);
                              return (
                                <TableRow key={row.id} className="border-t border-[#eceef4] hover:bg-transparent">
                                  <TableCell className="px-8 py-[16.5px] w-[123px]">
                                    <div className="[font-family:'Inter',Helvetica] font-normal text-[#191c20] text-base">{time}</div>
                                    <div className="opacity-60 [font-family:'Inter',Helvetica] font-normal text-[#4a607c] text-[10px]">{day}</div>
                                  </TableCell>
                                  <TableCell className="px-8 py-[18.5px] w-[116px]">
                                    <span className={`[font-family:'Manrope',Helvetica] font-normal text-lg tracking-[0] leading-7 whitespace-nowrap ${row.compliant ? "text-[#00497d]" : "text-[#ba1a1a]"}`}>
                                      {row.temperature}°C
                                    </span>
                                  </TableCell>
                                  <TableCell className="px-8 py-6 w-[164px]">
                                    <span className="[font-family:'Inter',Helvetica] font-normal text-[#4a607c] text-xs whitespace-nowrap">
                                      2°C – 6°C
                                    </span>
                                  </TableCell>
                                  <TableCell className="px-8 py-[22.5px] text-right">
                                    {row.compliant ? (
                                      <div className="inline-flex items-center justify-end px-3 py-1 bg-[#c8e6c9] rounded-xl ml-auto">
                                        <span className="[font-family:'Inter',Helvetica] font-normal text-[#1b5e20] text-[10px] tracking-[1.00px] whitespace-nowrap">
                                          COMPLIANT
                                        </span>
                                      </div>
                                    ) : (
                                      <div className="inline-flex items-center justify-center px-3 py-1 bg-[#ffdad6] rounded-xl ml-auto min-w-[82px]">
                                        <span className="[font-family:'Inter',Helvetica] font-normal text-[#93000a] text-[10px] tracking-[1.00px] whitespace-nowrap">
                                          NON-COMPLIANT
                                        </span>
                                      </div>
                                    )}
                                  </TableCell>
                                </TableRow>
                              );
                            })
                          )}
                        </TableBody>
                      </Table>
                      {logs.length > 5 && (
                        <div className="flex items-center justify-center p-6 bg-[#f2f3fa4c] border-t border-[#e1e2e833]">
                          <Button
                            variant="ghost"
                            onClick={() => setShowAll(!showAll)}
                            className="h-auto px-6 py-2 bg-[#e1e2e8] rounded hover:bg-[#d5d6dc] [font-family:'Inter',Helvetica] font-normal text-[#00497d] text-xs text-center tracking-[1.20px] leading-4 whitespace-nowrap"
                          >
                            {showAll ? "SHOW LESS" : `LOAD FULL HISTORY (${logs.length} READINGS)`}
                          </Button>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>

            {/* Blockchain Block Hash Info */}
            <div className="w-full bg-[#191c20] rounded-xl p-6 flex flex-col gap-3">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-[#4caf50] rounded-full" />
                <span className="[font-family:'Inter',Helvetica] font-normal text-[#4a607c] text-[10px] tracking-[1.40px]">
                  BLOCKCHAIN INTEGRITY PROOF
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="[font-family:'monospace'] text-[#4caf50] text-xs break-all">
                  Genesis Block Hash: {data.batch.blockHash ?? "—"}
                </span>
                <span className="[font-family:'monospace'] text-[#888] text-xs">
                  Chain depth: {logs.length + 1} blocks · Last hash: {logs.length > 0 ? logs[logs.length - 1].blockHash?.slice(0, 32) + "..." : "—"}
                </span>
              </div>
            </div>

            {/* Map Section */}
            <div className="flex flex-col h-72 items-start justify-center relative w-full bg-white rounded-2xl overflow-hidden">
              <div className="flex-1 w-full bg-[url(/figmaAssets/global-logistics-tracking-map.png)] bg-cover bg-[50%_50%]" />
              <div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(0,0,0,0.2)_0%,rgba(0,0,0,0)_100%)]" />
              <div className="inline-flex flex-col items-start gap-1 p-4 absolute top-6 left-6 bg-[#ffffffe6] rounded-lg border border-solid border-[#ffffff80] backdrop-blur-[6px]">
                <div className="inline-flex items-center gap-3">
                  <div className="w-2 h-2 bg-[#00497d] rounded-xl flex-shrink-0" />
                  <span className="[font-family:'Inter',Helvetica] font-normal text-[#191c20] text-xs tracking-[1.20px] leading-4 whitespace-nowrap">
                    REAL-TIME TRAJECTORY
                  </span>
                </div>
                <span className="[font-family:'Inter',Helvetica] font-normal text-[#00497d] text-sm tracking-[0] leading-5 whitespace-nowrap">
                  Amsterdam Terminal A → New York Gateway
                </span>
              </div>
            </div>
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="flex flex-col w-full items-center p-8 bg-transparent">
        <span className="[font-family:'Inter',Helvetica] font-normal text-[#4a607c66] text-[10px] text-center tracking-[3.00px] leading-[15px] whitespace-nowrap">
          PRISTINE LEDGER DIGITAL TRACEABILITY PROTOCOL • V4.2.1-COLDCHAIN
        </span>
      </footer>
    </div>
  );
};
