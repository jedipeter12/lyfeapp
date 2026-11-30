import {
  QueryClient,
  QueryObserver,
  onlineManager,
} from "@tanstack/react-query";
import { waitFor } from "@testing-library/react-native";

afterEach(() => onlineManager.setOnline(true));

it("keeps cached data offline and refreshes an invalidated read after reconnection", async () => {
  onlineManager.setOnline(true);
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: 30_000 } },
  });
  client.mount();
  const read = jest
    .fn<Promise<string>, []>()
    .mockResolvedValueOnce("previous task")
    .mockResolvedValueOnce("updated task");
  const observer = new QueryObserver(client, {
    queryKey: ["user", "synthetic", "tasks"],
    queryFn: read,
  });
  const unsubscribe = observer.subscribe(() => {});
  try {
    await waitFor(() =>
      expect(observer.getCurrentResult().data).toBe("previous task"),
    );
    onlineManager.setOnline(false);
    void client.invalidateQueries({ queryKey: ["user", "synthetic", "tasks"] });
    expect(observer.getCurrentResult().data).toBe("previous task");
    expect(read).toHaveBeenCalledTimes(1);

    onlineManager.setOnline(true);
    await waitFor(() =>
      expect(observer.getCurrentResult().data).toBe("updated task"),
    );
    expect(read).toHaveBeenCalledTimes(2);
  } finally {
    unsubscribe();
    client.clear();
    client.unmount();
  }
});
