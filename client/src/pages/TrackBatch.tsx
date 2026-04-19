import { BatchTrackingDashboardSection } from "./sections/BatchTrackingDashboardSection";
import { NavigationSidebarSection } from "./sections/NavigationSidebarSection";

export const TrackBatch = (): JSX.Element => {
  const params = new URLSearchParams(window.location.search);
  const initialId = params.get("id") ?? "";

  return (
    <div className="flex flex-row items-start min-h-screen w-full bg-[#f8f9ff]">
      <NavigationSidebarSection />
      <div className="flex-1 min-w-0">
        <BatchTrackingDashboardSection initialBatchId={initialId} />
      </div>
    </div>
  );
};
