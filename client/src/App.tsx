import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

import { TrackBatch } from "@/pages/TrackBatch";
import { Dashboard } from "@/pages/Dashboard";
import { CreateBatch } from "@/pages/CreateBatch";
import { TemperatureLog } from "@/pages/TemperatureLog";
import { Compliance } from "@/pages/Compliance";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/create-batch" component={CreateBatch} />
      <Route path="/temperature-log" component={TemperatureLog} />
      <Route path="/track-trace" component={TrackBatch} />
      <Route path="/compliance" component={Compliance} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
